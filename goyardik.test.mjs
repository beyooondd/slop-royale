import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,hz} from './battle.js'
import {rank,rarity} from './loot.js'
const deck=[49,1,2,3,4,5,6,7]
const tick=(g,n)=>{for(let j=0;j<n;j++)g.step()}
test('Goyardik redirects enemy units for four seconds; rollback restores regular targeting',()=>{
 const g=new Battle({left:deck,right:deck})
 assert.equal(rarity[rank[49]],'Легендарная')
 assert(g.play(1,49,-2,2))
 const caster=g.all.at(-1),a=g.spawn(-1,2,{x:.9,z:2}),b=g.spawn(-1,2,{x:1.5,z:2})
 caster.deploy=0;caster.q=100;caster.cd=30
 const restore=g.checkpoint()
 function run(){
  assert(g.play(1,49,0,0,caster.uid))
  assert.equal(g.target(a),b);assert.equal(g.target(b),a)
  tick(g,4*hz-1)
  assert(g.confused(a));assert(a.hp<a.maxhp&&b.hp<b.maxhp)
  assert.equal(caster.hp,caster.maxhp)
  tick(g,1);assert(!g.confused(a));assert.notEqual(g.target(a),b)
  return [a.hp,b.hp]
 }
 const result=run()
 restore();assert(!g.confused(a));assert.deepEqual(run(),result)
})
test('no self attacks, no friendly structures, no hidden target, no delayed hit after expiry',()=>{
 const g=new Battle({left:deck,right:deck}),a=g.spawn(1,49,{x:-5,z:2})
 const b=g.spawn(-1,47,{x:3,z:2}),tower=g.tower(-1,0)
 g.spawn(-1,18,{x:3,z:2})
 g.ult(a)
 assert(!g.confused(tower));assert(!g.target(b))
 const c=g.spawn(-1,48,{x:3,z:2})
 c.veil=1;assert(!g.target(b));c.veil=0
 assert.equal(g.target(b),c)
 g.elapsed=4*hz-6;b.cd=c.cd=100
 g.attack(b,c);tick(g,18)
 assert.equal(c.hp,c.maxhp)
})
test('each trio opponent turns on its own side only',()=>{
 const g=new Battle({left:deck,right:deck,third:deck})
 const caster=g.spawn(1,49,{x:0,z:0})
 const a=g.spawn(2,2,{x:1,z:0}),b=g.spawn(-1,2,{x:1,z:0})
 const c=g.spawn(2,2,{x:2,z:0})
 g.ult(caster)
 assert.equal(g.target(a),c);assert(!g.target(b));assert(!g.confused(caster))
})
