import * as T from 'three'
import {group,ball,cyl,box,tor,metal,lit,batch,glow,PI,TAU,sin,cos,clamp,C} from './mesh.js'

// Fixed ground marker. The inner dashed circle closes as the timer runs down.
function marker(parent){
 const uniforms={timeLeft:{value:1},accent:{value:C(0xff5634)}}
 const material=new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,depthTest:false,
  vertexShader:`varying vec2 p;
   void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;
   uniform float timeLeft;
   uniform vec3 accent;
   void main(){
    float r=length(p),a=atan(p.y,p.x),aa=max(fwidth(r),.001);
    float edge=1.-smoothstep(.030,.030+aa,abs(r-.97));
    float dash=step(.02,sin(a*16.+timeLeft*11.))*(1.-smoothstep(.010,.010+aa,abs(r-.87)));
    float pulse=1.-smoothstep(.012,.012+aa,abs(r-timeLeft*.81));
    vec2 k=abs(p);float arrow=max(k.x,k.y)-.68;
    float teeth=step(0.,arrow)*step(min(k.x,k.y),arrow*.62)*step(arrow,.14);
    float bright=max(teeth,max(pulse,dash));
    float coverage=1.-smoothstep(1.,1.+aa,r);
    vec3 surface=mix(vec3(.86,.012,.014),accent,edge);
    surface=mix(surface,vec3(1.,.92,.56),bright);
    gl_FragColor=vec4(surface,coverage*max(.14+.24*pow(r,4.)+.06*sin(timeLeft*20.),max(edge,bright)));
    #include <colorspace_fragment>
   }`
 })
 const disc=new T.Mesh(new T.PlaneGeometry(2.1,2.1),material)
 parent.add(disc);disc.rotation.x=-PI/2;disc.position.y=.22
 return uniforms
}
function shell(parent,nuclear){
 const model=group(parent),gold=0xffb415,trim=nuclear?gold:0xff3120
 ball(model,0x29304a,0,0,0,.368,.52,.368,metal,32)
 for(const y of [-.24,.22])tor(model,trim,0,y,0,.325,.043,lit).rotation.x=PI/2
 cyl(model,0x3b4056,0,.51,0,.116,.23,.31,metal)
 for(let i=0;i<4;i++){
  const t=i*PI/2
  box(model,trim,.184*sin(t),.67,.184*cos(t),.06,.39,.33,metal,.02).rotation.y=t
 }
 tor(model,trim,0,.844,0,.298,.039,metal).rotation.x=PI/2
 ball(model,trim,0,-.477,0,.133,.085,.133,lit)
 if(nuclear){
  cyl(model,gold,0,0,0,.375,.375,.32,lit,40)
  for(let i=0;i<8;i++){
   const t=i*PI/4
   box(model,0x181020,.373*sin(t),0,.373*cos(t),.115,.33,.022,lit).rotation.set(0,t,-.45,'YXZ')
  }
 }
 batch(model,false)
 const tail=glow(model,trim,0,1.19,0,1.3,1)
 tail.scale.y=3.1
 model.scale.setScalar(nuclear?1.57:1.04)
 return model
}

// Reuse one instanced plume. The large blast has a rising stem and a rolling cap.
function plume(parent){
 const count=52,mat=new T.MeshStandardMaterial({roughness:1,transparent:true,depthWrite:false})
 const cloud=new T.InstancedMesh(new T.SphereGeometry(1,16,10),mat,count)
 parent.add(cloud);cloud.frustumCulled=false
 const o=new T.Object3D(),color=C(0),white=C(0xfffbc1),fire=C(0xff6812),ash=C(0x3a3149)
 return (t,nuke)=>{
  cloud.count=nuke?count:20
  const lift=1-(1-t)**4
  mat.opacity=1-clamp((t-.34)/.66)
  mat.emissive.setRGB(1,.17,.008).multiplyScalar(2.6*(1-t)**6)
  for(let i=0;i<cloud.count;i++){
   const a=i*2.4+t*.84,seed=.5+.5*sin(i*23.3)
   let r,y,s
   if(!nuke||i<16){
    r=(.17+.84*seed)*lift*(nuke?3.6:1.63)
    y=.19+lift*(1.4-seed)*(nuke?.68:1.34)
    s=(.32+.29*seed)*(nuke?1.44:1)
   }else if(i<30){
    r=.25+seed*.14;y=(i-14)*.21*lift;s=.58+.16*seed
   }else{
    r=(i<46?1.58:.71)*lift
    y=(3.31+(i<46?.36:.87)+.33*seed)*lift
    s=.74+.48*seed
   }
   o.position.set(sin(a)*r,y,cos(a)*r)
   o.scale.setScalar(s*(.29+lift)*Math.sqrt(1-t));o.scale.y*=.87
   o.updateMatrix();cloud.setMatrixAt(i,o.matrix)
   color.copy(white).lerp(fire,clamp(t*5+seed*.46)).lerp(ash,clamp(t*2.6-.42+seed*.54))
   cloud.setColorAt(i,color)
  }
  cloud.instanceMatrix.needsUpdate=cloud.instanceColor.needsUpdate=true
 }
}

