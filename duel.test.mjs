import test from 'node:test'
import assert from 'node:assert/strict'
import {connectDuel} from './duel.js'
import {memoryCache,roomRequest,protocol} from './rooms.js'

const deck=[0,1,2,3,4,5,6,7]
test('sync retries preserve committed actions and resume returns the complete stream',async()=>{
 const cache=memoryCache(),token='a'.repeat(32)
 const request=values=>roomRequest(cache,{token,protocol,round:0,deck,...values})
 const {body:{id}}=await request({op:'create'})
 const sync=(through,offset,actions)=>request({op:'sync',id,through,offset,actions})
 const a=[2,1,0,0,0],b=[5,2,0,0,0]
 assert.equal((await sync(3,0,[a])).status,200)
 assert.equal((await sync(5,1,[b])).status,200)
 assert.equal((await sync(6,1,[b])).status,200)
 assert.equal((await sync(7,1,[[5,3,0,0,0]])).status,409)
 assert.equal((await sync(7,2,[[6,3,0,0,0]])).status,409)
 assert.deepEqual((await request({op:'resume',id})).body.own.actions,[a,b])
})

for(const delays of [[4,4],[80,80],[10,160]])test('two clients, RTT '+delays+' ms',async t=>{
 const cache=memoryCache(),tasks=new Map(),peers=new Map()
 let now=0,bytes=0,seq=0
 const schedule=(fn,ms)=>{tasks.set(++seq,{fn,at:now+ms});return seq}
 const wait=ms=>new Promise(resolve=>schedule(resolve,ms))
 const replace=(key,value)=>{
  const desc=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{value,configurable:true})
  t.after(()=>desc?Object.defineProperty(globalThis,key,desc):delete globalThis[key])
 }
 replace('location',{protocol:'https:'})
 replace('performance',{now:()=>now})
 replace('setTimeout',schedule)
 replace('clearTimeout',id=>tasks.delete(id))
 replace('fetch',async(url,{body})=>{
  const data=JSON.parse(body),sync=data.op==='sync'
  if(!peers.has(data.token))peers.set(data.token,delays[peers.size]/2)
  const delay=peers.get(data.token)
  if(sync)await wait(delay)
  const reply=await roomRequest(cache,data)
  const json=JSON.stringify(reply.body)
  if(sync){bytes+=body.length+json.length;await wait(delay)}
  return {status:reply.status,headers:{get:()=>'application/json'},json:()=>JSON.parse(json)}
 })
 const host=await connectDuel(null,0,deck),guest=await connectDuel(host.id,0,deck)
 const logs=[[],[]],ticks=[0,0],latencies=[]
 let joined=0
 const received=[[],[]]
 for(const [j,client] of [host,guest].entries())client.round(0,()=>joined++,assert.fail,[0,0],{
  enabled:()=>j===0||now>1500,receive:kind=>received[j].push(kind)
 })
 for(let frame=1;frame<=1200;frame++){
  const end=frame*1000/60
  while(true){
   const next=[...tasks].sort((a,b)=>a[1].at-b[1].at)[0]
   if(!next||next[1].at>end)break
   tasks.delete(next[0]);now=next[1].at;next[1].fn()
   await new Promise(resolve=>setImmediate(resolve))
  }
  now=end
  if(frame===60)assert.equal(host.prank(3),-1)
  if(frame===180)assert.equal(host.prank(0),0)
  if(frame===181)assert(host.prank(2)>0)
  if(frame===990)assert.equal(host.prank(5),0)
  for(const [j,client] of [host,guest].entries()){
   if(frame>=120&&frame<=1080&&frame%30===0)assert(client.command(j,frame/200))
   client.advance(1/60,(side,i,x)=>{
    logs[j].push([ticks[j],side,i,x])
    if(i===j)latencies.push(now-x*200*1000/60)
   },()=>ticks[j]++)
  }
 }
 host.close(false);guest.close(false)
 assert.equal(joined,2)
 assert.deepEqual(received,[[],[0,5]])
 assert.deepEqual(logs[0],logs[1])
 assert.equal(logs[0].length,66)
 latencies.sort((a,b)=>a-b)
 t.diagnostic(JSON.stringify({ticks,medianMs:Math.round(latencies[33]),p95Ms:Math.round(latencies[62]),bytes}))
 assert(Math.min(...ticks)>550)
 assert(latencies[62]<Math.max(...delays)*2.5+140)
})

test('guest can retry a lost join and reopen the room in a fresh tab',async t=>{
 const cache=memoryCache(),store=new Map()
 globalThis.location={protocol:'https:'}
 globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
 const original=globalThis.fetch
 t.after(()=>{globalThis.fetch=original;delete globalThis.location;delete globalThis.localStorage})
 let drop=true
 globalThis.fetch=async(url,{body})=>{
  const data=JSON.parse(body),reply=await roomRequest(cache,data)
  if(data.op==='join'&&drop){drop=false;throw Error('lost response')}
  return {status:reply.status,headers:{get:()=>'application/json'},json:()=>reply.body}
 }
 const host=await connectDuel('',0,deck)
 await assert.rejects(connectDuel(host.id,0,deck),/lost response/)
 const guest=await connectDuel(host.id,0,deck)
 assert.equal(guest.side,-1)
 guest.round(2,()=>{},assert.fail,[1,1])
 await new Promise(resolve=>setImmediate(resolve))
 guest.close(false)
 const back=await connectDuel(host.id,0,deck)
 assert.equal(back.side,-1)
 assert.equal(back.resume.round,2)
 assert.deepEqual(back.resume.points,[1,1])
 const stranger=await roomRequest(cache,{id:host.id,op:'join',token:'b'.repeat(32),protocol,deck,round:0})
 assert.equal(stranger.status,409)
 back.close(false);host.close(false)
})
