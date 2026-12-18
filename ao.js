import {indexMesh} from './optimize.js'
import {trimInterior} from './visibility.js'
import {Matrix3} from 'three'
import {lit} from './mesh.js'
// Bake short-range ambient occlusion in bind pose. Voxelise triangle faces,
// then sample the outward hemisphere once per unique attribute tuple.
// Prune only afterwards so hidden faces still contribute to the original bake.
export function occlude(root){
 root.updateMatrixWorld(true)
 const N=98,S=N*N,grid=new Uint8Array(N*S),size=34,arrays=[]
 root.traverse(o=>{
 if(!o.isMesh||o.material===lit||!o.geometry.attributes.color)return
 const g=o.geometry
 indexMesh(g)
 const ix=g.index?.array,ps=g.attributes.position.clone().applyMatrix4(o.matrixWorld).array,
 ns=g.attributes.normal.clone().applyNormalMatrix(new Matrix3().getNormalMatrix(o.matrixWorld)).array
 for(let k=0;k<ps.length;k+=3){ps[k]=ps[k]*size+49;ps[k+1]=ps[k+1]*size+11;ps[k+2]=ps[k+2]*size+49}
 arrays.push({ps,ns,c:g.attributes.color.array})
 for(let t=0;t<(ix?.length??ps.length/3);t+=3){
 const k=ix?ix[t]*3:t*3,second=ix?ix[t+1]*3:k+3,third=ix?ix[t+2]*3:k+6
 let x=ps[k],y=ps[k+1],z=ps[k+2],a=ps[second]-x,b=ps[second+1]-y,d=ps[second+2]-z,e=ps[third]-x,f=ps[third+1]-y,h=ps[third+2]-z
 const n=Math.min(46,Math.ceil(Math.max(1,Math.abs(a),Math.abs(b),Math.abs(d),Math.abs(e),Math.abs(f),Math.abs(h))*1.45))
 for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){
 let l=i/n,m=j/n;grid[(x+l*a+m*e|0)+N*(y+l*b+m*f|0)+S*(z+l*d+m*h|0)]=1
 }
 }
 })
 const dirs=[]
 for(let j=0;j<24;j++){
 const y=(j+.5)/12-1,s=Math.sqrt(1-y*y)
 dirs.push(Math.cos(j*2.4)*s,y,Math.sin(j*2.4)*s)
 }
 for(let {ps,ns,c} of arrays)for(let k=0;k<ps.length;k+=3){
 let nx=ns[k],ny=ns[k+1],nz=ns[k+2],x=ps[k]+1.06*nx,y=ps[k+1]+1.06*ny,z=ps[k+2]+1.06*nz,occ=0
 for(let j=0;j<dirs.length;j+=3){
 let dx=dirs[j],dy=dirs[j+1],dz=dirs[j+2],dot=nx*dx+ny*dy+nz*dz
 if(dot<.09)continue
 for(let t=1;t<=7;t+=1.38){
 if(grid[(x+t*dx|0)+N*(y+t*dy|0)+S*(z+t*dz|0)]){occ+=dot*(1-t/9);break}
 }
 }
 let m=Math.max(.64,1-occ*.121)
 c[k]*=m*m;c[k+1]*=m*m;c[k+2]*=m
 }
 root.traverse(o=>{if(o.isMesh)trimInterior(o.geometry)})
 return root
}
