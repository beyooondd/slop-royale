import * as T from 'three'
import {metal,silk,canvas,PI,TAU} from './mesh.js'
// Generate seamless microdetail once per material. UV projection follows the
// moving part in its local space and avoids stretching on near-vertical faces.
let cloth,steel
function samples(isMetal){
 let n=512,seed=101
 const rnd=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 const tex=canvas(n,n,c=>{
 let data=c.createImageData(n,n),a=data.data
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const i=(x+n*y)*4,u=x*TAU/n,v=y*TAU/n
 let t= isMetal?239+6*Math.cos(8*v+Math.sin(2*u))+10*(rnd()-.5)+3*Math.sin(94*v+4*Math.sin(u)):
 225+9*Math.sin(5*u+6*v)+11*Math.cos(82*(u+v))+9*Math.cos(91*(u-v))+13*(rnd()-.5)
 a[i]=a[i+1]=a[i+2]=t;a[i+3]=255
 }
 c.putImageData(data,0,0)
 if(isMetal){
 for(let j=0;j<1890;j++){
 let x=rnd()*n,y=rnd()*n,l=rnd()*rnd()*48+2
 c.strokeStyle=j%3?'#3b251f26':'#ffffffae';c.lineWidth=.25+rnd()*1.23
 c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y+l*(rnd()-.45)*.38);c.stroke()
 }
 }else{
 c.strokeStyle='#fff9e355';c.lineWidth=1.56
 for(let j=-1;j<10;j++)for(let i=-1;i<10;i++){
 const x=i*64+(j%2?32:0),y=j*64
 for(let w of [18,23]){c.beginPath();c.moveTo(x,y-w);c.lineTo(x+w,y);c.lineTo(x,y+w);c.lineTo(x-w,y);c.closePath();c.stroke()}
 }
 }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 const rough=tex.clone();rough.colorSpace=T.NoColorSpace;rough.needsUpdate=true
 const mat=new T.MeshStandardMaterial({color:0xffffff,map:tex,bumpMap:rough,bumpScale:isMetal?.0035:.0016,roughnessMap:rough,roughness:isMetal?.351:.62,metalness:isMetal?.74:.076,side:T.DoubleSide,vertexColors:true})
 mat.name=isMetal?'Forged alloy':'Woven damask'
 mat.onBeforeCompile=(isMetal?metal:silk).onBeforeCompile
 mat.customProgramCacheKey=()=>mat.name
 return mat
}
export function textureHero(root){
 cloth??=samples(false);steel??=samples(true)
 root.traverse(o=>{
 if(!o.isMesh||o.material!==metal&&o.material!==silk)return
 let g=o.geometry,ps=g.attributes.position.array,uv=new Float32Array(ps.length*2/3)
 for(let j=0;j<ps.length;j+=9){
 const a=ps[j+3]-ps[j],b=ps[j+4]-ps[j+1],c=ps[j+5]-ps[j+2],x=ps[j+6]-ps[j],y=ps[j+7]-ps[j+1],z=ps[j+8]-ps[j+2]
 let X=Math.abs(b*z-c*y),Y=Math.abs(c*x-a*z),Z=Math.abs(a*y-b*x),axis=X>Y&&X>Z?0:Y>Z?1:2
 for(let k=j;k<j+9;k+=3){
 let u=k*2/3;uv[u]=ps[k+(axis===0?2:0)]*.77;uv[u+1]=ps[k+(axis===1?2:1)]*.77
 }
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 o.material=o.material===metal?steel:cloth
 })
 return root
}
