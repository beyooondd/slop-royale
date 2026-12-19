import assert from 'node:assert/strict'
import test from 'node:test'
import {roster} from './tactics.js'
import {treasury,starter,activeIds} from './loot.js'
import {draftPairs} from './bot.js'
import {Battle} from './battle.js'
import {memoryCache,protocol,roomRequest} from './rooms.js'

test('retired card is unavailable in draft, rewards, combat and room submissions',async()=>{
 assert(!activeIds.includes(32))
 for(let i=0;i<100;i++)assert(!draftPairs(()=>i/100).flat().includes(32))
 const left=[32,...starter.slice(1)]
 const game=new Battle({left,right:starter})
 assert(!game.play(1,32,-2.5,-2.6))
 const res=await roomRequest(memoryCache(),{protocol,token:'a'.repeat(32),op:'create',deck:left})
 assert.equal(res.status,400)
 const bank=treasury(roster)
 assert(!bank.place(32,0))
 for(let n=0;n<300;n++)assert.notEqual(bank.prize(()=>n/300).i,32)
})
test('repair the retired slot only, including alternate decks and old owned flags',t=>{
 const decks=[starter,[38,32,31,...starter.slice(3)],[...starter.slice(0,7),32]]
 const rows=[];rows[32]={owned:true,level:6};rows[38]={level:4,owned:true}
 let data=JSON.stringify({decks,rows})
 globalThis.localStorage={getItem:k=>k==='slop.album.v2'?data:null,setItem:(k,v)=>data=v}
 t.after(()=>delete globalThis.localStorage)
 const bank=treasury(roster)
 assert.deepEqual(bank.deck,starter)
 assert(!bank.values(32).owned)
 assert.equal(bank.values(38).level,4)
 bank.switchDeck(1);assert.deepEqual(bank.deck,[38,starter[0],42,...starter.slice(3)])
 bank.switchDeck(2);assert.deepEqual(bank.deck,starter)
})
