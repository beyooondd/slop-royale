import assert from 'node:assert/strict'
import test from 'node:test'
import {score} from './sound.js'
import {Battle} from './battle.js'

test('the score has finite samples and headroom',()=>{
 const ac={sampleRate:48000,createBuffer(channels,n){
  const data=Array.from({length:channels},()=>new Float32Array(n))
  return {getChannelData:k=>data[k]}
 }}
 const buffer=score(ac)
 for(const channel of [0,1]){
  let peak=0
  for(const v of buffer.getChannelData(channel))peak=Math.max(peak,Math.abs(v))
  assert(peak>.03&&peak<.65)
 }
})

test('Vlad can deploy, charge and interrupt troops in the target area',()=>{
 const game=new Battle({left:[42,1,2,3,4,5,6,7],right:[1,2,3,4,5,6,7,8]})
 assert(game.play(1,42,-2.5,-2.6))
 const p=game.all.at(-1)
 assert.equal(game.teams[1].mana,0)
 const enemy=game.spawn(-1,11,{x:1.9,z:-2.6})
 const other=game.spawn(-1,11,{x:2.3,z:1.87})
 p.deploy=0;p.q=100
 assert(game.play(1,42,0,0,p.uid))
 assert.equal(enemy.hp,enemy.maxhp-480)
 assert.equal(enemy.stun,1)
 assert.equal(other.stun,0)
 assert.equal(p.q,0)
})

test('all live cards have distinct WebP covers, Absolute outranks Celestial',async()=>{
 const {default:covers}=await import('./art/covers.js')
 const {rank,activeIds,rarity}=await import('./loot.js')
 const {roster}=await import('./tactics.js')
 assert.deepEqual([rarity[3],rarity[4]],['Небесная','Абсолютная'])
 assert.deepEqual(activeIds.filter(i=>rank[i]===4),[6,38,42])
 assert.deepEqual([roster[6].hp,roster[6].dmg],[1989,215])
 assert.equal(new Set(activeIds.map(i=>covers[i])).size,activeIds.length)
 for(const i of activeIds)assert.match(covers[i],/^data:image\/webp;base64,/)
 assert(!activeIds.includes(31))
})
