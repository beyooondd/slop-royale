import {group,ball,box,tor,rod,line,batch,metal,silk,skin,lit,PI,sin,cos} from './mesh.js'
import {tuft,eyes,band,sides} from './sculpt.js'

// Deep-sea oni. All pieces share the arena's vertex-colour materials.
export function artes(){
 const p=group(),b=group(p,0,.98),h=group(b,0,.58,.21),limbs=[]
 const jade=0x278e91,light=0x52cabb,navy=0x172241,iron=0x354473,gold=0xf49b36,
  bone=0xffedbf,teal=0x5affea,ruby=0xbc1840,ink=0x160f25
 ball(b,jade,0,.13,0,.62,.56,.43,skin,26)
 ball(b,light,0,-.055,.084,.524,.456,.474,skin,26)
 ball(b,navy,0,-.386,0,.503,.261,.4,silk,22)
 for(const [y,c,r,w] of [[-.26,ruby,.492,.083],[-.317,ink,.485,.053],[-.358,gold,.471,.018]]){
  const ring=tor(b,c,0,y,.048,r,w,c===gold?metal:silk)
  ring.rotation.x=PI/2;ring.scale.y=.94
 }
 box(b,gold,0,-.29,.551,.212,.212,.065,metal,.03).rotation.z=PI/4
 box(b,teal,0,-.29,.59,.117,.117,.04,lit,.02).rotation.z=PI/4
 for(let k=-5;k<=5;k++){
  const link=tor(b,k%2?gold:iron,k*.081,.093+k*k*.009,.547-k*k*.0066,.058,.015,metal,14)
  link.rotation.set(0,k%2?.83:0,k*.16);link.scale.x=1.27
 }
 // Heavy jaw, carved tusks, sea-glass crown and swept copper horns.
 ball(h,jade,0,.012,0,.344,.342,.32,skin,26)
 ball(h,light,0,-.163,.095,.349,.202,.287,skin,26)
 ball(h,ink,0,-.158,.349,.234,.073,.041,silk,20)
 ball(h,0xdb5753,0,-.188,.38,.126,.027,.014,skin)
 ball(h,jade,0,-.061,.325,.125,.082,.084,skin,20)
 for(let k=-2;k<=2;k++)tuft(h,navy,[k*.096,.205,0],[k*.114,.451,.04],[k*.122,.48-.058*Math.abs(k),-.21],.11,.94,silk,12)
 for(const s of sides){
  tuft(h,gold,[s*.25,.117,.02],[s*.531,.15,0],[s*.515,.46,-.08],.107,.92,metal,14)
  tuft(h,jade,[s*.261,0,0],[s*.432,.02,0],[s*.49,.107,0],.082)
  tor(h,gold,s*.371,-.06,.051,.056,.016)
  eyes(h,s,.136,.019,.294,.092,0xff8829,.35)
  tuft(h,navy,[s*.027,.066,.328],[s*.18,.117,.32],[s*.313,.17,.182],.058,.82)
  ball(h,ink,s*.055,-.074,.399,.025,.014,.009,silk)
  tuft(h,bone,[s*.179,-.204,.337],[s*.23,-.131,.428],[s*.234,-.025,.364],.047,.95,skin,12)
  for(let k=0;k<2;k++)rod(h,bone,[s*(.038+.066*k),-.111,.382],[s*(.045+.063*k),-.156,.39],.028,.005,skin)
  const leg=group(p,s*.274,.594,0),arm=group(b,s*.562,.271,0)
  ball(leg,navy,0,-.206,0,.216,.268,.226,silk,18)
  box(leg,iron,0,-.474,.062,.386,.239,.524,metal,.078)
  band(leg,0,-.364,0,.209,.081,gold)
  ball(arm,jade,0,-.191,0,.233,.333,.235,skin,20)
  ball(arm,iron,0,.015,0,.302,.232,.321,metal,22)
  tor(arm,gold,0,-.029,0,.301,.025).rotation.x=PI/2
  for(let j=-1;j<2;j++)rod(arm,bone,[s*.135,.153,j*.147],[s*.266,.33-.048*Math.abs(j),j*.221],.066,.004,metal,12)
  ball(arm,navy,0,-.449,.039,.248,.251,.259,metal,18)
  for(const y of [-.35,-.544])band(arm,0,y,.04,.241,.051,gold)
  band(arm,0,-.442,.04,.254,.026,teal)
  ball(arm,jade,0,-.653,.086,.206,.184,.198,skin,18)
  for(let k=-1;k<=1;k++)ball(arm,light,k*.103,-.669,.222,.073,.099,.085,skin)
  limbs.push({s,leg:batch(leg),arm})
 }
 const anchor=group(limbs[1].arm,0,-.63,.285)
 anchor.rotation.x=-1.24
 rod(anchor,iron,[0,-.54,0],[0,.32,0],.059,.038,metal)
 tor(anchor,gold,0,.338,0,.088,.028)
 for(const s of sides){
  line(anchor,iron,[[0,-.486,0],[s*.208,-.428,0],[s*.324,-.26,0]],.064,metal)
  tuft(anchor,gold,[s*.293,-.304,0],[s*.353,-.245,0],[s*.316,-.084,0],.085,.84,metal)
 }
 tor(anchor,gold,0,-.457,0,.099,.032)
 ball(anchor,teal,0,-.457,0,.079,.079,.082,lit)
 batch(anchor);batch(h);batch(b)
 for(const l of limbs)batch(l.arm)
 p.userData.pose=(t,w,a,c=0)=>{
  const step=sin(t*7)*w,hit=sin(a*PI),cast=sin(c*PI),breath=cos(t*2.7)
  b.position.y=.98+.039*Math.abs(step)+.014*breath
  b.rotation.set(.08*w+.25*hit-.14*cast,-.12+.14*step-.48*hit,.033*step)
  h.rotation.set(-.04+.04*breath-.22*cast,.14-.11*step+.25*hit,0)
  for(const {s,arm,leg} of limbs){
   leg.rotation.x=s*step*.55
   arm.rotation.z=s*(.25+.02*breath+.79*cast)
   arm.rotation.x=-.24-s*.34*step-(s>0?1.36:-.22)*hit-.78*cast
  }
  anchor.rotation.z=.29+.13*step+.68*hit
 }
 p.userData.pose(0,0,0)
 return p
}
