import * as T from 'three'
import {group,batch,cyl,ball,box,tor,metal,silk,lit,TAU} from './mesh.js'

// Shared geometry for the album and the in-flight projectile.
let master
export function rocket(){
 if(master)return master.clone()
 const p=group(),red=0xf32036,steel=0x293653,gold=0xffb025
 const band=(y,r,h,c,m=metal)=>cyl(p,c,0,y,0,r,r,h,m,32)
 band(0,.35,1.12,0xffedcf,silk)
 ball(p,red,0,.53,0,.356,.58,.356,silk,32)
 band(.55,.37,.09,steel)
 band(.47,.37,.07,gold)
 band(-.35,.355,.11,red,silk)
 band(-.53,.39,.19,steel)
 band(-.58,.4,.055,gold)
 cyl(p,steel,0,-.745,0,.21,.33,.31,metal,28)
 band(-.89,.34,.075,0xff6a00,lit)
 ball(p,0xffed78,0,-.93,0,.3,.22,.3,lit)
 for(let j=0;j<12;j++){
  const a=TAU*j/12
  for(const y of [.55,-.49])ball(p,gold,.37*Math.sin(a),y,.37*Math.cos(a),.029,.029,.029,metal,8)
 }
 for(const s of [-1,1]){
  const fin=box(p,red,s*.416,-.48,0,.205,.74,.15,silk,.056)
  fin.rotation.z=s*.48
  const brow=box(p,steel,s*.165,.224,.312,.31,.085,.075,silk,.022)
  brow.rotation.z=s*.44
  ball(p,steel,s*.147,.115,.326,.095,.138,.06,silk)
  ball(p,0xffcd39,s*.147,.11,.375,.047,.085,.03,lit)
 }
 tor(p,steel,0,-.142,.347,.1,.036,metal)
 ball(p,red,0,-.142,.349,.09,.09,.04,silk)
 master=batch(p,false)
 return master.clone()
}
export function rocketModel(){
 const root=group(),body=rocket()
 root.add(body)
 root.userData.pose=(t,w,a)=>{
  body.position.y=1.2+.08*Math.sin(3*t)+a*.28
  body.rotation.set(.16,.3*Math.sin(t),-.42+a*TAU)
 }
 root.userData.pose(0,0,0)
 return root
}
