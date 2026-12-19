import * as T from 'three'
import {group,glow,canvas,TAU,cos,sin,box,tor,batch,lit,metal,ball,cyl,shade,rod,stone} from './mesh.js'
import {opponent} from './optimize.js'
import {relativePoint} from './controls.js'
const brass=0xffb23b,slate=0x1d396a,sky=0xa9ebff
function island(scene,x,y,z,size){
 const p=group(scene,x,y,z)
 p.scale.setScalar(size)
 cyl(p,slate,0,-.65,0,1.19,.31,1.31,stone,7)
 cyl(p,0x5eaf8b,0,-.014,0,1.19,1.23,.194,stone,7)
 for(let j=0;j<3;j++){
  const k=1-j*.16
  cyl(p,0xd74c38,0,.24+j*.45,0,.39*k,.4*k,.46,stone,4)
  cyl(p,0x20538a,0,.518+j*.45,0,.22*k,.87*k,.264,stone,4)
  cyl(p,brass,0,.391+j*.45,0,.86*k,.86*k,.055,stone,4)
  for(const s of [-1,1])box(p,0xffcb74,s*.132*k,.244+j*.45,.31*k,.082*k,.174,.08,lit)
 }
 rod(p,brass,[0,1.44,0],[0,2.32,0],.085,.006)
 ball(p,brass,0,1.817,0,.089)
 for(const s of [-1,1]){
  rod(p,slate,[s*.72,0,0],[s*.87,.7,-.1],.1,.03)
  for(let j=0;j<5;j++)ball(p,j%2?0xff93a5:0xffc5b5,s*.899+.267*sin(j*3.2),.64+.21*cos(j),.233*sin(j),.377,.241,.331,stone,8)
 }
 batch(p,false)
 return p
}
function plinth(scene){
 const p=group(scene)
 cyl(p,0x101c4a,0,-.48,0,1.833,1.353,.521,stone,36)
 cyl(p,brass,0,-.248,0,1.917,1.907,.097,metal,48)
 cyl(p,slate,0,-.124,0,1.886,1.865,.211,stone,48)
 cyl(p,0x436cab,0,-.033,0,1.926,1.88,.065,stone,48)
 for(const radius of [1.906,1.724,1.647,.843])tor(p,brass,0,.003,0,radius,.022,metal,80).rotation.x=Math.PI/2
 for(let j=0;j<32;j++){
  const a=j*TAU/32
  const jewel=box(p,j%4?0x76e4ff:brass,1.813*sin(a),.01,1.813*cos(a),.078,.019,.078,j%4?lit:metal)
  jewel.rotation.y=a+.785
  box(p,brass,1.889*sin(a),-.142,1.889*cos(a),.043,.135,.028,metal).rotation.y=a
 }
 batch(p)
}
export function showcase(studio,models){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.12,58)
 scene.environment=studio.environment;scene.environmentIntensity=.515
 for(const l of studio.children)if(l.isLight)scene.add(l.clone())
 scene.fog=new T.FogExp2(0xb468a6,.044)
 scene.background=canvas(1536,864,(c,w,h)=>{
  // Twilight behind the fighters and a quiet, high-contrast field for the menu.
  const g=c.createRadialGradient(.277*w,.34*h,8,.277*w,.34*h,.7*w)
  for(const [n,col] of [[0,'#fff0ae'],[.21,'#fd865e'],[.33,'#87397e'],[.54,'#2d256c'],[1,'#080e30']])g.addColorStop(n,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.save();c.translate(.278*w,.35*h)
  for(let j=0;j<48;j++){
   c.rotate(TAU/48);c.beginPath();c.moveTo(0,0);c.lineTo(1240,-33);c.lineTo(1240,34);c.fillStyle='#ffe2a411';c.fill()
  }
  c.restore()
  for(let j=0;j<190;j++){
   const x=(.5+.5*sin(j*27.325))*w,y=(.5+.5*cos(j*3.721))*h,r=j%9===1?2:1
   c.fillStyle='#fff9c99c';c.fillRect(x,y,r,r)
  }
  for(let k=0;k<4;k++){
   c.fillStyle=['#7b477f77','#5e377b98','#251f64aa','#10113e'][k]
   c.beginPath();c.moveTo(0,h)
   for(let x=0;x<w+15;x+=14){
    c.lineTo(x,h*(.50+k*.117+.08*sin(.013*x+k)+.048*cos(x*.026+4*k)+.017*sin(x*.085)))
   }
   c.lineTo(w,h);c.fill()
  }
 })
 plinth(scene)
 const islands=[island(scene,-2.54,.37,-4.65,.745),island(scene,2.73,.72,-3.78,.55)]
 const clouds=group(scene)
 for(let j=0;j<14;j++)for(let k=0;k<8;k++){
  const x=sin(2.4*j)*6.83+.254*k
  ball(clouds,k%3?0x8863b4:0x564f9d,x,-1.62+.81*sin(j*4.7)+.311*cos(k*2.2),-4-.416*j,.775+.312*sin(k),.512+.268*sin(k),.61,stone,10)
 }
 batch(clouds,false)
 const cast=group(scene),heroes=[2,4,5].map(i=>opponent(models[i]))
 const layout=[[-.03,0,-.341,1.17,.12],[-1.02,0,.71,.89,.41],[1.09,0,.71,.89,-.38]]
 heroes.forEach((hero,i)=>{
  const [x,y,z,scale,angle]=layout[i]
  cast.add(hero);hero.position.set(x,y,z);hero.rotation.y=angle;hero.scale.multiplyScalar(scale)
  shade(cast,x,z,i===0?2.42:1.567,i===0?1.562:1.168,.95,.026)
 })
 const aura=group(scene,0,1.459,-1.76)
 glow(aura,0xffce65,0,0,-.14,5.63,.88)
 for(const r of [1.677,1.737])tor(aura,0xffed9a,0,0,0,r,.011,lit,100)
 for(let j=0;j<16;j++){
  const a=TAU*j/16
  box(aura,0xfff4c8,1.705*sin(a),1.705*cos(a),0,.08,.08,.02,lit).rotation.z=.785-a
 }
 batch(aura,false)
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),105)
 scene.add(dust);dust.frustumCulled=false
 const spark=new T.Object3D()
 for(let i=0;i<105;i++)dust.setColorAt(i,new T.Color([0xff6435,0xffd26e,0xfff4b4][i%3]))
 const home=document.getElementById('home'),stage=document.getElementById('stage')
 let spin=0,grab=null,attack=0,chosen=0,last=0
 home.onpointerdown=e=>{
  if(e.target!==home||e.button!==0||!e.isPrimary)return
  const x=relativePoint(e,stage).x
  grab={x,start:x,id:e.pointerId};home.setPointerCapture(e.pointerId)
 }
 home.onpointermove=e=>{
  if(!grab||e.pointerId!==grab.id)return
  const x=relativePoint(e,stage).x
  spin+=(x-grab.x)*8.3;grab.x=x
 }
 home.onpointerup=e=>{
  if(!grab||e.pointerId!==grab.id)return
  if(Math.abs(grab.start-grab.x)<.012){
   chosen=grab.x<.19?1:grab.x>.37?2:0;attack=1
  }
  grab=null
 }
 home.onlostpointercapture=()=>grab=null
 return (t,aspect)=>{
  const dt=Math.min(.1,t-last);last=t
  camera.position.set(0,2.411,6.07)
  camera.lookAt(0,1.212,0);camera.aspect=aspect
  camera.zoom=Math.min(1,aspect/1.638)
  camera.setViewOffset(1000*aspect,1000,222*aspect,0,1000*aspect,1000)
  camera.updateProjectionMatrix()
  attack=Math.max(0,attack-dt*1.12)
  if(!grab)spin*=Math.exp(-dt*3.3)
  heroes.forEach((hero,i)=>hero.userData.pose(t+i,0,i===chosen?attack:0,0))
  islands[0].position.y=.37+.072*sin(1.7*t)
  islands[1].position.y=.72+.116*cos(1.4*t)
  clouds.position.x=sin(.21*t)*.538
  aura.rotation.z=t*.088
  cast.rotation.y=spin+.087*sin(.945*t)
  for(let i=0;i<dust.count;i++){
   const a=i*2.39,y=(t*(.19+.043*(i%3))+i*.137)%4.7
   spark.position.set(sin(a)*3+.317*sin(t+a),y-.6,1.672*cos(a)-.66)
   spark.scale.set(.016,.047,.007).multiplyScalar(Math.max(0,sin(y*.67))*(.813+.58*cos(t*3+a)))
   spark.rotation.set(t+a,a,1.54*cos(a+t));spark.updateMatrix();dust.setMatrixAt(i,spark.matrix)
  }
  dust.instanceMatrix.needsUpdate=true
  return [scene,camera]
 }
}


export function fullscreen(stage,button){
 const note=document.getElementById('screenTip')
 let id
 const state=()=>document.fullscreenElement||document.webkitFullscreenElement
 function update(){
  button.classList.toggle('shrink',!!state())
  button.title=state()?'Выйти из полного экрана':'На весь экран'
  button.setAttribute('aria-label',button.title)
 }
 button.onclick=async()=>{
  try{
   if(state())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
   else{
    const root=document.documentElement
    await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
    try{await screen.orientation.lock('landscape')}catch{}
   }
  }catch{
   note.hidden=false;clearTimeout(id);id=setTimeout(()=>note.hidden=true,5200)
  }
 }
 for(const evt of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(evt,update)
 update()
}
