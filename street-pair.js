import {group,shape,ball,box,cyl,rod,line,batch,silk,skin,metal,lit,stone,PI,sin,cos,V,clamp} from './mesh.js'

const ink=0x241933,boot=0x292034,cream=0xfff3cb,gold=0xffbe3c,violet=0x7737da,lime=0xc2ff28

function face(body,punk,flesh){
 const h=group(body,0,.703,.046)
 const hair=punk?0x282042:0x823414
 const w=punk?.373:.424
 ball(h,flesh,0,0,0,w,.43,.371,skin,20)
 ball(h,flesh,0,-.165,.029,w*.93,.289,.326,skin,18)
 ball(h,hair,0,.113,-.092,w*1.03,.361,.326,silk)
 for(const s of [-1,1]){
  ball(h,flesh,s*w,-.068,.014,.088,.119,.07,skin)
  ball(h,0xce6d63,s*(w+.015),-.069,.062,.039,.067,.021,skin)
  if(punk||s<0)ball(h,gold,s*(w+.018),-.155,.075,.042,.047,.033,metal)
  ball(h,hair,s*(w-.051),.068,.084,.077,.195,.098,silk)
  const eye=group(h,s*.16,.016,.342)
  eye.rotation.y=s*.33
  ball(eye,punk?0x794463:0xd76a52,0,-.036,0,.155,.125,.04,skin)
  ball(eye,cream,0,0,.024,.124,punk?.104:.074,.05,silk)
  ball(eye,punk?0x702695:0x3082a0,-s*.018,-.008,.074,.056,.061,.021,silk)
  ball(eye,ink,-s*.018,-.007,.091,.034,.044,.012,silk)
  ball(eye,0xffffff,-s*.033,.013,.106,.015,.016,.008,lit)
  if(!punk)ball(eye,flesh,0,.059,.058,.138,.056,.035,skin).rotation.z=s*-.095
  box(eye,hair,0,punk?.132:.119,.082,.272,punk?.054:.082,.071,silk,.025).rotation.z=s*(punk?.296:-.243)
  batch(eye)
 }
 if(punk){
  ball(h,flesh,0,-.06,.384,.092,.078,.076,skin)
  ball(h,0xffcc52,.068,-.098,.439,.026,.025,.02,metal)
  ball(h,ink,0,-.239,.357,.193,.079,.025,silk).rotation.z=.11
  for(let j=-2;j<=2;j++)box(h,j===2?gold:cream,j*.06,-.222+j*.007,.389,.05,.051,.018,silk,.006)
  for(let s of [-1,1])for(let j=0;j<7;j++){
   const x=s*(.042+.039*j)
   rod(h,hair,[x,-.379+.24*x*x,.257],[x*1.1,-.343+.19*x*x,.29-x*x],.011,.004,stone,5)
  }
  for(let j=-2;j<=3;j++){
   const z=j*.113
   rod(h,0xbd34ff,[.009,.323-z*z*.74,z],[-.069+.042*sin(j*7),.653-.145*Math.abs(j-1)/3,z*1.36-.096],.137,.009,silk,8)
   rod(h,0xff62cf,[.04,.412-z*z,z+.075],[-.112,.604-z*z,z+.018],.061,.005,silk,7)
  }
  line(h,lime,[[.301,.244,.163],[.35,.2,.117],[.389,.159,.04]],.018,lit)
 }else{
  ball(h,hair,0,-.246,.112,.402,.267,.327,silk)
  for(let j=-2;j<=2;j++)ball(h,0x9f3e16,j*.119,-.368+Math.abs(j)*.035,.252-j*j*.016,.12,.141,.126,silk)
  ball(h,ink,0,-.266,.444,.156,.082,.025,silk)
  box(h,cream,-.04,-.246,.475,.072,.064,.022,silk,.009)
  for(let s of [-1,1]){
   ball(h,0xc6541a,s*.15,-.174,.43,.203,.076,.084,silk).rotation.z=-s*.295
   ball(h,0xf27b60,s*.272,-.098,.269,.115,.076,.048,skin)
  }
  ball(h,0xf36958,0,-.081,.442,.151,.12,.137,skin)
  ball(h,0xffc4ac,-.048,-.049,.559,.033,.02,.011,silk)
  const hat=group(h,0,.28,-.033)
  hat.rotation.z=.135
  ball(hat,0x8f183d,0,.055,0,.449,.239,.414,silk,20)
  cyl(hat,0xcc2b42,0,0,0,.454,.466,.149,silk,24)
  for(let j=0;j<25;j++){
   const a=2*PI*j/25
   cyl(hat,0xe4424a,.451*sin(a),0,.447*cos(a),.018,.022,.132,silk,6)
  }
  box(hat,cream,.089,0,.452,.172,.106,.026,silk,.011)
  box(hat,0xbf2c37,.089,0,.47,.057,.057,.014,silk).rotation.z=PI/4
  batch(hat)
 }
 return batch(h)
}

