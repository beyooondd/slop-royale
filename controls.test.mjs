import test from 'node:test'
import assert from 'node:assert/strict'
import {controls} from './controls.js'

test('a shifting fingertip, invalid first cell, and a fast drag each preserve one play',t=>{
 const events={},stage={
  addEventListener(){},setPointerCapture(){},hasPointerCapture(){return false},
  getBoundingClientRect:()=>({width:800,height:400,left:0,top:0}),
  classList:{toggle(){}}
 }
 const card={classList:{add(){},remove(){}},contains:p=>p===card,closest:()=>card}
 const view={closest:()=>null}
 const globals={
  window:{addEventListener:(k,listener)=>events[k]=listener},
  document:{elementFromPoint:(x,y)=>y>320?card:view},matchMedia:()=>({matches:false})
 }
 for(const [k,v] of Object.entries(globals)){
  const old=Object.getOwnPropertyDescriptor(globalThis,k)
  Object.defineProperty(globalThis,k,{value:v,configurable:true})
  t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k])
 }
 const plays=[]
 const input=controls({stage,view,cards:[card],active:()=>true,canUse:()=>true,
  hover(){},cancel(){},hand:()=>[0],selectSound(){},play(i,p){
   if(p.x>.5)return false
   plays.push(i)
  }})
 const at=(clientX,clientY)=>({clientX,clientY,pointerId:1,pointerType:'touch',isPrimary:true,button:0,preventDefault(){}})
 card.onpointerdown(at(400,350))
 events.pointermove(at(411,355))
 events.pointerup(at(411,355))
 assert.equal(input.selected,0)
 view.onpointerdown(at(600,150))
 events.pointerup(at(600,150))
 assert.equal(input.selected,0)
 view.onpointerdown(at(300,150))
 events.pointerup(at(300,150))
 assert.equal(input.selected,-1)
 assert.deepEqual(plays,[0])
 card.onpointerdown(at(400,350))
 events.pointerup(at(300,150))
 events.pointerup(at(300,150))
 assert.deepEqual(plays,[0,0])
})
