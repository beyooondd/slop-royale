import {group,shape,ball,box,cyl,line,rod,batch,silk,skin,lit,sin,cos,PI} from './mesh.js'

export function whiner(){
 const root=group(),body=group(root,0,.88),head=group(body,0,.596,.045)
 const yellow=0xffb51b,lemon=0xffda40,ink=0x231938,blue=0x2159a3,water=0x27c8ff,ivory=0xfef9ea
 const limbs=[],tears=[]
 shape(body,yellow,[[-.414,.469,.381],[-.272,.435,.361],[.04,.361,.286],[.25,.376,.249],[.32,.26,.217]],silk)
 shape(body,lemon,[[-.424,.48,.394],[-.353,.465,.388]],silk)
 line(body,ink,[[0,-.38,.392],[0,-.205,.355],[0,.076,.292]],.017)
 for(let j=0;j<3;j++)ball(body,blue,.062,-.248+.113*j,.363-.027*j,.032,.031,.019,silk)
 ball(head,yellow,0,.026,-.088,.614,.643,.558,silk,24)
 ball(head,lemon,0,.024,.122,.601,.598,.443,silk,24)
 ball(head,0x6e3327,0,.018,.235,.539,.539,.383,silk,24)
 ball(head,0xffad80,0,-.064,.322,.503,.482,.37,skin,24)
 for(let s of [-1,1]){
  ball(head,0xe85863,.306*s,-.183,.588,.115,.071,.032,skin)
  const eye=group(head,s*.206,.01,.651)
  eye.rotation.y=s*.284
  ball(eye,ink,0,0,0,.184,.211,.082,silk,18)
  ball(eye,ivory,0,0,.017,.169,.197,.087,silk,18)
  ball(eye,0x338bd5,-s*.021,.006,.082,.126,.151,.047,silk,18)
  ball(eye,ink,-s*.024,.03,.116,.099,.123,.028,silk,18)
  ball(eye,0xffffff,-.061,.081,.146,.048,.045,.012,lit)
  ball(eye,ivory,.046,.008,.143,.023,.021,.009,lit)
  line(eye,0x4a2243,[[s*.145,.174,.034],[0,.229,.034],[-s*.131,.299,-.011]],.037,silk)
  ball(eye,water,0,-.127,.108,.141,.063,.046,lit)
  line(eye,water,[[0,-.111,.132],[s*.057,-.21,.086],[s*.093,-.343,.004]],.052,lit)
  line(eye,ivory,[[-.073,-.113,.151],[0,-.108,.161],[s*.045,-.156,.162]],.012,lit)
  batch(eye)
  for(let j=0;j<3;j++){
   const drop=group(head)
   ball(drop,water,0,0,0,.052,.095,.048,lit,9)
   ball(drop,ivory,.011,.019,.044,.017,.031,.008,lit,7)
   tears.push({s,j,drop:batch(drop)})
  }
  const arm=group(body,s*.392,.122,.035)
  ball(arm,yellow,0,-.188,0,.171,.295,.179,silk)
  cyl(arm,lemon,0,-.367,0,.178,.165,.104,silk)
  ball(arm,blue,0,-.469,.045,.153,.158,.17,silk)
  ball(arm,blue,-s*.107,-.486,.15,.085,.097,.069,silk)
  const leg=group(body,s*.197,-.317,0)
  cyl(leg,ink,0,-.156,0,.134,.127,.31,silk)
  cyl(leg,blue,0,-.338,0,.167,.153,.244,silk)
  cyl(leg,yellow,0,-.239,0,.172,.17,.05,silk)
  box(leg,blue,0,-.437,.086,.328,.226,.49,silk,.09)
  box(leg,ink,0,-.527,.089,.33,.07,.496,silk,.026)
  limbs.push({s,arm:batch(arm),leg:batch(leg)})
 }
 for(let j=-2;j<=2;j++){
  const x=.137*j
  rod(head,0x54263b,[x,.366-.019*j*j,.444],[x-.089,.264-.021*j*j,.643],.112,.024,silk)
 }
 ball(head,0xfc7871,0,-.145,.713,.083,.065,.071,skin)
 const mouth=group(head,0,-.327,.638)
 ball(mouth,ink,0,0,0,.175,.108,.039,silk)
 ball(mouth,0xf55d78,0,-.042,.038,.109,.045,.016,silk)
 line(mouth,ivory,[[-.117,.025,.03],[0,.067,.037],[.117,.025,.03]],.02,lit)
 batch(mouth);batch(head);batch(body)
 root.userData.pose=(t,walk,swing)=>{
  const step=walk*sin(10*t),sob=sin(swing*PI)
  body.position.y=.88+.043*Math.abs(step)+.014*sin(8*t)
  head.rotation.set(-.108-.31*sob+.046*sin(t*7),.079*sin(3*t),.055*sin(5*t)+.103*sob*sin(t*26))
  mouth.rotation.z=.093*sin(t*13)
  for(const {s,leg,arm} of limbs){
   leg.rotation.x=.52*s*step
   arm.rotation.set(-.48-.26*s*step-1.32*sob,s*.11,s*(.191-.44*sob))
  }
  for(const {s,j,drop} of tears){
   const u=(2.05*t+j/3+.074*s)%1
   drop.position.set(s*(.326+u*(.098+sob*.606)),-.245-.878*u*u+.16*sob*u,.664+.15*u)
   drop.rotation.z=s*.27*(1+sob)
  }
 }
 root.userData.pose(0,0,0)
 return root
}
