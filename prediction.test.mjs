import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle} from './battle.js'
import {connectDuel} from './duel.js'
import {memoryCache,roomRequest} from './rooms.js'

const deck=[11,19,3,15,7,21,16,10]
const state=g=>({
 tick:g.tick,elapsed:g.elapsed,clock:g.clock,stop:g.stop?.ticks,result:g.result,
 journal:g.journal.slice(),teams:structuredClone(g.teams),serial:g.serial,
 actors:g.all.map(a=>({...a,target:a.target?.uid})),events:g.events.map(e=>e.at)
})

test('rewind restores projectile targets, delayed spells, deaths and card rotation in place',()=>{
 const g=new Battle({left:deck,right:deck})
 const a=g.spawn(1,3,{x:-1.8,z:1.87}),b=g.spawn(-1,11,{x:1.8,z:1.87})
 g.attack(a,b)
 g.play(1,15,1.8,1.87)
 const before=state(g)
 const restore=g.checkpoint()
 const run=()=>{
  g.play(-1,19,2.5,1.87)
  for(let i=0;i<95;i++)g.step()
  return state(g)
 }
 const expected=run()
 g.death(b)
 restore()
 assert.deepEqual(state(g),before)
 assert.equal(g.all.at(-1),b)
 assert.deepEqual(run(),expected)
})

for(const count of [2,3,4])test(count+' players keep moving and converge after delayed casts and a lost sync',async t=>{
 const cache=memoryCache(),tasks=new Map()
 let time=0,id=0,lost=false
 for(const [key,value] of Object.entries({
  location:{protocol:'https:'},performance:{now:()=>time},
  setTimeout:(fn,ms)=>{tasks.set(++id,{fn,at:time+ms});return id},
  clearTimeout:k=>tasks.delete(k),
  fetch:async(url,{body})=>{
   const data=JSON.parse(body),sync=data.op==='sync'
   const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
   if(sync)await wait(140)
   const reply=await roomRequest(cache,data)
   if(sync){
    await wait(time>3800&&time<4300?850:160)
    if(!lost&&data.actions.length){lost=true;throw Error('dropped reply')}
   }
   return {status:reply.status,headers:{get:()=>'application/json'},json:()=>structuredClone(reply.body)}
  }
 })){
  const old=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{value,configurable:true})
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key])
 }
 t.mock.method(Date,'now',()=>time)
 const host=await connectDuel('',0,deck,null,count===4?'teams':count===3?'trio':'duel')
 const clients=[host]
 while(clients.length<count)clients.push(await connectDuel(host.id,0,deck))
 const games=clients.map(()=>new Battle({left:deck,right:deck,third:count===3?deck:null,partners:count===4?[deck,deck]:null}))
 let joined=0,corrections=0,maxGap=0
 const last=games.map(()=>0)
 clients.forEach((client,j)=>client.round(0,()=>joined++,assert.fail,[0,0],()=>{},()=>games[j].checkpoint()))
 for(let frame=1;frame<=600;frame++){
  const end=frame*1000/60
  for(;;){
   const next=Array.from(tasks).sort((a,b)=>a[1].at-b[1].at)[0]
   if(!next||next[1].at>end)break
   tasks.delete(next[0]);time=next[1].at;next[1].fn()
   await new Promise(resolve=>setImmediate(resolve))
  }
  time=end
  for(const [j,client] of clients.entries()){
   const game=games[j],prior=game.tick
   if(frame===120){
    const [x,z]=count!==3?[-2.5*client.side,-2.6]:client.seat===2?[0,-1.7]:[-3*client.side,1]
    assert(client.command(11,x,z))
   }
   if(frame===245)assert(client.command(15,0,-2.6))
   client.advance(1/60,(...args)=>game.play(...args),()=>game.step(),()=>corrections++)
   if(prior!==game.tick){
    if(frame>95)maxGap=Math.max(maxGap,time-last[j])
    last[j]=time
   }
   if(frame===124||frame===249)assert(!game.hand(client.seat).includes(frame===124?11:15),'local card took over 67 ms')
  }
 }
 clients.forEach(client=>client.close(false))
 assert.equal(joined,count)
 assert(lost)
 assert(corrections>0)
 assert(maxGap<=51,'simulation stalled for '+maxGap+' ms')
 assert.equal(games[0].journal.length,2*count)
 for(const game of games)assert.deepEqual(state(game),state(games[0]))
})

test('the first play stays queued when the other players are still loading',async t=>{
 const cache=memoryCache(),tasks=[]
 let time=0
 t.mock.method(Date,'now',()=>time)
 for(const [key,value] of Object.entries({
  location:{protocol:'https:'},performance:{now:()=>time},
  setTimeout:fn=>{tasks.push(fn);return fn},
  clearTimeout:fn=>{const i=tasks.indexOf(fn);if(i!==-1)tasks.splice(i,1)},
  fetch:async(url,{body})=>{
   const reply=await roomRequest(cache,JSON.parse(body))
   return {status:reply.status,headers:{get:()=>'application/json'},json:()=>reply.body}
  }
 })){
  const old=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{value,configurable:true})
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key])
 }
 const a=await connectDuel('',0,deck),b=await connectDuel(a.id,0,deck)
 const poll=async()=>{await Promise.all(tasks.splice(0).map(fn=>fn()))}
 const game=new Battle({left:deck,right:deck})
 for(const c of [a,b])c.round(0,()=>{},assert.fail,[0,0],()=>{},()=>game.checkpoint())
 await new Promise(resolve=>setImmediate(resolve))
 await poll()
 time=4000
 await poll()
 const advance=()=>a.advance(1/30,(...args)=>game.play(...args),()=>game.step())
 for(let j=0;j<3;j++)advance()
 assert.equal(game.tick,90)
 assert(a.command(11,-2.5,-2.6))
 await new Promise(resolve=>setImmediate(resolve))
 await poll()
 advance()
 assert.equal(game.journal.length,1)
 a.close(false);b.close(false)
})
