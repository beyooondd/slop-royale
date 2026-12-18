import {PI,TAU,cos,sin,group,ball,cyl,rod,line,shape,batch,silk,metal,lit} from './mesh.js'

export function slop(){
 const root=group(),belly=group(root),cap=group(belly,-.24,.768,-.025)
 const lime=0x89fb12,green=0x24c458,ink=0x251137,gold=0xffbe21,white=0xfffadc
 const hands=[],feet=[]
 shape(belly,green,[[-.73,.53,.44],[-.64,.77,.6],[-.4,.81,.604],[.03,.726,.607],[.43,.648,.52],[.62,.53,.446],[.76,.225,.295]],silk,28,.036)
 ball(belly,lime,0,.09,.075,.718,.716,.571,silk,28)
 for(let j=0;j<8;j++){
  const a=j*TAU/8
  ball(belly,j%2?green:lime,.62*sin(a),-.55+.04*sin(j*4),.49*cos(a),.245,.251,.229,silk)
 }
 for(const s of [-1,1]){
  const x=s*.283,y=s>0?.243:.314,r=s>0?.236:.298
  ball(belly,ink,x,y,.562,r+.027,r+.027,.22,silk,20)
  ball(belly,white,x,y,.592,r,r,.224,silk,20)
  ball(belly,ink,x-.063*s,y+s*.037,.796,.11,.134,.054,silk)
  ball(belly,0xffffff,x-.063*s-.036,y+s*.037+.035,.846,.037,.039,.014,lit)
  for(const j of [0,1,2])ball(belly,0x139244,s*(.47+j*.042),-.062+.041*(j%2),.515-j*.052,.031)
  const arm=group(belly,s*.699,-.184,0)
  hands.push(arm)
  rod(arm,green,[0,0,0],[s*.218,.08,.125],.148,.175,silk)
  ball(arm,lime,s*.242,.14,.13,.183,.252,.193,silk)
  ball(arm,lime,s*.182,.001,.261,.105,.194,.087,silk)
  ball(arm,white,s*.273,.235,.285,.043,.069,.014,lit)
  const foot=group(root,s*.339,.14,.052)
  ball(foot,green,0,0,0,.393,.15,.485,silk)
  feet.push(batch(foot));batch(arm)
 }
 const mouth=group(belly,0,-.201,.598)
 mouth.rotation.z=-.126
 ball(mouth,ink,0,0,0,.398,.207,.081,silk,26)
 ball(mouth,0xff4372,.055,-.11,.047,.213,.091,.043,silk)
 for(const x of [-.208,.058])ball(mouth,white,x,.125,.057,.07,.093,.026,silk)
 line(mouth,0xc0ff38,[[.293,.005,.082],[.323,-.076,.122],[.336,-.247,.122]],.034,silk)
 ball(mouth,0xc0ff38,.336,-.26,.122,.055,.08,.054,silk)
 ball(belly,white,.385,.554,.388,.088,.037,.041,lit).rotation.z=-.535
 batch(mouth)
 cyl(cap,gold,0,.015,0,.34,.293,.178,metal,12)
 cyl(cap,0x9122ce,0,.004,0,.345,.33,.079,silk,12)
 for(let j=0;j<6;j++){
  const a=j*TAU/6,x=sin(a),z=cos(a)
  rod(cap,gold,[x*.235,.082,z*.235],[x*.382,j%2?.345:.418,z*.382],.149,.022,metal,6)
  ball(cap,0xffda44,x*.382,j%2?.345:.418,z*.382,.052,.052,.052,metal)
  ball(cap,0xff237a,x*.342,.014,z*.342,.065,.075,.065,silk)
 }
 batch(cap);batch(belly)
 root.userData.pose=(t,walk,swing)=>{
  const bounce=walk*sin(9*t),hit=sin(PI*swing)
  belly.position.set(.05*bounce,.848+.036*sin(4*t)+.17*Math.abs(bounce)-.12*hit,.205*hit)
  belly.rotation.z=.055*sin(3*t)+.104*bounce
  belly.rotation.x=.33*hit
  cap.rotation.z=.28+.069*sin(t*4)+.16*bounce
  for(let j=0;j<2;j++){
   const s=j?1:-1
   hands[j].rotation.y=-s*(.26+.25*sin(t*4+s)+1.26*hit)
   hands[j].position.y=-.184+.09*sin(t*4+s)+.17*hit
   feet[j].position.z=.052+s*.205*bounce
   feet[j].position.y=.14+Math.max(0,s*bounce)*.175
  }
 }
 root.userData.pose(0,0,0)
 return root
}
