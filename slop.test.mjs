import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle} from './battle.js'
import {treasury,starter} from './loot.js'
import {roster} from './tactics.js'
import {draftPairs} from './bot.js'
test('Slop splits once, credits the teammate and survives rollback',()=>{
 const bank=treasury(roster)
 assert(bank.place(33,0))
 assert(draftPairs(()=>.999).flat().includes(33))
 const g=new Battle({left:starter,right:starter,partners:[bank.deck,starter]})
 assert(g.play(2,33,-3,-2.6))
 const big=g.all.at(-1)
 const restore=g.checkpoint()
 const run=()=>{
  g.death(big)
  const small=g.all.filter(a=>a.i===33&&a.hp)
  assert.equal(small.length,2)
  assert.notEqual(small[0].z,small[1].z)
  for(const a of small){
   assert.equal(a.owner,2)
   assert.equal(a.hp,185)
   assert.equal(a.dmg,54)
   g.death(a)
  }
  assert.equal(g.teams[2].mana,3)
  assert(!g.all.some(a=>a.i===33&&a.hp))
  return small.map(a=>a.uid)
 }
 const ids=run()
 restore()
 assert.deepEqual(run(),ids)
})
