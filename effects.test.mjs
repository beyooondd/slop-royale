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

test('podium can deploy, charge and interrupt troops in the target area',()=>{
 const game=new Battle({left:[31,1,2,3,4,5,6,7],right:[1,2,3,4,5,6,7,8]})
 assert(game.play(1,31,-2.5,-2.6))
 const p=game.all.at(-1)
 assert.equal(game.teams[1].mana,2)
 const enemy=game.spawn(-1,11,{x:1.9,z:-2.6})
 const other=game.spawn(-1,11,{x:2.3,z:1.87})
 p.deploy=0;p.q=100
 assert(game.play(1,31,0,0,p.uid))
 assert.equal(enemy.hp,enemy.maxhp-220)
 assert.equal(enemy.stun,1)
 assert.equal(other.stun,0)
 assert.equal(p.q,0)
})