function bottle(hand){
 const p=group(hand,0,.106,.027)
 shape(p,0x097154,[[-.18,.117],[-.145,.15],[.326,.15],[.377,.14],[.467,.071],[.68,.065]],silk,16)
 cyl(p,cream,0,.204,0,.153,.153,.182,silk)
 box(p,0xb62c22,0,.2,.15,.096,.096,.02,silk,.01).rotation.z=PI/4
 cyl(p,gold,0,.579,0,.072,.073,.106,metal)
 cyl(p,0x18b67a,0,.68,0,.086,.086,.044,silk)
 cyl(p,0x153e33,0,.706,0,.055,.055,.008,silk)
 line(p,0x83ffd6,[[-.074,.329,.13],[-.065,.387,.114],[-.039,.46,.067]],.014,lit)
 return batch(p)
}
function injector(hand){
 const p=group(hand,0,.054,.07)
 cyl(p,ink,0,0,0,.118,.118,.516,silk,12)
 cyl(p,lime,0,.046,0,.123,.123,.357,lit,12)
 for(const y of [-.168,.233])cyl(p,0xe1edfa,0,y,0,.14,.14,.059,metal,12)
 for(let k=0;k<4;k++)box(p,ink,.037,k*.064-.027,.121,.078,.014,.015,silk)
 cyl(p,0x18cbdd,0,.302,0,.04,.084,.099,silk)
 cyl(p,0xd7fcff,0,.424,0,.009,.019,.154,metal)
 cyl(p,cream,0,-.278,0,.046,.046,.156,metal)
 cyl(p,0xff3e7e,0,-.369,0,.158,.158,.063,silk)
 return batch(p)
}

// Two rigid links and a separate hand keep the prop aligned with the action.
function arm(body,s,punk,flesh){
 const shoulder=V(s*(punk?.389:.467),.256,0),down=V(0,-1,0)
 const upper=group(body,...shoulder.toArray()),lower=group(body),hand=group(body)
 const sleeve=punk?violet:0x2264c5
 ball(upper,sleeve,0,-.028,0,.178,.194,.179,silk)
 cyl(upper,sleeve,0,-.101,0,.177,.16,.174,silk)
 cyl(upper,punk?lime:cream,0,-.184,0,.167,.159,.048,silk)
 cyl(upper,flesh,0,-.27,0,.149,.123,.173,skin)
 ball(lower,flesh,0,0,0,.123,.123,.123,skin)
 cyl(lower,flesh,0,-.163,0,.14,.107,.33,skin)
 cyl(lower,punk?ink:0x482529,0,-.251,0,.133,.122,.089,silk)
 cyl(lower,punk?lime:gold,0,-.247,0,.135,.132,.023,punk?lit:metal)
 ball(hand,punk?ink:flesh,0,0,0,.146,.146,.15,punk?silk:skin)
 for(let j=-1;j<=1;j++){
  if(s===1)ball(hand,flesh,.065,j*.059,.199,.086,.034,.036,skin,9)
  else ball(hand,flesh,j*.065,0,.107,.049,.075,.052,skin,9)
 }
 const prop=s===1?(punk?injector(hand):bottle(hand)):null
 batch(upper);batch(lower);batch(hand)
 const axis=V(),bend=V(),elbow=V(),dir=V()
 return (step,hit,use)=>{
  const dest=hand.position.set(s*(punk?.535:.581),-.215+s*step*.06,.327+.121*s*step)
  if(s===1){
   dest.y+=use*(punk?.339:.392)
   dest.x-=use*(punk?.438:.096)
   dest.z+=use*(punk?.096:.115)
   prop.rotation.z=punk?-.245+2.07*use:-.19+.092*step
   prop.rotation.y=punk?-.36*use:0
   prop.rotation.x=punk?-.431*use:2.12*use
  }else{
   dest.z+=.31*hit
   dest.y+=.389*hit+.201*use
   dest.x+=.167*use
  }
  axis.subVectors(dest,shoulder)
  const d=axis.length()
  axis.normalize()
  bend.set(s*.55,-1,-.7)
  bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  elbow.copy(shoulder).lerp(dest,.5).addScaledVector(bend,Math.sqrt(Math.max(0,.35**2-d*d*.25)))
  lower.position.copy(elbow)
  upper.quaternion.setFromUnitVectors(down,dir.subVectors(elbow,shoulder).normalize())
  lower.quaternion.setFromUnitVectors(down,dir.subVectors(dest,elbow).normalize())
 }
}

