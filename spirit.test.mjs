import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle} from './battle.js'
import {rank,rarity,tierOrder,treasury} from './loot.js'
import {roster} from './tactics.js'
const deck=[43,3,7,9,13,14,15,16]
test('legendary spirit costs two and can enter a fresh deck',()=>{
 assert.equal(rarity[rank[43]],'Легендарная')
 assert.deepEqual(tierOrder.map(i=>rarity[i]),['Обычная','Редкая','Эпическая','Легендарная','Небесная','Абсолютная','Трансцендентная'])
 assert(treasury(roster).place(43,0))
 const g=new Battle({left:deck,right:deck})
 assert(g.play(1,43,-3,-2.5))
 assert.equal(g.teams[1].mana,4)
})
test('leap and vortex replay with identical damage, pull and late arrivals',()=>{
 let count=0
 const g=new Battle({left:deck,right:deck,emit:type=>{if(type==='vortex')count++}})
 for(const tower of g.buildings)tower.cd=99
 const a=g.spawn(1,43,{x:-3.5,z:-2.5})
 const spawn=(side,i,x,z)=>g.spawn(side,i,{x,z},roster[i],10)
 const target=spawn(-1,11,-2,-2.5),air=spawn(-1,4,-2,-.55),friend=spawn(1,4,-3.3,-2.5),outside=spawn(-1,4,-2,1.3)
 const fixed=spawn(-1,18,-2,-4)
 g.attack(a,target)
 for(let n=0;n<6;n++)g.step()
 assert(a.x>-3.5&&a.x<-2&&a.jump>0)
 const restore=g.checkpoint()
 function run(){
  for(let n=0;n<22;n++)g.step()
  const late=spawn(-1,4,-1,-1.7)
  for(let n=0;n<40;n++)g.step()
  assert(!a.hp)
  for(const u of [target,air,fixed])assert.equal(u.maxhp-u.hp,240)
  assert(air.z<-1.2)
  assert.equal(fixed.z,-4)
  assert(late.hp<late.maxhp&&late.hp>late.maxhp-240)
  assert.equal(friend.hp,friend.maxhp);assert.equal(outside.hp,outside.maxhp)
  return g.all.map(u=>[u.hp,u.x,u.z])
 }
 const first=run();restore();assert.deepEqual(run(),first);assert.equal(count,2)
})
