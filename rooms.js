import {tournament} from './tournament.js'
import {mailbox} from './mailbox.js'
// One immutable deck and one append-only command stream per player and round.
// Coordinates are hundredths of a world unit. Positive uid means 'cast this unit'.
import {rank} from './loot.js'
import {draftPairs} from './bot.js'
export const protocol=18
// Keep pending friend requests across battle protocol upgrades.
export const mailboxVersion=11
export const seatsFor=mode=>mode==='teams'?[1,2,-1,-2]:mode==='trio'?[1,-1,2]:[1,-1]
export const maxTicks=18000
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
const validDeck=d=>Array.isArray(d)&&d.length===8&&new Set(d).size===8&&d.every(i=>integer(i,0,rank.length-1)&&rank[i]>=0)
export function validStream(through,actions,deck){
 if(!integer(through,0,maxTicks)||!Array.isArray(actions)||actions.length>480)return false
 let last=1
 for(const row of actions){
  if(!Array.isArray(row)||row.length!==5)return false
  const [tick,i,x,z,uid]=row
  if(!integer(tick,last,through)||!deck.includes(i)||!integer(x,-1000,1000)||!integer(z,-500,500)||!integer(uid,0,65535))return false
  last=tick
 }
 return true
}
function fail(status,error){return {status,body:{error}}}
const ok=body=>({status:200,body})
export function randomId(bytes){
 const values=crypto.getRandomValues(new Uint8Array(bytes))
 return Array.from(values,v=>v.toString(16).padStart(2,'0')).join('')
}
// Serialize simultaneous admissions in the same broker. Each player owns
// a distinct stream, so gameplay writes never wait for unrelated players.
const admissions=new Map()
export async function roomRequest(cache,body){
 if(body?.op==='social'&&body.protocol===protocol)return mailbox(cache,body)
 if(body?.op!=='join'&&body?.op!=='cup')return request(cache,body)
 const id=body.id
 const next=(admissions.get(id)||Promise.resolve()).catch(()=>{}).then(()=>request(cache,body))
 admissions.set(id,next)
 try{return await next}finally{if(admissions.get(id)===next)admissions.delete(id)}
}
async function request(cache,body){
 const {op,token,round,through,actions,deck}=body||{}
 if(body?.protocol!==protocol)return fail(409,'Обновите игру у всех игроков')
 if(typeof token!=='string'||!/^[a-f0-9]{32}$/.test(token))return fail(400,'Нужен ключ игрока')
 if(op==='cup')return tournament(cache,body,randomId,validDeck)
 const id=op==='create'?randomId(5):body.id
 if(typeof id!=='string'||!/^[a-f0-9]{10}$/.test(id))return fail(400,'Проверьте код комнаты')
 const get=k=>cache.get(id+':'+k)
 const put=(k,v,ttl=7200)=>cache.set(id+':'+k,v,{ttl})
 if(op==='create'){
  if(!validDeck(deck))return fail(400,'В колоде должно быть восемь разных карт')
  const mode=body.mode??'duel'
  if(!['teams','draft','duel','trio','double'].includes(mode))return fail(400,'Нет такого режима')
  const arena=integer(body.arena,0,3)?body.arena:0
  const pairs=mode==='draft'?draftPairs():undefined
  await put('p1',{token,arena,mode,deck,pairs})
  return ok({id,arena,mode,seat:1,side:1,deck,pairs:pairs?.slice(0,4)})
 }
 if(!integer(round,0,30))return fail(400,'Неверный номер раунда')
 const key=n=>'r'+round+':'+n
 const players={},streams={}
 async function load(n){
  const [player,stream]=await Promise.all([get('p'+n),op==='sync'?get(key(n)):null])
  players[n]=player;streams[n]=stream
 }
 const quick=n=>'q'+round+':'+n
 const listen=op==='sync'&&body.started&&!body.direct&&!body.mode
 const [closed,early]=await Promise.all([get('closed'),listen?get(quick(body.seat===-1?1:-1)):null,...seatsFor(body.mode).map(load)])
 // A transient cache miss is not evidence that somebody left. In particular,
 // never hand a guest's seat to a new invitee based on a single empty read.
 if(!players[1])players[1]=await get('p1')
 const host=players[1]
 if(!host)return fail(404,'Комната не найдена. Проверьте код и адрес игры.')
 if(closed)return fail(410,'Игрок покинул комнату')
 const {mode,arena}=host,seats=seatsFor(mode)
 if(mode==='trio'&&body.mode!=='trio')await load(2)
 if(mode==='teams'&&body.mode!=='teams')await Promise.all([load(2),load(-2)])
 if(op==='join'||mode==='draft'||!seats.some(n=>players[n]?.token===token)){
  await Promise.all(seats.filter(n=>!players[n]).map(async n=>{players[n]=await get('p'+n)}))
 }
 let seat=seats.find(n=>players[n]?.token===token)
 if(!seat&&op==='join'&&!host.cup){
  seat=seats.find(n=>!players[n])
  if(seat){
   if(!validDeck(deck))return fail(400,'Сначала соберите колоду')
   players[seat]={token,deck,pending:true}
   await put('p'+seat,players[seat],30)
  }
 }
 if(!seat&&op==='sync'&&seats.some(n=>!players[n]))return ok({retry:true})
 if(!seat)return fail(409,'Свободных мест нет. Вернитесь из исходной вкладки.')
 const player=players[seat],side=Math.sign(seat)
 if(op==='leave'){await put('closed',true);return ok({ok:true})}
 const info={id,mode,arena,seat,side,deck:player.deck}
 if(mode==='draft'){
  info.pairs=host.pairs.slice(side===1?0:4,side===1?4:8)
  const {picks}=body
  if(op==='pick'&&picks!==undefined){
   if(!Array.isArray(picks)||picks.length!==4||!picks.every(v=>integer(v,0,1)))return fail(400,'Выберите четыре карты')
   if(player.picks&&player.picks.some((v,i)=>v!==picks[i]))return fail(409,'Карты уже выбраны')
   if(!player.picks){
    players[seat]={...player,picks,pending:false}
    await put('p'+seat,players[seat])
   }
  }
  if(op==='pick'&&player.pending&&!picks)await put('p'+seat,{...player,pending:false})
  info.picks=players[seat].picks
  info.joined=!!players[-1]
  info.ready=!!(players[1].picks&&players[-1]?.picks)
  if(info.ready){
   info.deck=host.pairs.map((pair,i)=>{
    const chooser=i<4?1:-1
    const pick=players[chooser].picks[i%4]
    return pair[chooser===seat?pick:1-pick]
   })
  }else if(op==='sync'){
   if(body.started||player.picks)return ok({retry:true})
   return fail(409,'Завершите драфт')
  }
  if(op==='pick')return ok(info)
 }
 if(op==='resume'||op==='join')return ok({...info,own:await get(key(seat))})
 if(op==='urgent'&&(mode==='duel'||mode==='double')&&validStream(through,actions,info.deck)){
  // Separate short-lived preview so it never races a slower durable write.
  await put(quick(seat),{seat,through,actions},4)
  return ok({ok:true})
 }
 if(op!=='sync'||!validStream(through,actions,info.deck))return fail(400,'Проверьте версию игры и ходы')
 if(player.pending)await put('p'+seat,{...player,pending:false})
 const prev=streams[seat],offset=body.offset??0
 if(!integer(offset,0,480)||offset+actions.length>480)return fail(400,'Неверный номер хода')
 const known=prev?.actions.length||0
 if(offset>known)return ok({resend:true})
 const peers={}
 for(const n of seats){
  if(n===seat||!streams[n]||!players[n])continue
  const seen=body.seen?.[n]??0
  if(!integer(seen,0,480))return fail(400,'Неверный номер хода')
  const {through,actions,deck,latency}=streams[n]
  peers[n]={through,actions:actions.slice(seen),latency,deck:body.started?undefined:deck}
 }
 const count=Object.keys(peers).length+1
 const reply={peers,count,ready:count===seats.length,delta:true}
 if((mode==='duel'||mode==='double')&&early?.seat===-seat&&early.through>streams[-seat]?.through)reply.early=early.actions
 // Relay only data-channel descriptions to the authenticated opponent.
 const remote=seats.length===2?streams[-seat]?.signal:null
 if(remote&&remote.id!==body.received)reply.signal=remote
 let signal=prev?.signal
 const proposal=body.signal
 if((mode==='duel'||mode==='double')&&typeof proposal?.id==='string'&&/^[a-f0-9]{16}$/.test(proposal.id)&&
    typeof proposal.sdp==='string'&&proposal.sdp.length<=6000&&proposal.sdp.startsWith('v=0')&&proposal.sdp.includes('m=application ')&&
    proposal.sdp.split(/\r?\n/).filter(l=>l.startsWith('m=')).every(l=>l.startsWith('m=application '))){
  signal={id:proposal.id,sdp:proposal.sdp}
  reply.savedSignal=signal.id
 }
 const now=Date.now(),entered=prev?.entered??now
 // Anchor both simulation clocks to the arrival of the last participant.
 if(reply.ready&&!body.started)reply.age=now-Math.max(entered,...seats.filter(n=>n!==seat).map(n=>streams[n].entered))
 if(prev){
  if(prev.through>through)return ok({...reply,own:prev})
  const overlap=known-offset
  if(overlap>actions.length||actions[overlap]?.[0]<=prev.through)return fail(409,'Откройте матч только в одной вкладке')
  for(let k=0;k<overlap;k++){
   if(prev.actions[offset+k].some((n,j)=>n!==actions[k][j]))return fail(409,'Откройте матч только в одной вкладке')
  }
 }
 if(!prev||through>prev.through||signal?.id!==prev.signal?.id){
  const full=offset?prev.actions.slice(0,offset).concat(actions):actions
  const latency=integer(body.latency,0,500)?body.latency:0
  await put(key(seat),{through,actions:full,deck:info.deck,latency,entered,signal},1800)
 }
 return ok(reply)
}
export function memoryCache(){
 const data=new Map()
 return {
  get(k){
   const row=data.get(k)
   if(row?.expires>Date.now())return row.value
   data.delete(k)
  },
  set(k,value,{ttl}){
   if(data.size>2048)for(const [key,row] of data)if(row.expires<=Date.now())data.delete(key)
   data.set(k,{value:structuredClone(value),expires:Date.now()+ttl*1000})
  }
 }
}
export function fileCache(storage){
 const prefix='slop.room.'+protocol+'.'
 const mailboxPrefix='slop.room.'+mailboxVersion+'.'
 const fullKey=k=>(k.startsWith('social:')?mailboxPrefix:prefix)+k
 // Same-file play across two local tabs. Do not touch the player's progress.
 for(let n=storage.length-1;n>=0;n--){
  const key=storage.key(n)
  if(!key?.startsWith(prefix)&&!key?.startsWith(mailboxPrefix+'social:'))continue
  try{if(JSON.parse(storage.getItem(key)).expires<Date.now())storage.removeItem(key)}catch{}
 }
 return {
  get(k){const row=JSON.parse(storage.getItem(fullKey(k)));return row?.expires>Date.now()?row.value:undefined},
  set(k,value,{ttl}){storage.setItem(fullKey(k),JSON.stringify({value,expires:Date.now()+ttl*1000}))}
 }
}
