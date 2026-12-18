import {treasury,rank,starter,chances} from './loot.js'
import assert from 'node:assert/strict'
const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const heroes=rank.map(()=>({hp:100,dmg:200}))
const bank=treasury(heroes)
assert.equal(bank.owned,4);assert(!bank.place(6,1));assert.deepEqual(bank.deck,starter)
const p=bank.prize(()=>.98,true);assert.equal(p.i,6)
assert.equal(bank.prize(()=>0,true),null)
assert(bank.levelUp(6));assert(!bank.levelUp(6));assert.equal(bank.values(6).hp,104)
bank.place(6,0);bank.place(5,0);assert.deepEqual(treasury(heroes).deck,[5,3,2,6])
for(let i=0;i<2;i++)assert(!bank.prize(()=>.99).isNew)
assert(bank.prize(()=>.99).isNew)
for(let i=0;i<1000;i++){const {i:id}=bank.prize();bank.levelUp(id)}
assert.equal(bank.owned,7)
for(let i=0;i<7;i++){assert.equal(bank.values(i).level,6);assert(!bank.levelUp(i));assert.equal(bank.values(i).hp,145)}
store.clear()
store.set('slop.rewards.v1',JSON.stringify({4:{dmg:13},1:{hp:24}}))
assert.equal(treasury(heroes).owned,6)
assert.equal(treasury(heroes).values(4).dmg,226)
for(const [tier,roll] of [.1,.6,.95].entries()){
 let counts=[0,0,0]
 for(let j=0;j<100;j++){
  store.clear()
  const a=[roll,(j+.5)/100,0,0],p=treasury(heroes).prize(()=>a.shift())
  counts[rank[p.i]]++
 }
 assert.deepEqual(counts,chances[tier])
 console.log('tier',tier,counts)
}
delete globalThis.localStorage
const offline=treasury(heroes)
assert(!offline.prize(()=>0,true).saved);assert(offline.levelUp(1))
console.log('progression, guarantees, limits, deck swaps, migration and storage fallback OK')
