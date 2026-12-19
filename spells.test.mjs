import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle} from './battle.js'
import {rank} from './loot.js'
import {instruments} from './music.js'
import {memoryCache,protocol,roomRequest} from './rooms.js'
const deck=[34,35,36,1,3,7,9,10]
function arena(){
 const g=new Battle({left:deck,right:deck})
 g.practice={freeze:true}
 g.teams[1].mana=10
 return g
}
function tick(g,n){for(let j=0;j<n;j++)g.step()}
test('Thunder strikes once after windup, hits air and has tower reduction',()=>{
 const g=arena(),b=g.tower(-1,0),u=g.spawn(-1,30,b),v=g.spawn(-1,21,b)
 assert.equal(rank[34],3)
 assert(g.play(1,34,b.x,b.z))
 tick(g,16);assert.equal(u.hp,u.maxhp)
 tick(g,4);assert.equal(u.hp,u.maxhp-1150);assert.equal(v.hp,0);assert.equal(b.hp,b.maxhp-345)
})
test('Freeze affects only enemies in range for three seconds',()=>{
 const g=arena(),b=g.tower(-1,0)
 g.practice=null
 assert(g.play(1,35,b.x,b.z))
 tick(g,3);assert(b.stun>2.95);assert.equal(g.tower(-1,1).stun,0)
 tick(g,91);assert.equal(b.stun,0)
})
test('Log pushes once, skips flyers, reproduces after rollback on either team',()=>{
 for(const s of [1,-1]){
  const g=arena();g.practice=null
  const p={x:s*2,z:-2.6},u=g.spawn(-s,30,p,undefined,5),v=g.spawn(-s,21,p,undefined,5)
  assert(g.play(s,36,-s*2,p.z))
  tick(g,6);const restore=g.checkpoint()
  for(let n=0;n<2;n++){
   tick(g,36);assert.equal(u.hp,u.maxhp-320);assert(s*u.x>3.5);assert.equal(v.hp,v.maxhp)
   restore()
  }
 }
})
test('Music bank samples are finite and bounded',()=>{
 const bank=instruments({createBuffer:(_,length)=>{const a=new Float32Array(length);return {getChannelData:()=>a}}})
 for(const b of bank)assert(b.getChannelData(0).every(v=>Math.abs(v)<1))
})
test('Friend invitation and acceptance keep private device keys out of mail',async()=>{
 const cache=memoryCache()
 const post=async(token,action,to,more)=>roomRequest(cache,{protocol,op:'social',action,token:token.repeat(32),name:'Тест',to,...more})
 const a=(await post('a','poll')).body.from,b=(await post('b','poll')).body.from
 assert.equal((await post('a','accept',b)).status,400)
 await post('a','add',b)
 const req=(await post('b','poll')).body.messages[0]
 assert.equal(req.from,a);assert(!('token' in req))
 await post('b','accept',a)
 assert.equal((await post('a','poll')).body.messages[0].action,'accept')
 await post('a','play',b,{id:'abcdefabcd',mode:'duel'})
 assert.equal((await post('b','poll')).body.messages.at(-1).id,'abcdefabcd')
})

test('Judgment executes only hostile troops in the circle at impact, through shields and wards',()=>{
 const cards=[44,...deck.slice(1)]
 const g=new Battle({left:cards,right:cards})
 const tower=g.tower(-1,0),{x,z}=tower
 for(const t of g.buildings)t.cd=99
 const spawn=(s,i,dx)=>g.spawn(s,i,{x:x+dx,z},undefined,10)
 const tank=spawn(-1,30,-1.6),air=spawn(-1,4,0),building=spawn(-1,18,1.43),friend=spawn(1,11,-2.25)
 tank.barrier=5000;tank.ward=4
 const escape=spawn(-1,21,-1),late=spawn(-1,21,-3.4)
 assert(!g.play(1,44,x,z))
 g.teams[1].mana=7
 assert(g.play(1,44,x,z));assert.equal(g.teams[1].mana,0)
 tick(g,14);assert(tank.hp);assert(air.hp)
 escape.x=x-3.4;late.x=x-1
 const restore=g.checkpoint()
 for(let n=0;n<2;n++){
  tick(g,6)
  for(const a of [tank,air,late])assert.equal(a.hp,0)
  for(const a of [tower,building,friend,escape])assert.equal(a.hp,a.maxhp)
  assert.equal(g.teams[1].stats[44].kills,3)
  restore()
 }
})
test('Graveyard summons ten separate melee skeletons, with correct ownership and reproducible positions',()=>{
 const cards=[45,...deck.slice(1)],g=new Battle({left:cards,right:cards})
 for(const a of g.buildings)a.cd=100
 assert(g.play(1,45,-4,-2));assert.equal(g.teams[1].mana,1)
 const units=()=>g.all.filter(u=>u.i===45)
 tick(g,30);assert.equal(units().length,2)
 const restore=g.checkpoint()
 const finish=()=>{
  tick(g,160);assert.equal(units().length,10)
  assert(units().every(u=>u.side===1&&u.owner===1&&!u.radius&&u.dmg===68))
  return units().map(u=>[u.x,u.z,u.uid])
 }
 const first=finish();restore();assert.deepEqual(finish(),first)
})
test('epic rocket spends eight and impacts only once at tick 36',()=>{
 const cards=[46,...deck.slice(1)]
 const g=new Battle({left:cards,right:cards}),b=g.tower(-1,0)
 g.practice={freeze:true}
 assert.equal(rank[46],2)
 assert(!g.play(1,46,b.x,b.z))
 g.teams[1].mana=8
 const big=g.spawn(-1,30,b),air=g.spawn(-1,21,b),outside=g.spawn(-1,30,{x:2,z:0})
 assert(g.play(1,46,b.x,b.z))
 assert.equal(g.teams[1].mana,0)
 tick(g,35);assert.equal(big.hp,big.maxhp)
 tick(g,1);assert.equal(big.hp,big.maxhp-1800)
 assert.equal(air.hp,0);assert.equal(outside.hp,outside.maxhp)
 tick(g,10);assert.equal(b.hp,b.maxhp-540)
})
