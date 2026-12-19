import * as T from 'three'
import {group,PI,TAU,sin,cos,abs,stone,metal,silk,lit,ball,box,cyl,tor,rod,line,shape,batch,mesh,glow} from './mesh.js'
import {tuft,sides,eyes,band,scarf,sunglasses,ink,ivory,gold,red} from './sculpt.js'

function fangs(h){
 for(const s of sides)rod(h,ivory,[s*.071,-.049,.332],[s*.065,-.13,.353],.034,.002,silk)
}
function cat(strong){
 const p=group(),b=group(p,0,.83),head=group(b,0,.595,.08),arms=[],legs=[],tail=group(b,0,-.21,-.17)
 const fur=strong?0xd1772f:0x85879f,coat=strong?0x8a3132:0x6b2cb1
 shape(b,coat,[[-.32,.241,.204],[-.13,.296,.247],[.116,.34,.243],[.31,.236,.201]],silk)
 if(!strong)ball(head,0x552291,0,.04,-.09,.544,.51,.431,silk,22)
 ball(head,fur,0,0,0,.415,.362,.343,silk,24)
 ball(head,ink,0,-.098,.307,.113,.106,.049)
 ball(head,0xf87f85,0,-.144,.343,.064,.035,.021)
 fangs(head)
 for(const s of sides){
  const ear=shape(head,fur,[[.14,.172,.11,s*.26],[.367,.127,.065,s*.328],[.553,.013,.01,s*.402]],silk,14)
  ear.rotation.x=-.12
  tuft(head,0xffaa98,[s*.272,.211,.098],[s*.332,.34,.05],[s*.393,.48,.009],.078,.44)
  if(strong){
   tuft(head,ink,[s*.37,.392,-.073],[s*.435,.49,-.117],[s*.55,.7,-.18],.041)
   tuft(b,ivory,[s*.152,.244,.19],[s*.069,.021,.231],[0,-.24,.239],.119)
  }else{
   line(head,0xa959fc,[[0,.394,.18],[s*.245,.315,.273],[s*.422,.01,.142],[s*.304,-.267,.135]],.06,silk)
   line(b,ivory,[[s*.123,.215,.202],[s*.154,.03,.227],[s*.117,-.134,.239]],.015)
  }
  eyes(head,s,.168,.05,.287,.094,0xffc62e,.317)
  tuft(head,ink,[s*.047,.09,.329],[s*.228,.12,.301],[s*.295,.203,.212],.034)
  ball(head,ivory,s*.091,-.052,.317,.117,.077,.08)
  for(let k=0;k<2;k++)line(head,ivory,[[s*.143,-.065+k*.065,.36],[s*.27,-.074+k*.045,.334],[s*.47,-.143+k*.122,.208]],.008,silk,5)
  const arm=group(b,s*.307,.189,0)
  arms.push(arm)
  ball(arm,coat,0,-.157,0,.14,.268,.143,silk)
  if(strong){
   ball(arm,gold,.017*s,-.368,.201,.24,.284,.246,metal,20)
   ball(arm,0xe28c21,-.155*s,-.338,.29,.108,.128,.086,metal)
   band(arm,0,-.267,.046,.158,.113,ink)
  }else{
   ball(arm,ivory,0,-.392,.044,.137,.142,.155)
   band(arm,0,-.306,0,.157,.075,0xa459f8)
  }
  const leg=group(p,s*.159,.589);legs.push(leg)
  ball(leg,fur,0,-.193,0,.127,.269,.139)
  ball(leg,ivory,0,-.46,.068,.157,.124,.223)
  batch(arm);batch(leg)
 }
 ball(head,0x481f2a,0,.009,.4,.066,.036,.031)
 for(let k=-1;k<=1;k++)tuft(head,ink,[k*.099,.306,.172],[k*.089,.249,.247],[k*.094,.131,.324],.028)
 tuft(tail,fur,[0,0,0],[.57,.181,-.327],[.315,.582,-.658],.091)
 batch(b);batch(head);batch(tail)
 p.userData.pose=(t,w,hit,cast)=>{
  const st=sin(t*12)*w,attack=sin(hit*PI),jump=sin(cast*PI)
  b.position.y=.851+.02*sin(3*t)+.064*abs(st)+.24*jump
  b.rotation.set(w*.16+attack*.13,-.29+.17*st+attack*.86+jump*TAU,.036*sin(t*3))
  head.rotation.y=-.66*b.rotation.y*(1-jump);head.rotation.x=.05*cos(2*t)
  legs.forEach((leg,j)=>leg.rotation.x=sides[j]*st*.72)
  arms.forEach((arm,j)=>arm.rotation.set(-.83-sides[j]*st*.39-attack*(j?.26:.95)-jump,.18*sides[j],sides[j]*(.38+jump*.73)))
  tail.rotation.y=.54*sin(t*4)
 }
 return p
}
function bird(penguin){
 const p=group(),b=group(p,0,.77),h=group(b,0,.602,.133),wings=[],legs=[]
 const color=penguin?0x1a2242:0x455683
 ball(b,color,0,0,0,.414,.592,.392,silk,22)
 ball(b,penguin?ivory:0x9bafc1,0,-.064,.156,.377,.483,.288,silk,20)
 ball(h,color,0,0,0,.383,.378,.371,silk,22)
 if(penguin){
  for(const s of sides)ball(h,ivory,s*.117,0,.237,.191,.26,.132,silk)
  scarf(b,.326,.324)
  sunglasses(h,.358,.041,.386,.201,.23)
  for(const s of sides)line(h,gold,[[s*.221,.131,.428],[s*.156,.026,.43],[s*.218,.034,.433],[s*.139,-.053,.425]],.019,lit,4)
 }else{
  for(let k=0;k<4;k++)ball(b,[0x37456b,0x254572,0x0a827e,0x683f87][k],0,.201+k*.083,.065,.391-k*.017,.146,.384-k*.013,metal)
  for(const s of sides)eyes(h,s,.163,.029,.307,.108,0xff7c19,.32)
  for(const s of sides)tuft(h,ink,[s*.039,.063,.37],[s*.195,.113,.337],[s*.318,.157,.18],.05)
 }
 rod(h,0xff8c16,[0,-.069,.281],[0,-.115,.612],.114,.01,silk,9)
 for(const s of sides){
  const wing=group(b,s*.331,.196,0),leg=group(p,s*.167,.429)
  wings.push(wing);legs.push(leg)
  ball(wing,color,.218*s,0,0,.353,.108,.249,silk)
  for(let j=0;j<6;j++){
   const v=j/5
   tuft(wing,j%2?color:penguin?0x302c54:0x788eb1,[s*.169,0,-.25+.39*v],[s*.661,.069,-.412+.526*v],[s*(.781+v*.284),-.053,-.661+.813*v],.114,.37)
  }
  rod(leg,0xf97821,[0,.08,0],[0,-.34,0],.064,.052)
  ball(leg,0xff911d,0,-.346,.08,.135,.073,.206)
  batch(leg);batch(wing)
 }
 batch(h);batch(b)
 p.userData.pose=(t,w,hit,cast)=>{
  const st=sin(11*t),f=sin(hit*PI),q=sin(PI*cast)
  b.position.y=.802+.044*sin(3*t)+.064*w*abs(st)+q*.134
  b.rotation.x=(penguin?.035:.65)+f*.398
  h.rotation.x=-.68*b.rotation.x+.126*sin(t*4)
  h.rotation.y=.15*sin(t*2)
  for(const [j,wing] of wings.entries()){
   wing.rotation.z=sides[j]*((penguin?-1.3+.21*w*st:.74*st)+q*1.66+f*.67)
   legs[j].rotation.x=penguin?sides[j]*w*st*.56:1.22
  }
 }
 return p
}
function hamster(){
 const p=group(),b=group(p,0,.783),wheel=group(p,0,.782),hands=[]
 ball(b,0xbd6429,0,-.169,0,.381,.407,.408)
 ball(b,0xf69942,0,.184,.047,.403,.364,.396,silk,20)
 for(const s of sides){
  ball(b,0xd98331,s*.307,.455,0,.126)
  ball(b,0xffb098,s*.303,.452,.058,.084)
  ball(b,ivory,s*.196,.052,.298,.185,.144,.145)
  eyes(b,s,.164,.172,.382,.079,0x793f29)
  tor(b,0x8c4f21,s*.172,.417,.289,.145,.036)
  ball(b,0x183658,s*.172,.417,.284,.14,.14,.056,metal)
  ball(b,0xff9980,s*.273,-.46,.219,.148,.097,.168)
  const hand=group(b,s*.34,-.042,.094)
  ball(hand,0xffb18d,0,-.084,.117,.081,.084,.137);hands.push(batch(hand))
  tor(wheel,ink,s*.44,0,0,.688,.1).rotation.y=PI/2
  tor(wheel,gold,s*.514,0,0,.673,.047).rotation.y=PI/2
 }
 ball(b,0x531e21,0,.094,.461,.06,.041,.035)
 for(let j=0;j<22;j++){
  const f=j*TAU/22
  if(cos(f)>.49)continue
  box(wheel,j%3===0?gold:0x435671,0,sin(f)*.696,cos(f)*.696,.91,.18,.069,metal,.02).rotation.x=-f
 }
 batch(wheel);batch(b)
 p.userData.pose=(t,w,hit,cast,foot=false)=>{
  wheel.position.y=foot?-100:.782
  wheel.rotation.x=3.04*t*w+sin(t)*.16
  b.position.y=.766+.067*abs(sin(t*11))*w
  b.rotation.x=.12*w+.58*sin(hit*PI)
  hands.forEach((o,j)=>o.rotation.x=sides[j]*sin(t*15)*w)
 }
 return p
}
function dumpling(){
 const p=group(),b=group(p,0,.791)
 shape(b,ivory,[[-.451,.23,.22],[-.385,.502,.479],[-.174,.647,.615],[.062,.632,.625],[.284,.476,.461],[.461,.211,.21],[.517,.137,.141],[.608,.205,.19],[.679,.053,.051]],silk,48,.043)
 for(const s of sides){
  ball(b,ink,s*.231,.046,.592,.049,.087,.057)
  ball(b,0xff826b,s*.341,-.069,.511,.092,.041,.044)
  ball(b,ivory,s*.318,-.532,.18,.162,.166,.226)
  ball(b,ivory,s*.622,-.167,.014,.144,.151,.122)
 }
 line(b,ink,[[-.108,0,.644],[0,-.074,.657],[.108,0,.644]],.021)
 batch(b)
 p.userData.pose=(t,w,hit)=>{
  b.position.y=.76+.226*abs(sin(t*(w?9:4)))+.26*sin(hit*PI)
  b.rotation.z=sin(t*4)*.215;b.rotation.x=-.16+sin(hit*PI)*1.42
 }
 return p
}
function relay(){
 const p=group(),spike=group(p,0,1.46)
 cyl(p,ink,0,.123,0,.423,.578,.249,metal,8)
 cyl(p,0xbd304c,0,.239,0,.511,.522,.074,metal,8)
 for(let j=0;j<4;j++){
  const a=PI*.5*j+.785,s=sin(a),c=cos(a)
  rod(p,0x484364,[s*.473,.162,c*.473],[s*.226,1.25,c*.226],.074,.054,metal)
  for(let k=0;k<3;k++){
   const r=.44-k*.077,y=k*.301+.279
   rod(p,0xd8615d,[s*r,y,c*r],[c*(r-.077),y+.301,-s*(r-.077)],.026,.019,metal)
  }
  tuft(p,ink,[s*.23,1.19,c*.23],[s*.578,1.37,c*.578],[s*.292,1.746,c*.292],.095,.65,metal)
 }
 for(let j=0;j<4;j++)band(p,0,.289+j*.31,0,.486-j*.058,.081,ink)
 mesh(spike,new T.OctahedronGeometry(.294),0xff1f3c,0,0,0,metal).scale.y=1.64
 tor(spike,red,0,0,0,.343,.019,lit).rotation.x=1.23
 glow(spike,red,0,0,.146,1.29,.78);batch(p);batch(spike)
 p.userData.pose=(t,w,hit)=>{spike.rotation.y=t*1.7;spike.position.y=1.53+.043*cos(t*3)-.12*sin(hit*PI)}
 return p
}
function crate(drop){
 const p=group(),b=group(p,0,.662),lid=group(b,0,.4,-.458)
 const c=drop?0x26a3cd:0xd48b47
 box(b,c,0,-.081,0,1.022,1.047,.949,stone,.054)
 for(const s of sides)for(const k of sides)box(b,drop?0xde3744:0x815034,s*.478,-.07,k*.431,.093,1.064,.113,metal)
 box(lid,drop?red:0xeeba6d,0,0,.46,1.16,.162,1.062,stone,.039)
 if(drop){
  box(b,gold,0,-.044,0,.181,1.064,1.03,metal)
  box(b,gold,0,-.033,0,1.071,.131,.999,metal)
  const dome=group(p,0,1.64)
  for(let j=0;j<10;j++){
   mesh(dome,new T.SphereGeometry(.832,5,8,j*TAU/10,TAU/10,0,1.49),j%2?gold:0xfa4a15,0,0,0,silk).scale.y=.59
  }
  for(const s of sides)for(const k of sides)rod(b,ivory,[s*.423,.461,k*.422],[s*.595,1,k*.595],.014)
  batch(dome)
 }else{
  ball(b,0x2a1d45,0,-.097,.482,.375,.392,.083)
  ball(b,0x7d39ca,0,-.159,.476,.33,.303,.22)
  ball(b,0x9999ab,0,-.161,.555,.27,.229,.199)
  for(const s of sides){
   eyes(b,s,.107,-.136,.715,.06,0xffda52)
   rod(lid,0x803bd6,[s*.289,0,.757],[s*.46,.393,.764],.21,.014,silk,4)
   ball(b,ivory,s*.236,-.412,.588,.108,.099,.103)
  }
  ball(b,ink,0,-.214,.754,.05,.035,.018)
  for(let j=0;j<4;j++)box(b,0x9c552b,0,.21,.492,.157,.059,.03).position.x=(j-1.5)*.211
 }
 batch(b);batch(lid)
 p.userData.pose=(t,w,hit)=>{lid.rotation.x=-.109-.085*sin(t*3)-.84*sin(hit*PI);b.position.y=.655+.024*sin(3*t)}
 return p
}
function dance(vortex){
 const p=group(),b=group(p,0,.928)
 if(vortex){
  for(let j=0;j<7;j++){
   const points=[]
   for(let k=0;k<20;k++){
    const u=k/19,a=j*.909+u*5.2,r=.083+.577*u
    points.push([r*sin(a),1.42*u-.735,r*cos(a)])
   }
   line(b,[0x883ad6,0xeccaff,0xb991ff][j%3],points,.077,silk,24)
  }
 }else{
  ball(b,0x5c2870,0,0,0,.55,.55,.55,metal,26)
  for(let j=-5;j<=5;j++){
   const f=j*.262,r=.56*cos(f),n=Math.ceil(23*cos(f))
   for(let k=0;k<n;k++){
    const a=TAU*k/n
    box(b,[0xf771cd,0x8545f6,0xffde84,0x6cd7ff,0xf22fab][(k*13+j*8+80)%5],r*sin(a),.56*sin(f),r*cos(a),.127,.127,.046,metal)
     .rotation.set(-f,a,0,'YXZ')
   }
  }
 }
 batch(b);glow(b,0xcf46ff,0,0,0,2.4,.33)
 p.userData.pose=(t,w,hit)=>{b.rotation.y=t*(vortex?3:1.28)+hit*TAU;b.position.y=1+.063*sin(t*3)}
 return p
}
function podium(){
 const p=group(),base=group(p,0,.49),head=group(base,0,.96),wheels=[]
 const navy=0x152557,cyan=0x55efff
 box(base,navy,0,.24,0,.94,.93,.72,metal,.12)
 box(base,0x553124,0,.67,0,1.16,.16,.86,stone,.04)
 box(base,gold,0,.61,0,1.13,.04,.85,metal)
 for(const s of sides){
  const wheel=group(base,s*.46,-.2,0)
  cyl(wheel,ink,0,0,0,.28,.28,.23,stone).rotation.z=PI/2
  cyl(wheel,gold,s*.12,0,0,.145,.145,.03,metal).rotation.z=PI/2
  box(wheel,navy,s*.14,0,0,.03,.18,.06)
  wheels.push(batch(wheel))
  rod(base,ink,[s*.47,.68,.29],[s*.31,1.04,.53],.027)
  ball(base,0x282e39,s*.31,1.04,.53,.067,.065,.094,metal,10)
  box(base,gold,s*.116,.2,.373,.071,.34,.036,metal)
  cyl(head,gold,s*.53,0,0,.164,.164,.12,metal).rotation.z=PI/2
  box(head,cyan,s*.184,.033,.344,.196,.062,.03,lit,.015).rotation.z=s*.18
 }
 box(base,gold,0,.36,.373,.30,.056,.036,metal)
 box(head,ivory,0,0,0,1.04,.66,.62,metal,.12)
 box(head,ink,0,0,.294,.933,.516,.087,stone,.057)
 for(let k=-3;k<=3;k++)box(head,cyan,k*.044,-.107,.347,.025,.032+.016*(k*k%5),.02,lit)
 rod(head,ink,[0,.29,0],[.184,.612,0],.027)
 ball(head,red,.184,.612,0,.083,.083,.083,lit,10)
 glow(head,red,.184,.612,0,.49,.76)
 batch(base);batch(head)
 p.userData.pose=(t,walk,hit,cast)=>{
  base.position.y=.49+.025*sin(t*4)+.15*sin(cast*PI)
  head.rotation.set(-.34*sin(hit*PI),sin(t*2)*.18+cast*TAU,.06*sin(t*3))
  for(const wheel of wheels)wheel.rotation.x=t*walk*5
 }
 return p
}
function darkSpirit(){
 const p=group(),b=group(p,0,.91),violet=0xac45ff,coal=0x1a0c32
 ball(b,coal,0,0,0,.66,.60,.59,silk,32)
 for(const s of sides){
  tuft(b,coal,[s*.34,.19,0],[s*.75,.47,-.15],[s*.48,.86,-.27],.24)
  tuft(b,violet,[s*.35,.27,-.02],[s*.72,.5,-.15],[s*.49,.88,-.27],.12)
  ball(b,violet,s*.258,.083,.51,.223,.139,.066,lit,20).rotation.z=s*.48
  ball(b,0xffdbff,s*.259,.085,.53,.184,.105,.055,lit,20).rotation.z=s*.48
  ball(b,coal,s*.76,-.117,.23,.198,.21,.23,silk)
  for(let k=0;k<3;k++)ball(b,0x331450,s*(.63+k*.102),-.096,.395,.079,.102,.083,silk)
  rod(b,0xffcfff,[s*.134,-.16,.58],[s*.119,-.274,.56],.046,.003,lit)
 }
 tuft(b,coal,[0,.24,0],[-.34,.9,-.08],[.23,1.19,-.3],.38)
 tuft(b,violet,[0,.46,.15],[-.31,.88,.09],[.23,1.2,-.3],.103)
 line(b,violet,[[-.273,-.091,.536],[0,-.196,.578],[.273,-.091,.536]],.033,lit,14)
 batch(b)
 p.userData.pose=(t,walk,hit,cast)=>{
  b.position.y=.9+.094*sin(t*5)+.37*sin(cast*PI)
  b.rotation.set(-.18+walk*.16+hit*.51,cast*TAU,.085*sin(t*4))
 }
 return p
}
export function menagerie(i){
 if(i===43)return darkSpirit()
 const unit=[()=>cat(false),()=>cat(true),()=>bird(false),hamster,dumpling,()=>bird(true),relay,()=>crate(false),()=>dance(true),()=>dance(false),()=>crate(true),null,podium][i-19]()
 unit.userData.pose(0,0,0,0)
 return unit
}
