import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle} from './battle.js'
import {canCast,roster} from './tactics.js'
import {rank} from './loot.js'

test('Sun Rong shields Wang Ling across lanes and only hits nearby enemies',()=>{
 const deck=[50,0,2,3,4,5,6,7]
 const g=new Battle({left:deck,right:deck})
 const sun=g.spawn(1,50,{x:-1,z:2})
 const partner=g.spawn(1,0,{x:-3,z:-2})
 const other=g.spawn(1,1,{x:-2,z:2})
 const enemy=g.spawn(-1,0,{x:1,z:2})
 const far=g.spawn(-1,0,{x:4,z:2})
 assert.ok(canCast(50))
 assert.equal(rank[50],5)
 assert.equal(roster[50].cost,5)
 g.ult(sun)
 assert.equal(sun.barrier,300)
 assert.equal(partner.barrier,300)
 assert.equal(other.barrier,0)
 assert.equal(enemy.barrier,0)
 assert.equal(far.hp-enemy.hp,360)
})
