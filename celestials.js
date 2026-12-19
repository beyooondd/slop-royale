import {group,ball,cyl,shape,box,tor,line,metal,silk,skin,lit,batch,TAU,sin,cos} from './mesh.js'
const gold=0xffb526,shine=0xffea87,cream=0xfff5e5,dark=0x171328,ink=0x291822,face=0xf5ae7e
function diamond(p,x,y,z,r){
 box(p,gold,x,y,z,r,r,.055,metal,.015).rotation.z=.785
 box(p,0x24ffe0,x,y,z+.03,r*.62,r*.62,.046,lit,.01).rotation.z=.785
}
export function barista(){
 const root=group(),p=group(root),head=group(p,0,1.53),legs=[]
 const hair=0x211621
 shape(p,cream,[[.5,.236,.18],[.69,.251,.201],[.91,.307,.214],[1.045,.301,.188],[1.1,.135,.13]],silk)
 cyl(p,dark,0,.588,0,.25,.244,.079,silk,28).scale.z=.84
 box(p,gold,0,.59,.206,.11,.08,.019,metal,.01)
 for(let j=0;j<3;j++)ball(p,dark,0,.71+.09*j,.21,.019)
 for(const s of [-1,1]){
  const leg=group(root,s*.134,.56)
  legs.push(leg)
  shape(leg,0x711f3d,[[-.48,.094],[-.28,.116],[-.14,.135],[.023,.13]],silk)
  ball(leg,dark,0,-.469,.041,.129,.092,.183,silk)
  batch(leg)
  ball(p,0xd3e0ff,.104*s,1.056,.169,.118,.074,.046,silk).rotation.z=.62*s
  ball(p,dark,s*.077,1.008,.236,.086,.07,.042,silk).rotation.z=.22*s
  ball(head,face,.43*s,-.067,0,.09,.121,.078,skin)
 }
 ball(p,0x302941,0,1.01,.26,.055,.053,.041,silk)
 shape(head,0x38222a,[[-.468,.06,.085,0,.053],[-.447,.178,.177,0,.038],[-.396,.282,.242,0,.04],[-.326,.337,.298,0,.02],[-.25,.388,.33,0,.026],[-.205,.414,.329,0,.014]],silk,56)
 for(const s of [-1,1]){
  line(head,ink,[[s*.44,.027,.077],[s*.425,-.128,.09],[s*.354,-.258,.149],[s*.227,-.354,.213]],.035,silk)
 }
 ball(head,face,0,.012,0,.465,.445,.419,skin,36)
 ball(head,face,0,-.237,.33,.204,.111,.075,skin)
 ball(head,0xe68c62,0,-.13,.432,.055,.048,.057,skin)
 for(const s of [-1,1]){
  const x=s*.175
  ball(head,0xfff8ea,x,-.036,.385,.11,.105,.039,lit)
  ball(head,0x733211,x-.014,-.034,.418,.07,.08,.029,silk)
  ball(head,dark,x-.014,-.028,.437,.045,.063,.018)
  ball(head,0xffffff,x-.031,.009,.453,.022,.023,.009,lit)
  box(head,hair,x,.109,.42,.222,.044,.058,silk,.023).rotation.z=s*.235
  ball(head,0x3c2220,.068*s,-.205,.402,.076,.018,.018,silk).rotation.z=-.19*s
  ball(head,0xe68c62,.43*s,-.068,.048,.053,.08,.05,skin)
  tor(head,0x342634,x,-.041,.46,.16,.011,metal,48)
  ball(head,gold,x+s*.16,-.036,.46,.021,.022,.017,metal)
  line(head,shine,[[x-.128,.048,.469],[x-.1,.083,.466],[x-.066,.107,.465]],.007,lit)
  line(head,dark,[[s*.34,-.034,.46],[s*.463,-.006,.17],[s*.459,.01,-.048]],.016)
  ball(head,hair,.421*s,.075,.05,.058,.159,.124,silk)
 }
 line(head,gold,[[-.033,-.006,.465],[0,.015,.466],[.033,-.006,.465]],.015,metal)
 line(head,ink,[[-.093,-.25,.399],[.012,-.273,.404],[.111,-.232,.4]],.014,silk)
 ball(head,hair,0,.278,-.02,.504,.331,.457,silk,32)
 for(let j=0;j<53;j++){
  const a=j*2.4,h=j/53,r=Math.sqrt(1-h*h),sz=.1+.026*sin(j*27)
  const x=.433*r*sin(a),y=.254+.303*h+.048*cos(4*a),z=.411*r*cos(a)
  ball(head,j%3?hair:0x362333,x,y,z,sz,sz*.98,sz,silk,12)
  if(z>.11){
   const strand=[]
   for(let k=0;k<6;k++){
    const u=k*.78+j
    strand.push([x+sz*.72*cos(u),y+sz*.73*sin(u),z+sz*.65])
   }
   line(head,j%2?0x493244:0x30212c,strand,.019,silk,10)
  }
 }
 batch(head)
 const arm=group(p,-.31,1,0)
 for(const s of [-1,1]){
  const joint=s<0?arm:group(p,.31,1,0)
  if(s>0)joint.rotation.z=.24
  ball(joint,cream,0,-.012,0,.126,.103,.124,silk)
  cyl(joint,cream,0,-.122,0,.127,.114,.283,silk)
  cyl(joint,0xc0cef3,0,-.248,0,.125,.125,.076,silk)
  cyl(joint,face,0,-.365,0,.094,.084,.173,skin)
  ball(joint,face,0,-.477,.024,.109,.114,.113,skin)
  if(s>0)cyl(joint,dark,0,-.406,0,.098,.098,.076,silk)
  else{
   const cup=group(joint,0,-.585,.112)
   cup.rotation.x=1.44
   cyl(cup,cream,0,0,0,.17,.12,.31,silk,32)
   cyl(cup,0xa44619,0,-.007,0,.157,.134,.159,silk,32)
   cyl(cup,0x47202a,0,.156,0,.158,.158,.015,silk,32)
   tor(cup,cream,0,.158,0,.166,.017,silk).rotation.x=TAU/4
   ball(cup,0x421825,0,0,.15,.044,.069,.018).rotation.z=-.44
   tor(cup,gold,0,-.077,0,.139,.008,metal).rotation.x=TAU/4
   tor(cup,gold,0,.079,0,.157,.008,metal).rotation.x=TAU/4
   line(cup,cream,[[-.023,-.05,.162],[.012,0,.172],[.015,.045,.155]],.006,lit)
   for(let j=0;j<2;j++){
    const x=(j-.5)*.11
    line(cup,0xffe6c6,[[x,.18,0],[x-.025,.253,0],[x+.024,.34,0],[x,.417+j*.067,0]],.009,lit)
   }
   batch(cup)
  }
  batch(joint)
 }
 batch(p)
 root.userData.pose=(t,w=0,a=0,u=0)=>{
  p.position.y=.018*sin(t*3)+.04*Math.abs(sin(t*9))*w
  head.rotation.y=.18*sin(t*2);head.rotation.x=.09*a
  legs.forEach((v,j)=>v.rotation.x=(j?1:-1)*.52*w*sin(t*9))
  arm.rotation.x=-1.24-.57*a-.93*u;arm.rotation.z=-.21
 }
 root.userData.pose(0)
 return root
}

