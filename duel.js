import {protocol,randomId,roomRequest,fileCache,maxTicks,prankCooldown} from './rooms.js'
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
 if(tab?.id===id&&tab.side===-1)return tab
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
 url.hash='duel='+id
 return url.href
}
export function asRoomId(input){
 return input.trim().toLowerCase().match(/(?:^|#duel=)([0-9a-f]{10})$/)?.[1]
}
export async function connectDuel(code,arena,deck,resume=null){
 const file=location.protocol==='file:'
 const cache=file?fileCache(localStorage):null
 if(code&&!resume)resume=guestSeat(code)
 const token=resume?.token??randomId(16)
 let id=resume?.id||code,session=null,closed=false
 async function post(op,values={}){
  const payload={id,token,protocol,op,...values}
  let result
  if(file)result=await roomRequest(cache,payload)
  else{
   const res=await fetch('/api/duel',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
    body:JSON.stringify(payload),signal:AbortSignal.timeout(7500),keepalive:op==='leave'})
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
 // A lost join response must retry with the same key, even on a new tab.
 if(code&&!resume)rememberGuest({pending:true,round:0,points:[0,0]})
 let info
 try{
  info=await post(resume&&!resume.pending?'resume':code?'join':'create',{arena,deck,round:resume?.round||0})
 }catch(err){
  if(code&&err.status&&err.status<500&&err.status!==404)clearGuest()
  throw err
 }
 id=info.id
 const side=info.side
 // After a reload we
 // reconstruct the state by replaying the committed streams from tick zero.
 function round(number,joined,failure,points=[0,0],effects=null){
  const save=()=>{
   const seat={id,token,side,round:number,points}
   mark(seat)
   if(side===-1)rememberGuest(seat)
  }
  save()
  const prev=number===resume?.round?info.own:null
  const s=session={tick:0,round:number,through:prev?.through||0,inputs:prev?.actions||[],queued:[],other:null,
   time:prev?.through||0,idle:0,joined:false,cursor:[0,0],recover:!!prev}
  let seenPrank=-1
  s.effects=effects
  s.lastPrank=prev?.prank?.tick??-prankCooldown
  let lastProgress=performance.now(),failures=0,lastSave=lastProgress
  let ack=0,rtt=0,timer,busy=false
  const interval=file?34:50
  async function sync(){
   if(closed||session!==s)return
   busy=true
   const start=performance.now()
   if(s.joined){
    // Never announce further ticks until a peer is connected. Once committed,
    // an input can only be scheduled after the end of the previous block.
    // Cover one delivery and the peer's next poll, with a margin for jitter.
    const ping=Math.max(rtt,s.other.latency||0)
    const lead=Math.min(30,Math.ceil((ping+Math.max(interval,ping)+28)*.03))
    const first=Math.max(s.through+1,s.tick+1)
    s.through=Math.min(maxTicks,Math.max(s.through,s.tick+lead,s.queued.length?first:0))
    for(const action of s.queued)s.inputs.push([first,...action])
    s.queued.length=0
   }
   const sent=s.inputs.length,allow=!!effects?.enabled(),prank=allow?s.prank:undefined
   let result
   try{result=await post('sync',{round:number,allow,prank,through:s.through,latency:Math.round(rtt),offset:ack,
    seen:s.other?.actions.length||0,actions:s.inputs.slice(ack)})}
   catch(e){
    if(closed||session!==s)return
    failures++
    if(e.status&&e.status<500&&!(e.status===404&&failures<=3))return failure(e.message)
   }
   if(closed||session!==s)return
   if(result){
    failures=0
    const elapsed=performance.now()-start
    rtt=Math.max(Math.min(500,elapsed),rtt*.9+Math.min(500,elapsed)*.1)
    ack=!result.delta?0:result.own?.actions.length??sent
    if(result.own){s.inputs=result.own.actions;s.through=result.own.through;s.time=s.through;s.recover=true}
    if(prank===s.prank||!allow)s.prank=undefined
    const other=result.other
    if(other){
     s.peerAllows=!!other.allow
     const event=other.prank
     if(event&&event.tick>seenPrank){
      seenPrank=event.tick
      if(s.joined&&!s.recover&&s.peerAllows&&effects?.enabled()&&Math.abs(s.tick-event.tick)<60)effects.receive(event.kind)
     }
    }
    if(other&&(!s.other||other.through>s.other.through)){
     if(s.other&&result.delta){
      s.other.actions.push(...other.actions)
      s.other.through=other.through
      s.other.latency=other.latency
     }else s.other=other
     lastProgress=performance.now()
     if(!s.joined){s.joined=true;joined(other.deck)}
    }
   }
   const now=performance.now()
   if(now-lastProgress>(s.joined?90000:300000))return failure('Время ожидания истекло')
   if(now-lastSave>30000){save();lastSave=now}
   busy=false
   const delay=failures?Math.min(2000,failures*350):!s.joined?200:
    s.queued.length||s.prank!=null||result?.resend||s.through===0?0:Math.max(0,interval-(now-start))
   if(!closed&&session===s)timer=setTimeout(sync,delay)
  }
  s.flush=()=>{
   if(!busy&&!failures){clearTimeout(timer);sync()}
  }
  sync()
 }
 function prank(kind){
  const s=session
  if(!s?.joined||s.recover||!s.effects?.enabled()||!s.peerAllows)return -1
  const remaining=s.lastPrank+prankCooldown-s.tick
  if(remaining>0)return Math.ceil(remaining/30)
  s.lastPrank=s.through
  s.prank=kind
  s.flush()
  return 0
 }
 function command(i,x=0,z=0,uid=0){
  if(!session?.joined||session.recover||session.queued.length>=6||session.through>=maxTicks||session.inputs.length+session.queued.length>=480)return false
  session.queued.push([i,Math.round(x*100),Math.round(z*100),uid])
  session.flush()
  return true
 }
 function advance(dt,apply,step){
  const s=session
  if(!s?.joined)return false
  if(!s.recover)s.time=Math.min(s.tick+4,s.time+dt*30)
  const limit=Math.min(Math.floor(s.time),s.through,s.other.through)
  const streams=side===1?[s.inputs,s.other.actions]:[s.other.actions,s.inputs]
  if(limit<=s.tick)s.idle+=dt
  else s.idle=0
  // During recovery the first frame fast-forwards to the most recent common
  // tick. Both clients use identical actor order, even for simultaneous plays.
  while(s.tick<limit&&s===session){
   s.tick++
   streams.forEach((actions,j)=>{
    while(actions[s.cursor[j]]?.[0]===s.tick){
     const [,i,x,z,uid]=actions[s.cursor[j]++]
     apply(j?-1:1,i,x/100,z/100,uid)
    }
   })
   step()
  }
  if(s.recover){s.recover=false;s.time=s.tick}
  return s.idle>.85
 }
 return {id,side,resume,arena:info.arena,deck:info.deck,round,command,advance,prank,
  get recovering(){return !!session?.recover},
  finish(){session=null;mark(null);clearGuest()},
  close(notify=true){closed=true;session=null;mark(null);if(notify){clearGuest();post('leave').catch(()=>{})}}}
}
