import assert from 'node:assert/strict'
import test from 'node:test'
import {roster} from './tactics.js'
import {treasury,starter} from './loot.js'
import {draftPairs} from './bot.js'
import {Battle} from './battle.js'
test('the two-headed hero can be equipped immediately and drafted',()=>{
 const bank=treasury(roster)
 assert.equal(bank.place(32,0),true)
 assert.equal(bank.deck[0],32)
 assert(draftPairs(()=>.999).flat().includes(32))
})
test('Both heads freeze nearby troops, then deal fire damage without hurting allies or towers',()=>{
 const game=new Battle({left:[32,...starter.slice(1)],right:starter})
 assert(game.play(1,32,-2.5,-2.6))
 const hero=game.all.at(-1)
 assert.equal(game.teams[1].mana,0)
 hero.deploy=0;hero.q=100
 const enemy=game.spawn(-1,11,{x:-1,z:-2.6})
 const air=game.spawn(-1,21,{x:-1.5,z:-2.5})
 const building=game.spawn(-1,18,{x:-1.5,z:-2.2})
 const tower=game.tower(-1,2)
 tower.x=-1.9;tower.z=-2.6
 const ally=game.spawn(1,11,{x:-2,z:-1})
 for(const actor of game.all)actor.cd=2
 const distant=game.spawn(-1,11,{x:5,z:1})
 assert(game.play(1,32,0,0,hero.uid))
 assert.equal(enemy.stun,1)
 assert.equal(enemy.hp,enemy.maxhp)
 assert.equal(air.stun,1)
 assert.equal(ally.stun,0)
 for(const target of [tower,building])assert.equal(target.stun,0)
 const restore=game.checkpoint()
 for(let i=0;i<12;i++)game.step()
 assert.equal(enemy.hp,enemy.maxhp-320)
 assert.equal(ally.hp,ally.maxhp)
 assert.equal(distant.hp,distant.maxhp)
 assert.equal(air.hp,Math.max(0,air.maxhp-320))
 for(const target of [tower,building])assert.equal(target.hp,target.maxhp)
 restore()
 for(let i=0;i<12;i++)game.step()
 assert.equal(enemy.hp,enemy.maxhp-320)
})