export function fallen(){
 const root=group(),p=group(root),head=group(p,0,1.48),wings=[]
 shape(p,cream,[[.02,.435,.291],[.18,.38,.27],[.73,.227,.19],[1,.345,.216],[1.22,.177,.153]],silk,48,.065)
 for(const y of [.08,.66,.72]){
  const r=y<.2?.427:.258
  cyl(p,gold,0,y,0,r,r+.012,.05,metal,40).scale.z=.81
 }
 diamond(p,0,.69,.22,.144)
 ball(head,dark,0,0,0,.434,.427,.401,silk,36)
 shape(head,gold,[[.096,.47,.461],[.232,.451,.432],[.373,.36,.33],[.465,.186,.181],[.491,.042]],metal,40)
 cyl(head,shine,0,.104,0,.471,.476,.048,metal,40)
 for(const s of [-1,1]){
  line(head,0x251536,[[s*.064,-.074,.391],[s*.188,-.028,.356],[s*.29,.014,.29]],.054,silk)
  line(head,0x42caff,[[s*.073,-.073,.414],[s*.167,-.036,.395],[s*.28,.004,.339]],.034,lit)
  line(head,0xf5ffff,[[s*.09,-.068,.448],[s*.17,-.036,.433],[s*.256,-.006,.392]],.012,lit)
  box(head,gold,.177*s,.046,.404,.37,.075,.078,metal,.024).rotation.z=.27*s
  shape(head,gold,[[-.394,.014,.025,.285*s,.25],[-.148,.109,.208,.343*s,.102],[.14,.124,.234,.342*s,.073]],metal)
  for(let j=0;j<3;j++){
   ball(head,j%2?gold:shine,(.457+j*.044)*s,.3-j*.109,.029,.064,.305-.038*j,.074,metal).rotation.z=-(.41+j*.23)*s
  }
  const wing=group(p,s*.227,1.005,-.182)
  wings.push(wing)
  for(let j=0;j<8;j++){
   const h=.86-j*.041
   const feather=ball(wing,j%2?0xd4e7ff:cream,s*(.42+.126*sin(.6*j)),.299-j*.103,-.126+j*.021,.115,h,.09,silk,18)
   feather.rotation.z=-s*(.65+j*.241)
   const tip=ball(wing,j%2?0xfff9f0:0xc2cef0,s*.394,.26-j*.08,.072,.087,h*.72,.059,silk)
   const vane=ball(wing,gold,s*.308,.268-j*.078,.145,.041,h*.48,.041,metal)
   vane.rotation.z=feather.rotation.z
   tip.rotation.z=feather.rotation.z
  }
  batch(wing)
  for(let j=0;j<3;j++){
   const k=.12+j*.111
   line(head,j===1?0xa25814:shine,[[s*k,.14,.459-k*k*1.12],[s*k*.84,.276,.411-k*k*.96],[s*k*.57,.395,.306-k*k*.65],[s*k*.36,.469,.155]],.012,metal)
  }
  for(let j=0;j<4;j++){
   const a=s*(.47+j*.248)
   ball(head,0xffe994,.475*sin(a),.111,.472*cos(a),.017,.017,.017,metal)
  }
  line(head,shine,[[s*.291,-.36,.25],[s*.268,-.13,.306],[s*.278,.06,.373]],.016,metal)
  for(let j=0;j<3;j++)line(head,gold,[[s*(.113+j*.052),-.194,.379-j*.016],[s*(.09+j*.044),-.29,.318-j*.013]],.009,metal)
  line(p,gold,[[s*.09,.689,.21],[s*.117,.4,.229],[s*.194,.096,.288]],.014,metal)
  for(let j=0;j<3;j++)ball(p,shine,s*(.314+.04*j),1.061,.244-.006*j,.013,.013,.013,metal)
  diamond(p,s*.34,1.055,.248,.082)
  ball(p,cream,s*.339,.872,.09,.132,.297,.143,silk).rotation.z=s*.42
  ball(p,gold,s*.314,1.057,.072,.216,.13,.171,metal)
  ball(p,gold,s*.448,.666,.119,.101,.121,.111,metal)
  line(p,gold,[[0,.735,.207],[s*.151,.901,.203],[s*.274,1.075,.18]],.021,metal)
 }
 shape(head,shine,[[-.341,.014,.015,0,.39],[.051,.071,.061,0,.433],[.36,.039,.043,0,.334],[.483,.01,.011,0,.13]],metal)
 diamond(head,0,.212,.453,.155)
 for(let j=0;j<12;j++){
  const a=TAU*j/12
  const o=box(head,shine,.456*sin(a),.642+.109*cos(a),.444*cos(a),.046,.046,.032,metal)
  o.rotation.z=.785
 }
 tor(head,gold,0,.642,0,.398,.009,metal,64).rotation.x=1.33
 const halo=tor(head,0xffe98a,0,.642,0,.457,.027,lit,56)
 halo.rotation.x=1.33
 batch(head);batch(p)
 root.userData.pose=(t,w=0,a=0,u=0)=>{
  p.position.y=.048*sin(t*2.7)+.12*u
  head.rotation.x=.06*sin(2*t)+.18*a
  wings.forEach((v,j)=>{v.rotation.y=(j?1:-1)*(.35+.38*sin(t*4)+.57*a);v.rotation.z=(j?1:-1)*(.08*sin(4*t)+.34*u)})
 }
 root.userData.pose(0)
 return root
}
