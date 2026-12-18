import assert from 'node:assert/strict'
import test from 'node:test'
import {combination} from './pranks.js'
import {screamBuffer} from './scare-audio.js'
import {score} from './sound.js'
import {Battle} from './battle.js'

test('VBNM triggers once as a chord or a rapid sequence, never on one key',()=>{
 const c=combination()
 let t=0
 function press(sequence,up,delay){
  return [...sequence].filter(k=>{
   const hit=c.down('Key'+k,t+=delay)
   if(up)c.up('Key'+k)
   return hit
  }).length
 }
 assert.equal(press('VBNM',true,1100),0)
 assert.equal(press('VBNM',true,100),1)
 assert.equal(press('MNBV',false,20),1)
 assert.equal(press('V',true,20),0)
})

test('all four horror stings and the score have finite samples and headroom',()=>{
 const ac={sampleRate:48000,createBuffer(channels,n){
  const data=Array.from({length:channels},()=>new Float32Array(n))
  return {getChannelData:k=>data[k]}
 }}
 const samples=new Set()
 for(const buffer of [score(ac),...[0,1,2,3].map(k=>screamBuffer(ac,k))]){
  let peak=0
  for(const channel of [0,1])for(const v of buffer.getChannelData(channel))peak=Math.max(peak,Math.abs(v))
  assert(peak>.03&&peak<.65)
  samples.add(buffer.getChannelData(0)[32000])
 }
 assert.equal(samples.size,5)
})

test('podium can deploy, charge and interrupt troops in the target area',()=>{
 const game=new Battle({left:[30,1,2,3,4,5,6,7],right:[1,2,3,4,5,6,7,8]})
 assert(game.play(1,30,-2.5,-2.6))
 const p=game.all.at(-1)
 assert.equal(game.teams[1].mana,2)
 const enemy=game.spawn(-1,11,{x:1.9,z:-2.6})
 const other=game.spawn(-1,11,{x:2.3,z:1.87})
 p.deploy=0;p.q=100
 assert(game.play(1,30,0,0,p.uid))
 assert.equal(enemy.hp,enemy.maxhp-220)
 assert.equal(enemy.stun,1)
 assert.equal(other.stun,0)
 assert.equal(p.q,0)
})

test('the door ends before the two vocal attacks',()=>{
 const ac={sampleRate:24000,createBuffer(channels,n){
  const data=Array.from({length:channels},()=>new Float32Array(n))
  return {getChannelData:k=>data[k]}
 }}
 const rms=data=>Math.sqrt(data.reduce((sum,v)=>sum+v*v,0)/data.length)
 const main=screamBuffer(ac,0).getChannelData(0)
 const other=screamBuffer(ac,1).getChannelData(0)
 assert.deepEqual(main.slice(0,12000),other.slice(0,12000))
 assert(rms(main.slice(0,12000))>.005)
 assert(rms(main.slice(11880,12000))<.01)
 assert(rms(main.slice(13500,28500))>.1)
 assert(rms(main.slice(39000,53000))>.1)
})
