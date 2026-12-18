import {group,ball,box,tor,rod,line,batch,metal,skin,lit,silk,PI,sin,cos} from './mesh.js'
const ink=0x14182e,white=0xfff6df,gold=0xffbf38,face=0xffb187,red=0xd82936
const coats=[0x475c39,0x162949,0x802238,0x1b2331,0x495e82,0x201c32,0xa05d32,white]
function glasses(h,dark){
 for(const s of [-1,1]){
  if(dark)box(h,ink,.134*s,0,.322,.235,.125,.042,metal,.03)
  else tor(h,0x21365d,.132*s,0,.328,.107,.014)
 }
 box(h,ink,0,.019,.33,.09,.021,.024)
}
function hair(h,color,long){
 ball(h,color,0,.19,-.048,.378,.244,.35,silk)
 for(const s of [-1,1])for(let k=0;k<6;k++){
  const x=.1+.044*k
  ball(h,color,s*x,.285-k*.034,.22-k*.026,.099,.176+(long?.043:.016)*k,.125,silk).rotation.z=s*(.98-k*.19)
 }
}
function details(h,b,i,color){
 if(i===7){
  ball(h,0x435334,0,.228,0,.419,.297,.39)
  box(h,0x26342c,0,.18,.285,.736,.074,.264,metal,.028)
  box(h,ink,0,.282,.377,.19,.13,.052,metal,.02)
  box(h,0x6dd5cd,0,.282,.407,.115,.071,.02,lit)
  box(b,0x334234,0,0,-.25,.61,.61,.32,undefined,.07)
  for(let k=-1;k<=1;k++)box(b,0x728054,k*.18,-.11,.237,.155,.21,.12,undefined,.02)
  for(const s of [-1,1]){
   box(h,0x303e2e,.347*s,0,0,.113,.31,.32,undefined,.045)
   box(b,0x252f26,.185*s,.147,.175,.09,.339,.09)
  }
 }
 if(i===8||i===10||i===12){
  hair(h,i===8?0xe6ad64:i===10?0x995631:ink,i===8)
  if(i!==8)glasses(h,i===12)
  if(i===8){
   box(b,0x8baad2,0,0,.186,.31,.52,.09,silk)
   for(const s of [-1,1])for(let k=0;k<4;k++)box(b,color,s*(.24+.04*k),.196-.136*k,.15,.23,.163,.245,silk,.048)
  }
  if(i!==10){
   line(b,gold,[[-.177,.27,.173],[0,.025,.302],[.177,.27,.173]],.02,metal)
   tor(b,gold,0,-.04,.301,.06,.022)
  }
  if(i===12){
   cylHat(h)
   for(let k=-3;k<=3;k++)box(b,0x8883ad,k*.073,0,.211,.008,.46,.009)
  }
 }
 if(i===9){
  ball(h,white,0,.23,-.025,.416,.26,.396)
  for(let k=-3;k<=3;k++)box(h,red,k*.091,.375,.212,.039,.202,.126,silk).rotation.x=-.58
  for(const s of [-1,1]){
   box(h,white,s*.349,-.154,-.015,.15,.949,.427,silk,.065).rotation.z=s*.136
   for(let k=0;k<9;k++)box(h,k%3?red:0xff9f99,s*(.317+.014*k),.22-.094*k,.203,.159,.042,.02,silk)
  }
  ball(h,0x351d33,0,.255,.006,.427,.067,.399)
 }

}
function cylHat(h){
 ball(h,ink,0,.296,0,.398,.227,.371)
 box(h,ink,0,.205,.282,.616,.06,.342,silk,.028)
 box(h,gold,0,.323,.364,.104,.104,.018,metal).rotation.z=.785
}
function baby(b){
 const p=group(b,-.28,.132,.319)
 ball(p,white,0,-.086,0,.185,.205,.166)
 tor(p,red,0,.035,0,.14,.026).rotation.x=PI/2
 ball(p,face,0,.209,0,.235,.217,.208,skin)
 ball(p,0xa56836,0,.328,-.034,.229,.132,.199)
 for(const s of [-1,1]){
  ball(p,ink,.084*s,.201,.19,.027,.035,.018)
  ball(p,face,s*.173,-.097,.091,.061)
 }
 line(p,0xa04632,[[-.04,.142,.191],[0,.121,.191],[.04,.142,.191]],.008)
 return batch(p)
}
function spell(i,tone){
 const p=group(),b=group(p,0,1)
 for(const r of [.49,.55])tor(b,gold,0,0,-.06,r,.024)
 for(let k=0;k<12;k++)box(b,tone,.517*sin(k*PI/6),.517*cos(k*PI/6),0,.058,.058,.058,lit).rotation.z=PI/4
 if(i===15){
  rod(b,gold,[.185,.422,0],[-.12,0,0],.03,.135)
  box(b,white,0,0,0,.414,.097,.095,lit)
  rod(b,gold,[.12,0,0],[-.172,-.429,0],.132,.005)
 }else if(i===16){
  ball(b,0xff4316,-.078,-.073,0,.283)
  for(let k=-1;k<=1;k++)rod(b,gold,[k*.124,-.08,.177],[.32+k*.137,.414-k*.082,0],.099,0,lit)
 }else for(let k=0;k<6;k++){
  const branch=group(b);branch.rotation.z=k*PI/3
  box(branch,white,0,.207,0,.054,.414,.06,lit)
  for(const s of [-1,1])box(branch,tone,s*.069,.291,0,.041,.186,.057,lit).rotation.z=-s*.79
  batch(branch)
 }
 batch(b)
 p.userData.pose=(t,w,s)=>{b.rotation.y=.32*sin(t)+s*PI*2;b.position.y=1+.052*sin(3*t)}
 return p
}
function kiosk(){
 const p=group(),gun=group(p,0,1.35)
 box(p,0x135768,0,.59,0,1.12,1.09,.88,metal,.077)
 box(p,ink,0,.74,.44,.956,.429,.044)
 for(let k=-2;k<=2;k++){
  const x=k*.204
  box(p,k%2?white:red,x,1.064,.42,.205,.122,.423,silk,.018).rotation.x=.26
  box(p,k%2?gold:0x5cffe0,x,.675,.483,.086,.203,.092,lit)
 }
 box(p,0x56ffde,0,.421,.467,1.07,.069,.12,lit)
 box(p,ink,0,.09,0,1.26,.18,.96,metal,.03)
 ball(gun,0x269489,0,0,0,.422,.359,.379,metal)
 for(const x of [-.164,.164]){
  rod(gun,ink,[x,0,.12],[x,0,.608],.134,.116,metal)
  tor(gun,gold,x,0,.609,.115,.024)
  ball(gun,0x72ffef,x,0,.617,.074,.074,.013,lit)
 }
 batch(p);batch(gun)
 p.userData.pose=(t,w,attack,cast)=>{
  gun.rotation.y=.31*sin(t*2)
  gun.position.z=-.148*sin(attack*PI)
  gun.rotation.x=-.55*sin(cast*PI)
 }
 return p
}
export function streetModel(i,spec){
 if(spec.stationary)return kiosk()
 if(spec.radius)return spell(i,spec.tone)
 const p=group(),b=group(p,0,.866),h=group(b,0,.629),limbs=[]
 const color=coats[i-7]
 box(b,color,0,0,0,.562,.62,.42,silk,.104)
 ball(h,face,0,0,0,.358,.358,.322,skin,24)
 for(const s of [-1,1]){
  const x=.134*s
  ball(h,white,x,0,.282,.081,.09,.036)
  ball(h,ink,x,0,.313,.047,.065,.022)
  ball(h,white,x-.013,.028,.332,.015,.016,.01,lit)
  box(h,ink,x,.105,.304,.163,.028,.027).rotation.z=s*(i===10?.044:.225)
  const leg=group(p,s*.146,.644),arm=group(b,s*.316,.193)
  box(leg,ink,0,-.264,0,.221,.533,.248,silk,.047)
  box(leg,ink,0,-.513,.053,.237,.195,.352,undefined,.049)
  box(arm,color,0,-.17,0,.204,.463,.242,silk,.076)
  ball(arm,i===7?ink:face,0,-.414,.046,.115,.126,.125)
  limbs.push({s,leg:batch(leg),arm:batch(arm)})
 }
 line(h,0x8e3932,[[-.075,-.129,.291],[0,-.142,.295],[.079,-.112,.294]],.012)
 details(h,b,i,color)
 const little=i===10?baby(b):null
 batch(h);batch(b)
 p.userData.pose=(t,w,attack,cast)=>{
  const step=sin(t*10)*w,hit=sin(PI*attack),lift=sin(PI*cast)
  b.position.y=.86+.019*sin(3*t)+.068*Math.abs(step)+lift*.112
  b.rotation.set(.11*w+.19*hit,-.14+.11*step+.62*hit,.042*sin(3*t))
  h.rotation.y=-b.rotation.y*.76;h.rotation.x=.045*cos(t*3)-lift*.21
  if(little)little.rotation.z=.124*sin(4*t)
  for(const {s,leg,arm} of limbs){
   leg.rotation.x=s*step*.59
   arm.rotation.z=s*(.21+lift*.82+(i===8?.38:0))
   arm.rotation.x=-.2-s*step*.54-lift*1.86-(s>0?1.54*hit:i===10?1:.34*hit)
  }
 }
 p.userData.pose(0,0,0,0)
 return p
}
