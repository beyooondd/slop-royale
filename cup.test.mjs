import test from 'node:test'
import assert from 'node:assert/strict'
import {memoryCache,protocol,roomRequest,randomId} from './rooms.js'

async function room(n){
 const cache=memoryCache(),tokens=Array.from({length:9},()=>randomId(16))
 let id
 const call=(i,action,extra={})=>roomRequest(cache,{protocol,id,op:'cup',action,token:tokens[i],
  name:'Игрок '+i,deck:[0,1,2,3,4,5,6,7],...extra})
 id=(await call(0,'create')).body.id
 const joins=await Promise.all(tokens.slice(1,n).map((_,i)=>call(i+1,'join')))
 assert.ok(joins.every(r=>r.status===200))
 assert.equal((await call(1,'start')).status,409)
 const view=(await call(0,'start')).body
 return {call,cache,view,tokens}
}
test('four independent series, semifinals and champion',async()=>{
 const {view,call,cache,tokens}=await room(8)
 assert.equal((await call(8,'join')).status,409)
 assert.deepEqual(view.rounds.map(r=>r.length),[4,2,1])
 assert.equal(new Set(view.rounds[0].flatMap(m=>m.pair)).size,8)
 assert.ok(tokens.every(t=>!JSON.stringify(view).includes(t)))
 for(let stage=0;stage<3;stage++){
  const games=(await call(0,'poll')).body.rounds[stage]
  await Promise.all(games.map(async m=>{
   const [a,b]=m.pair
   const args={round:0,match:m.id,side:-1}
   const {resume}= (await call(b,'enter',args)).body
   assert.equal((await roomRequest(cache,{protocol,op:'resume',...resume})).body.seat,-1)
   await call(a,'report',args)
   assert.ok((await call(a,'report',args)).body.confirming)
   for(let round=0;round<3;round++){
    await call(a,'report',{...args,round})
    const after=(await call(b,'report',{...args,round})).body
    const game=after.rounds.flat().find(x=>x.id===m.id)
    assert.deepEqual(game.score,[0,round+1])
    if(round===2)assert.equal(game.winner,b)
   }
  }))
 }
 assert.equal((await call(0,'poll')).body.champion,view.rounds[0][3].pair[1])
})
test('fair byes, automatic pass on withdrawal, and no unassigned entry',async()=>{
 for(let n=2;n<=8;n++){
  const {call,view}=await room(n)
  const first=view.rounds[0]
  assert.equal(first.filter(m=>m.bye).length,2*first.length-n)
  const [a,b]=first[0].pair
  if(n>2)assert.equal((await call(first[1].pair[0],'enter',{match:first[0].id,round:0})).body.resume,undefined)
  await call(a,'leave')
  assert.equal((await call(b,'poll')).body.rounds[0][0].winner,b)
 }
})
test('disconnect, draw and conflicting results',async()=>{
 const {view,call,cache}=await room(2)
 const {id:match,pair:[a,b]}=view.rounds[0][0]
 for(let round=0;round<2;round++){
  await call(a,'report',{round,match,side:round})
  const m=(await call(b,'report',{round,match,side:-round})).body.rounds[0][0]
  assert.deepEqual(m.score,[0,0]);assert.equal(m.round,round+1)
 }
 cache.set('cup:'+view.id+':seen:'+b,Date.now()-121000,{ttl:7200})
 assert.equal((await call(a,'poll')).body.champion,a)
})
test('no-show after opponent enters the arena',async()=>{
 const {view,call,cache}=await room(2)
 const {id:match,pair:[a,b]}=view.rounds[0][0]
 await call(a,'enter',{match,round:0})
 cache.set(match+':ready:0:0',Date.now()-121000,{ttl:7200})
 assert.equal((await call(b,'poll')).body.champion,a)
})
