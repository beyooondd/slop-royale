import {group,ball,box,shape,line,rod,tor,batch,silk,skin,lit,metal,sin,cos,PI} from './mesh.js'
import {tuft,scarf,link,eyes,sunglasses,sides,red,ink,ivory,gold} from './sculpt.js'

const slate=0x53688d,blue=0x263955,light=0x97b0ca,snow=0xf0f8ff
const fur=0xb86a35,brown=0x733720,clay=0xe89951,orange=0xff8015

// The long ends turn on different pivots so the knot stays put when running.
function ribbons(parent,x,y,z){
 return sides.map(s=>{
  const tail=group(parent,x,y,z)
  const w=s>0?.97:.76
  tuft(tail,red,[0,0,0],[-.39*w,.08,-.27],[-w,.16*s,-.52],.092,.39)
  tuft(tail,0xff4223,[0,.031,0],[-.39*w,.15,-.29],[-w*.93,.19*s+.037,-.54],.057,.36)
  return batch(tail)
 })
}
function wave(tails,t,w){
 tails.forEach((o,i)=>{o.rotation.y=-.2-.59*w+.14*cos(t*3+i);o.rotation.z=.13*sin(t*5+1.2*i)})
}
export function wolf(){
 const p=group(),b=group(p,0,.9),h=group(b,0,.69,.043)
 const jaw=group(h,0,-.191,.171),tail=group(b,0,-.207,-.19),limbs=[]
 shape(b,blue,[[-.34,.238,.169],[-.19,.265,.216],[.11,.383,.258],[.28,.428,.243],[.34,.313,.232],[.44,.188,.159]],silk)
 ball(b,ink,0,-.205,0,.311,.165,.229,silk)
 box(b,gold,0,-.201,.236,.189,.123,.052,metal,.023)
 box(b,ink,0,-.201,.269,.097,.058,.021,silk)
 for(let j=-4;j<=4;j++)link(b,.075*j,.02+.013*j*j,.315-.006*j*j,.047,j%2?.865:.14)
 const token=box(b,gold,0,-.055,.35,.155,.155,.055,metal,.022)
 token.rotation.z=PI/4
 box(b,0x3cf6fb,0,-.052,.383,.076,.076,.021,lit).rotation.z=PI/4
 tuft(tail,slate,[0,0,0],[.57,-.15,-.407],[.842,.32,-.629],.196,.84)
 tuft(tail,ivory,[.537,.031,-.429],[.811,.137,-.542],[.951,.491,-.674],.126,.84)
 batch(tail)
 // Snout, lip and upper jaw.
 ball(h,slate,0,.018,-.017,.452,.43,.374,silk,26)
 ball(h,light,0,.148,.013,.405,.315,.337,silk,22)
 tuft(h,light,[-.09,.285,.21],[.08,.596,.049],[.311,.548,-.21],.163)
 tuft(h,snow,[-.019,.35,.281],[.084,.499,.221],[.317,.483,.005],.081)
 ball(jaw,ink,0,-.007,.165,.238,.116,.196,silk,19)
 ball(jaw,ivory,0,-.076,.154,.216,.089,.186,skin,18)
 ball(jaw,0xe04c66,0,-.04,.288,.128,.038,.083,skin,16)
 batch(jaw)
 for(const s of sides){
  const ear=group(h,.282*s,.204,-.062)
  ear.rotation.z=-s*.28
  tuft(ear,blue,[0,-.061,0],[.047*s,.214,-.028],[s*.089,.565,.032],.189,.626)
  tuft(ear,0xf08779,[0,.052,.068],[s*.045,.213,.081],[s*.079,.463,.062],.12,.458)
  tuft(ear,ivory,[0,.049,.089],[s*.06,.172,.124],[s*.118,.233,.139],.072,.37)
  batch(ear)
  for(let j=0;j<3;j++){
   const x=s*(.658-.059*j)
   tuft(h,j===0?slate:light,[s*.27,.056-j*.07,0],[s*.397,.032-j*.111,.032],[x,.145-j*.236,-.179],.161-j*.009,.78)
   tuft(h,j===0?light:ivory,[s*.147,-.086,.196],[s*.411,-.095-j*.07,.176],[x,-.036-j*.198,-.053],.113,.81)
  }
  tuft(h,blue,[s*.085,.09,.322],[s*.172,.104,.346],[s*.38,.165,.15],.123,.59)
  eyes(h,s,.173,.055,.339,.117,0xff9c12,.279)
  tuft(h,ink,[s*.043,.109,.406],[s*.206,.203,.396],[s*.363,.229,.261],.057,.74)
  ball(h,ivory,.119*s,-.117,.376,.164,.109,.161,skin,18).rotation.z=s*.17
  rod(h,snow,[.17*s,-.176,.446],[.168*s,-.276,.438],.041,.004,skin,12)
  for(let k=0;k<3;k++)ball(h,brown,s*(.137+.032*k),-.138+.013*(k%2),.53-.006*k,.009,.009,.006,silk,7)
  const leg=group(p,s*.175,.62,0)
  leg.rotation.z=.128*s
  ball(leg,slate,0,-.185,0,.153,.26,.156,silk)
  box(leg,blue,0,-.386,.015,.25,.2,.284,silk,.066)
  tor(leg,gold,0,-.331,0,.139,.024,metal,16).rotation.x=PI/2
  ball(leg,light,0,-.484,.078,.171,.133,.219,skin)
  for(let j=-1;j<2;j++)ball(leg,ivory,.096*j,-.516,.213,.071,.079,.1,skin,10)
  const arm=group(b,s*.349,.261)
  ball(arm,slate,0,-.207,0,.159,.274,.155,silk)
  ball(arm,0x147f99,0,-.016,-.01,.232,.222,.242,metal,18)
  tor(arm,gold,0,-.084,0,.223,.03,metal,22).rotation.x=PI/2
  for(let j=-1;j<2;j++)rod(arm,ivory,[s*.15,.085,.111*j],[s*.279,.259,.178*j],.072,.004,metal)
  for(let j=-1;j<2;j++)ball(arm,gold,.102*j,.002,.23-.024*Math.abs(j),.026,.026,.026,metal,8)
  const paw=group(arm,0,-.347)
  paw.rotation.x=-.36
  box(paw,ink,0,-.048,0,.292,.224,.317,silk,.067)
  for(let j=0;j<2;j++)tor(paw,j?gold:0x26dfe5,0,-.121*j,0,.153,.022,metal,16).rotation.x=PI/2
  ball(paw,light,0,-.257,0,.167,.171,.169,silk)
  for(let j=-1;j<2;j++){
   ball(paw,snow,j*.094,-.304,.075,.077,.13,.096,silk,12)
   rod(paw,blue,[j*.094,-.388,.104],[j*.105,-.483,.158],.042,.005,metal)
  }
  ball(paw,ivory,-s*.134,-.232,.078,.077,.096,.088)
  limbs.push({s,leg:batch(leg),arm:batch(arm),paw:batch(paw)})
 }
 ball(h,ivory,0,-.048,.355,.117,.124,.133,skin)
 ball(h,ink,0,-.058,.518,.119,.078,.076,silk,20)
 ball(h,0x8796ac,-.04,-.024,.579,.039,.014,.011,silk,10)
 scarf(b,.327,.32)
 const ends=ribbons(b,-.219,.391,-.137)
 batch(h);batch(b)
 p.userData.pose=(t,w,a,c=0)=>{
  const step=sin(t*10)*w,hit=sin(PI*a),howl=sin(PI*c),breath=sin(t*2.4)
  b.position.y=.919+Math.abs(step)*.071+.021*breath+.112*howl
  b.rotation.set(.138*w+.24*hit-.12*howl,-.19+.15*step-.58*hit,.025*cos(2.1*t))
  h.rotation.set(-.08+breath*.031-.72*howl,.19-.129*step+.48*hit+.055*sin(1.4*t),-.06-.11*hit)
  jaw.rotation.x=.09+.078*breath+.24*hit+.51*howl
  tail.rotation.y=.44*sin(t*3);tail.rotation.x=.15*sin(t*4)
  wave(ends,t,w)
  for(const {s,leg,arm,paw} of limbs){
   leg.rotation.x=step*s*.68
   arm.rotation.z=s*(.318+.037*breath+howl*.94)
   arm.rotation.x=-.27-step*s*.5-(s>0?1.29:-.4)*hit-.79*howl
   paw.rotation.x=-.49-.21*s+.105*breath+.29*hit
  }
 }
 p.userData.pose(0,0,0)
 return p
}

