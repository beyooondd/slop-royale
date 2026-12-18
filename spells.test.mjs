import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle} from './battle.js'
import {rank} from './loot.js'
import {instruments} from './music.js'
import {memoryCache,protocol,roomRequest} from './rooms.js'
const deck=[34,35,36,1,3,7,9,10]
function arena(){
 const g=new Battle({left:deck,right:deck})
 g.practice={freeze:true}
 g.teams[1].mana=10
 return g
}
function tick(g,n){for(let j=0;j<n;j++)g.step()}
test('Thunder strikes once after windup, hits air and has tower reduction',()=>{
 const g=arena(),b=g.tower(-1,0),u=g.spawn(-1,30,b),v=g.spawn(-1,21,b)
 assert.equal(rank[34],3)
 assert(g.play(1,34,b.x,b.z))
 tick(g,16);assert.equal(u.hp,u.maxhp)
 tick(g,4);assert.equal(u.hp,u.maxhp-1150);assert.equal(v.hp,0);assert.equal(b.hp,b.maxhp-345)
})
test('Freeze affects only enemies in range for three seconds',()=>{
 const g=arena(),b=g.tower(-1,0)
 g.practice=null
 assert(g.play(1,35,b.x,b.z))
 tick(g,3);assert(b.stun>2.95);assert.equal(g.tower(-1,1).stun,0)
 tick(g,91);assert.equal(b.stun,0)
})
test('Log pushes once, skips flyers, reproduces after rollback on either team',()=>{
 for(const s of [1,-1]){
  const g=arena();g.practice=null
  const p={x:s*2,z:-2.6},u=g.spawn(-s,30,p,undefined,5),v=g.spawn(-s,21,p,undefined,5)
  assert(g.play(s,36,-s*2,p.z))
  tick(g,6);const restore=g.checkpoint()
  for(let n=0;n<2;n++){
   tick(g,36);assert.equal(u.hp,u.maxhp-320);assert(s*u.x>3.5);assert.equal(v.hp,v.maxhp)
   restore()
  }
 }
})
test('Music bank samples are finite and bounded',()=>{
 const bank=instruments({createBuffer:(_,length)=>{const a=new Float32Array(length);return {getChannelData:()=>a}}})
 for(const b of bank)assert(b.getChannelData(0).every(v=>Math.abs(v)<1))
})
test('Friend invitation and acceptance keep private device keys out of mail',async()=>{
 const cache=memoryCache()
 const post=async(token,action,to,more)=>roomRequest(cache,{protocol,op:'social',action,token:token.repeat(32),name:'Тест',to,...more})
 const a=(await post('a','poll')).body.from,b=(await post('b','poll')).body.from
 assert.equal((await post('a','accept',b)).status,400)
 await post('a','add',b)
 const req=(await post('b','poll')).body.messages[0]
 assert.equal(req.from,a);assert(!('token' in req))
 await post('b','accept',a)
 assert.equal((await post('a','poll')).body.messages[0].action,'accept')
 await post('a','play',b,{id:'abcdefabcd',mode:'duel'})
 assert.equal((await post('b','poll')).body.messages.at(-1).id,'abcdefabcd')
})
