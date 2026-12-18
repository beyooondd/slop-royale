import * as T from 'three'
import {group,C,glow,canvas,TAU,cos,sin,box,tor,batch,lit,metal} from './mesh.js'
import {opponent} from './optimize.js'
export function showcase(studio,models){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,30)
 scene.environment=studio.environment;scene.environmentIntensity=.54
 for(let l of studio.children)if(l.isLight)scene.add(l.clone())
 scene.background=canvas(1536,864,(c,w,h)=>{
  const g=c.createRadialGradient(w*.29,h*.36,17,w*.38,h*.46,w*.71)
  g.addColorStop(0,'#52e4ff');g.addColorStop(.28,'#1685e4');g.addColorStop(.66,'#1243a0');g.addColorStop(1,'#181c64')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.translate(w*.29,h*.45)
  for(let i=0;i<32;i++){
   c.rotate(TAU/32);c.beginPath();c.moveTo(0,0);c.lineTo(1300,-46);c.lineTo(1300,52);c.fillStyle='#beffff10';c.fill()
  }
  c.rotate(Math.PI/4)
  for(let i=-16;i<17;i++)for(let j=-16;j<17;j++){
   c.beginPath();c.roundRect(i*85,j*85,84,84,9);c.strokeStyle='#02196d38';c.lineWidth=2;c.stroke()
   c.fillStyle=(i+j)%2?'#ffffff08':'#080a840d';c.fill()
  }
 })
 const cast=group(scene),characters=[0,5,4].map(i=>opponent(models[i]))
 const [wang,rafik,ignis]=characters
 cast.add(...characters)
 wang.position.set(-.016,-.73,.63);wang.rotation.y=.27
 rafik.position.set(-.47,-.49,-.41);rafik.rotation.y=-.44;rafik.scale.multiplyScalar(.81)
 ignis.position.set(.5,.083,-.7);ignis.rotation.y=.46;ignis.scale.multiplyScalar(.595)
 const aura=group(cast,0,.68,-1.81)
 glow(aura,0x68ffff,0,0,-.11,4.29,1.19)
 for(let r of [.846,.882])tor(aura,0xaffbff,0,0,0,r,.005,lit,96)
 for(let i=0;i<16;i++){
  const t=TAU*i/16
  box(aura,0xffeba0,.864*sin(t),.864*cos(t),0,.041,.041,.02,lit).rotation.z=.785-t
 }
 batch(aura,false)
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffffff}),64)
 cast.add(dust);dust.frustumCulled=false
 const spark=new T.Object3D()
 return (t,aspect)=>{
  const size=Math.max(.815,1.12/aspect)
  Object.assign(camera,{left:-size*aspect*.564,right:size*aspect*1.436,top:size,bottom:-size})
  camera.position.set(0,.485,6);camera.lookAt(0,.485,0);camera.updateProjectionMatrix()
  characters.forEach((hero,i)=>hero.userData.pose(t+i,0,0,0))
  aura.rotation.z=t*.117
  ignis.position.y=.012+.038*sin(2.6*t)
  cast.rotation.y=.055*sin(t)
  for(let i=0;i<dust.count;i++){
   const a=i*2.39,y=(t*(.09+.033*(i%3))+i*.127)%2.4
   spark.position.set(sin(a)*1.48+.071*sin(t+a),y-.71,.78*cos(a))
   spark.scale.set(.008,.022,.006).multiplyScalar(Math.max(0,sin(y*1.309))*(.8+.45*cos(t*3+a)))
   spark.rotation.z=.51*cos(a+t);spark.updateMatrix();dust.setMatrixAt(i,spark.matrix)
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
