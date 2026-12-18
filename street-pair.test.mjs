import assert from 'node:assert/strict'
import test from 'node:test'
import {roster} from './tactics.js'
import {Battle,hz} from './battle.js'
import {starter,treasury} from './loot.js'
import {draftPairs} from './bot.js'
const deck=[39,40,...starter.slice(2)]
const run=(g,n)=>{for(let i=0;i<n;i++)g.step()}

test('both street cards are initially owned, draftable and playable together',()=>{
 const bank=treasury(roster)
 const draft=draftPairs(()=>.999).flat()
 for(const id of [39,40]){
  assert(bank.place(id,id-39))
  assert(draft.includes(id))
 }
 assert.equal(new Set(draft).size,16)
 const g=new Battle({left:bank.deck,right:starter})
 assert(g.play(1,39,-3,1.87))
 assert(g.play(1,40,-4,1.87))
 assert.equal(g.teams[1].mana,0)
})
test('a spill stays on the ground, catches late arrivals and survives rollback',()=>{
 const g=new Battle({left:deck,right:starter})
 const drunk=g.spawn(1,39,{x:-2,z:1.87})
 const hit=g.spawn(-1,11,{x:-1.1,z:1.87})
 const late=g.spawn(-1,11,{x:5,z:1.87})
 const ally=g.spawn(1,11,{x:-1,z:1.12})
 const air=g.spawn(-1,37,{x:-1,z:2})
 const building=g.spawn(-1,18,{x:-1,z:2.6})
 for(const a of g.all){a.speed=0;a.cd=30}
 g.attack(drunk,hit)
 run(g,8)
 assert.equal(g.spills.length,1)
 const zone=g.spills[0]
 assert(hit.slow>0)
 for(const a of [late,ally,air,building])assert.equal(a.slow,0)
 const restore=g.checkpoint()
 const replay=()=>{
  g.death(drunk)
  late.x=zone.x;late.z=zone.z
  run(g,2)
  assert(late.slow>0)
  assert.equal(late.hp,late.maxhp)
  run(g,2*hz)
  assert.equal(g.spills.length,0)
  assert.equal(late.slow,0)
  return [late.cd,hit.hp,late.hp,g.elapsed]
 }
 const expected=replay()
 restore()
 assert.equal(g.spills.length,1)
 assert.deepEqual(replay(),expected)
})

test('the injector cycles through boost, fatigue and normal speed after deployment',()=>{
 const g=new Battle({left:deck,right:starter})
 assert(g.play(1,40,-4,-2.6))
 const unit=g.all.at(-1)
 unit.cd=30;unit.speed=0
 while(unit.deploy)g.step()
 const restore=g.checkpoint()
 const check=(n,rate)=>{
  const before=unit.cd
  run(g,n)
  assert(Math.abs(before-unit.cd-n*rate/hz)<1e-8)
 }
 check(3*hz,1.5)
 check(2*hz,.5)
 check(2*hz,1)
 check(hz,1.5)
 restore()
 check(hz,1.5)
})

test('whining weakens only enemy troops in earshot and wears off',()=>{
 const bank=treasury(roster)
 assert(bank.place(41,0))
 assert(draftPairs(()=>.999).flat().includes(41))
 const g=new Battle({left:bank.deck,right:starter})
 const cry=g.spawn(1,41,{x:-2,z:-2.6})
 const opponent=g.spawn(-1,11,{x:-.5,z:-2.6})
 const ally=g.spawn(1,11,{x:-3,z:-2.6})
 const flyer=g.spawn(-1,37,{x:-1,z:-1.1})
 const outside=g.spawn(-1,11,{x:3,z:1.87})
 const building=g.spawn(-1,18,{x:-1,z:-3.4})
 for(const a of g.all){a.speed=0;a.cd=10}
 g.attack(cry,opponent)
 run(g,6)
 assert(flyer.sad>0)
 for(const a of [outside,building,ally,cry])assert(!a.sad)
 g.damage(opponent,ally,100)
 assert.equal(ally.maxhp-ally.hp,75)
 g.damage(opponent,ally,100,true)
 assert.equal(ally.maxhp-ally.hp,175)
 run(g,2*hz)
 g.damage(opponent,ally,100)
 assert.equal(ally.maxhp-ally.hp,275)
})