export function streetPair(i){
 const punk=i===40,root=group(),body=group(root,0,.91)
 const flesh=punk?0xe0a482:0xffab79,w=punk?.366:.48
 const head=face(body,punk,flesh),arms=[],legs=[],drops=[]
 shape(body,punk?ink:cream,[[-.39,w*.78,.28],[-.25,w,.32],[-.094,w*1.055,.371],[.207,w,.316],[.336,w*.84,.262],[.415,.211,.172]],silk,18)
 cyl(body,flesh,0,.405,.031,.182,.187,.246,skin)
 for(let s of [-1,1]){
  arms.push(arm(body,s,punk,flesh))
  const leg=group(body,s*(punk?.18:.224),-.285,0)
  cyl(leg,ink,0,-.231,0,.174,.125,.462,silk)
  cyl(leg,punk?violet:0x203b74,0,-.314,0,.143,.146,.16,silk)
  box(leg,boot,0,-.495,.046,.303,.224,.434,silk,.066)
  box(leg,punk?lime:0x985431,0,-.576,.046,.311,.072,.441,silk,.029)
  legs.push(batch(leg))
  if(punk){
   line(body,violet,[[s*.193,.333,.175],[s*.31,.185,.235],[s*.307,-.263,.187]],.081,silk)
   line(body,0xefe6ff,[[s*.116,.292,.274],[s*.182,.188,.312],[s*.148,.091,.344]],.018,metal)
   box(body,lime,s*.052,.037,.38,.052,.21,.035,lit).rotation.z=-.52
  }
 }
 if(!punk){
  const band=y=>{
   const mid=y<-.094?-.25:.207
   const f=(y+.094)/(mid+.094)
   return [y,w*(1.055-.055*f)+.006,.377-f*(y<-.094?.051:.055)]
  }
  for(let j=0;j<4;j++){
   const y=-.244+j*.131
   shape(body,0x2053af,[band(y),band(y+.063)],silk,18)
  }
  for(let j=0;j<7;j++){
   const d=group(body)
   ball(d,j%2?0xffb921:0xffde75,0,0,0,.047,.083,.047,lit,7)
   drops.push(batch(d))
  }
 }
 shape(body,0x422637,[[-.36,w*.934,.319],[-.252,w*1.025,.356]],silk)
 box(body,gold,0,-.304,.345,.204,.103,.04,metal,.013)
 batch(body)
 root.userData.pose=(t,walk,swing,cast=0,foot=false,status=0)=>{
  const step=sin(t*(punk?11:7))*walk,hit=sin(swing*PI)
  const use=punk?sin(clamp(cast)*PI):Math.min(1,hit*1.11)
  const sway=punk?.038*sin(5*t):.119*sin(t*2.9)
  body.position.y=.91+.047*Math.abs(step)+.019*sin(t*3)
  body.rotation.set(.075*walk+.105*hit+(status<0?.194:0),-.155*hit,sway+.068*step)
  head.rotation.set(-.111+.11*use+.052*sin(t*3),.117*sin(t*2)-.21*use,-.52*sway+.075*cos(t*3))
  arms.forEach(move=>move(step,hit,use))
  legs.forEach((leg,j)=>leg.rotation.x=(j?1:-1)*.533*step)
  drops.forEach((drop,j)=>{
   drop.visible=use>.78
   const a=(t*3.6+j/7)%1
   drop.position.set(.63+.058*sin(j*7),.18+.799*cos(use*2.12)-.72*a*a,.461+.8*sin(use*2.12)+.219*a)
  })
 }
 root.userData.pose(0,0,0)
 return root
}
