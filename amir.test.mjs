import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle} from './battle.js'
import {canHitAir} from './tactics.js'
const deck=[38,3,7,9,13,14,15,16]
test('Amir costs six, reflects once across the board and restores after rewind',()=>{
 const g=new Battle({left:deck,right:deck})
 assert(g.play(1,38,-3,-2.5))
 const a=g.all.at(-1),b=g.spawn(-1,38,{x:4,z:2}),c=g.spawn(-1,37,{x:6,z:-3})
 assert.equal(a.hp,777);assert.equal(a.dmg,100)
 assert.equal(g.teams[1].mana,0);assert(canHitAir(38))
 for(const u of [a,b]){u.q=100;u.deploy=0;assert(g.play(u.side,38,0,0,u.uid))}
 const restore=g.checkpoint()
 for(let n=0;n<2;n++){
  g.damage(b,a,100)
  for(const u of [a,b,c])assert.equal(u.maxhp-u.hp,100)
  for(const t of g.buildings)assert.equal(t.maxhp-t.hp,t.side===1?0:40)
  restore()
 }
 for(let n=0;n<121;n++)g.step()
 assert.equal(a.mirror,0)
})
