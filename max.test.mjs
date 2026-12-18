import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {opponent} from './optimize.js'
import {Battle} from './battle.js'
import {treasury,starter} from './loot.js'
import {roster,canHitAir} from './tactics.js'
import {draftPairs} from './bot.js'

test('MAX briefly interrupts every third hit against a flying unit, never the clock or towers',()=>{
 const bank=treasury(roster)
 assert(bank.place(37,0))
 assert(canHitAir(37))
 assert(draftPairs(()=>.999).flat().includes(37))
 const g=new Battle({left:bank.deck,right:starter})
 assert(g.play(1,37,-3,-2.6))
 const max=g.all.at(-1)
 assert(max.flying)
 max.deploy=0
 const target=g.spawn(-1,37,{x:-1.8,z:-2.6})
 const shoot=b=>{
  for(const t of g.all)t.cd=50
  g.attack(max,b)
  for(let j=0;j<16;j++)g.step()
 }
 shoot(target);shoot(target)
 assert.equal(target.stun,0)
 shoot(target)
 assert(target.stun>0)
 assert.equal(g.stop,null)
 assert.equal(g.elapsed,48)
 max.hits=5
 const tower=g.tower(-1,0)
 shoot(tower)
 assert.equal(tower.stun,0)
})

test('Mass outage interrupts nearby enemy troops once and restores the same state on replay',()=>{
 const events=[]
 const deck=[37,...starter.slice(1)]
 const g=new Battle({left:deck,right:starter,partners:[starter,starter],emit:type=>events.push(type)})
 assert(g.play(1,37,-3,-2.6))
 const hero=g.all.at(-1)
 hero.deploy=0;hero.q=100
 const allied=g.spawn(1,11,{x:-2,z:-2.6},roster[11],0,11,false,2)
 const ground=g.spawn(-1,11,{x:-1,z:-2.6})
 const flyer=g.spawn(-1,37,{x:.3,z:-2.6},roster[37],0,37,false,-2)
 const far=g.spawn(-1,11,{x:2,z:-2.6})
 const building=g.spawn(-1,18,{x:-2,z:-2.1})
 const tower=g.tower(-1,0)
 tower.x=-.5;tower.z=-2.6
 for(const a of g.all)a.cd=10
 g.attack(ground,hero)
 const restore=g.checkpoint()
 function cast(){
  events.length=0
  assert(g.play(1,37,0,0,hero.uid))
  assert.equal(hero.q,0)
  assert(!g.play(1,37,0,0,hero.uid))
  for(const a of [ground,flyer]){
   assert.equal(a.stun,1.2)
   assert.equal(a.hp,a.maxhp-160)
  }
  for(const a of [far,allied,building,tower]){
   assert.equal(a.stun,0)
   assert.equal(a.hp,a.maxhp)
  }
  assert.equal(events.filter(v=>v==='ult').length,1)
  for(let i=0;i<38;i++)g.step()
  assert.equal(ground.stun,0)
  assert.equal(hero.hp,hero.maxhp)
  assert.equal(g.elapsed,38)
  return [g.tick,g.clock,hero.q,ground.hp,flyer.hp,g.journal.slice(),events.slice()]
 }
 const first=cast()
 restore()
 assert.deepEqual(cast(),first)
})

test('an empty outage leaves the charge and the ability cooldown intact',()=>{
 const g=new Battle({left:[37,...starter.slice(1)],right:starter})
 const max=g.spawn(1,37,{x:5.4,z:-2.6})
 g.spawn(-1,18,{x:4,z:-2.6})
 max.q=100
 assert.equal(g.play(1,37,0,0,max.uid),false)
 assert.equal(max.q,100)
 assert.equal(g.teams[1].lock,0)
 assert.equal(g.journal.length,0)
})

test('rebooting one MAX keeps the original and the other opponent visible',()=>{
 const original=new Group(),face=new Group(),spinner=new Group()
 original.add(face,spinner)
 spinner.visible=false
 original.userData.pose=cast=>{face.visible=!cast;spinner.visible=cast}
 const a=opponent(original),b=opponent(original)
 a.userData.pose(true)
 b.userData.pose(false)
 const visibility=model=>model.children.map(o=>o.visible)
 assert.deepEqual(visibility(a),[false,true])
 assert.deepEqual(visibility(b),[true,false])
 assert.deepEqual(visibility(original),[true,false])
})
