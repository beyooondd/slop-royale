import {chest} from './chest.js'
import * as T from 'three'
import {PI,TAU,sin,cos,abs,max,min,pow,sqrt,R,pick,clamp,C,V,group,stone,metal,silk,skin,lit,mesh,ball,box,cyl,tor,rod,line,geo,shape,batch,glow} from './mesh.js'
import {sweep} from './armor.js'
const cold=0x5dcdff,bright=0xffd878,white=0xf5ffff,dark=0x17091e
export function reaction(source,studio,win){
 const s=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,30)
 s.environment=studio.environment;s.environmentIntensity=.43;s.background=C(win?0x181229:0x091328)
 for(let o of studio.children)if(o.isLight){let l=o.clone();if(l.color.getHex()===0xff5583)l.color.setHex(win?0xff931c:0x2578ff);s.add(l)}
 const body=source.clone(true);s.add(body)
 const part=name=>body.getObjectByName(name)
 const h=part('mask'),b=part('body'),hands=[],ears=[],drops=[]
 body.position.set(0,0,0);body.rotation.set(0,0,0)
 part('staff').visible=part('teeth').visible=false
 let gold=0xffbf44
 const mouth=group(h,0,-.334,.878)
 if(win){
 ball(mouth,0x211022,0,-.09,-.02,.315,.243,.104,skin,30)
 ball(mouth,0x4c0d29,0,-.093,.043,.284,.221,.067,lit,32)
 ball(mouth,0xff6582,0,-.212,.071,.203,.093,.059,lit,24)
 line(mouth,white,[[-.244,.006,.062],[-.166,-.032,.094],[0,-.051,.105],[.166,-.032,.094],[.244,.006,.062]],.03,skin)
 for(let side of [-1,1]){
 rod(mouth,white,[.202*side,-.014,.089],[.183*side,-.119,.094],.046,.003,skin,18)
 sweep(mouth,dark,[[.139*side,-.073,.099],[.275*side,.02,.025],[.344*side,.117,-.208]],[.036,.033,.003],skin)
 }
 }else{
 line(mouth,0x060614,[[-.222,-.109,.021],[-.112,-.035,.069],[0,-.007,.106],[.112,-.035,.069],[.222,-.109,.021]],.034,skin)
 line(mouth,0xb07567,[[-.138,-.114,.044],[0,-.069,.093],[.138,-.114,.044]],.013,skin)
 }
 batch(mouth)
 for(let side of [-1,1]){
 part('eye'+side).visible=false
 ears.push(part('ear'+side));hands.push([part('arm'+side),part('elbow'+side)])
 const eye=group(h,.288*side,.033,.483);eye.rotation.y=.476*side
 const curve=win?[[-.151*side,-.032,.058],[.015*side,.055,.086],[.169*side,-.028,.051]]:[[-.129*side,.003,.055],[.022*side,-.055,.084],[.168*side,-.063,.052]]
 line(eye,dark,curve,.055,skin);line(eye,0x96fff6,curve.map(([x,y,z])=>[x,y,z+.041]),.024,lit)
 sweep(eye,0xffb93f,win?[[-.164*side,.064,.053],[.006*side,.159,.059],[.246*side,.103,-.041]]:[[-.17*side,.166,.062],[0,.089,.073],[.212*side,.022,-.04]],[.015,.043,.006])
 if(!win){
 line(eye,0x26abea,[[-.081*side,-.064,.081],[.048*side,-.101,.104],[.131*side,-.07,.09]],.033,lit)
 const q=.387*side
 const trail=[[q,-.051,.539],[q*1.065,-.191,.55],[q*1.05,-.341,.49],[q,-.507,.456]]
 sweep(h,cold,trail,[.047,.062,.032,.012],lit)
 line(h,white,trail.map(([x,y,z])=>[x+.015,y,z+.034]),.01,lit)
 for(let k=0;k<4;k++){
 let a=group(h);drops.push([a,side,k])
 shape(a,0x49bfff,[[-.076,.007,.01],[-.058,.039,.037],[-.022,.052,.054],[.042,.029,.031],[.123,.001,.001]],lit)
 ball(a,white,-.016,-.016,.046,.014,.026,.008,lit);batch(a)
 }
 }
 batch(eye)
 }
 batch(h)
 const back=group(s,0,1.51,-1.21)
 glow(back,win?0xff8a0d:0x0b78e1,0,0,-.15,3.54,.828)
 if(win){
 for(let j=0;j<26;j++){
 let t=TAU*j/26,w=.044,r=j%2?.839:.996
 mesh(back,geo([0,0,0,r*sin(t+w),r*cos(t+w),0,r*sin(t-w),r*cos(t-w),0]),0x774329,0,0,-.042,lit)
 }
 for(let radius of [.525,.565])tor(back,0xe2963a,0,0,.001,radius,.003,lit,96)
 for(let j=0;j<15;j++){
 let t=TAU*j/15
 box(back,bright,.548*sin(t),.548*cos(t),.002,.021,.021,.009,lit).rotation.z=PI/4-t
 }
 batch(back)
 }
 const particles=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,opacity:win?.95:.5,side:T.DoubleSide,depthWrite:false}),win?190:280)
 s.add(particles);particles.frustumCulled=false
 const seeds=Array.from({length:particles.count},(_,i)=>{
 particles.setColorAt(i,C(pick(win?[0xfff399,0x30efcf,0xff7c54,0xffdea1,0x50c5ff]:[0x4288e4,0x75bede,0x2271ce])))
 return [R(-2.2,2.4),R(0,2.31),R(-.99,-.22),R(.46,1.25)]
 })
 const m=new T.Object3D()
 const boxes=[]
 function render(t,aspect,tier=0,age=0){
 if(win){
  if(!boxes[tier]){
   const root=group(s);boxes[tier]={root,animate:chest(root,tier)}
  }
  boxes.forEach((v,i)=>v.root.visible=i===tier)
  boxes[tier].animate(t,age,aspect)
 }
 const bounce=abs(sin(t*7.7)),sob=sin(t*3.1)+.19*sin(t*19),hop=win?.077*bounce:.036*sob
 b.position.y=2.776+hop;b.rotation.set(win?-.061:.095,0,0)
 h.rotation.x=win?-.151-.236*bounce:.085+.068*sob
 h.rotation.y=.136*sin(t*1.866)+.122;h.rotation.z=win?.09*sin(t*3.25):.044*sin(t*6.2)
 h.position.y=1.936+hop
 mouth.scale.y=win?.49+.79*bounce:.96+.123*sin(t*16.5)
 hands.forEach(([a,e],j)=>{
 const side=j?1:-1
 ears[j].rotation.z=-side*(win?.184+.115*sin(t*6):.971+.113*sob)
 a.rotation.set(win?-.931-.24*bounce:-.79-.082*sob,0,side*(win?.781+.225*bounce:.386))
 e.rotation.set(win?-1.711:-1.64-.04*sob,0,side*(win?.24:-.912))
 })
 drops.forEach(([o,side,k])=>{
 let f=(t*1.45+k*.25+(side+1)*.056)%1
 o.position.set(side*(.4+f*.23),-.334-1.42*f*f,.518+f*.299)
 o.scale.setScalar(.52+.55*sin(PI*f));o.rotation.z=side*.16
 })
 const size=max(.79,1.124/aspect)
 Object.assign(cam,{left:-size*aspect*.546,right:size*aspect*1.454,top:size,bottom:-size})
 cam.position.set(0,1.601,6);cam.lookAt(0,1.292,0);cam.updateProjectionMatrix()
 back.rotation.z=t*.121
 seeds.forEach(([x,y,z,q],j)=>{
 m.position.set(x+(win?.133*sin(t*2+j):.037*sin(j)),2.436-(y+t*q*(win?.491:2.81))%2.43,z)
 m.rotation.set(win?t*2+j:0,win?t*1.32:0,win?t*2.7+j:-.163)
 m.scale.set(win?.018:.003,win?.042:.112,1).multiplyScalar(q)
 m.updateMatrix();particles.setMatrixAt(j,m.matrix)
 });particles.instanceMatrix.needsUpdate=true
 return [s,cam]
 }
 return render
}
