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
  assert.equal(first.filter(m=>m.bye).length,n===6?0:2*first.length-n)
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
async function win(call,m,side=1,losses=0){
 for(let round=0;round<losses+3;round++){
  for(const p of m.pair)await call(p,'report',{match:m.id,round,side:round<losses?-side:side})
 }
}
test('four players: bronze is playable after the final',async()=>{
 const {view,call}=await room(4),semis=view.rounds[0]
 await Promise.all(semis.map(m=>win(call,m)))
 const [gold,bronze]=(await call(0,'poll')).body.rounds[1]
 assert.deepEqual(gold.pair,semis.map(m=>m.pair[0]))
 assert.deepEqual(bronze.pair,semis.map(m=>m.pair[1]))
 await win(call,gold)
 const player=(await call(bronze.pair[0],'poll')).body
 assert.equal(player.current,bronze.id)
 assert.equal(player.complete,false)
 await win(call,bronze,-1)
 const end=(await call(0,'poll')).body
 assert.ok(end.complete)
 assert.equal(end.rounds[1][1].winner,bronze.pair[1])
 assert.equal(end.champion,gold.pair[0])
})
test('six players: separate round robins, tiebreak and crossover semifinals',async()=>{
 const {view,call}=await room(6)
 const [a,b]=view.tables.map(t=>t.map(row=>row.player))
 assert.equal(new Set([...a,...b]).size,6)
 assert.equal((await call(a[2],'poll')).body.current,undefined)
 for(let r=0;r<3;r++)await win(call,view.rounds[r][0],1,[0,1,2][r])
 assert.equal((await call(a[0],'poll')).body.groupDone,false)
 for(let r=0;r<3;r++)await win(call,view.rounds[r][1],r===2?-1:1)
 const v=(await call(b[2],'poll')).body
 assert.equal(v.out,true)
 assert.deepEqual(v.tables[0].map(row=>row.wins),[1,1,1])
 assert.deepEqual(v.tables[1].map(row=>row.wins),[2,1,0])
 assert.deepEqual(v.rounds[3].map(m=>m.pair),[[a[0],b[1]],[b[0],a[2]]])
 for(const m of v.rounds[3])await win(call,m)
 const final=(await call(0,'poll')).body.rounds[4][0]
 assert.deepEqual(final.pair,[a[0],b[0]])
 await win(call,final)
 assert.equal((await call(0,'poll')).body.champion,a[0])
})
test('a stale lobby snapshot cannot start a smaller tournament',async()=>{
 const cache=memoryCache()
 const post=(i,action,extra={})=>roomRequest(cache,{protocol,op:'cup',action,token:String(i).repeat(32),name:'QA'+i,deck:[0,1,2,3,4,5,6,7],...extra})
 const {body:{id}}=await post(1,'create')
 await post(2,'join',{id})
 await post(3,'join',{id})
 assert.equal((await post(1,'start',{id,roster:['QA1','QA2']})).status,409)
 assert.equal((await post(1,'poll',{id})).body.players.length,3)
})
test('only the creator selects elixir speed and both duel seats inherit it',async()=>{
 for(const mode of ['duel','double']){
  const cache=memoryCache()
  const call=(i,action,extra={})=>roomRequest(cache,{protocol,op:'cup',action,token:String(i).repeat(32),name:'QA'+i,deck:[46,1,2,3,4,5,6,7],...extra})
  const {body:{id}}=await call(1,'create',{mode})
  assert.equal((await call(2,'join',{id,mode:mode==='duel'?'double':'duel'})).body.mode,mode)
  const {current:match}= (await call(1,'start',{id})).body
  for(const seat of [1,2]){
   const {resume}=(await call(seat,'enter',{id,match,round:0})).body
   const info=(await roomRequest(cache,{protocol,op:'resume',...resume})).body
   assert.equal(info.mode,mode)
   assert.equal(info.deck[0],46)
  }
 }
})
