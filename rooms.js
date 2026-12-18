// One immutable deck and one append-only command stream per player and round.
// Coordinates are hundredths of a world unit. Positive uid means 'cast this unit'.
import {rank} from './loot.js'
export const protocol=6
export const maxTicks=18000
export const prankCooldown=360
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
const validDeck=d=>Array.isArray(d)&&d.length===8&&new Set(d).size===8&&d.every(i=>integer(i,0,rank.length-1))
function validStream(through,actions,deck){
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
export async function roomRequest(cache,body){
 const {op,token,round,through,actions,deck}=body||{}
 if(body?.protocol!==protocol)return fail(409,'Обновите игру у обоих игроков')
 if(typeof token!=='string'||!/^[a-f0-9]{32}$/.test(token))return fail(400,'Нужен ключ игрока')
 const id=op==='create'?randomId(5):body.id
 if(typeof id!=='string'||!/^[a-f0-9]{10}$/.test(id))return fail(400,'Проверьте код комнаты')
 const get=k=>cache.get(id+':'+k)
 const put=(k,v,ttl=7200)=>cache.set(id+':'+k,v,{ttl})
 if(op==='create'){
  if(!validDeck(deck))return fail(400,'В колоде должно быть восемь разных карт')
  const arena=integer(body.arena,0,3)?body.arena:0
  await put('host',{token,arena,deck})
  return ok({id,arena,side:1,deck})
 }
 const key=n=>'r'+round+':'+n
 // Fetch both streams in the same cache round trip as the room metadata.
 const sync=op==='sync'&&integer(round,0,30)
 const [host,guest,closed,left,right]=await Promise.all([
  get('host'),get('guest'),get('closed'),sync&&get(key(1)),sync&&get(key(-1))
 ])
 if(!host)return fail(404,'Комната не найдена. Проверьте код и адрес игры.')
 if(closed)return fail(410,'Соперник покинул комнату')
 if(op==='join'&&!guest&&token!==host.token){
  if(!validDeck(deck))return fail(400,'Сначала соберите колоду')
  await put('guest',{token,deck,pending:true},30)
  return ok({id,arena:host.arena,side:-1,deck})
 }
 const side=host.token===token?1:guest?.token===token?-1:0
 if(!side)return fail(409,'Оба места заняты. Вернитесь из исходной вкладки или создайте новую комнату.')
 const picks=(side===1?host:guest).deck
 if(op==='leave'){await put('closed',true);return ok({ok:true})}
 if(!integer(round,0,30))return fail(400,'Неверный номер раунда')
 if(op==='resume'||op==='join'){
  return ok({id,arena:host.arena,side,deck:picks,own:await get(key(side))})
 }
 if(op!=='sync'||!validStream(through,actions,picks))return fail(400,'Проверьте версию игры и ходы')
 // An abandoned join only reserves a seat briefly. Keep it for the full
 // match once the guest actually starts exchanging frames.
 if(side===-1&&guest.pending)await put('guest',{token,deck:picks})
 const prev=side===1?left:right,peer=side===1?right:left
 const {offset=0,seen=0}=body
 if(!integer(offset,0,480)||!integer(seen,0,480)||offset+actions.length>480)return fail(400,'Неверный номер хода')
 const known=prev?.actions.length||0
 if(offset>known)return ok({resend:true})
 const other=peer&&seen?{...peer,actions:peer.actions.slice(seen)}:peer
 // A retry after a lost response may overlap the already committed tail.
 if(prev){
  if(prev.through>through)return ok({other,own:prev,delta:true})
  const overlap=known-offset
  if(overlap>actions.length||actions[overlap]?.[0]<=prev.through)return fail(409,'Откройте матч только в одной вкладке')
  for(let k=0;k<overlap;k++){
   if(prev.actions[offset+k].some((n,j)=>n!==actions[k][j]))return fail(409,'Откройте матч только в одной вкладке')
  }
 }
 // Cosmetic events expire independently of the deterministic battle log.
 const allow=body.allow===true
 let prank=prev?.prank
 if(allow&&peer?.allow&&integer(body.prank,0,8)&&(!prank||through-prank.tick>=prankCooldown)){
  prank={tick:through,kind:body.prank}
 }
 if(!prev||through>prev.through||prev.allow!==allow||prev.prank!==prank){
  let full=actions
  if(offset)full=actions.length?prev.actions.slice(0,offset).concat(actions):prev.actions
  const latency=integer(body.latency,0,500)?body.latency:0
  await put(key(side),{through,actions:full,deck:picks,latency,allow,prank},1800)
 }
 return ok({other,delta:true})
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
 // Same-file play across two local tabs. Do not touch the player's progress.
 for(let n=storage.length-1;n>=0;n--){
  const key=storage.key(n)
  if(!key?.startsWith(prefix))continue
  try{if(JSON.parse(storage.getItem(key)).expires<Date.now())storage.removeItem(key)}catch{}
 }
 return {
  get(k){const row=JSON.parse(storage.getItem(prefix+k));return row?.expires>Date.now()?row.value:undefined},
  set(k,value,{ttl}){storage.setItem(prefix+k,JSON.stringify({value,expires:Date.now()+ttl*1000}))}
 }
}