export function capybara(){
 const p=group(),b=group(p,0,.624),h=group(b,0,.343,.276),legs=[]
 ball(b,fur,0,0,0,.544,.48,.741,skin,26)
 ball(b,clay,0,-.069,.264,.474,.404,.497,skin,22)
 box(h,fur,0,0,0,.883,.736,.801,skin,.283)
 box(h,clay,0,-.085,.136,.823,.529,.652,skin,.225)
 box(h,brown,0,-.081,.411,.535,.367,.271,skin,.13)
 for(const s of sides){
  ball(h,brown,s*.311,.292,-.137,.108,.133,.106,skin)
  ball(h,0xea9d7a,s*.316,.296,-.067,.066,.078,.043,skin)
  ball(h,ink,s*.101,-.027,.546,.044,.024,.014,silk).rotation.z=s*.44
  line(h,ink,[[s*.19,.092,.402],[s*.257,.077,.389],[s*.339,.095,.342]],.024,silk,10)
  line(h,brown,[[s*.189,.149,.373],[s*.222,.162,.372],[s*.289,.163,.331]],.019,silk,8)
  ball(h,0xe37852,s*.314,.018,.362,.071,.024,.038,skin)
  for(let k=0;k<3;k++)rod(h,0xf6c781,[s*.182,-.109+.032*k,.516],[s*(.439+.064*k),-.163+.075*k,.616],.008,.003,silk,6)
  box(h,ivory,s*.046,-.195,.544,.08,.089,.032,skin,.011)
  for(const d of sides){
   const leg=group(b,s*.29,-.153,.396*d)
   ball(leg,brown,0,-.132,0,.156,.274,.169,skin)
   ball(leg,fur,0,-.053,0,.181,.231,.175,skin)
   for(let j=-1;j<2;j++)ball(leg,brown,.074*j,-.382,.036,.063,.079,.099,skin,9)
   legs.push({s:s*d,leg:batch(leg)})
  }
 }
 line(h,ink,[[-.144,-.122,.538],[0,-.161,.551],[.144,-.122,.538]],.014,silk,12)
 for(let j=0;j<3;j++)tuft(h,fur,[-.11,.276,.11],[-.057,.4,.113],[.12+j*.046,.409-j*.015,.12+j*.038],.055,.83)
 const fruit=group(h,-.036,.527,-.012)
 ball(fruit,orange,0,0,0,.205,.172,.207,skin,22)
 rod(fruit,brown,[0,.14,0],[-.03,.23,0],.02,.014)
 tuft(fruit,0x57be30,[-.019,.189,0],[.129,.279,-.011],[.277,.206,-.086],.074,.714)
 ball(fruit,0xffeb7b,-.073,.078,.164,.043,.024,.018,skin)
 batch(fruit);batch(b);batch(h)
 p.userData.pose=(t,w,a,c=0)=>{
  const step=sin(9*t)*w,hit=sin(PI*a),cast=sin(PI*c)
  b.position.y=.621+.014*sin(t*2.63)+.061*Math.abs(step)+.22*cast
  b.rotation.x=-.037+.17*hit-.34*cast;b.rotation.z=step*.093
  h.rotation.x=-.041+.04*sin(t*2.76)+.12*hit;h.rotation.y=.084*cos(t*1.68)
  h.position.z=.296+hit*.235
  fruit.rotation.z=.145*cos(t*3.12)-.178*step
  fruit.position.y=.531+.088*cast+.091*hit
  for(const {leg,s} of legs)leg.rotation.x=s*step*.6
 }
 p.userData.pose(0,0,0)
 return p
}

