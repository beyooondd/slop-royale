import {PI,TAU,sin,cos,abs,max,C,V,group,stone,metal,silk,skin,lit,mesh,ball,box,cyl,tor,rod,line,geo,shape,batch,glow} from './mesh.js'
import {sweep} from './armor.js'
const gold=0xffbd49,burnished=0xad5424,black=0x131022,jade=0x008d9f,ice=0x6fffff,ivory=0xffeda4,night=0x242441
function scarab(p,x,y,z,r){
 for(let [c,w,d,m] of [[black,1.14,0,metal],[gold,1,.13,metal],[jade,.76,.22,metal],[ice,.42,.33,lit]]){
 box(p,c,x,y,z+r*d,w*r,w*r,.19*r,m,r*.08).rotation.z=PI/4
 }
}
function band(p,y,r,c=gold,z=0,d=r,h=.09){
 return shape(p,c,[[y-h*.54,r*.91,d*.91,0,z],[y-h*.42,r,d,0,z],[y+h*.42,r,d,0,z],[y+h*.54,r*.91,d*.91,0,z]],metal,28)
}
export function rafik(){
 const p=group(),b=group(p,0,2.77),h=group(b,0,1.936,.124),arms=[],legs=[],cloth=[]
 b.name="body";h.name="mask"
 // A jackal mask with inlaid eyes, sculpted snout and gilded ears
 ball(h,night,0,.039,-.071,.603,.574,.58,silk,36)
 shape(h,black,[[-.492,.14,.137,0,.387],[-.424,.284,.381,0,.391],[-.299,.367,.445,0,.318],[-.115,.506,.447,0,.118],[.223,.459,.494],[.45,.38,.301]],silk,36)
 ball(h,0x151729,0,-.224,.646,.235,.17,.361,skin,26)
 ball(h,0x090914,0,-.204,.934,.174,.103,.119,metal,22)
 const teeth=group(h);teeth.name="teeth"
 line(teeth,gold,[[-.263,-.327,.622],[0,-.353,.98],[.263,-.327,.622]],.016,metal)
 for(let s of [-1,1]){
 const ear=group(h,s*.392,.31,-.077);ear.name="ear"+s;ear.rotation.z=-s*.22
 shape(ear,black,[[0,.208,.145],[.263,.187,.136],[.676,.118,.089],[1.117,.009,.01]],silk)
 shape(ear,gold,[[.089,.154,.034,0,.119],[.471,.124,.033,0,.104],[1.032,.008,.01,0,.021]],metal)
 shape(ear,0x682945,[[.129,.105,.034,0,.136],[.464,.093,.027,0,.12],[.911,.004,.01,0,.051]],silk)
 for(let k=0;k<2;k++)band(ear,.573+k*.111,.154-k*.016,gold,0,.121,.046)
 batch(ear)
 const e=group(h,.279*s,.023,.454);e.name="eye"+s;e.rotation.y=.463*s;e.rotation.z=.297*s
 ball(e,black,0,0,0,.217,.113,.057,metal)
 ball(e,ice,0,.005,.051,.157,.068,.025,lit,24)
 ball(e,0x005372,0,.002,.078,.018,.048,.009,lit)
 sweep(e,gold,[[-.179*s,.024,.044],[.021*s,.103,.072],[.32*s,.124,-.072]],[.018,.046,.006])
 sweep(e,jade,[[-.122*s,-.033,.059],[.056*s,-.072,.061],[.231*s,-.009,-.018]],[.021,.031,.003])
 glow(e,0x01fce9,0,0,.099,.439,.41);batch(e)
 rod(teeth,ivory,[.166*s,-.321,.866],[.159*s,-.454,.866],.037,.003,silk)
 const flap=group(h,s*.471,.128,-.19)
 shape(flap,night,[[-1.533,.205,.152,s*.215,.326],[-1.203,.221,.204,s*.2,.222],[-.62,.189,.236,s*.139,.087],[-.069,.237,.281,0,-.024],[.184,.176,.173]],silk)
 for(let k=0;k<10;k++){
 let t=k/10
 let x=s*(.223*(1-t*t)),z=.334*(1-t)**1.54
 shape(flap,k%2?gold:jade,[[-1.523+k*.132,.221,.226,x,z],[-1.467+k*.132,.22,.225,x,z]],metal)
 }
 tor(flap,gold,s*.152,-.614,.328,.132,.029)
 batch(flap);cloth.push(flap)
 }
 band(h,.26,.602,gold,-.037,.596,.116)
 band(h,.365,.536,jade,-.038,.534,.076)
 scarab(h,0,.247,.577,.184)
 sweep(h,gold,[[0,.361,.502],[0,.546,.426],[0,.699,.244],[0,.796,.325]],[.035,.069,.083,.01])
 batch(teeth);batch(h)
 shape(b,night,[[-.231,.445,.296],[.23,.414,.272],[.664,.481,.317],[1.041,.696,.395],[1.257,.684,.346],[1.383,.383,.262],[1.65,.255,.201]],silk,32)
 for(let j=0;j<7;j++){
 let t=j/6
 let q=band(b,.868+.51*t,.807-.429*t,[gold,jade,night,gold,0x077a9a,night,gold][j],0,.534-.191*t,.122)
 q.rotation.x=.22
 }
 scarab(b,0,.807,.566,.303)
 for(let j=0;j<3;j++)band(b,.083+.139*j,.549-.016*j,j===1?jade:gold,0,.375,.145)
 shape(b,0x172b53,[[-.66,.757,.472],[-.516,.721,.457],[.162,.491,.347]],silk,48,.078)
 band(b,-.625,.828,gold,0,.523,.092)
 for(let s of [-1,1]){
 line(b,gold,[[s*.122,.128,.39],[s*.219,-.422,.488],[s*.282,-.996,.555]],.031,metal)
 for(let j=0;j<4;j++)sweep(b,j===3?gold:jade,[[s*.178,.174-j*.067,.391],[s*.354,.052-j*.094,.337],[s*.54,.105-j*.102,.159]],[.017,.032,.011])
 }
 shape(b,0xf6e8be,[[-1.018,.271,.034,0,.546],[-.472,.219,.026,0,.481],[.118,.116,.039,0,.366]],silk)
 for(let i=0;i<3;i++)scarab(b,0,-.173-i*.294,.451+.064*i,.136)
 batch(b)
 for(let s of [-1,1]){
 let l=group(b,.288*s,-.077,0);legs.push(l)
 shape(l,black,[[-2.473,.169,.193,0,-.064],[-1.632,.226,.194],[-1.287,.175,.2,0,.107],[-.97,.233,.234,0,.102],[-.103,.308,.342]],silk)
 ball(l,night,0,-2.496,.104,.211,.157,.383,silk)
 for(let k=-1;k<=1;k++)ball(l,gold,k*.129,-2.522,.377,.062,.066,.138,metal)
 for(let k=0;k<4;k++)band(l,-2.317+.237*k,.236+.006*k,k===1?jade:gold,-.027,.239,k===1?.34:.105)
 scarab(l,0,-1.333,.298,.276);batch(l)
 const a=group(b,s*.685,1.124,.016),e=group(a,0,-.792,0);a.name="arm"+s;e.name="elbow"+s;arms.push([a,e])
 ball(a,night,0,-.311,0,.218,.574,.213,silk)
 for(let j=0;j<3;j++)band(a,-.42+.138*j,.249,j===1?jade:gold,0,.244,.09)
 shape(a,gold,[[-.121,.35,.366],[-.045,.356,.376],[.182,.271,.28],[.253,.061,.092]],metal)
 band(a,-.096,.372,jade,0,.382,.078)
 ball(e,black,0,-.337,0,.19,.516,.218,silk)
 for(let k=0;k<5;k++)band(e,-.66+.132*k,.171+.022*k,k%2===0?gold:jade,0,.177+.021*k,.132)
 ball(e,night,0,-.863,0,.148,.207,.158,silk)
 for(let k=0;k<4;k++)ball(e,.0+0x353048,s*.066,-.923,.063*(k-1.5),.103,.099,.042,silk)
 if(s<0){
 let w=group(e,0,-.896,.049);w.name="staff";w.rotation.x=.94;w.rotation.z=.334
 cyl(w,black,0,.494,0,.061,.055,3.717,metal)
 for(let j=0;j<9;j++)band(w,-1.22+.429*j,.078,gold,0,.078,.113)
 rod(w,gold,[0,-1.279,0],[0,-1.648,0],.103,.001,metal)
 tor(w,gold,0,2.702,0,.351,.063);tor(w,jade,0,2.702,0,.251,.023)
 box(w,gold,0,2.304,0,.955,.111,.111,metal,.036)
 scarab(w,0,2.694,0,.237);glow(w,0x28fff2,0,2.729,.082,.968,.797)
 for(let sign of [-1,1])sweep(w,gold,[[0,2.006,0],[.524*sign,2.353,0],[.552*sign,2.658,0]],[.085,.06,.003])
 batch(w)
 }
 batch(e);batch(a)
 }
 p.scale.setScalar(.326)
 p.userData.pose=(t,m,k,u)=>{
 let stride=m*sin(9*t),strike=sin(k*PI),cast=sin(u*PI)
 b.position.y=2.76+.026*sin(t*3)+.09*abs(stride)+.428*cast;b.rotation.y=-.334+.88*strike+.107*stride
 b.rotation.x=m*.18-.233*cast;h.rotation.y=.29+.097*sin(t*2)-.76*strike;h.rotation.x=.074*sin(t*3)
 arms.forEach(([a,e],j)=>{a.rotation.x=.18+(j?.52:-.52)*stride-(j?.442:1.75)*strike-cast*1.873;a.rotation.z=(j?1:-1)*(.33+.034*cos(t*3)+cast*.736);e.rotation.x=j?-.746:-1.168
 legs[j].rotation.x=(j?1:-1)*(.176+stride*.573);legs[j].rotation.z=j?.226:-.17;cloth[j].rotation.x=.089*sin(t*3+j)+m*.22})
 }
 p.userData.pose(0,0,0,0);return p
}
const coal=0x361733,scale=0xa0222b,ruby=0xfc4413,fire=0xff8726
export function ignis(){
 const p=group(),b=group(p,0,2.23),h=group(b,0,.907,.426),wings=[],feet=[]
 ball(b,scale,0,-.042,-.023,.691,1.012,.681,silk,28)
 for(let j=0;j<7;j++){
 let y=-.759+.211*j,w=.521-.017*(j-3)**2
 ball(b,j%2?0xfdb249:0xf18021,0,y,.263+w*.311,w,.193,.292,metal,24)
 }
 // Horned head, jaw, brow and scales
 ball(h,scale,0,.149,-.091,.787,.664,.753,silk,34)
 ball(h,coal,0,-.278,.422,.512,.266,.624,silk,26)
 ball(h,0xff9733,0,-.34,.573,.473,.223,.519,silk,26)
 ball(h,0x4c0d29,0,-.192,.673,.488,.151,.477,silk,24)
 ball(h,ruby,0,-.055,.621,.533,.311,.588,silk,28)
 for(let s of [-1,1]){
 let x=.391*s
 ball(h,coal,.235*s,.114,1.07,.096,.069,.061,skin).rotation.z=s*.39
 let e=group(h,.487*s,.199,.387);e.rotation.y=s*.674;e.rotation.z=s*.31
 ball(e,coal,0,0,0,.287,.232,.131,silk,24)
 ball(e,ivory,0,-.016,.088,.239,.181,.101,lit,22)
 ball(e,0xff740a,0,-.021,.124,.182,.169,.081,lit,24)
 ball(e,black,0,-.031,.163,.052,.15,.058,lit)
 ball(e,0xffffff,-.041,.041,.218,.044,.032,.02,lit)
 sweep(e,scale,[[-.298*s,.116,.137],[0,.188,.19],[.328*s,.295,-.091]],[.07,.133,.012],silk)
 batch(e)
 for(let k=0;k<3;k++){
 let z=.708+k*.144
 rod(h,0xffecbd,[s*(.478-.059*k),-.156,z],[s*(.419-.059*k),-.358+.039*k,z+.073],.075,.008,skin,12)
 sweep(h,k===0?ruby:scale,[[.519*s,.16-k*.17,.036],[.819*s,.182-k*.14,-.066],[1.034*s,.304-k*.169,-.377]],[.182,.164,.004],silk)
 }
 const pts=[[x,.522,-.193],[.573*s,.802,-.293],[.773*s,1.003,-.514],[.798*s,1.334,-.733]]
 sweep(h,0xffb94d,pts,[.211,.181,.124,.002])
 for(let j=0;j<3;j++){
 let t=j*.243
 rod(h,j===1?coal:gold,[s*(.407+.18*t),.531+.266*t,-.189-.105*t],[s*(.465+.18*t),.62+.266*t,-.22-.105*t],.221-.04*t,.206-.04*t,metal,24)
 }
 let f=group(b,s*.493,-.595,.159);feet.push(f)
 ball(f,scale,0,-.059,0,.336,.414,.368,silk)
 ball(f,coal,0,-.373,.154,.262,.245,.377,silk)
 for(let k=-1;k<=1;k++)sweep(f,ivory,[[.143*k,-.369,.303],[.164*k,-.419,.546],[.179*k,-.493,.741]],[.102,.068,.001],skin)
 batch(f)
 sweep(b,scale,[[s*.495,.388,.182],[s*.806,.131,.404],[s*.704,-.102,.894]],[.193,.168,.113],silk)
 for(let k=0;k<3;k++)sweep(b,ivory,[[s*(.604+k*.094),-.095,.861],[s*(.604+k*.089),-.187,1.072]],[.061,.003],skin)
 let w=group(b,s*.513,.42,-.244);wings.push(w)
 const to=(x,y,z)=>[x*s,y,z],base=to(0,0,0),tip=to(1.171,1.17,-.296)
 const ends=[to(2.42,.94,-.296),to(2.139,.106,-.63),to(1.626,-.526,-.763),to(.92,-.936,-.832),to(.079,-.758,-.37)]
 // Layered curved membranes, raised wing fingers and trailing points
 for(let k=0;k<4;k++){
 let pos=[],ix=[],N=12
 for(let row=0;row<=N;row++)for(let col=0;col<=N;col++){
 let v=row/N,u=col/N,arc=sin(PI*u)*.224
 for(let j=0;j<3;j++){
 let e=ends[k][j]*(1-u)+ends[k+1][j]*u
 pos.push(tip[j]*(1-v)+v*e+(j===1?arc*v*v:j===2?.241*sin(PI*v)*sin(PI*u):0))
 }
 let l=row*(N+1)+col;if(row&&col){if(row>1)ix.push(l-N-2,l-N-1,l);ix.push(l-N-2,l,l-1)}
 }
 mesh(w,geo(pos,ix),k%2?0xe6371a:0xeb4514,0,0,0,silk)
 }
 sweep(w,coal,[base,to(.572,.428,-.228),tip,ends[0]],[.163,.141,.129,.054,.001],silk)
 for(let end of ends.slice(1))sweep(w,coal,[tip,end],[.083,.042,.005],silk)
 sweep(w,fire,[to(.193,.213,-.026),to(.708,.74,-.191),to(1.231,1.14,-.194)],[.024,.044,.005],lit)
 sweep(w,gold,[tip,to(1.119,1.542,-.222)],[.122,.001])
 batch(w)
 }
 for(let j=0;j<4;j++){
 let z=.319-.273*j
 sweep(h,fire,[[0,.617,z],[0,.904+.151*cos(j),z-.149],[0,1.081+.14*cos(j),z-.393]],[.159,.088,.001])
 }
 const tail=group(b,0,-.664,-.326)
 sweep(tail,scale,[[0,0,0],[.246,-.461,-.672],[.592,-.611,-1.56],[.391,-.188,-2.387]],[.386,.26,.181,.104,.006],silk)
 for(let j=0;j<4;j++)sweep(tail,j%2?ivory:ruby,[[.389,-.212,-2.33],[.373+.136*sin(j*3),.129,-2.422],[.341+.237*sin(j),.578+.196*cos(j),-2.561]],[.064,.146,.003],lit)
 glow(tail,0xff5700,.342,.179,-2.5,1.48,.96);batch(tail);batch(h);batch(b)
 p.scale.setScalar(.42)
 p.userData.pose=(t,m,k,u)=>{
 let flap=sin(t*5.25),snap=sin(k*PI),lift=sin(u*PI)
 b.position.y=2.36+.157*flap+.49*lift;b.rotation.x=-.121+.28*m+.2*snap-.343*lift;b.rotation.y=.143*cos(t*2)
 h.rotation.x=.097*sin(t*3)+.257*snap;h.position.z=.428+snap*.392
 tail.rotation.y=.41*sin(3*t);tail.rotation.x=.146*cos(4*t)
 wings.forEach((v,j)=>{v.rotation.z=(j?1:-1)*(.459*cos(t*5.25)+.276*lift);v.rotation.y=(j?1:-1)*(.117+m*.221);feet[j].rotation.x=.271+.193*cos(t*3+j)+m*.83})
 }
 p.userData.pose(0,0,0,0);return p
}
