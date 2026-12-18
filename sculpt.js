// A low-tessellation curved tapered solid with a stable up axis. Used for fur,
// feather vanes, garment folds, tails and the bridge mascots' facial features.
import {V,PI,TAU,sin,cos,mesh,geo,silk,metal,lit,rod,ball,box,tor,line,shape} from './mesh.js'
export const ink=0x141127,ivory=0xfff4d5,gold=0xffba37,red=0xdf1934
export const sides=[-1,1]
export function tuft(p,color,start,control,end,radius,flatten=.68,surface=silk,n=8){
 const a=V(...start),b=V(...control),c=V(...end)
 const tangent=c.clone().sub(a).normalize(),axis=V(0,0,1)
 if(Math.abs(tangent.dot(axis))>.86)axis.set(0,1,0)
 const side=V().crossVectors(tangent,axis).normalize()
 const depth=V().crossVectors(tangent,side).normalize()
 const pos=[],idx=[]
 for(let j=0;j<=5;j++){
  const t=j/5,v=1-t,center=a.clone().multiplyScalar(v*v).addScaledVector(b,2*t*v).addScaledVector(c,t*t)
  const width=radius*[.62,.96,1,.73,.39,.008][j]
  for(let k=0;k<n;k++){
   const angle=TAU*k/n,x=center.clone().addScaledVector(side,cos(angle)*width).addScaledVector(depth,sin(angle)*width*flatten)
   pos.push(x.x,x.y,x.z)
   const l=j*n+k,h=j*n+(k+1)%n
   if(j)idx.push(l-n,h-n,l,l,h-n,h)
  }
 }
 return mesh(p,geo(pos,idx),color,0,0,0,surface)
}
export function link(p,x,y,z,r,yaw){
 const o=tor(p,gold,x,y,z,r,.018,metal,14)
 o.rotation.set(.16,yaw,.38)
 o.scale.set(1.18,.9,1)
}
export function eyes(p,s,x,y,z,r,color,tilt=.21){
 const a=ball(p,ink,x*s,y,z,1.13*r,.82*r,.413*r,silk,16)
 a.rotation.z=s*tilt
 const b=ball(p,ivory,x*s,y,z+.131*r,r,.648*r,.398*r,silk,18)
 b.rotation.z=s*tilt
 const u=(x-r*.12)*s
 ball(p,color,u,y+.035*r,z+.401*r,.53*r,.61*r,.204*r,lit,16)
 ball(p,ink,u,y+.052*r,z+.514*r,.292*r,.481*r,.148*r,silk,14)
 ball(p,0xffffff,u-.199*r,y+.304*r,z+.638*r,.14*r,.143*r,.082*r,lit,10)
}
export function band(p,x,y,z,r,h,c=gold){
 const o=shape(p,c,[[-h/2,r*.93],[-h*.34,r],[h*.34,r],[h/2,r*.93]],metal,16)
 o.position.set(x,y,z)
 return o
}
export function sneaker(p,x,y,z,r,c=ink){
 box(p,c,x,y,z,r*1.71,r*1.37,r*2.41,silk,.063)
 box(p,ivory,x,y-r*.53,z,r*1.78,r*.33,r*2.47,silk,.021)
 for(let k=0;k<3;k++)box(p,ivory,x,y+r*.61,z+(.32+k*.253)*r,r,.021,.024)
}
export function sunglasses(p,w,y,z,h,tilt=.16){
 for(const s of sides){
  const x=w*.53*s
  const lens=box(p,ink,x,y,z,w,h,.071,metal,h*.22)
  lens.rotation.z=s*tilt
  const gleam=box(p,0x6a87c1,x-w*.19,y+.01,z+.037,.025,h*.67,.009,silk)
  gleam.rotation.z=-.52
  rod(p,ink,[x+s*.39*w,y+.045,z],[s*(w+.022),y+.054,-.027],.021,.017)
  ball(p,gold,x+s*.38*w,y+h*.246,z+.036,.014,.014,.01,metal,8)
 }
 line(p,ink,[[-.26*w,y,z],[0,y+.2*h,z+.01],[.26*w,y,z]],.021)
}
export function scarf(p,y,r){
 for(let j=0;j<3;j++){
  const o=tor(p,j===0?0x8e162f:j===1?red:0xf73823,0,y+j*.044,.021,r-j*.013,.074,silk)
  o.scale.y=.87;o.rotation.set(PI/2-.15,0,.28*j)
 }
 ball(p,red,-r*.73,y,-r*.32,.111,.09,.157,silk)
}
