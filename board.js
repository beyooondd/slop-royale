// The board uses world units; the same functions drive the cursor, bot and server-log playback.
import {roster} from './tactics.js'
// Side 2 is independent only on the triangular board.
export const bases=[{side:1,x:-3.7,z:2.68},{side:-1,x:3.7,z:2.68},{side:2,x:0,z:-3.73}]
export const zoneRadius=3.12
export function direction(origin,point){
 const dx=point.x-origin.x,dz=point.z-origin.z,len=Math.hypot(dx,dz)
 return len<.01?{x:0,z:1}:{x:dx/len,z:dz/len}
}
export const lanes=[-2.6,1.87]
export const middle=-.365
export const laneOf=z=>z<middle?0:1
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const dist2=(a,b)=>(b.x-a.x)**2+(b.z-a.z)**2
export const distance=(a,b)=>Math.sqrt(dist2(a,b))
export const tile=.56
export const cols=13
export const rows=13
export const gridX=n=>1.62+n*tile
export const gridZ=n=>middle+(n-6)*tile
export function floorHeight(x,z,map){
 if(map===3||Math.abs(x)>1.42||Math.abs(z-lanes[laneOf(z)])>1.02)return 0
 return Math.max(0,.185-.092*x*x)
}
export function placement(game,side,i,x,z){
 const card=roster[i],l=laneOf(z)
 if(!card||!Number.isFinite(x)||!Number.isFinite(z))return {ok:false,reason:'Выберите карту'}
 if(game.trio){
  const home=game.tower(side,2)
  const inside=Math.abs(x)<=7.1&&z>=-4.36&&z<=3.65
  if(card.radius)return {x,z,ok:inside,reason:inside?'':'Цель вне арены'}
  const blocked=game.all.some(a=>a.hp&&(a.structure||a.stationary)&&dist2(a,{x,z})<(a.body+(card.stationary?.54:.28))**2)
  const reason=!inside||dist2(home,{x,z})>zoneRadius**2?'Поставьте бойца в круг своей крепости':blocked?'Место занято':''
  return {x,z,ok:!reason,reason}
 }
 if(card.radius){
  const ok=Math.abs(x)<=9.84&&Math.abs(z-middle)<4.18
  return {x:i===36?side*clamp(x*side,-9.6,3.6):clamp(x,-9.6,9.6),z:clamp(z,-4.36,3.65),ok,reason:ok?'':'Верните прицел на арену'}
 }
 const col=Math.round((Math.abs(x)-1.62)/tile),row=Math.round((z-middle)/tile)+6
 const own=side*x<0
 x=(own?-side:side)*gridX(clamp(col,0,cols-1))
 z=gridZ(clamp(row,0,rows-1))
 let reason=''
 if(col<0)reason='На мосту высаживаться нельзя'
 else if(col>=cols||row<0||row>=rows)reason='За пределами арены'
 else if(!own&&(col>3||row===6||game.tower(-side,l).hp))reason='Захватите эту башню, чтобы высаживаться дальше'
 else{
  for(const a of game.all){
   if(!a.hp||!a.structure&&!a.stationary)continue
   const r=(a.big?1.04:a.structure?.84:.53)+(card.stationary?.61:.26)
   if((a.x-x)**2+(a.z-z)**2<r*r){reason='Место занято';break}
  }
 }
 return {x,z,col,row,ok:!reason,reason}
}
export function formation(i,x,z,side,trio=false){
 const n=roster[i].count||1
 const offsets=n===4?[[.23,-.33],[.23,.33],[-.38,-.33],[-.38,.33]]:
  n===3?[[.26,0],[-.21,-.58],[-.21,.58]]:[[0,0]]
 return offsets.map(([dx,dz],j)=>{
  const p={trio,x:x+Math.sign(side)*dx,z:clamp(z+dz,-4.12,3.39)}
  p.l=Math.abs(p.z-middle)<.01?(j%2?1:0):laneOf(p.z)
  if(!roster[i].flying)contain(p)
  return p
 })
}
// Ground pieces may cross the river only within the two bridge decks.
export function contain(a){
 if(a.trio){a.x=clamp(a.x,-7.1,7.1);a.z=clamp(a.z,-4.36,3.65);return}
 a.x=clamp(a.x,-9.33,9.33)
 a.z=clamp(a.z,-4.16,3.43)
 if(a.flying||Math.abs(a.x)>=1.15)return
 const center=lanes[laneOf(a.z)]
 if(Math.abs(a.z-center)>.97)a.x=(a.x<0?-1:1)*1.15
 else a.z=clamp(a.z,center-.67,center+.67)
}
export function steer(a,target,step,all){
 let x=target.x,z=target.z
 const dx=Math.sign(x-a.x)
 if(!a.flying&&!a.trio){
  const onBridge=Math.abs(a.x)<1.17
  if(onBridge||a.x*x<0&&Math.abs(x)>.1){
   const center=lanes[a.l]
   if(!onBridge&&Math.abs(a.z-center)>.49){
    // Approach a gate before committing to a crossing.
    x=-dx*1.32;z=center
   }else if(onBridge||Math.abs(a.x)<1.5){
    x=dx*1.53;z=center+.23*clamp(a.z-center,-1,1)
   }
  }
 }
 let vx=x-a.x,vz=z-a.z,d=Math.sqrt(vx*vx+vz*vz)
 if(d<.00001)return
 vx/=d;vz/=d
 // Steer around solid footprints. Airborne units ignore ground blockers.
 if(!a.flying)for(const b of all){
  if(b===target||!b.hp||!b.structure&&!b.stationary)continue
  const bx=b.x-a.x,bz=b.z-a.z
  const front=bx*vx+bz*vz,across=bx*vz-bz*vx
  const r=b.body+a.body+.07
  if(front<0||front>r+.42||Math.abs(across)>r)continue
  const sign=across===0?(a.z>middle?-1:1):Math.sign(across)
  const edge=(1-Math.abs(across)/r)*1.7
  const ox=vx
  vx-=sign*vz*edge;vz+=sign*ox*edge
  const k=Math.hypot(vx,vz);vx/=k;vz/=k
 }
 a.x+=vx*Math.min(step,d);a.z+=vz*Math.min(step,d)
 a.angle=Math.atan2(vx,vz)
 a.walk=1;a.running+=Math.min(step,d)
 contain(a)
}
export function separate(all){
 for(let j=0;j<all.length;j++){
  const a=all[j]
  if(!a.hp||a.leap)continue
  const fixed=a.structure||a.stationary
  for(let k=j+1;k<all.length;k++){
   const b=all[k]
   if(!b.hp||b.leap||!!b.flying!==!!a.flying)continue
   const locked=b.structure||b.stationary
   if(fixed&&locked)continue
   let x=b.x-a.x,z=b.z-a.z
   const r=a.body+b.body
   const sq=x*x+z*z
   if(sq>=r*r)continue
   if(sq<.000001){x=.001;z=.001*(k%2?1:-1)}
   const d=Math.hypot(x,z),push=Math.min(.105,(r-d)*.77)/d
   const wa=fixed?0:locked?1:b.body/r
   if(!fixed){a.x-=x*push*wa;a.z-=z*push*wa;contain(a)}
   if(!locked){b.x+=x*push*(1-wa);b.z+=z*push*(1-wa);contain(b)}
  }
 }
}
