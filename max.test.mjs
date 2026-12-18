import test from 'node:test'
import assert from 'node:assert/strict'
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
