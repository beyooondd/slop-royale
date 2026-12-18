import * as T from 'three'
import {group,mesh,tor,metal,lit,TAU,rod,batch} from './mesh.js'
const bolt=[[.17,.9],[-.56,-.11],[-.09,-.08],[-.29,-.95],[.59,.23],[.1,.16],[.44,.9]]
export function relic(ice){
 const root=group(),disk=group(root,0,1.04),tone=ice?0x63eaff:0xffae19
 tor(disk,tone,0,0,0,1,.045,metal,64)
 tor(disk,0xfffcdd,0,0,0,.94,.012,lit,64)
 for(let i=0;i<12;i++){
  const joint=group(disk);joint.rotation.z=i*TAU/12
  mesh(joint,new T.OctahedronGeometry(.085),tone,0,1,0,metal)
  if(ice&&i%2===0){
   rod(joint,tone,[0,0,0],[0,.85,0],.09,.042,metal)
   for(const s of [-1,1])rod(joint,0xc0fbff,[0,.36,0],[s*.23,.59,0],.07,.04,metal)
  }
  batch(joint)
 }
 if(!ice){
  const shape=new T.Shape(bolt.map(p=>new T.Vector2(...p)))
  mesh(disk, new T.ExtrudeGeometry(shape,{depth:.12,bevelSize:.04,bevelThickness:.05,bevelSegments:3}),tone,0,0,-.06,metal)
 }
 batch(disk)
 root.userData.pose=(t,w,a)=>{disk.position.y=1.09+.075*Math.sin(t*3);disk.rotation.z=.13*Math.sin(t*2)+a*TAU}
 return root
}
export function emblem(ice){
 const c=document.createElement('canvas');c.width=c.height=320
 const ctx=c.getContext('2d')
 ctx.translate(160,160);ctx.scale(135,-135)
 const bg=ctx.createRadialGradient(0,0,0,0,0,1.5)
 ;(ice?['#ecffff','#11aefb','#202487','#0c1139']:['#fffbd6','#be5cff','#4c1dac','#120931']).forEach((col,i)=>bg.addColorStop(i/3,col))
 ctx.fillStyle=bg;ctx.fillRect(-2,-2,4,4)
 for(let i=0;i<36;i++){
  ctx.rotate(TAU/36);ctx.fillStyle=i%2?'#ffffff26':'#ffffff10'
  ctx.beginPath();ctx.moveTo(0,.35);ctx.lineTo(.11,2);ctx.lineTo(-.06,2);ctx.fill()
 }
 ctx.shadowColor=ice?'#6afaff':'#ffb61d';ctx.shadowBlur=15
 ctx.lineJoin='round'
 const fill=ctx.createLinearGradient(0,.85,0,-.84)
 ;(ice?['#fff','#eaffff','#43faff']:['#fff','#fff65c','#ff8316']).forEach((col,i)=>fill.addColorStop(i/2,col))
 if(ice){
  for(const [color,width] of [['#0751a3',.21],['#68f7ff',.15],['white',.07]]){
   ctx.strokeStyle=color;ctx.lineWidth=width
   for(let j=0;j<6;j++){
    ctx.rotate(TAU/6);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,.93)
    ctx.moveTo(-.24,.67);ctx.lineTo(0,.43);ctx.lineTo(.24,.67);ctx.stroke()
   }
  }
 }else{
  ctx.beginPath();bolt.forEach(p=>ctx.lineTo(...p));ctx.closePath()
  ctx.strokeStyle='#a83926';ctx.lineWidth=.14;ctx.stroke()
  ctx.strokeStyle='#ffffde';ctx.lineWidth=.065;ctx.stroke()
  ctx.fillStyle=fill;ctx.fill()
 }
 return c.toDataURL()
}
export function trunk(){
 const root=group(),log=group(root,0,1)
 rod(log,0x854020,[-1,0,0],[1,0,0],.49,.49)
 for(let j=0;j<12;j++){
  const y=.44*Math.cos(j*TAU/12),z=.44*Math.sin(j*TAU/12)
  rod(log,j%2?0x9e4722:0xc8672c,[-.96,y,z],[.96,y,z],.13,.13)
 }
 for(const s of [-1,1]){
  rod(log,0x456185,[s*.62,0,0],[s*.8,0,0],.59,.59,metal,24)
  rod(log,0xffbb60,[s,0,0],[s*1.03,0,0],.45,.45,metal,24)
  for(const r of [.13,.29])tor(log,0xb4561c,s*1.034,0,0,r,.024).rotation.y=Math.PI/2
  for(let k=0;k<6;k++){
   const y=Math.cos(k*TAU/6),z=Math.sin(k*TAU/6)
   rod(log,0xd1eaff,[s*.71,.56*y,.56*z],[s*.71,.82*y,.82*z],.11,.005,metal)
  }
 }
 batch(log)
 root.userData.pose=(t,w,a)=>{log.rotation.x=t*.64+a*TAU;log.rotation.z=.25}
 return root
}
export function woodIcon(){
 const c=document.createElement('canvas');c.width=c.height=320
 const g=c.getContext('2d')
 const bg=g.createLinearGradient(0,0,320,320);bg.addColorStop(0,'#ff8154');bg.addColorStop(1,'#69113c')
 g.fillStyle=bg;g.fillRect(0,0,320,320)
 g.translate(160,160);g.rotate(-.53)
 function oval(x,r,col){g.fillStyle=col;g.beginPath();g.ellipse(x,0,r*.58,r,0,0,Math.PI*2);g.fill()}
 oval(-88,90,'#5e2318')
 for(let j=0;j<9;j++){g.fillStyle=['#a54816','#ef913f','#ffbb63','#f59345','#cb6023','#923518','#752616','#5a1a1b','#451125'][j];g.fillRect(-88,-90+j*20,182,21)}
 for(const x of [-65,42]){
  oval(x,102,'#203049');oval(x-8,102,'#98c9ff');oval(x-17,96,'#624136');oval(x-20,91,'#b85c26')
  for(const s of [-1,1]){g.fillStyle='#fffcde';g.beginPath();g.moveTo(x-31,s*72);g.lineTo(x-12,s*139);g.lineTo(x+8,s*70);g.fill()}
 }
 ;['#512118','#ffbb63','#ae4922','#ffcc79','#ae4922','#ffce71'].forEach((col,j)=>oval(94,94-14*j,col))
 return c.toDataURL()
}
