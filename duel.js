export async function connectDuel(code,arena,deck){
 const token=crypto.randomUUID().replaceAll('-',''),side=code?-1:1
 let id=code,session=null,closed=false
 async function post(op,values={}){
  const res=await fetch('/api/duel',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(8000),body:JSON.stringify({id,token,op,...values})})
  const obj=await res.json()
  if(!res.ok)throw Object.assign(new Error(obj.error),{status:res.status})
  return obj
 }
 let info
 for(let attempt=0;attempt<2;attempt++){
  try{info=await post(code?'join':'create',{arena,deck});break}
  catch(e){
   if(attempt||e.status&&e.status!==404)throw e
   await new Promise(resolve=>setTimeout(resolve,560))
  }
 }
 id=info.id
 // Both players advance identical fixed ticks up to the last mutually
 // committed input. A late packet stalls play instead of losing a move.
 function round(number,joined,failure){
  const s=session={tick:0,round:number,through:0,inputs:[],queued:[],other:null,time:0,idle:0,joined:false}
  const began=performance.now()
  let lastProgress=began
  async function sync(){
   if(closed||session!==s)return
   if(s.joined){
    s.through=Math.min(14000,Math.max(s.through+(s.queued.length?1:0),Math.floor(s.time)+12))
    for(const action of s.queued)s.inputs.push([s.through,...action])
    s.queued.length=0
   }
   try{
    const {other}=await post('sync',{round:number,through:s.through,actions:s.inputs})
    if(closed||session!==s)return
    if(other&&(!s.other||other.through>s.other.through)){
     s.other=other;lastProgress=performance.now()
     if(!s.joined){s.joined=true;joined(other.deck)}
    }
   }catch(e){
    if(closed||session!==s)return
    if(e.status&&e.status<500&&performance.now()-began>4600)return failure(e.message)
   }
   if(performance.now()-lastProgress>(s.joined?65000:300000))return failure('Время ожидания истекло')
   if(!closed&&session===s)setTimeout(sync,s.joined?155:950)
  }
  sync()
 }
 function command(i,l=2,x=0){
  if(!session?.joined||session.queued.length>=6||session.inputs.length+session.queued.length>=480)return
  session.queued.push([i,l,Math.round(Math.abs(x)*100)])
 }
 function advance(dt,apply,step){
  const s=session
  if(!s?.joined)return false
  s.time=Math.min(s.tick+22,s.time+dt*30)
  const limit=Math.min(Math.floor(s.time),s.through,s.other.through)
  const streams=side===1?[s.inputs,s.other.actions]:[s.other.actions,s.inputs]
  if(limit<=s.tick)s.idle+=dt
  else s.idle=0
  while(s.tick<limit&&s===session){
   s.tick++
   streams.forEach((actions,j)=>{
    for(const [tick,i,l,x] of actions)if(tick===s.tick)apply(j?-1:1,i,l,x/100)
   })
   step(1/30)
  }
  return s.idle>.95
 }
 return {id,side,arena:info.arena,round,command,advance,
  finish(){session=null},
  close(notify=true){closed=true;session=null;if(notify)post('leave').catch(()=>{})}}
}
