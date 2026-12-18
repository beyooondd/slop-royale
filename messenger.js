import {group,ball,box,cyl,rod,tor,shape,batch,metal,silk,lit,sin,cos,PI} from './mesh.js'

// A hovering chat bot. A skipped pose and staggered fragments imitate a
// dropped connection without pausing the renderer or advancing game time.
export function messenger(){
 const root=group(),frame=group(root,0,1),bot=group(frame)
 const cyan=0x19dfff,blue=0x2d53ff,purple=0x7222ef,ink=0x181347,white=0xf4ffff
 const fragments=[],jets=[]
 box(bot,ink,0,0,-.063,1.37,1.37,.764,metal,.29)
 box(bot,purple,0,0,.083,1.449,1.449,.671,silk,.32)
 box(bot,blue,0,.031,.14,1.42,1.38,.63,silk,.309)
 // Color the face from violet to electric blue using the vertex colors
 // after batching below.
 box(bot,0x1541c1,0,0,.386,1.223,1.217,.2,silk,.098)
 tor(bot,white,0,.025,.498,.432,.098,lit,40)
 rod(bot,white,[-.234,-.307,.5],[-.452,-.437,.5],.148,.024,lit)
 ball(bot,ink,0,.029,.494,.36,.35,.059,silk,28)
 for(const s of [-1,1]){
  box(bot,cyan,s*.151,.087,.56,.099,.205,.039,lit,.018).rotation.z=s*.22
  box(bot,cyan,s*.693,-.061,.018,.13,.496,.362,metal,.061)
  const arm=group(bot,s*.723,-.064,.01)
  box(arm,ink,s*.11,0,0,.272,.43,.384,metal,.101)
  for(const y of [-.115,0,.115])box(arm,cyan,s*.139,y,.189,.134,.046,.031,lit,.012)
  cyl(arm,0x6b46ed,s*.109,-.273,0,.107,.157,.19,metal,10)
  cyl(arm,cyan,s*.109,-.36,0,.162,.153,.061,lit,10)
  const exhaust=group(arm,s*.109,-.39,0)
  shape(exhaust,cyan,[[-.374,.001],[-.162,.09],[0,.119]],lit,8)
  shape(exhaust,white,[[-.236,.001,.001,0,.09],[0,.077,.06,0,.076]],lit,8)
  jets.push(batch(exhaust))
  batch(arm)
 }
 box(bot,cyan,0,-.152,.57,.195,.044,.034,lit,.011)
 ball(bot,0xd00650,.541,.546,.401,.277,.277,.128,silk,22)
 ball(bot,0xff2951,.541,.546,.465,.243,.243,.118,lit,22)
 box(bot,white,.541,.596,.586,.072,.174,.031,lit,.013)
 ball(bot,white,.541,.449,.587,.039,.039,.018,lit)
 for(let j=0;j<10;j++){
  const piece=group(frame)
  box(piece,[cyan,0xff41bd,white,blue][j%4],0,0,0,.13+.107*(j%5),.047+.031*(j%3),.12,lit)
  fragments.push(batch(piece))
 }
 batch(bot)
 for(const obj of bot.children){
  if(!obj.isMesh||obj.material!==silk)continue
  const {position:p,color:c}=obj.geometry.attributes
  for(let i=0;i<c.count;i++){
   if(c.getZ(i)<.99||c.getX(i)>.04)continue
   const h=Math.max(0,Math.min(1,.5+.56*p.getY(i)-.19*p.getX(i)))
   c.setXYZ(i,.19*(1-h),.025+.51*h*h,1)
  }
 }
 root.userData.pose=(t,walk,swing)=>{
  const phase=Math.floor((1-swing)*10),glitch=swing>.26&&swing<.84
  const offset=glitch?.125*sin(phase*8):0
  frame.position.y=.99+.076*sin(4*t)+.066*walk
  frame.rotation.z=.085*sin(t*2.7)+offset
  frame.rotation.x=-.118+.19*walk
  bot.position.x=offset
  bot.position.y=glitch&&phase===4?-100:0
  bot.position.z=.28*sin(PI*swing)
  jets.forEach((jet,j)=>jet.position.y=-.37+.047*cos(t*19+j))
  fragments.forEach((part,j)=>{
   const s=j%2?1:-1
   if(glitch)part.position.set(s*(.19+.66*cos(phase+j)),(j-4.5)*.147,.64)
   else if(j<4)part.position.set(s*(.75+.1*sin(t*3+j)),.3+.115*j+.085*sin(t*3+j),-.281)
   else part.position.y=-100
  })
 }
 root.userData.pose(0,0,0)
 return root
}
