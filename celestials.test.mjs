import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,hz} from './battle.js'
import {roster,canCast} from './tactics.js'
import {rank,rarity} from './loot.js'
const deck=[48,47,1,2,3,4,5,6]
function arena(emit){
 return new Battle({left:deck,right:deck,emit})
}
const tick=(g,n)=>{for(let j=0;j<n;j++)g.step()}
test('both heroes are playable, angel costs exactly the initial six',()=>{
 assert.equal(rarity[rank[47]],'Легендарная')
 assert.equal(rarity[rank[48]],'Трансцендентная')
 assert.ok(canCast(47)&&canCast(48))
 const g=arena()
 assert(g.play(1,48,-3,2))
 assert.equal(g.teams[1].mana,0)
 assert(g.play(-1,47,3,2))
 assert.equal(g.teams[-1].mana,1)
})
test('coffee stacks per target, caps, wears off and replays identically',()=>{
 const g=arena(),a=g.spawn(1,47,{x:-1,z:2}),b=g.spawn(-1,30,{x:1,z:2})
 a.cd=b.cd=100
 b.speed=0
 for(let n=1;n<=6;n++){
  g.attack(a,b);a.cd=100;tick(g,14)
  assert.equal(b.coffee,Math.min(n,5))
 }
 const before=b.cd,restore=g.checkpoint()
 tick(g,30)
 assert(Math.abs(before-b.cd-.4)<1e-6)
 tick(g,60);assert.equal(b.coffee,0)
 restore();assert.equal(b.coffee,5)
 tick(g,90);assert.equal(b.coffee,0)
 g.ult(a);assert.equal(a.overdrive,4)
})
test('angel heals even far allies on attack but never heals buildings or enemies',()=>{
 const pulses=[],g=arena((type,t,n)=>{if(type==='heal')pulses.push(n)})
 const a=g.spawn(1,48,{x:-1,z:2}),ally=g.spawn(1,2,{x:-8,z:-2}),b=g.spawn(-1,30,{x:1,z:2})
 const tower=g.tower(1,0)
 for(const t of [a,ally,b,tower]){t.hp-=120;t.cd=100}
 g.attack(a,b);tick(g,5)
 assert.deepEqual(pulses,[95,95])
 for(const t of [a,ally])assert.equal(t.hp,t.maxhp-25)
 for(const t of [tower,b])assert.equal(t.hp,t.maxhp-120)
})
test('veil invalidates tower lock, dodges projectiles and execution, then expires',()=>{
 const g=arena(),tower=g.tower(-1,0)
 const a=g.spawn(1,48,{x:tower.x-1,z:tower.z})
 tower.target=a;assert.equal(g.target(tower),a)
 g.attack(tower,a);tick(g,3)
 a.q=100
 assert(g.play(1,48,0,0,a.uid))
 assert(!g.target(tower));assert(!g.foes(tower).includes(a))
 g.damage(tower,a,9999,true)
 g.spell(-1,44,a.x,a.z,roster[44])
 tick(g,4*hz-1)
 assert.equal(a.hp,a.maxhp);assert(a.veil)
 assert(tower.hp<tower.maxhp)
 tick(g,1);assert.equal(a.veil,0)
 g.damage(tower,a,10);assert.equal(a.hp,a.maxhp-10)
})
