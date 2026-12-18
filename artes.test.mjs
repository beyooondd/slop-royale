import assert from 'node:assert/strict'
import {Battle,hz} from './battle.js'
import {modes,createBot,decks} from './bot.js'
import {starter} from './loot.js'
const battle=new Battle({left:decks[10].ids,right:starter})
const a=battle.spawn(1,30,{x:2,z:1})
const foe=i=>battle.spawn(-1,i,{x:4,z:1})
const enemy=foe(2),air=foe(4),building=foe(18),far=foe(3)
far.x=7
battle.damage(a,enemy,10)
assert.equal(a.q,5.5)
battle.damage(enemy,a,65)
assert.equal(a.q,7)
a.hp=1000;a.q=100
assert(battle.play(1,30,0,0,a.uid))
assert(enemy.x<4&&enemy.stun===1.1&&enemy.hp===enemy.maxhp-370)
assert.equal(a.hp,1160)
assert.equal(a.q,0)
for(const unit of [air,building,far])assert.equal(unit.hp,unit.maxhp)
for(let i=0;i<5;i++)foe(2)
battle.ult(a)
assert.equal(a.hp,1800)
for(const idx of [10,11]){
 const m=new Battle({left:starter,right:decks[idx].ids})
 m.teams[-1].income=1.3
 const bots=[createBot(1,modes.death,1),createBot(-1,modes.impossible,2)]
 while(!m.result&&m.tick<hz*330){for(const think of bots)think(m);m.step()}
 assert(m.result&&m.all.every(u=>Number.isFinite(u.x+u.z+u.hp)))
 assert(m.teams[-1].stats[30].plays>0)
 console.log(idx,m.result,m.teams[-1].stats[30])
}
for(const [i,factor] of [[3,1],[6,.55],[0,.85],[30,1]]){
 const match=new Battle({left:starter,right:starter})
 const u=match.spawn(1,i,{x:-5,z:1})
 for(let n=0;n<hz;n++)match.step()
 assert(Math.abs(u.q-1.84*factor)<1e-6)
}
