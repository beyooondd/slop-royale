import * as T from 'three'
import portrait from './art/mister-p.jpg'
import {group,ball,shape,skin,silk,metal,batch,geo,cyl} from './mesh.js'
import {indexed} from './optimize.js'

// A static display sculpture. The battle rig is a separate mechanical podium.
export function displayBust(){
 const root=group(),suit=0x122453,flesh=0xd58a64
 cyl(root,0x131e3d,0,.064,0,.84,.89,.13,metal,48)
 cyl(root,0xf3b859,0,.14,0,.824,.85,.039,metal,48)
 shape(root,suit,[[.155,.81,.412],[.26,.88,.447],[.476,.806,.43],[.661,.49,.349],[.724,.29,.26]],silk,44)
 shape(root,flesh,[[.62,.295,.27],[1.05,.31,.31]],skin)
 for(const s of [-1,1]){
  const lapel=group(root)
  lapel.scale.x=s
  shape(lapel,0xf6f8ff,[[.219,.01,.016,.014,.447],[.63,.155,.053,.152,.343],[.763,.076,.055,.21,.247]],silk,12)
  shape(lapel,0x253f79,[[.187,.028,.038,.091,.436],[.531,.109,.058,.36,.346],[.556,.059,.045,.327,.349],[.609,.109,.041,.383,.321],[.76,.038,.026,.28,.225]],silk,12)
  batch(lapel)
  ball(root,flesh,s*.507,1.475,.012,.089,.19,.079,skin,18)
  ball(root,0xb35a40,s*.525,1.475,.071,.046,.12,.029,skin)
  ball(root,0x756252,s*.426,1.804,-.16,.111,.327,.266,silk,20)
 }
 shape(root,0xc8102e,[[.156,.08,.046,0,.45],[.499,.034,.038,0,.411],[.595,.081,.05,0,.394],[.63,.057,.038,0,.378]],silk,12)
 batch(root)
 // Rings from jaw to crown. Project the front onto the portrait, with
 // sculpted cheeks, brow, eye sockets, nasal bridge and tip in profile.
 const rings=[[0,.086,.116,.234],[.05,.243,.218,.166],[.13,.358,.317,.107],[.26,.458,.421,.035],[.42,.52,.491,.01],[.6,.516,.523,-.014],[.74,.49,.495,-.034],[.87,.409,.413,-.053],[.95,.266,.29,-.053],[1,.012,.012,-.04]]
 const positions=[],uv=[],indices=[],steps=80,rows=48
 for(let j=0;j<=rows;j++){
  const h=j/rows,k=Math.max(1,rings.findIndex(r=>r[0]>=h))
  const a=rings[k-1],b=rings[k],mix=(h-a[0])/(b[0]-a[0])
  const at=n=>a[n]+(b[n]-a[n])*mix
  for(let i=0;i<=steps;i++){
   const phi=(i/steps-.5)*Math.PI*2,x=at(1)*Math.sin(phi),front=Math.cos(phi)
   const bump=(u,v,w,d)=>Math.exp(-(((Math.abs(x)-u)/w)**2+((h-v)/d)**2))
   const detail=.119*bump(0,.313,.084,.066)+.092*bump(0,.406,.067,.165)
    +.046*bump(.207,.562,.165,.051)-.045*bump(.217,.482,.13,.06)
    +.034*bump(.268,.37,.142,.09)+.037*bump(0,.178,.182,.053)+.052*bump(0,.076,.19,.062)
   positions.push(x,.81+h*1.54,at(3)+at(2)*front+Math.max(0,front)*detail)
   uv.push(.509+x*.481,.255+h*.731)
   const n=j*(steps+1)+i
   if(i&&j)indices.push(n-steps-2,n-steps-1,n,n-steps-2,n,n-1)
  }
 }
 const head=geo(positions,indices)
 head.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const map=new T.TextureLoader().load(portrait)
 map.colorSpace=T.SRGBColorSpace
 const face=new T.MeshStandardMaterial({map,roughness:.85})
 const back=new T.MeshStandardMaterial({color:0x887463,roughness:.87})
 for(let j=0;j<rows;j++){
  const offset=j*steps*6
  head.addGroup(offset,120,1);head.addGroup(offset+120,240,0);head.addGroup(offset+360,120,1)
 }
 root.add(new T.Mesh(head,[face,back]))
 return indexed(root)
}
