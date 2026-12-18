import {protocol,randomId,roomRequest,fileCache,maxTicks} from './rooms.js'
const bookmark='slop.duel.resume.'+protocol
export function previousDuel(){
 try{
  const info=JSON.parse(sessionStorage.getItem(bookmark))
  if(info&&Date.now()-info.time<1800000)return info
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
 const info=await post(resume?'resume':code?'join':'create',{arena,deck,round:resume?.round||0})
 id=info.id
 const side=info.side
 // The browser remembers the room secret only in this tab. After a reload we
 // reconstruct the state by replaying the committed streams from tick zero.
 function round(number,joined,failure,points=[0,0]){
  const save=()=>mark({id,token,round:number,points})
  save()
  const prev=number===resume?.round?info.own:null
  const s=session={tick:0,round:number,through:prev?.through||0,inputs:prev?.actions||[],queued:[],other:null,
   time:prev?.through||0,idle:0,joined:false,cursor:[0,0],recover:!!prev}
  let lastProgress=performance.now(),failures=0,lastSave=lastProgress
  async function sync(){
   if(closed||session!==s)return
   if(s.joined){
    // Never announce further ticks until a peer is connected. Once committed,
    // an input can only be scheduled after the end of the previous block.
    const next=Math.max(s.through+(s.queued.length?1:0),Math.floor(s.time)+(file?4:9))
    s.through=Math.min(maxTicks,next)
    for(const action of s.queued)s.inputs.push([s.through,...action])
    s.queued.length=0
   }
   let result
   try{result=await post('sync',{round:number,through:s.through,actions:s.inputs})}
   catch(e){
    if(closed||session!==s)return
    failures++
    if(e.status&&e.status<500&&!(e.status===404&&failures<=3))return failure(e.message)
   }
   if(closed||session!==s)return
   if(result){
    failures=0
    if(result.own){s.inputs=result.own.actions;s.through=result.own.through;s.time=s.through;s.recover=true}
    const other=result.other
    if(other&&(!s.other||other.through>s.other.through)){
     s.other=other;lastProgress=performance.now()
     if(!s.joined){s.joined=true;joined(other.deck)}
    }
   }
   const now=performance.now()
   if(now-lastProgress>(s.joined?90000:300000))return failure('Время ожидания истекло')
   if(now-lastSave>30000){save();lastSave=now}
   if(!closed&&session===s)setTimeout(sync,failures?Math.min(2000,failures*350):file?50:s.joined?105:450)
  }
  sync()
 }
 function command(i,x=0,z=0,uid=0){
  if(!session?.joined||session.recover||session.queued.length>=6||session.inputs.length+session.queued.length>=480)return false
  session.queued.push([i,Math.round(x*100),Math.round(z*100),uid])
  return true
 }
 function advance(dt,apply,step){
  const s=session
  if(!s?.joined)return false
  if(!s.recover)s.time=Math.min(s.tick+18,s.time+dt*30)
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
 return {id,side,arena:info.arena,deck:info.deck,round,command,advance,
  get recovering(){return !!session?.recover},
  finish(){session=null;mark(null)},
  close(notify=true){closed=true;session=null;mark(null);if(notify)post('leave').catch(()=>{})}}
}