export function goose(){
 const p=group(),b=group(p,0,.707),h=group(b,0,.889,.238),beak=group(h,0,-.131,.18),limbs=[]
 ball(b,snow,0,0,0,.417,.44,.55,skin,24)
 shape(b,snow,[[.011,.271,.23,0,.2],[.26,.237,.207,0,.25],[.36,.181,.171,0,.238],[.57,.161,.149,0,.17],[.73,.179,.17,0,.162],[.9,.211,.198,0,.212]],skin)
 ball(h,snow,0,.011,0,.351,.338,.326,skin,24)
 tuft(h,snow,[0,.234,0],[-.086,.49,-.04],[-.228,.493,-.22],.083)
 tuft(h,snow,[.059,.227,0],[.043,.452,.022],[.198,.423,-.165],.08)
 box(h,orange,0,-.091,.381,.398,.116,.401,skin,.056)
 ball(h,orange,0,-.121,.503,.199,.06,.148,skin)
 box(beak,0x9d3428,0,-.01,.228,.342,.047,.392,skin,.021)
 ball(beak,0xfc5666,0,.014,.264,.137,.043,.155,skin)
 box(beak,0xff7207,0,-.066,.222,.378,.098,.405,skin,.042)
 sunglasses(h,.314,.055,.312,.188,.212)
 for(const s of sides){
  ball(h,brown,.079*s,-.031,.414,.016,.009,.022)
  const leg=group(p,.15*s,.384),wing=group(b,.362*s,.168)
  rod(leg,orange,[0,0,0],[0,-.299,0],.052,.047,skin)
  for(let i=-1;i<2;i++)ball(leg,orange,i*.082,-.315,.129,.081,.049,.191,skin).rotation.y=i*.357
  ball(wing,ivory,0,-.131,-.059,.129,.254,.239,skin,18)
  for(let j=0;j<5;j++){
   const z=.088-j*.087
   tuft(wing,j%2?snow:0xd5ebff,[.039*s,-.033,z],[.207*s,-.29,z-.12],[s*.072,-.63+.052*j,z-.227],.091,1.2,skin)
   tuft(wing,snow,[.069*s,.066,z],[s*.163,-.164,z-.059],[s*.148,-.362+.018*j,z-.108],.082,1.25,skin)
  }
  limbs.push({s,leg:batch(leg),wing:batch(wing)})
 }
 for(let j=-1;j<2;j++)tuft(b,snow,[.111*j,.06,-.266],[.14*j,.016,-.51],[.157*j,.284,-.806],.179,.92)
 const tie=group(b,0,.349,.23)
 scarf(tie,0,.214);batch(tie)
 const ends=ribbons(tie,-.178,.056,0)
 batch(b);batch(h);batch(beak)
 p.userData.pose=(t,w,a,c=0)=>{
  const step=w*sin(t*13),peck=sin(PI*a),squawk=sin(PI*c)
  b.position.y=.699+.027*sin(3*t)+.071*Math.abs(step)+squawk*.132
  b.rotation.set(.418*peck-.23*squawk,.12*step,.072*sin(t*2.95)+.12*step)
  h.rotation.set(-.094+.06*cos(4*t)-squawk*.23,.199*sin(t*2),-.13)
  beak.rotation.x=.18+.1*cos(t*4)+.38*peck+.72*squawk
  wave(ends,t,w)
  for(const {s,leg,wing} of limbs){
   leg.rotation.x=step*s*.67
   wing.rotation.z=s*(.56+.203*sin(5*t)+.75*peck+1.37*squawk+.251*w*cos(14*t))
   wing.rotation.x=-.201+.15*s
  }
 }
 p.userData.pose(0,0,0)
 return p
}
