import {treasury,rank,starter,chances,celestialChance} from './loot.js'
import {roster,rotate,tempo,resolveDamage,verdict} from './tactics.js'
import assert from 'node:assert/strict'
const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const heroes=roster
assert.equal(rank.length,heroes.length)
const bank=treasury(heroes)
assert.equal(bank.owned,32)
assert(!bank.place(0,1))
assert.deepEqual(bank.deck,starter)
assert(!bank.values(0).owned)
assert.equal(celestialChance,.0001)
const p=bank.prize(()=>.98,true)
assert.equal(p.i,24)
assert.equal(bank.prize(()=>0,true),null)
assert(bank.levelUp(p.i));assert(!bank.levelUp(p.i))
assert.equal(bank.values(p.i).hp,Math.round(heroes[p.i].hp*1.04))
bank.place(p.i,0);bank.place(10,0)
assert.deepEqual(treasury(heroes).deck,[10,...starter.slice(1,7),p.i])
assert(bank.switchDeck(1));assert.notDeepEqual(bank.deck,starter)
assert(bank.switchDeck(0));assert.equal(bank.deck[0],10)
assert(bank.prize(()=>.91).isNew)
for(let i=0;i<2;i++)assert(!bank.prize(()=>.91).isNew)
assert(bank.prize(()=>.91).isNew)
let seed=19
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(let i=0;i<2400;i++){const {i:id}=bank.prize(()=>Math.max(celestialChance,rng()));bank.levelUp(id)}
assert.equal(bank.owned,rank.filter(r=>r>=0).length-1)
for(let i=1;i<rank.length;i++){
 if(rank[i]<0)continue
 const h=bank.values(i)
 assert.equal(h.level,6);assert(!bank.levelUp(i))
 assert.equal(h.hp,Math.round((heroes[i].hp||0)*(heroes[i].radius?1:1.45)))
 assert.equal(h.dmg,Math.round(heroes[i].dmg*1.45))
}
assert.equal(bank.prize(()=>.0000999).i,0)
assert(bank.place(0,7))
store.clear()
store.set('slop.rewards.v1',JSON.stringify({4:{dmg:13},1:{hp:24}}))
assert.equal(treasury(heroes).owned,34)
assert.equal(treasury(heroes).values(4).dmg,Math.round(heroes[4].dmg*1.13))
store.clear()
store.set('slop.album.v2',JSON.stringify({deck:[0,3,2,5],rows:[{owned:true,level:4}]}))
const old=treasury(heroes)
assert.equal(old.values(0).level,4)
assert.deepEqual(old.deck,[0,3,2,5,11,19,15,7])
for(const [tier,roll] of [.1,.6,.95].entries()){
 let counts=[0,0,0]
 for(let j=0;j<100;j++){
  store.clear()
  const a=[roll,celestialChance,(j+.5)/100,0,0],p=treasury(heroes).prize(()=>a.shift())
  counts[rank[p.i]===4?2:rank[p.i]]++
 }
 assert.deepEqual(counts,chances[tier])
}
store.clear()
delete globalThis.localStorage
const offline=treasury(heroes)
assert(!offline.prize(()=>0,true).saved);assert(offline.levelUp(1))
const hand=starter.slice()
assert(!rotate(hand,hand[5]))
for(const i of starter.slice(0,4))assert(rotate(hand,i))
assert.deepEqual(hand,starter.slice(4).concat(starter.slice(0,4)))
assert.deepEqual([tempo(61,false),tempo(60,false),tempo(60,true)],[1,2,3])
const tank={hp:200,barrier:100}
resolveDamage(tank,80);resolveDamage(tank,90)
assert.deepEqual(tank,{hp:130,barrier:0})
const towers=[1,-1].flatMap(side=>[3200,3200,7200].map((hp,l)=>({hp,structure:true,big:l===2,side})))
assert(verdict(towers,0,false).extend)
towers[1].hp=5
assert.equal(verdict(towers,20,true),undefined)
assert(verdict(towers,0,true).diff<0)
towers[1].hp=0
assert(verdict(towers,12,true).diff<0)
assert.equal(verdict(towers,12,false),undefined)
towers[5].hp=0
assert(verdict(towers,12,false).diff>0)
console.log('Loot, rare roll, migration, upgrades, hand cycle, shield and overtime OK')