export function createRaids(scene,banner,{hit,note,blast,rumble},random=Math.random){
 const root=group(scene),warning=group(root),explosion=group(root),uniforms=marker(warning)
 const bombs=[shell(root,false),shell(root,true)],smoke=plume(explosion)
 const hot=glow(explosion,0xff8821,0,1,0,4)
 let wait,rare,strike,age,duration,radius,nuke,phase
 function clear(){
  root.visible=bombs[0].visible=bombs[1].visible=false;banner.hidden=true;phase='waiting'
 }
 function reset(){
  clear();strike=0;wait=4+3*random();rare=random()<.10
 }
 function start(all){
  // Roll once per match. Only the second strike can be nuclear.
  strike++;nuke=rare&&strike===2
  const live=all.filter(a=>a.hp>0),units=live.filter(a=>!a.structure)
  const pool=units.length&&random()<.86?units:live
  const a=pool[Math.floor(random()*pool.length)]
  const lead=a.walk?a.side*a.speed*.87:0
  root.position.set(clamp(a.x+lead+random()-.5,-8.25,8.25),0,clamp(a.z+random()-.5,-3.3,2.6))
  root.visible=warning.visible=true;explosion.visible=false
  radius=nuke?3.95:1.82;duration=nuke?3:1.8
  warning.scale.setScalar(radius)
  uniforms.accent.value.setHex(nuke?0xffdc16:0xff4326)
  banner.hidden=false;banner.classList.toggle('atomic',nuke)
  banner.querySelector('b').textContent=nuke?'☢  ЯДЕРНЫЙ УДАР':'⚠  БОМБА'
  phase='fall';age=0
  note(nuke?380:690,.36,.056,nuke?830:470,'triangle')
 }
 function impact(all){
  const {x,z}=root.position,tone=nuke?0xffde55:0xff7425
  for(const a of all){
   if(!a.hp)continue
   const d=Math.hypot(a.x-x,a.z-z)/radius
   if(d<=1)hit({tone},a,Math.round((nuke?1100:300)*(1-.4*d*d)),true)
  }
  blast(x,z,tone,radius)
  if(nuke)blast(x,z,0xfff5dc,5.6)
  note(152,nuke?1.62:.77,.22,29,'triangle')
  note(76,nuke?2:.81,.17,24)
  rumble(nuke?.23:.105)
  banner.hidden=true;warning.visible=bombs[+nuke].visible=false
  explosion.visible=true;phase='smoke';age=0
 }
 function update(dt,all){
  if(phase==='waiting'){
   if((wait-=dt)>0)return
   start(all)
  }
  age+=dt
  if(phase==='fall'){
   const t=age/duration,fall=clamp(1-(duration-age)/(nuke?1.47:1.14))
   uniforms.timeLeft.value=1-t
   banner.querySelector('span').textContent=Math.max(0,duration-age).toFixed(1).replace('.',',')+' с'
   banner.style.setProperty('--remaining',1-t)
   const obj=bombs[+nuke]
   obj.visible=fall>0
   obj.position.set((1-fall)*1.44,.59+7.86*(1-fall*fall),0)
   obj.rotation.set(-.17,age*4,-.23)
   if(t<1)return
   impact(all)
  }
  const life=nuke?2.16:.98,t=clamp(age/life)
  smoke(t,nuke)
  hot.material.opacity=1.6*(1-t)**3;hot.scale.setScalar(radius*2)
  if(t===1){clear();wait=4+random()*5}
 }
 return {update,reset,clear}
}
