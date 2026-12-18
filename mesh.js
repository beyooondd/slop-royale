import {rememberSolid,rememberBatch} from './visibility.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const {PI,sin,cos,pow,max,min,abs,sqrt}=Math, TAU=2*PI,V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c)
let seed=317
export function seeded(value,fn){const saved=seed;seed=value;try{return fn()}finally{seed=saved}}
export function R(a=0,b=1){seed=(1664525*seed+1013904223)>>>0;return a+(b-a)*seed/4294967296}
export const pick=a=>a[Math.floor(R(0,a.length))], clamp=(x,l=0,h=1)=>max(l,min(h,x))
export function group(p,x=0,y=0,z=0){let m=new T.Group();p?.add(m);m.position.set(x,y,z);return m}
function surface(metalness,roughness,rim){
 const m=new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,side:T.DoubleSide})
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 float edge = pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 float keyFace = dot(normal,normalize(vec3(-.44,.78,.62)));
 float toon = smoothstep(.02,.18,keyFace);
 outgoingLight *= mix(vec3(.86,.89,1.02),vec3(1.07,1.04,1.0),toon);
 outgoingLight+=smoothstep(.54,.89,edge)*vec3(.044,.067,.11);
 outgoingLight+= edge*vec3(.39,.47,.68)*${rim.toFixed(2)};
 #include <opaque_fragment>`)}
 m.customProgramCacheKey=()=>''+rim
 return m
}
export const stone=surface(.05,.87,.045),metal=surface(.72,.3,.38),silk=surface(.12,.49,.33),skin=surface(.0,.66,.23),lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
export function mesh(p,g,c,x=0,y=0,z=0,m=stone){
 let o=new T.Mesh(g,m);o.userData.tint=C(c);o.position.set(x,y,z);p.add(o);return o
}
export function batch(p,shadow=true){
 let sets=new Map()
 for(let o of [...p.children]){
 if(!o.isMesh||!o.userData.tint)continue
 o.updateMatrix()
 let geo=o.geometry;let g=geo.index?geo.toNonIndexed():geo
 rememberSolid(g,o)
 g.applyMatrix4(o.matrix)
 g.deleteAttribute('uv');if(!g.attributes.normal)g.computeVertexNormals()
 let a=g.attributes.position.count, cols=new Float32Array(a*3),t=o.userData.tint
 for(let i=0;i<a;i++)t.toArray(cols,i*3)
 g.setAttribute('color',new T.BufferAttribute(cols,3))
 if(!sets.has(o.material))sets.set(o.material,[])
 sets.get(o.material).push(g);p.remove(o)
 }
 for(let [m,s] of sets){
 const o=new T.Mesh(mergeGeometries(s),m);rememberBatch(o.geometry,s);p.add(o);o.castShadow=shadow&&m!==lit;o.receiveShadow=true
 }
 return p
}
export function ball(p,c,x,y,z,w,h=w,d=w,m=stone,n=14){
 const o=mesh(p,new T.SphereGeometry(1,n,max(6,Math.round(n*.68))),c,x,y,z,m);o.scale.set(w,h,d);return o
}
export function box(p,c,x,y,z,w,h,d,m=stone,b=0){
 return mesh(p,b?new RoundedBoxGeometry(w,h,d,1,b):new T.BoxGeometry(w,h,d),c,x,y,z,m)
}
export function cyl(p,c,x,y,z,r,s,h,m=stone,n=16){return mesh(p,new T.CylinderGeometry(r,s,h,n),c,x,y,z,m)}
export function tor(p,c,x,y,z,r,t,m=metal,n=36){return mesh(p,new T.TorusGeometry(r,t,6,n),c,x,y,z,m)}
export function rod(p,c,a,b,r,t=r,m=stone,n=9){
 const A=V(...a),B=V(...b),o=cyl(p,c,0,0,0,t,r,A.distanceTo(B),m,n)
 o.position.lerpVectors(A,B,.5);o.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return o
}
export function line(p,c,points,r,m=stone,n=12){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>V(...q))),n,r,6,false),c,0,0,0,m)
}
export function geo(pos,idx){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(idx)g.setIndex(idx);g.computeVertexNormals();return g
}
// Cross sections: height, half-width, depth, side offset, forward offset
export function shape(p,c,rows,m=stone,n=24,pleats=0){
 const pos=[],ix=[]
 rows.forEach(([y,w,d=w,x=0,z=0],j)=>{
 for(let i=0;i<n;i++){
 let a=i*TAU/n,k=j*n+i,l=j*n+(i+1)%n,f=1+pleats*cos(8*a)
 pos.push(x+sin(a)*w*f,y,z+cos(a)*d*f)
 if(j)ix.push(k-n,l-n,k,k,l-n,l)
 }
 })
 for(let i=1,b=(rows.length-1)*n;i<n-1;i++)ix.push(0,i+1,i,b,b+i,b+i+1)
 return mesh(p,geo(pos,ix),c,0,0,0,m)
}
// Paint in the original world coordinates even on smaller device textures.
export function terrainCanvas(w,h,compact,draw){
 const scale=compact?.5:1
 return canvas(w*scale,h*scale,c=>{
  c.scale(scale,scale)
  draw(c,w,h)
 })
}
export function paving(c,x,y,w,h,r){
 if(typeof c.roundRect==='function')c.roundRect(x,y,w,h,r)
 else c.rect(x,y,w,h)
}
export function canvas(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const soft=canvas(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);[1,.76,.44,.215,.085,.018,0].forEach((a,i)=>g.addColorStop(i/6,'rgba(255,255,255,'+a+')'));c.fillStyle=g;c.fillRect(0,0,128,128)})
export function glow(p,c,x,y,z,w,a=.8){
 const o=new T.Sprite(new T.SpriteMaterial({map:soft,color:c,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending}))
 p.add(o);o.position.set(x,y,z);o.scale.setScalar(w);return o
}
export function shade(p,x,z,w,d,a=.9,y=.018,col=0x13182e){
 const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:soft,color:col,opacity:a,transparent:true,depthWrite:false}));p.add(o);o.position.set(x,y,z);o.rotation.x=-PI/2;return o
}
