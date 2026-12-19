import {rocket} from './rocket.js'
import * as T from 'three'
import {outageRadius} from './tactics.js'
import {C,V,TAU,PI,sin,cos,clamp,glow,canvas,paving} from './mesh.js'
import {blue,red} from './garden.js'
const real=s=>s===2?0xffca22:s===1?blue:red
const height=a=>a.structure?1.9:a.flying?1.65:a.count?.53:.89
const center=a=>V(a.x,height(a),a.z)
const mix=(a,b,t)=>a+(b-a)*t
export function battleEffects(scene,camera,note){
 const list=[],labels=[]
 let side=1,rumble=0,frozen=false
 function add(o,life,animate){
  scene.add(o);list.push({o,life,t:0,animate,live:frozen})
  animate(0)
 }
 function discard(o){
  o.removeFromParent()
  if(o.isGroup)return // Shared batched rocket geometry and materials
  if(!o.isSprite)o.geometry.dispose()
  o.material.dispose()
  if(o.isInstancedMesh)o.dispose()
 }
 function clean(player){
  side=player;rumble=0;frozen=false
  for(const {o} of list)discard(o)
  for(const l of labels)l.el.remove()
  list.length=labels.length=0
 }
 const mat=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 function draw(dt,stop){
  frozen=!!stop
  for(let j=list.length-1;j>=0;j--){
   const f=list[j]
   if(stop&&!f.live)continue
   f.t+=dt/f.life
   if(f.t>=1){discard(f.o);list.splice(j,1)}else f.animate(f.t)
  }
  for(let j=labels.length-1;j>=0;j--){
   const f=labels[j];f.t+=dt/.8
   if(f.t>=1){f.el.remove();labels.splice(j,1);continue}
   const p=camera.project(f.x,f.y+f.t*.89,f.z,side)
   f.el.style.left=100*p.x+'%';f.el.style.top=100*p.y+'%'
   f.el.style.opacity=clamp(2-f.t*2)
  }
  rumble=Math.max(0,rumble-dt*.46)
 }
 function label(a,text,style){
  if(labels.length>20)return
  const el=document.createElement('div')
  el.className='floatNum '+style;el.textContent=text
  document.getElementById('numbers').append(el)
  const status=style==='offline'||style==='reboot'||style==='complaint'
  labels.push({x:status?a.x:a.x+.24*side,y:height(a)+(style==='heal'?1:status?1.51:.36),z:a.z,t:0,el})
 }
 function halo(x,y,z,tone,size,duration,opacity=1){
  const o=glow(scene,tone,x,y,z,size,opacity)
  add(o,duration,t=>{o.material.opacity=opacity*(1-t)**2;o.scale.setScalar(size*(1+t*.37))})
 }
 function sparks(p,tone,r,duration,count=10,stone=false){
  const g=stone?new T.DodecahedronGeometry(.091):new T.OctahedronGeometry(.035)
  const pieces=new T.InstancedMesh(g,mat(tone),count)
  const temp=new T.Object3D()
  pieces.frustumCulled=false
  add(pieces,duration,t=>{
   for(let j=0;j<count;j++){
    const theta=j*2.4+1,u=r*t*(.34+(j%7)/8)
    temp.position.set(p.x+sin(theta)*u,.21+4*t*(1-t)*r*(.38+(j%4)/5),p.z+cos(theta)*u)
    temp.rotation.set(t*3,j-t*3,t*6+.76*j);temp.scale.set(1,stone?1.1:3,1).multiplyScalar(1-.48*t)
    temp.updateMatrix();pieces.setMatrixAt(j,temp.matrix)
   }
   pieces.material.opacity=clamp(2-t*2);pieces.instanceMatrix.needsUpdate=true
  })
 }
 function blast(x,z,c,r=1){
  const ring=new T.Mesh(new T.RingGeometry(.91,1,48),mat(c))
  ring.rotation.x=PI/2;ring.position.set(x,.216,z)
  add(ring,.47,t=>{ring.material.opacity=1-t;ring.scale.setScalar(r*(1-(1-t)**3))})
  halo(x,.53,z,c,2.08*r,.41,.98)
  sparks({x,z},c,r,.57)
 }
 function arc(a,b,tone,duration=.23,zigzag=true){
  const from=center(a),to=center(b)
  const path=[from]
  for(let k=1;k<7;k++){
   const v=from.clone().lerp(to,k/7)
   if(zigzag){v.y+=.13*sin(k*4);v.z+=.1*cos(k*3)}
   path.push(v)
  }
  path.push(to)
  const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),13,zigzag?.036:.054,5,false),mat(tone))
  add(o,duration,t=>o.material.opacity=1-t*t)
 }
 // Build the two shared chat textures only on MAX's first shot.
 const messages=[]
 function messageShot(a,b,duration){
  const urgent=a.hits%3===2
  const map=messages[+urgent]??=canvas(128,108,c=>{
   c.fillStyle='#111444'
   c.beginPath();paving(c,1,2,126,89,30);c.fill()
   c.fillStyle=urgent?'#ee1c67':'#275cfe'
   c.strokeStyle='#e3ffff';c.lineWidth=6
   c.beginPath();paving(c,7,7,114,77,24);c.fill();c.stroke()
   c.beginPath();c.moveTo(22,71);c.lineTo(17,104);c.lineTo(54,81);c.fill()
   c.fillStyle='white'
   if(urgent){
    c.fillRect(57,19,14,31);c.fillRect(57,58,14,13)
   }else for(const x of [34,64,94]){
    c.beginPath();c.arc(x,46,9,0,TAU);c.fill()
   }
  })
  const from=center(a),to=V()
  const packet=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
  add(packet,duration,t=>{
   const size=(urgent?.73:.6)*(.68+.32*sin(t*PI))
   packet.position.lerpVectors(from,to.set(b.x,height(b),b.z),t)
   packet.position.y+=.44*sin(t*PI)
   packet.scale.set(size,.844*size,1)
   packet.material.rotation=.12*sin(t*TAU)*a.side
  })
  note(urgent?780:590,.068,.014,urgent?328:830,'sine')
 }
 function outage(a){
  const {x,z}=a
  label(a,'ПЕРЕЗАГРУЗКА','reboot')
  const n=32,parts=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(0xffffff),n)
  const transform=new T.Object3D()
  parts.frustumCulled=false
  for(let j=0;j<n;j++)parts.setColorAt(j,C([0x40e8ff,0x7377ff,0xffffff,0xff4195][j%4]))
  add(parts,.73,t=>{
   const r=outageRadius*(1-(1-t)**3)
   for(let j=0;j<n;j++){
    const theta=TAU*j/n+.26*t
    transform.position.set(x+sin(theta)*r,.13+.72*(1-t)**2,z+cos(theta)*r)
    transform.rotation.y=theta
    transform.scale.set(.135*r,.092,.083)
    transform.updateMatrix();parts.setMatrixAt(j,transform.matrix)
   }
   parts.instanceMatrix.needsUpdate=true;parts.material.opacity=clamp(2.5-2.5*t)
  })
  note(695,.18,.041,150,'triangle')
  note(438,.12,.032,654,'sine',.56)
  note(783,.18,.026,952,'sine',.68)
 }
 function shot(a,b,duration){
  if(a.i===47){
   const start=center(a),end=V()
   for(let j=0;j<4;j++){
    const drop=new T.Mesh(new T.SphereGeometry(j?.077:.166,12,8),mat(j%2?0xffbe6e:0x682909))
    add(drop,duration,t=>{
     const u=clamp(t-j*.078)
     drop.position.lerpVectors(start,end.set(b.x,height(b),b.z),u)
     drop.position.y+=sin(PI*u)*(.58+j*.044)
     drop.lookAt(end);drop.scale.z=1.55
    })
   }
   note(280,.14,.037,91,'triangle');return
  }
  if(a.i===38){
   const start=center(a),end=V(),core=new T.Mesh(new T.SphereGeometry(.182,14,10),mat(0x05010a))
   const aura=glow(scene,0x972dff,0,0,0,1.52,1.46)
   const ring=new T.Mesh(new T.TorusGeometry(.216,.026,6,24),mat(0xe770ff))
   add(core,duration,t=>{
    core.position.lerpVectors(start,end.set(b.x,height(b),b.z),t)
    core.position.y+=.39*sin(PI*t);aura.position.copy(core.position);ring.position.copy(core.position)
    ring.rotation.set(t*8,t*13,t*5)
   })
   add(ring,duration,()=>{});add(aura,duration,()=>{})
   note(325,.28,.067,46,'triangle');return
  }
  if(a.i===37)return messageShot(a,b,duration)
  const from=center(a),to=V(),c=a.structure?real(a.side):a.tone
  const tear=a.i===41
  const o=new T.Mesh(tear?new T.SphereGeometry(.123,10,8):a.structure?new T.SphereGeometry(.098,9,8):new T.OctahedronGeometry(.091),mat(c))
  const trail=glow(scene,c,0,0,0,.81,1.45)
  o.scale.z=tear?1.46:a.structure?1:2.7
  add(o,duration,t=>{
   to.set(b.x,height(b),b.z);o.position.lerpVectors(from,to,t)
   o.position.y+=sin(t*PI)*(a.structure?.55:.26)
   o.lookAt(to);trail.position.copy(o.position)
  })
  add(trail,duration,()=>{})
 }
 function slash(a){
  const arc=new T.Mesh(new T.RingGeometry(.68,.77,28,1,-1.24,2.4),mat(a.tone))
  arc.position.set(a.x,height(a),a.z);arc.rotation.x=-1.18
  add(arc,.24,t=>{
   arc.rotation.z=a.angle-PI/2+t*1.37-.71
   arc.scale.setScalar((a.count?.55:.9)*(.72+.62*t));arc.material.opacity=1-t
  })
 }
 function launch(a,delay){
  const body=rocket(),up=V(0,1,0),dir=V()
  const dx=a.x-a.startX,dz=a.z-a.startZ
  const path=(p,t)=>p.set(a.startX+t*dx,1.9-1.6*t+10*t*(1-t),a.startZ+t*dz)
  const fire=glow(scene,0xff7900,0,0,0,2,.95)
  const smoke=new T.InstancedMesh(new T.SphereGeometry(1,8,6),mat(0xffdbac,.55),20)
  const part=new T.Object3D()
  smoke.frustumCulled=false
  add(smoke,delay+.28,t=>{
   for(let j=0;j<20;j++){
    const u=t*(delay+.28)/delay-j*.014
    path(part.position,clamp(u))
    part.scale.setScalar(u>0&&u<1?.09+.014*j:0)
    part.updateMatrix();smoke.setMatrixAt(j,part.matrix)
   }
   smoke.material.opacity=.56*clamp((1-t)*4)
   smoke.instanceMatrix.needsUpdate=true
  })
  add(fire,delay,()=>{})
  const shake=!matchMedia('(prefers-reduced-motion: reduce)').matches
  add(body,delay,t=>{
   path(body.position,t)
   dir.set(dx,8.4-20*t,dz).normalize()
   body.quaternion.setFromUnitVectors(up,dir)
   body.scale.setScalar(.78+.18*sin(PI*t))
   fire.position.copy(body.position).addScaledVector(dir,-body.scale.x)
   fire.scale.setScalar(1.9+.38*sin(93*t))
   if(shake)rumble=Math.max(rumble,.035+.06*t*t)
  })
 }
 function meteor(p,delay=.44,size=.24){
  const rock=new T.Mesh(new T.IcosahedronGeometry(size,0),mat(0xff6734))
  const trail=glow(scene,0xff990a,0,0,0,size*7,1.69)
  add(rock,delay,t=>{
   rock.position.set(p.x-2*(1-t),.28+4.7*(1-t*t),p.z-.45*(1-t))
   rock.rotation.x=t*9;rock.rotation.z=t*7;trail.position.copy(rock.position)
  })
  add(trail,delay,()=>{})
 }
 function ritual(a,life,delay){
  const sun=a.i===44,{x,z,radius:r}=a
  const violet=sun?0xaa32ff:0x34ff9c,red=sun?0xff143d:0x1bcf8c
  const shade=new T.Mesh(new T.CircleGeometry(r,64),mat(0x030011))
  shade.rotation.x=-PI/2;shade.position.set(x,.104,z)
  add(shade,life,t=>shade.material.opacity=(sun?.84:.42)*clamp(t*22)*clamp((1-t)*6))
  // One surface for the moving corona, with the hit boundary at unit radius.
  const aura=new T.Mesh(new T.PlaneGeometry(2.4*r,2.4*r),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{phase:{value:0},eclipse:{value:sun?1:0}},
   vertexShader:`varying vec2 v;
    void main(){v=(uv-.5)*2.4;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;
    uniform float phase,eclipse;
    void main(){
     float d=length(v),a=atan(v.y,v.x+.00001),t=phase*mix(19.,5.,eclipse);
     float surge=sin(7.*a+9.*d-t*3.)*.52+sin(11.*a-15.*d+t*5.)*.26+sin(23.*a+t*4.)*.18;
     float rim=abs(d-.952+.08*surge);
     float threads=pow(max(0.,sin(d*25.-t*4.+surge*2.6)),4.);
     float shine=.25*threads+.28*surge+.88*exp(-rim*10.);
     vec3 cold=mix(vec3(.05,.65,.26),vec3(.62,.02,1.),eclipse);
     vec3 hot=mix(vec3(.32,1.,.75),vec3(1.,.035,.13),eclipse);
     vec3 rgb=mix(cold,hot,smoothstep(.55,1.,d+.14*surge))*max(.0,shine)+.8*exp(-rim*64.);
     float fade=smoothstep(0.,.09,phase)*(1.-smoothstep(.77,1.,phase));
     gl_FragColor=vec4(rgb,fade*(1.-smoothstep(.94,1.16,d))*.89);
    }`
  }))
  aura.rotation.x=-PI/2;aura.position.set(x,.12,z);aura.renderOrder=1
  add(aura,life,t=>aura.material.uniforms.phase.value=t)
  for(let k=0;k<4;k++){
   const ring=new T.Mesh(new T.RingGeometry(r-.08,r,64,1,0,k?PI*1.54:TAU),mat(k%2?violet:red))
   ring.renderOrder=2;ring.position.set(x,.132+k*.034,z)
   add(ring,life,t=>{
    ring.rotation.set(-PI/2,0,k*2+t*life*(k%2?4:-3))
    ring.scale.setScalar(k===0?1:.4+.59*((t*life+k*.33)%1))
    ring.material.opacity=clamp((1-t)*6)
   })
  }
  if(!sun)return
  const shadeLayer=document.getElementById('eclipseShade')
  shadeLayer.getAnimations().filter(anim=>anim.id==='eclipse').forEach(anim=>anim.cancel())
  shadeLayer.animate([
   {opacity:0},
   {opacity:.82,offset:.36},
   {opacity:1,offset:.45},
   {opacity:.83,offset:.55},
   {opacity:0}
  ],{id:'eclipse',duration:life*1000,easing:'linear'})
  const disk=new T.Mesh(new T.SphereGeometry(.55,24,16),mat(0x05000c))
  const corona=new T.Mesh(new T.TorusGeometry(.56,.058,8,48),mat(red))
  for(const o of [disk,corona]){
   o.position.set(x,2.52,z);o.rotation.x=-1.05
   add(o,life,t=>o.scale.setScalar(clamp(t*9)*clamp((.88-t)*4)))
  }
  halo(x,2.5,z,red,3.8,life)
  for(let k=0;k<3;k++){
   const beam=new T.Mesh(new T.CylinderGeometry(.13+k*.08,.23+k*.17,2.6,20),mat([0xffeeee,red,violet][k]))
   beam.renderOrder=3;beam.position.set(x,1.31,z)
   add(beam,life,t=>{
    const f=clamp(1-Math.abs(t*life-delay)*2.65)
    beam.scale.set(f*f,1,f*f);beam.material.opacity=f/(1+k*.65)
   })
  }
 }
 function zone(a,{life,delay}){
  if(a.i===44||a.i===45)return ritual(a,life,delay)
  if(a.i===36){
   const {x:dx,z:dz}=a.dir,yaw=-Math.atan2(dz,dx)
   for(let j=0;j<5;j++){
    const band=j===1||j===3,r=band?.6:.51
    const o=new T.Mesh(new T.CylinderGeometry(r,r,band?.24:j===2?1.38:.62,16),new T.MeshStandardMaterial({color:band?0x7394bc:0xb05925,metalness:band?.7:0}))
    const off=[-1.12,-.79,0,.79,1.12][j]
    o.rotation.set(PI/2,yaw,0,'YXZ')
    add(o,life,t=>{o.position.set(a.x+dx*6*t-dz*off,.63+.13*Math.abs(sin(16*t)),a.z+dz*6*t+dx*off)})
   }
   const teeth=new T.InstancedMesh(new T.ConeGeometry(.15,.43,6),new T.MeshStandardMaterial({color:0xd9eeff,metalness:.48}),12)
   const peg=new T.Object3D()
   teeth.frustumCulled=false
   add(teeth,life,t=>{
    for(let k=0;k<12;k++){
     const angle=k*PI/3-11*t,u=6*t-.72*sin(angle),v=k<6?-.79:.79
     peg.position.set(a.x+dx*u-dz*v,.63+.13*Math.abs(sin(16*t))+.72*cos(angle),a.z+dz*u+dx*v)
     peg.rotation.set(0,yaw,angle,"YXZ");peg.updateMatrix();teeth.setMatrixAt(k,peg.matrix)
    }
    teeth.instanceMatrix.needsUpdate=true
   })
   for(let k=0;k<6;k++)note(95+k*4,.21,.08,40,'triangle',k*.19)
   return
  }
  const ring=new T.Mesh(new T.RingGeometry(.97,1,60),mat(a.tone))
  ring.rotation.x=-PI/2;ring.position.set(a.x,.22,a.z);ring.scale.setScalar(a.radius)
  add(ring,life,t=>ring.material.opacity=clamp((1-t)*4))
  if(a.i===46)launch(a,delay)
  if(a.i===16)meteor(a,delay,.48)
  if(a.i===29){
   const box=new T.Mesh(new T.BoxGeometry(.75,.75,.75),mat(0xff9326))
   const canopy=new T.Mesh(new T.SphereGeometry(.76,16,8,0,TAU,0,1.25),mat(0xffdd58))
   add(box,delay,t=>{box.position.set(a.x+.22*sin(t*7),.28+4*(1-t),a.z);box.rotation.y=t*3})
   add(canopy,delay,t=>{canopy.position.copy(box.position);canopy.position.y+=.6;canopy.material.opacity=clamp(5-5*t)})
  }
  if(a.i===35){
   const frost=new T.Mesh(new T.CircleGeometry(a.radius,48),mat(0x5acfff))
   frost.rotation.x=-PI/2;frost.position.set(a.x,.2,a.z)
   add(frost,life,t=>{frost.scale.setScalar(clamp(t*16));frost.material.opacity=.35*clamp((1-t)*5)})
   for(let j=0;j<6;j++){
    const angle=j*TAU/6
    const shard=new T.Mesh(new T.OctahedronGeometry(.22),mat(0xbdffff))
    shard.position.set(a.x+2.25*cos(angle),.32,a.z+2.25*sin(angle))
    add(shard,life,t=>{shard.scale.y=3*clamp(t*16)*clamp((1-t)*7);shard.material.opacity=.84*(1-t*t)})
   }
  }
  if([17,27,28,35].includes(a.i)){
   const bits=new T.InstancedMesh(new T.OctahedronGeometry(.056),mat(a.tone),48)
   const temp=new T.Object3D()
   bits.frustumCulled=false
   add(bits,life,t=>{
    for(let j=0;j<48;j++){
     const u=(t*life+j*.087)%1,angle=2.4*j+t*life*(a.i===27?9:1)
     const r=a.radius*(a.i===27?.1+u*.86:.21+(j%11)*.073)
     temp.position.set(a.x+r*cos(angle),.14+(a.i===17?1-u:u)*2.68,a.z+r*sin(angle))
     temp.scale.set(1,a.i===27?4:1.4,1).multiplyScalar(sin(PI*u))
     temp.rotation.set(angle,j*1.7,t*8)
     temp.updateMatrix();bits.setMatrixAt(j,temp.matrix)
     if(a.i===28)bits.setColorAt(j,C([0xff53dd,0x64ffff,0xffde42][j%3]))
    }
    bits.instanceMatrix.needsUpdate=true
   })
  }
 }
 function vortex({x,z},{life,radius}){
  note(244,life,.11,32,'triangle')
  halo(x,.22,z,0x9d37ff,5,life,.74)
  // Tapered helical ribbons leave gaps so trapped troops stay visible.
  for(let j=0;j<4;j++){
   const pos=[],ix=[]
   for(let k=0;k<=54;k++){
    const u=k/54,angle=u*TAU*1.32+j*PI/2,r=.21+u*radius*.82
    const y=.09+u*u*1.55,h=(j%2?.052:.44)*sin(PI*u)
    for(const dy of [0,h])pos.push(r*cos(angle),y+dy,r*sin(angle))
    const n=k*2
    if(k)ix.push(n-2,n-1,n,n,n-1,n+1)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix)
   const o=new T.Mesh(g,mat(j%2?0xce72ff:0x090218))
   o.position.set(x,0,z)
   add(o,life,t=>{
    const f=Math.min(1,t*9,(1-t)*5)
    o.rotation.y=-t*TAU*3;o.scale.setScalar(f);o.material.opacity=.93*f
   })
  }
 }
 function ultimate(a){
  if(a.i===49){
   blast(a.x,a.z,0x24ff98,2.1)
   for(const [j,hz] of [392,784,523,1046,1568].entries())note(hz,.14,.037,hz*.92,'square',j*.085)
   note(115,.78,.128,38,'triangle')
   return
  }
  if(a.i===38){
   note(170,.9,.16,39,'triangle')
   for(const s of [-1,1]){
    const o=new T.Mesh(new T.TorusGeometry(.76,.044,6,48),mat(s>0?0xf094ff:0x260244))
    add(o,4,t=>{o.position.set(a.x,.94,a.z);o.rotation.set(.96,t*16*s,.22);o.visible=!!a.hp&&a.mirror>0})
   }
  }
  if(a.i===37)return outage(a)
  rumble=.084
  blast(a.x,a.z,a.tone,1.55)
  if(a.i===30){
   const {x,z}=a
   note(155,.65,.1,32,'triangle');rumble=.16
   for(let j=0;j<6;j++){
    const ring=new T.Mesh(new T.TorusGeometry(1,.018,6,32,1.48),mat(j%2?0xa9fff4:0x19edce))
    add(ring,.66,t=>{
     ring.position.set(x,.12+t*.86,z);ring.rotation.set(-PI/2,0,j*PI/3+6*t)
     ring.scale.setScalar(3.6-3.23*t);ring.material.opacity=1-t*t
    })
   }
  }
  if(a.i===0){
   const dest=a.side*9
   for(let j=0;j<14;j++){
    const x=a.trio?a.x+j*.63*sin(a.angle):mix(a.x,dest,j/13),z=a.z+.47*cos(j*3)+(a.trio?j*.63*cos(a.angle):0)
    const sword=new T.Mesh(new T.OctahedronGeometry(1),mat(j%2?0x8af4ff:0xf3ffff))
    sword.scale.set(.098,1.23,.085);sword.rotation.z=-a.side*.76
    add(sword,.97,t=>{
     const f=(t-.033*j)*2.04
     sword.visible=f>0;sword.position.set(x,2.67-2.72*f,z)
     sword.material.opacity=clamp(1-f)
    })
   }
  }
  if(a.i===5||a.i===11||a.i===7){
   const ring=new T.Mesh(new T.TorusGeometry(.72,.038,6,48,5),mat(a.tone))
   add(ring,.95,t=>{
    ring.position.set(a.x,.39+1.24*t,a.z);ring.rotation.set(PI/2+.17,0,9*t)
    ring.scale.setScalar(.54+1.47*t);ring.material.opacity=1-t
   })
  }
  for(let j=0;j<4;j++)note(261.6*2**(j/3),.47,.042,392*2**(j/3),'sine',j*.07)
 }
 function event(type,a,b){
  switch(type){
   case 'mirror':
    halo(a.x,1,a.z,0xbc4bff,2.4,.31)
    for(const enemy of b)arc(a,enemy,0xb046ff,.25)
    note(92,.27,.11,367,'triangle');break
   case 'land':blast(a.x,a.z,real(a.side),a.count?.42:.86);break
   case 'burst':
    if(a.i===44&&!matchMedia('(prefers-reduced-motion: reduce)').matches)rumble=Math.max(rumble,.245)
    blast(a.x,a.z,b.tone,b.r);break
   case 'bond':arc(a,b,0xff78be,.6,false);halo(b.x,.96,b.z,0xff86bf,2.4,.78);break
   case 'shield':halo(a.x,.96,a.z,0xffca41,2,.65);break
   case 'hit':
    halo(a.x,height(a),a.z,b.skill?b.a.tone:0xffedb1,b.skill?1.44:.74,.2)
    if(b.lost>185||a.structure&&b.lost>100)label(a,'−'+Math.round(b.lost),b.skill?'critical':'')
    break
   case 'spell':zone(a,b);if(a.i!==44&&a.i!==46)note(a.i===15?965:251,.32,.061,76,'triangle');break
   case 'pulse':
    blast(a.x,a.z,a.tone,a.radius)
    if(a.i===34){
     rumble=.19
     note(180,.8,.25,29,'triangle');note(85,1,.16,31,'sine',.085)
     for(let k=0;k<5;k++){
      const path=[]
      for(let j=0;j<=12;j++){
       const u=j/12,r=k?u*3:0
       path.push(V(a.x+r*cos(k*1.57)+.38*sin(j*4+k*j),.18+u*10,a.z+r*sin(k*1.57)+.35*sin(5*j)))
      }
      const curve=new T.CatmullRomCurve3(path)
      for(const outer of [true,false]){
       const bolt=new T.Mesh(new T.TubeGeometry(curve,36,(outer?.27:.115)*(k?.42:1),6,false),mat(outer?0xa35cff:0xffffcd))
       bolt.material.blending=T.AdditiveBlending
       add(bolt,.54,t=>bolt.material.opacity=(outer?.42:1)*(1-t*t)*(.72+.28*cos(t*36)))
      }
     }
    }
    if(a.i===35)for(let k=0;k<5;k++)note(1400+k*280,.55,.045,840,'sine',k*.045)
    if(a.i===15)for(let k=0;k<3;k++)arc({x:a.x+.41*k,z:a.z-1.8,flying:true},a,0xcefbff)
    if(a.i===46){
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)rumble=Math.max(rumble,.29)
     halo(a.x,.75,a.z,0xffef99,5.6,.64)
     sparks(a,0xffc635,3.3,.83,40)
     sparks(a,0x542947,2.4,.74,16,true)
     blast(a.x,a.z,0xffda73,a.radius*1.32)
    }
    if(a.i===16){rumble=.13;note(82,.36,.1,32,'triangle')}
    break
   case 'vortex':vortex(a,b);break
   case 'spill':
    sparks(b,0xffc940,.84,.37,9)
    note(214,.135,.026,377,'sine')
    note(309,.123,.023,157,'sine',.09)
    break
   case 'boost':
    halo(a.x,1.15,a.z,a.tone,1.98,.5)
    note(268,.194,.027,784,'triangle')
    break
   case 'fatigue':
    note(310,.193,.023,105,'triangle')
    break
   case 'whine':{
    const phrases=['Ну за что?!','Я так не играю!','Нечестно!','Ну хватит!']
    label(a,phrases[((a.cries-1)/2)%phrases.length],'complaint')
    const wave=new T.Mesh(new T.RingGeometry(.967,1,48),mat(a.tone))
    wave.rotation.x=PI/2;wave.position.set(a.x,.22,a.z)
    add(wave,.61,t=>{wave.scale.setScalar(b.radius*(1-(1-t)**2));wave.material.opacity=.87*(1-t*t)})
    break
   }
   case 'offline':
    label(a,'НЕТ СЕТИ','offline')
    blast(a.x,a.z,0x42caff,.87)
    note(655,.115,.021,166,'triangle')
    break
   case 'attack':
    if(a.i===48)note(820,.24,.028,1228,'sine')
    if(b.travel)shot(a,b.target,b.travel)
    else if(!a.stationary&&a.i!==24)slash(a)
    if(a.i===42)note(860,.145,.035,155,'triangle')
    break
   case 'death':
    if(a.i===37){
     label(a,'МАКС ВЫЛЕТЕЛ','offline')
     note(492,.24,.025,82,'triangle')
    }
    blast(a.x,a.z,real(a.side),a.structure?2:a.count?.48:.81)
    if(a.structure){sparks(a,0xaa906d,2.1,1,32,true);rumble=.18}
    if(a.structure)note(92,.45,.12,34,'triangle')
    break
   case 'steal':if(b>.5)label(a,'+'+Math.round(b)+' ⚡','charge');break
   case 'coffee':
    sparks(a,0x964520,.72,.36,9);sparks(a,0xffd68a,.54,.31,5)
    note(105+b*25,.09,.04,322,'sine');break
   case 'heal':label(a,'+'+Math.ceil(b),'heal');halo(a.x,1,a.z,0x78ff98,1.57,.37);break
   case 'undertow':arc(a,b,0x71fff2,.45,false);break
   case 'beam':arc(a,b,0xff4030,.34,false);break
   case 'arc':arc(a,b,0xfff975);break
   case 'dash':arc(a,b,0x8bc9ff,.32,false);break
   case 'meteor':meteor(a);break
   case 'ult':ultimate(a);break
  }
 }
 return {event,draw,clean,blast,get rumble(){return rumble},shake:n=>rumble=n}
}
