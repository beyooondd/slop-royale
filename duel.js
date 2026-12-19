import {directLink,preview,commit} from './direct.js'
import {protocol,randomId,roomRequest,fileCache,maxTicks,seatsFor} from './rooms.js'
// Never speculate through a prolonged disconnect. At 30 Hz this bounds
// both the correction cost and the amount of unconfirmed gameplay.
const predictionTicks=90
const bookmark='slop.duel.resume.'+protocol
export function previousDuel(){
 try{
  const info=JSON.parse(sessionStorage.getItem(bookmark))
  if(info&&Date.now()-info.time<1800000)return info
 }catch{}
 return null
}
// Only the invited player's key is shared across tabs. A second local tab
// must still be able to join the host on the same computer.
const guestKey=id=>bookmark+'.guest.'+id
export function guestSeat(id){
 const tab=previousDuel()
 if(tab?.id===id&&tab.seat!==1)return tab
 try{
  const seat=JSON.parse(localStorage.getItem(guestKey(id)))
  if(seat?.id===id&&seat.side===-1&&Date.now()-seat.time<1800000)return seat
  if(seat)localStorage.removeItem(guestKey(id))
 }catch{}
 return null
}
function mark(data){
 try{
  if(data)sessionStorage.setItem(bookmark,JSON.stringify({...data,time:Date.now()}))
  else sessionStorage.removeItem(bookmark)
 }catch{}
}
export const forgetDuel=()=>mark(null)
export function inviteLink(id){
 const url=new URL(location.href)
 url.search='?duel='+id
 url.hash=''
 return url.href
}
export function asRoomId(input){
 const text=input.trim().toLowerCase()
 if(/^[0-9a-f]{10}$/.test(text))return text
 return text.match(/[?#&]duel=([0-9a-f]{10})(?=$|[?#&])/i)?.[1]
}
export async function connectDuel(code,arena,deck,resume=null,mode='duel'){
 const file=location.protocol==='file:'
 const cache=file?fileCache(localStorage):null
 if(code&&!resume)resume=guestSeat(code)
 const token=resume?.token??randomId(16)
 let id=resume?.id||code,session=null,closed=false
 async function post(op,values={}){
  const payload={id,token,protocol,op,mode:(mode==='duel'||mode==='double'&&op!=='create')?undefined:mode,...values}
  let result
  if(file)result=await roomRequest(cache,payload)
  else{
   const res=await fetch('/api/duel',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
    body:JSON.stringify(payload),signal:globalThis.AbortSignal?.timeout?.(7500),keepalive:op==='leave'})
   if(!res.headers.get('content-type')?.includes('application/json'))throw Object.assign(new Error('На этом сайте не запущен сервер дуэлей'),{status:501})
   result={status:res.status,body:await res.json()}
  }
  if(result.status!==200)throw Object.assign(new Error(result.body.error),{status:result.status})
  return result.body
 }
 function rememberGuest(data){
  try{localStorage.setItem(guestKey(id),JSON.stringify({...data,id,token,side:-1,time:Date.now()}))}catch{}
 }
 function clearGuest(){
  try{
   if(JSON.parse(localStorage.getItem(guestKey(id)))?.token===token)localStorage.removeItem(guestKey(id))
  }catch{}
 }
 // A pending seat belongs to this tab until we know the room capacity.
 // Sharing it immediately merges simultaneous team joins into one player.
 const pending={id,token,pending:true,round:0,points:[0,0]}
 if(code&&!resume)mark(pending)
 let info
 try{
  info=await post(resume&&!resume.pending?'resume':code?'join':'create',{arena,deck,round:resume?.round||0})
 }catch(err){
  if(code&&err.status&&err.status<500){
   clearGuest()
   if(previousDuel()?.token===token)forgetDuel()
  }else if(code&&(!resume||resume.pending))rememberGuest(pending)
  throw err
 }
 id=info.id
 const {seat,side}=info
 mode=info.mode
 const seats=seatsFor(mode),others=seats.filter(n=>n!==seat)
 if(seats.length>2)clearGuest()
 function save(round,points){
  if(resume?.cup)return
  const data={id,token,seat,side,mode,round,points}
  mark(data)
  if(seat===-1&&seats.length===2)rememberGuest(data)
 }
 save(resume?.round??0,resume?.points??[0,0])
 // Draft choices persist on the broker. The same submission can be retried
 // safely if its response is lost.
 async function pick(picks){
  info=await post('pick',{round:0,picks})
  return info
 }
 function round(number,joined,failure,points=[0,0],progress=()=>{},checkpoint=null){
  session?.link?.close()
  save(number,points)
  const prev=number===resume?.round?info.own:null
  const s=session={tick:0,through:prev?.through||0,inputs:prev?.actions||[],queued:[],
   peers:{},idle:0,joined:false,cursor:{},recover:!!prev,checkpoint,
   history:[],rewind:Infinity,replaying:false,late:new Set(),ackTick:prev?.through||0}
  for(const n of seats)s.cursor[n]=0
  let lastProgress=performance.now(),failures=0,lastSave=lastProgress
  let ack=prev?.actions.length||0,rtt=0,timer,busy=false,lastCount=0
  const interval=file?34:50
  const common=()=>Math.min(...others.map(n=>s.peers[n]?.through??0))
  // Network time must advance even when rendering is slow or a tab is hidden.
  // Bound speculation by the slowest confirmed stream, never by GPU frame rate.
  function clock(now){
   return Math.max(0,Math.floor((now-s.epoch)*.03))
  }
  function changed(tick,added){
   if(!checkpoint||tick>s.tick)return
   s.rewind=Math.min(s.rewind,tick)
   for(const row of added)if(row[0]<=s.tick)s.late.add(row)
  }
  async function sync(){
   if(closed||session!==s)return
   busy=true
   const start=performance.now()
   if(s.joined&&!s.recover&&checkpoint){
    s.through=Math.min(maxTicks,Math.max(s.through,Math.min(clock(start),common()+predictionTicks)))
   }else if(s.joined&&!s.recover){
    const peerRtt=Math.max(...others.map(n=>s.peers[n].latency||0))
    // Reserve one poll plus jitter. Six extra ticks let an early peer
    // keep sending while the last participant is still drawing the arena.
    const lead=Math.min(30,Math.ceil((Math.max(interval,rtt,peerRtt)+12)*.03))
    const tick=Math.min(clock(start),common()+6)
    const first=Math.max(s.through+1,s.tick+1)
    s.through=Math.min(maxTicks,Math.max(s.through,tick+lead,s.queued.length?first:0))
    for(const action of s.queued)s.inputs.push([first,...action])
    s.queued.length=0
   }
   const sent=s.inputs.length,through=s.through,seen={}
   for(const n of others)seen[n]=s.peers[n]?.actions.length||0
   let result
   try{
    // Small full journals tolerate cache misses without waiting an extra RTT.
    const offset=checkpoint?0:ack
    result=await post('sync',{round:number,started:s.joined,through,latency:Math.round(rtt),
     seat:checkpoint?seat:undefined,direct:s.link?.open||undefined,
     signal:s.link?.signal,received:s.link?.received,offset,seen,actions:s.inputs.slice(offset)})
    if(result.retry){
     result=null
     failures++
    }
   }catch(e){
    if(closed||session!==s)return
    failures++
    if(e.status&&e.status<500&&!(e.status===404&&failures<=3)&&e.status!==429)return failure(e.message)
   }
   if(closed||session!==s)return
   if(result){
    failures=0
    const elapsed=Math.min(500,performance.now()-start)
    rtt=rtt?Math.max(elapsed*.75,rtt*.8+elapsed*.2):elapsed
    ack=!result.delta?0:result.own?.actions.length??sent
    if(result.delta)s.ackTick=Math.max(s.ackTick,through)
    if(result.own){s.inputs=result.own.actions;s.through=result.own.through;s.recover=true}
    const before=common()
    for(const [n,peer] of Object.entries(result.peers||{})){
     const known=s.peers[n]
     if(!known)s.peers[n]=peer
     else if(peer.through>known.through)commit(known,peer,changed)
    }
    if(common()>before)lastProgress=performance.now()
    if(!s.joined&&result.count&&lastCount!==result.count){
     lastCount=result.count
     progress(lastCount,seats.length)
    }
    if(!s.joined&&result.ready){
     s.joined=true
     const decks={[seat]:info.deck}
     for(const n of others)decks[n]=s.peers[n].deck
     if(checkpoint&&!file&&(mode==='duel'||mode==='double')){
      s.link=directLink(seat===1,()=>s.inputs,rows=>{
       if(!s.recover&&session===s)preview(s.peers[-seat],rows,changed)
      })
     }
     joined(decks[-side],decks)
     lastProgress=performance.now()
     s.epoch=start+elapsed/2-Math.max(0,result.age||0)
    }
    if(result.early&&s.joined&&!s.recover&&checkpoint)preview(s.peers[-seat],result.early,changed)
    s.link?.acknowledge(result.savedSignal)
    s.link?.accept(result.signal)
   }
   const now=performance.now()
   if(now-lastProgress>(s.joined?90000:300000))return failure('Время ожидания истекло')
   if(session===s&&now-lastSave>30000){save(number,points);lastSave=now}
   busy=false
   const delay=failures?Math.min(2000,failures*350):!s.joined?Math.max(120,rtt*1.5):
    s.inputs.length>sent||s.queued.length||result?.resend?0:Math.max(0,interval-(now-start))
   if(!closed&&session===s)timer=setTimeout(sync,delay)
  }
  s.priority=()=>{
   if(s.link?.open)s.link.send()
   else if(busy&&!file&&(mode==='duel'||mode==='double')&&rtt>70){
    post('urgent',{round:number,through:s.through,actions:s.inputs}).catch(()=>{})
   }
  }
  s.flush=()=>{
   if(!busy&&!failures){clearTimeout(timer);sync()}
  }
  sync()
 }
 function command(i,x=0,z=0,uid=0){
  if(!session?.joined||session.recover||session.queued.length>=6||session.through>=maxTicks||session.inputs.length+session.queued.length>=480)return false
  const action=[i,Math.round(x*100),Math.round(z*100),uid]
  if(session.checkpoint){
   const s=session
   // Keep a short input queue even at the prediction limit. A slow
   // arena load must not discard a tap before the first peer update.
   const horizon=Math.min(...others.map(n=>s.peers[n].through))+predictionTicks
   if(s.through>=horizon+6||s.tick>=maxTicks)return false
   s.through=Math.max(s.tick,s.through)+1
   s.inputs.push([s.through,...action])
   s.priority()
  }else session.queued.push(action)
  session.flush()
  return true
 }
 function advance(dt,apply,step,corrected=()=>{}){
  const s=session
  if(!s?.joined)return false
  const common=Math.min(...others.map(n=>s.peers[n].through))
  const confirmed=Math.min(s.through,common)
  const time=Math.floor((performance.now()-s.epoch)*.03)
  const target=s.recover?confirmed:s.checkpoint?Math.min(time,common+predictionTicks,maxTicks):Math.min(time,confirmed)
  const limit=Math.min(target,s.tick+(s.recover?300:30))
  s.idle=limit<=s.tick?s.idle+dt:0

  function run(until){
   while(s.tick<until&&s===session){
    if(s.checkpoint&&s.tick%6===0){
     s.history.push({tick:s.tick,cursor:{...s.cursor},restore:s.checkpoint()})
    }
    s.tick++
    for(const n of seats){
     const actions=n===seat?s.inputs:s.peers[n].early||s.peers[n].actions
     while(actions[s.cursor[n]]?.[0]===s.tick){
      const row=actions[s.cursor[n]++]
      const [,i,x,z,uid]=row
      s.newAction=s.late.delete(row)
      apply(n,i,x/100,z/100,uid)
      s.newAction=false
     }
    }
    step()
   }
  }
  if(s.rewind<=s.tick){
   const until=s.tick
   let point
   do{point=s.history.pop()}while(point.tick>=s.rewind)
   point.restore()
   s.tick=point.tick;s.cursor=point.cursor
   s.replaying=true
   run(until)
   s.replaying=false;s.rewind=Infinity
   corrected()
  }
  run(limit)
  // Only a tick strictly after the last received boundary can acquire a
  // new command. Retain the checkpoint immediately preceding that tick.
  while(s.history.length>1&&s.history[1].tick<=common)s.history.shift()
  if(s.recover&&s.tick>=confirmed)s.recover=false
  return s.idle>.85
 }
 return {id,side,seat,mode,resume,arena:info.arena,get deck(){return info.deck},get draft(){return info},pick,round,command,advance,
  // The simulation rejects every command after a keep is destroyed.
  // Stop waiting for that seat only once the lethal tick is confirmed.
  eliminated(n,tick){
   if(mode!=='trio'||!session?.joined||!tick||tick>this.confirmedTick||!session.peers[n])return
   session.peers[n].through=maxTicks
  },
  get recovering(){return !!session?.recover},
  get newAction(){return !!session?.newAction},
  get replaying(){return !!session?.replaying},
  get confirmedTick(){
   return session?.joined?Math.min(session.ackTick,...others.map(n=>session.peers[n].through)):0
  },
  finish(){session?.link?.close();session=null;mark(null);clearGuest()},
  close(notify=true){session?.link?.close();closed=true;session=null;mark(null);if(notify){clearGuest();post('leave',{round:0}).catch(()=>{})}}}
}
