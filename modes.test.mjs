import test from 'node:test'
import assert from 'node:assert/strict'
import {roomRequest,protocol,memoryCache} from './rooms.js'
import {asRoomId,inviteLink} from './duel.js'
import {Battle} from './battle.js'
const deck=[11,19,3,15,7,21,16,10]
function lobby(){
 const cache=memoryCache()
 let id
 return async (n,op,extra={})=>{
  const res=await roomRequest(cache,{protocol,token:String(n).repeat(32),id,op,deck,round:0,...extra})
  if(op==='create')id=res.body.id
  return res
 }
}
test('invites survive link tracking, legacy hashes and copy/paste',t=>{
 globalThis.location={href:'https://example.org/play?duel=ffffffff00&from=old#duel=abcdef1234'}
 t.after(()=>delete globalThis.location)
 assert.equal(inviteLink('0123456789'),'https://example.org/play?duel=0123456789')
 for(const input of [' AABBCC1122 ','https://example.org/?duel=AABBCC1122&utm=a','https://example.org/#duel=aabbcc1122','https://example.org/#duel=AABBCC1122?from=tg'])assert.equal(asRoomId(input),'aabbcc1122')
 for(const input of ['01234567890','https://evil.org/?x=0123456789','?duel=0123456789f'])assert.equal(asRoomId(input),undefined)
})
test('team rooms assign four unique seats on concurrent join and withhold start until all four sync',async()=>{
 const send=lobby()
 const host=await send(1,'create',{mode:'teams'})
 const guests=await Promise.all([2,3,4].map(i=>send(i,'join')))
 assert.deepEqual([host,...guests].map(r=>r.body.seat),[1,2,-1,-2])
 assert.equal((await send(5,'join')).status,409)
 assert.equal((await send(3,'resume')).body.seat,-1)
 for(let n=1;n<=4;n++){
  const res=await send(n,'sync',{through:0,actions:[]})
  assert.equal(res.body.ready,n===4)
 }
 assert.equal((await send(2,'sync',{through:3,actions:[[2,11,-300,0,0]]})).status,200)
 const result=await send(4,'sync',{through:3,actions:[]})
 assert.deepEqual(result.body.peers[2].actions,[[2,11,-300,0,0]])
 assert.equal((await send(3,'leave')).status,200)
 assert.equal((await send(4,'resume')).status,410)
})
test('draft gives each player four picks and four discards and freezes the decks on resume',async()=>{
 const send=lobby()
 const a=(await send(1,'create',{mode:'draft'})).body
 const b=(await send(2,'join')).body
 assert.equal(a.pairs.length,4)
 assert.equal(new Set([...a.pairs,...b.pairs].flat()).size,16)
 assert.equal((await send(1,'sync',{through:0,actions:[]})).status,409)
 assert.equal((await send(1,'pick',{picks:[2,1,0,0]})).status,400)
 const picks=[0,1,0,1]
 assert.equal((await send(1,'pick',{picks})).body.ready,false)
 assert.equal((await send(1,'pick',{picks:[1,1,1,1]})).status,409)
 const done=await send(2,'pick',{picks})
 assert.equal(done.body.ready,true)
 const left=(await send(1,'resume')).body.deck,right=done.body.deck
 assert.equal(new Set([...left,...right]).size,16)
 for(let i=0;i<4;i++){
  assert(left.includes(a.pairs[i][picks[i]]))
  assert(right.includes(a.pairs[i][1-picks[i]]))
  assert(right.includes(b.pairs[i][picks[i]]))
  assert(left.includes(b.pairs[i][1-picks[i]]))
 }
})
test('allies share towers but spend only their own mana and cast only their own units',()=>{
 const g=new Battle({left:deck,right:deck,partners:[deck,deck]})
 assert(g.play(2,11,-2.5,-2.6))
 const unit=g.all.at(-1)
 assert.equal(unit.side,1)
 assert.equal(unit.owner,2)
 assert.equal(g.teams[1].mana,6)
 assert.equal(g.teams[2].mana,2)
 assert.equal(g.hand(1)[0],11)
 assert.notEqual(g.hand(2)[0],11)
 unit.deploy=0;unit.q=100
 assert(!g.play(1,11,0,0,unit.uid))
 assert(g.play(2,11,0,0,unit.uid))
 g.step()
 assert(g.teams[2].mana>2)
 assert.equal(g.teams[1].lock,0)
 assert(g.play(-2,11,2.5,-2.6))
 assert.equal(g.all.at(-1).side,-1)
 assert.equal(g.buildings.length,6)
})

test('a missing seat read cannot evict an active player or admit an extra guest',async()=>{
 const data=memoryCache()
 let miss=false
 const cache={...data,get(k){
  if(miss&&k.endsWith(':p-1')){miss=false;return null}
  return data.get(k)
 }}
 const send=(n,op,extra={})=>roomRequest(cache,{op,protocol,deck,round:0,token:String(n).repeat(32),...extra})
 const {body:{id}}=await send(1,'create')
 await send(2,'join',{id})
 miss=true
 assert.equal((await send(2,'sync',{id,through:0,actions:[]})).status,200)
 miss=true
 assert.equal((await send(3,'join',{id})).status,409)
 assert.equal((await send(2,'resume',{id})).body.side,-1)
})

test('three independent players must all join and a fourth is rejected',async()=>{
 const send=lobby()
 const host=await send(1,'create',{mode:'trio'})
 assert.equal(host.body.mode,'trio')
 const entrants=await Promise.all([send(2,'join'),send(3,'join')])
 assert.deepEqual(entrants.map(r=>r.body.seat),[-1,2])
 assert.equal((await send(4,'join')).status,409)
 for(let n=1;n<=3;n++){
  const res=await send(n,'sync',{mode:'trio',through:2,actions:[]})
  assert.equal(res.body.ready,n===3)
 }
})

test('trio enables targeting both rivals, elimination, rewind and timeout',()=>{
 const g=new Battle({left:deck,right:deck,third:deck})
 assert(!g.play(2,11,-3,1))
 assert(g.play(2,11,0,-1.7))
 const gold=g.all.at(-1)
 assert.equal(gold.side,2)
 assert.equal(g.teams[2].mana,2)
 assert.equal(g.teams[1].mana,6)
 assert.equal(g.foes(gold).length,2)
 g.step()
 const restore=g.checkpoint()
 g.damage(g.tower(1),g.tower(2),5000)
 g.step()
 assert.equal(g.result,null);assert.equal(gold.hp,0)
 assert(!g.play(2,15,-3,1))
 g.damage(g.tower(1),g.tower(-1),5000)
 g.step()
 assert.equal(g.result.winner,1)
 restore()
 assert(!g.tower(2).outAt);assert(gold.hp>0)
 g.tower(1).hp-=5;g.tower(-1).hp-=50
 g.elapsed=180*30-1;g.step()
 assert.equal(g.result.winner,2)
 restore()
 g.elapsed=180*30-1;g.step()
 assert.equal(g.result.winner,0)
})
test('double elixir is shared, constant in overtime and independent of bomb rush',async()=>{
 const call=lobby()
 assert.equal((await call(1,'create',{mode:'double'})).body.mode,'double')
 assert.equal((await call(2,'join')).body.mode,'double')
 const game=new Battle({left:deck,right:deck,double:true})
 assert.equal(game.rush,false)
 assert.equal(game.energyRate(),.92)
 game.clock=55
 assert.equal(game.energyRate(),.92)
 game.overtime=true
 assert.equal(game.energyRate(),.92)
})
