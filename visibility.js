// Retain primitive boundaries only until the merged geometry has been pruned.
const solids=new WeakMap()
export function rememberSolid(g,object){
 const {type,parameters:p}=object.geometry
 if(type==='SphereGeometry'){
  if(p.phiLength<2*Math.PI||p.thetaLength<Math.PI)return
 }else if(type==='CylinderGeometry'){
  if(p.openEnded||p.thetaLength<2*Math.PI)return
 }else if(type==='TorusGeometry'){
  if(p.arc<2*Math.PI||p.tube>=p.radius)return
 }else if(!['BoxGeometry','RoundedBoxGeometry','DodecahedronGeometry','OctahedronGeometry'].includes(type))return
 if(object.matrix.determinant()<=0)return
 const info={count:g.attributes.position.count}
 if(type==='SphereGeometry'){
  info.sphere={matrix:object.matrix.clone(),params:p}
 }
 solids.set(g,info)
}
export function rememberBatch(g,parts){
 const ranges=[]
 let start=0
 for(const part of parts){
  const info=solids.get(part)
  if(info)ranges.push({...info,start})
  start+=part.attributes.position.count
 }
 if(ranges.length)solids.set(g,ranges)
}

// No moving joints here. The camera pans along X and pitches between the low
// and overhead views. Keep every face visible from any point in that box or
// from the directional shadow light, including grazing faces.
export function trimScenery(root){
 root.updateWorldMatrix(true,true)
 root.traverse(o=>{
  const g=o.geometry,ranges=solids.get(g)
  if(!ranges||g.index||o.matrixWorld.determinant()<=0)return
  const p=g.attributes.position.clone().applyMatrix4(o.matrixWorld).array
  const skip=new Uint8Array(p.length/9)
  for(const {start,count} of ranges)for(let i=start*3;i<(start+count)*3;i+=9){
   const x=p[i],y=p[i+1],z=p[i+2]
   const ax=p[i+3]-x,ay=p[i+4]-y,az=p[i+5]-z,bx=p[i+6]-x,by=p[i+7]-y,bz=p[i+8]-z
   const u=ay*bz-az*by,v=az*bx-ax*bz,w=ax*by-ay*bx
   if(o.castShadow&&-6*u+11*v+4*w>=-1e-7)continue
   const facing=6*Math.abs(u)-x*u+((v>0?28:17)-y)*v+((w>0?26:14)-z)*w
   if(facing < -1e-7)skip[i/9]=1
  }
  for(const attr of Object.values(g.attributes)){
   const n=attr.itemSize*3,data=attr.array
   let out=0
   for(let k=0;k<skip.length;k++){
    if(skip[k])continue
    for(let j=k*n;j<(k+1)*n;j++)data[out++]=data[j]
   }
   attr.array=data.subarray(0,out)
   attr.count=out/attr.itemSize
  }
  solids.delete(g)
 })
}

// Each latitude/longitude cell stays outside the product of its two
// half-angle cosines. Leave extra clearance for floating point rounding.
function innerSphere({matrix,params:p}){
 const m=matrix.invert().elements
 const r=p.radius*Math.cos(Math.PI/p.widthSegments)*Math.cos(Math.PI/(2*p.heightSegments))*.998
 return (x,y,z)=>{
  const a=m[0]*x+m[4]*y+m[8]*z+m[12],b=m[1]*x+m[5]*y+m[9]*z+m[13],c=m[2]*x+m[6]*y+m[10]*z+m[14]
  return a*a+b*b+c*c<r*r
 }
}

// Each batch is rigid and has a single material. Never prune across joints.
// Convexity guarantees that when the three corners are inside one solid,
// the entire triangle is hidden, including from the shadow light.
export function trimInterior(g){
 const ranges=solids.get(g)
 if(!ranges)return
 solids.delete(g)
 if(!g.index)return
 const shells=ranges.filter(r=>r.sphere).map(r=>innerSphere(r.sphere))
 if(!shells.length)return
 const ix=g.index.array,p=g.attributes.position.array
 let out=0
 faces:for(let k=0;k<ix.length;k+=3){
  const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3
  for(const inside of shells){
   if(inside(p[a],p[a+1],p[a+2])&&inside(p[b],p[b+1],p[b+2])&&inside(p[c],p[c+1],p[c+2]))continue faces
  }
  ix[out++]=ix[k];ix[out++]=ix[k+1];ix[out++]=ix[k+2]
 }
 if(out===ix.length)return
 // Keep the original order of surviving vertices, including UV seams.
 const remap=new Uint32Array(p.length/3)
 for(let k=0;k<out;k++)remap[ix[k]]=1
 let used=0
 for(let k=0;k<remap.length;k++)if(remap[k])remap[k]=++used
 for(const attr of Object.values(g.attributes)){
  const n=attr.itemSize,data=attr.array
  let dst=0
  for(let k=0;k<remap.length;k++)if(remap[k]){
   for(let j=0;j<n;j++)data[dst++]=data[k*n+j]
  }
  attr.array=data.slice(0,dst);attr.count=used
 }
 for(let k=0;k<out;k++)ix[k]=remap[ix[k]]-1
 g.index.array=ix.slice(0,out);g.index.count=out
}
