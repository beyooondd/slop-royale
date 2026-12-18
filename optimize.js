import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// Join only fixed opaque meshes. Tower bases stay independent so each can fall.
export function flatten(root){
 const bins=new Map(),inverse=new T.Matrix4()
 root.updateWorldMatrix(true,true);inverse.copy(root.matrixWorld).invert()
 root.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.geometry.index||!o.geometry.attributes.color)return
 const key=[o.material.id,o.castShadow,o.receiveShadow].join('/')
 if(!bins.has(key))bins.set(key,[])
 bins.get(key).push(o)
 })
 for(const os of bins.values()){
 if(os.length<2)continue
 const orig=os[0],parts=[]
 for(const o of os){
 parts.push(o.geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)))
 o.removeFromParent()
 }
 const merged=new T.Mesh(mergeGeometries(parts),orig.material)
 merged.castShadow=orig.castShadow;merged.receiveShadow=orig.receiveShadow;root.add(merged)
 for(const g of parts)g.dispose()
 }
 return root
}
// Convert triangle soup to indexed geometry without welding UVs or hard edges.
export function indexMesh(g){
 if(g.index||g.attributes.position.count<90)return
 const attrs=Object.values(g.attributes),p=g.attributes.position.array,n=p.length/3,ix=new Uint32Array(n)
 let size=256
 while(size<n*2)size*=2
 const slots=new Int32Array(size);let used=0
 for(let k=0;k<n;k++){
 let h=(Math.imul(p[k*3]*1e5|0,73856093)^Math.imul(p[k*3+1]*1e5|0,19349663)^Math.imul(p[k*3+2]*1e5|0,83492791))&(size-1)
 seek:while(slots[h]){
 let j=slots[h]-1
 for(const a of attrs){
 const m=a.itemSize,v=a.array
 for(let l=0;l<m;l++)if(v[k*m+l]!==v[j*m+l]){h=(h+1)&(size-1);continue seek}
 }
 ix[k]=j;break
 }
 if(slots[h])continue
 for(const a of attrs){
 const m=a.itemSize,v=a.array
 for(let l=0;l<m;l++)v[used*m+l]=v[k*m+l]
 }
 ix[k]=used;slots[h]=++used
 }
 for(const [key,a] of Object.entries(g.attributes))g.setAttribute(key,new T.BufferAttribute(a.array.slice(0,used*a.itemSize),a.itemSize))
 g.setIndex(new T.BufferAttribute(used>=65535?ix:new Uint16Array(ix),1))
}
export function indexed(root){root.traverse(o=>{if(o.isMesh)indexMesh(o.geometry)});return root}
// Two independent rigs sharing the same immutable geometry, maps and materials.
// Copy joint transforms after evaluating a pose, then restore the player's rig.
export function opponent(source){
 const root=source.clone(true),original=[],copy=[]
 source.traverse(o=>{if(o!==source&&o.isGroup)original.push(o)})
 root.traverse(o=>{if(o!==root&&o.isGroup)copy.push(o)})
 const backup=original.map(()=>[new T.Vector3(),new T.Quaternion(),true])
 root.userData.pose=(...params)=>{
 original.forEach((o,j)=>{backup[j][0].copy(o.position);backup[j][1].copy(o.quaternion);backup[j][2]=o.visible})
 source.userData.pose(...params)
 original.forEach((o,j)=>{
 copy[j].position.copy(o.position);copy[j].quaternion.copy(o.quaternion);copy[j].visible=o.visible
 o.position.copy(backup[j][0]);o.quaternion.copy(backup[j][1]);o.visible=backup[j][2]
 })
 }
 return root
}
export function stats(root){
 let triangles=0,meshes=0
 const maps=new Set(),images=new Set()
 root.traverseVisible(o=>{
 if(!o.isMesh&&!o.isSprite)return
 meshes++
 let g=o.geometry
 triangles+=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)
 for(let key of ['map','normalMap','bumpMap','roughnessMap','metalnessMap','emissiveMap','aoMap','alphaMap']){
 let tex=o.material[key]
 if(tex){maps.add(tex);images.add(tex.source)}
 }
 })
 return {triangles,meshes,textureObjects:maps.size,images:images.size}
}
