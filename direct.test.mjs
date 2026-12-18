import test from 'node:test'
import assert from 'node:assert/strict'
import {preview,commit} from './direct.js'
import {roomRequest,memoryCache,protocol} from './rooms.js'
const deck=[11,19,3,15,7,21,16,10]
const a=[5,11,-250,150,0],b=[7,3,250,-150,0]
test('direct previews never advance confirmation or replay twice when HTTP catches up',()=>{
 const peer={deck,through:1,actions:[]}
 const changes=[]
 const changed=(...v)=>changes.push(v)
 preview(peer,[a],changed)
 preview(peer,[a,b],changed)
 preview(peer,[a,b],changed)
 assert.equal(peer.through,1)
 assert.deepEqual(peer.early,[a,b])
 assert.deepEqual(peer.actions,[])
 commit(peer,{through:6,actions:[a]},changed)
 assert.deepEqual(peer.early,[a,b])
 commit(peer,{through:8,actions:[b]},changed)
 assert.equal(peer.early,undefined)
 assert.deepEqual(peer.actions,[a,b])
 assert.deepEqual(changes,[[5,[a]],[7,[b]]])
})
test('conflicting previews expire on authoritative updates and cannot overwrite confirmed plays',()=>{
 const peer={deck,through:5,actions:[a]}
 const changes=[],changed=(...v)=>changes.push(v)
 for(const invalid of [[b],[a,[6,99,0,0,0]],[a,a],null,[]])preview(peer,invalid,changed)
 assert.equal(changes.length,0)
 preview(peer,[a,b],changed)
 commit(peer,{through:9,actions:[]},changed)
 assert.deepEqual(changes,[[7,[b]],[7,[]]])
 assert.deepEqual(peer.actions,[a])
 assert.equal(peer.early,undefined)
})
test('signaling is limited to two seats in the same round and stops after receipt',async()=>{
 const cache=memoryCache(),host='e'.repeat(32),guest='f'.repeat(32)
 const post=async(token,params)=>(await roomRequest(cache,{token,protocol,round:0,deck,op:'sync',through:1,actions:[],...params})).body
 const {id}=await post(host,{op:'create'})
 await post(guest,{id,op:'join'})
 const signal={id:'a'.repeat(16),sdp:'v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n'}
 await post(host,{id,signal})
 assert.deepEqual((await post(guest,{id})).signal,signal)
 assert.equal((await post(guest,{id,received:signal.id})).signal,undefined)
 assert.equal((await post(guest,{id,round:1})).signal,undefined)
})
test('urgent plays get through during a busy HTTP poll without changing saved history',async()=>{
 const cache=memoryCache(),host='a'.repeat(32),guest='b'.repeat(32)
 const post=async(token,params)=>roomRequest(cache,{token,protocol,round:0,deck,op:'sync',through:1,actions:[],...params})
 const {body:{id}}=await post(host,{op:'create'})
 await post(guest,{id,op:'join'})
 await post(host,{id})
 await post(guest,{id})
 assert.equal((await post(host,{id,op:'urgent',through:5,actions:[a]})).status,200)
 const r=(await post(guest,{id,seat:-1,started:true})).body
 assert.deepEqual(r.early,[a])
 assert.deepEqual(r.peers[1].actions,[])
 assert.equal(r.peers[1].through,1)
 await post(host,{id,through:6,actions:[a]})
 assert.equal((await post(guest,{id,seat:-1,started:true})).body.early,undefined)
 assert.equal((await post(host,{id,op:'urgent',through:9,actions:[[9,999,0,0,0]]})).status,400)
})
