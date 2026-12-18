import * as T from 'three'
import {PI,TAU,sin,cos,clamp,group,metal,silk,lit,mesh,ball,box,cyl,tor,rod,batch,glow} from './mesh.js'
// The lid and its trim rotate together about the rear hinge.
export function chest(scene,tier){
 const root=group(scene,0,.9,1.08),base=group(root),hinge=group(root,0,.07,-.294)
 const enamel=[0x0872b6,0x793dd1,0x9d2146][tier],light=[0x64fcff,0xe393ff,0xffe083][tier],gold=tier?0xffbd3d:0xccedff
 const ink=0x291543,bronze=0xad5729
 box(base,ink,0,-.093,0,1.034,.353,.612,silk,.05)
 for(let s of [-1,1]){
  box(base,enamel,0,-.1,s*.31,1.016,.303,.061,silk,.026)
  box(base,enamel,s*.504,-.102,0,.064,.308,.59,silk,.025)
  for(let t of [-1,1]){
   box(base,gold,s*.426,-.103,t*.33,.131,.396,.095,metal,.026)
   box(base,bronze,s*.426,-.1,t*.383,.074,.074,.022,metal,.009).rotation.z=PI/4
   ball(base,light,s*.426,-.1,t*.405,.022,.022,.012,lit)
  }
  box(base,gold,s*.499,-.258,0,.137,.116,.764,metal,.022)
  box(base,gold,s*.499,.042,0,.132,.066,.74,metal,.021)
  tor(base,gold,s*.554,-.095,0,.096,.018).rotation.y=PI/2
 }
 for(const y of [-.25,.04])box(base,gold,0,y,0,1.095,.071,.717,metal,.023)
 box(base,light,0,.077,0,1.01,.028,.596,lit,.014)
 box(hinge,ink,0,.065,.30,1.096,.128,.735,silk,.04)
 box(hinge,enamel,0,.166,.30,1.016,.255,.638,silk,.11)
 box(hinge,gold,0,.048,.3,1.141,.089,.774,metal,.032)
 for(let s of [-1,1]){
  box(hinge,gold,s*.43,.18,.3,.135,.274,.682,metal,.06)
  box(hinge,bronze,s*.43,.186,.642,.077,.077,.025,metal,.007).rotation.z=PI/4
  for(let k=0;k<3;k++)ball(hinge,light,s*(.29-.05*k),.167,.622,.016,.016,.012,lit)
 }
 for(let [r,c,z] of [[.217,ink,.706],[.197,gold,.738],[.157,ink,.772]]){
  cyl(hinge,c,0,.033,z,r,r,.06,c===gold?metal:silk,8).rotation.x=PI/2
 }
 const gem=mesh(hinge,new T.OctahedronGeometry(.126),light,0,.032,.827,lit)
 gem.scale.set(.73,1,.48)
 for(let s of [-1,1])rod(hinge,0xfffbde,[0,.131,.835],[s*.066,.03,.84],.008,.005,lit)
 batch(base,false);batch(hinge,false)
 const aura=glow(root,light,0,.14,-.47,2,.61)
 const shine=glow(root,0xffdd66,0,.16,.17,1.97,1)
 const rays=group(root,0,.09,.21)
 for(let j=0;j<21;j++){
  const a=j*2.4
  const star=group(rays)
  box(star,0xfffacc,0,0,0,.017,.089,.01,lit)
  box(star,light,0,0,0,.069,.021,.01,lit)
  batch(star,false)
 }
 // Rays share one transparent additive material. Their fan opens behind the crystal.
 const fan=group(root,0,.06,.12)
 const beam=new T.BufferGeometry(),verts=[],colors=[]
 for(let j=0;j<17;j++){
  const a=(j-8)*.128,width=.017+.037*(j%3),r=.89+.56*cos(j*4)**2
  for(const [d,b] of [[.06,a],[r,a-width],[r,a+width]]){
   verts.push(d*sin(b),d*cos(b),0)
   if(d<.1)colors.push(1,.93,.58);else colors.push(0,0,0)
  }
 }
 beam.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 beam.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const beams=new T.Mesh(beam,new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending}))
 fan.add(beams)
 const shock=[]
 for(let i=0;i<2;i++){
  const o=new T.Mesh(new T.RingGeometry(.977,1,80),new T.MeshBasicMaterial({color:i?light:0xfffbbb,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  o.position.set(0,.15,.71);root.add(o);shock.push(o)
 }
 const crystal=group(root,0,.27,.54)
 const jewel=mesh(crystal,new T.OctahedronGeometry(.183),light,0,0,0,silk)
 jewel.scale.set(.72,1.19,.72)
 for(let j=0;j<2;j++)tor(crystal,j?0xffec8d:light,0,0,0,.226+j*.045,.008,lit,48).rotation.set(.3,j*1.35,.2)
 batch(crystal,false)
 const aura2=glow(crystal,light,0,0,-.076,.97,.85)
 const flare=glow(hinge,light,0,.035,.92,.72,0)
 const coins=new T.InstancedMesh(new T.CylinderGeometry(.057,.057,.016,14),new T.MeshStandardMaterial({color:0xffc333,metalness:.71,roughness:.22}),16+tier*8)
 coins.frustumCulled=false;root.add(coins)
 const po=new T.Object3D()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 return (t,age,aspect)=>{
  const wind=clamp(age/.41),spring=clamp((age-.41)/.46),hit=sin(PI*spring)
  const flash=sin(wind*PI)
  const scale=Math.min(.638,aspect*.39)*(.94+.06*clamp(t*3))
  const squash=reduced?0:flash*.115
  root.scale.set(scale*(1+squash),scale*(1-squash),scale)
  root.position.y=.895+.015*sin(t*3)-.093*spring+(reduced?0:.115*hit-.039*flash)
  root.rotation.set(.16+.152*spring,-.275+.085*sin(t*2)+.18*spring,.024*sin(3*t)+(reduced?0:.074*flash*sin(age*70)))
  hinge.rotation.x=-1.98*(1-(1-spring)**3)-.29*hit
  aura.material.opacity=.58+.2*sin(t*3)+.49*spring
  flare.material.opacity=(.28+.17*cos(4*t)+wind*1.52)*(1-spring)
  shine.material.opacity=.05+1.48*hit+.42*spring
  fan.visible=age>.41;fan.scale.set(.68+.46*spring,.1+.97*spring,1)
  fan.rotation.z=.12*sin(t*2);beams.material.opacity=.23+.64*hit
  crystal.visible=age>.49
  crystal.scale.setScalar(clamp((age-.48)*3.4)*(.83+.12*hit))
  crystal.position.y=.14+.46*spring+.17*hit+.036*cos(t*4)
  crystal.rotation.set(.08,age*2.7,.2*sin(t*3));aura2.material.opacity=.62+.17*sin(t*5)
  shock.forEach((o,j)=>{
   const q=clamp((age-.414-j*.097)/.53)
   o.visible=q>0&&q<1&&!reduced
   o.scale.setScalar(.2+1.15*(1-(1-q)**2))
   o.material.opacity=(1-q)*.77
  })
  coins.visible=age>.43&&age<1.96&&!reduced
  if(coins.visible){
   for(let j=0;j<coins.count;j++){
    const u=clamp((age-.43-.09*(j%4))/(1+.2*sin(j))),a=j*2.4
    po.position.set(sin(a)*1.32*u,.12+u*(3.28+1.47*sin(j*9))-4.95*u*u,.24+u*cos(a)*.67)
    po.rotation.set(u*13,a+7*u,j+u*5);po.scale.setScalar(sin(u*PI))
    po.updateMatrix();coins.setMatrixAt(j,po.matrix)
   }
   coins.instanceMatrix.needsUpdate=true
  }
  rays.visible=age>.41
  rays.children.forEach((o,j)=>{
   const a=j*2.4,v=((age-.41)*(.66+j%4*.1)+j*.17)%1
   o.position.set(sin(a)*(.25+.68*v),v*(.65+.07*(j%5)),cos(a)*.33)
   o.scale.setScalar(Math.max(0,sin(v*PI))*spring);o.rotation.z=age+a
  })
 }
}
