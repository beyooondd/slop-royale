import * as T from 'three'
import {PI,TAU,sin,cos,abs,max,min,pow,sqrt,R,pick,clamp,C,V,group,stone,metal,silk,skin,lit,mesh,ball,box,cyl,tor,rod,line,geo,shape,batch,glow,shade,canvas} from './mesh.js'
const brass=0xffb345,black=0x17122d,steel=0x4b416d,rim=0x998cc3,gem=0xcc34ff,hot=0xffadff
// Profiled solid along a spline, with elliptical cross sections
export function sweep(p,c,path,radii,m=metal,ratio=1){
 const curve=new T.CatmullRomCurve3(path.map(q=>V(...q))),n=(path.length-1)*6,seg=16,frame=curve.computeFrenetFrames(n,false),pos=[],ix=[]
 for(let j=0;j<=n;j++){
 let t=j/n,v=curve.getPointAt(t),u=t*(radii.length-1),k=Math.floor(u),w=radii[k]+((radii[k+1]??radii[k])-radii[k])*(u-k)
 for(let l=0;l<seg;l++){
 let a=l*TAU/seg,d=v.clone().addScaledVector(frame.normals[j],w*cos(a)).addScaledVector(frame.binormals[j],ratio*w*sin(a))
 pos.push(d.x,d.y,d.z)
 let i=seg*j+l,b=seg*j+(l+1)%seg;if(j)ix.push(i-seg,b-seg,i,i,b-seg,b)
 }}
 mesh(p,geo(pos,ix),c,0,0,0,m)
}
function jewel(p,x,y,z,r){
 for(let [d,t,c,m] of [[0,1.4,black,metal],[.15,1.17,brass,metal],[.3,.96,black,metal],[.42,.77,gem,lit]])
 box(p,c,x,y,z+r*d,r*t,r*t,r*.31,m,r*.084).rotation.z=PI/4
 box(p,hot,x,y,z+r*.61,.239*r,.473*r,.082*r,lit).rotation.z=-.42
}
function dome(p,x,y,z,r){
 ball(p,black,x,y,z,r*1.29,r*1.29,r*.53,metal)
 ball(p,brass,x,y,z+.016,r,r,r*.49,metal)
}
export function sentinel(){
 let p=group(),b=group(p,0,1.96),head=group(b,0,2.14,.334),arms=[],legs=[]
 // cuirass
 shape(b,black,[[-.38,.49,.33],[.12,.684,.511],[.95,1.043,.644],[1.361,1.222,.633],[1.664,.842,.479],[1.71,.32,.28]],metal,40)
 for(let j=0;j<3;j++){
 let y=.051+j*.269,w=.794+j*.079,d=.563+j*.062
 shape(b,j===1?0x292843:steel,[[y,w-.041,d],[y+.062,w,d+.032],[y+.223,w+.039,d+.036],[y+.302,w-.033,d-.061]],metal,36)
 shape(b,j===0?brass:rim,[[y+.015,w,d+.029],[y+.054,w+.011,d+.04]],metal,36)
 }
 shape(b,steel,[[.68,.64,.501],[.75,.877,.684],[1.129,1.183,.799],[1.39,1.239,.721],[1.584,1.096,.58],[1.712,.7,.423]],metal,44)
 for(let s of [-1,1]){
 sweep(b,brass,[[0,.829,.718],[s*.531,1.18,.737],[s*1.064,1.448,.404]],[.071,.058,.013])
 sweep(b,black,[[0,1.181,.791],[s*.428,1.392,.672],[s*.77,1.553,.49]],[.145,.116,.023])
 for(let k=0;k<3;k++){
 sweep(b,k?rim:brass,[[s*.21,.921-k*.143,.756],[s*.542,1.005-k*.121,.675],[s*.93,1.19-k*.142,.47]],[.023,.041,.002])
 }
 }
 jewel(b,0,1.09,.815,.412);glow(b,gem,0,1.13,.97,1.34,.66)
 tor(b,brass,0,1.68,0,.688,.046).rotation.x=PI/2
 // split faceplate
 ball(head,0x0b081b,0,0,0,.642,.652,.596,metal,32)
 shape(head,steel,[[.04,.735,.679],[.186,.756,.69],[.39,.678,.62],[.566,.534,.511],[.677,.321,.332],[.714,.054,.072]],metal,44)
 shape(head,brass,[[.071,.761,.715],[.123,.769,.716]],metal,44)
 shape(head,0x2d2448,[[-.636,.279,.366,0,.184],[-.571,.474,.461,0,.166],[-.362,.582,.514,0,.124],[-.243,.482,.551,0,.092],[-.172,.169,.397,0,.212]],metal,28)
 for(let s of [-1,1]){
 let horn=[[s*.512,.221,.102],[s*.936,.245,.023],[s*1.281,.456,-.066],[s*1.527,.887,-.124],[s*1.572,1.194,-.115]]
 sweep(head,0x8c29ce,horn,[.232,.189,.124,.063,.001])
 sweep(head,brass,horn.slice(0,2),[.265,.263,.224,.217])
 sweep(head,0xee86ff,horn.slice(2),[.126,.074,.002])
 for(let j=0;j<3;j++){
 let x=s*(.748+.068*j)
 rod(head,j===1?black:brass,[x,.237,.05],[x+.041*s,.237,.044],.232-j*.004,.231-j*.004,metal,22)
 }
 for(let j=0;j<3;j++){
 let t=.038*j
 box(head,j===1?rim:steel,s*(.563+t),-.11-j*.187,.148,.286,.354,.72,metal,.071).rotation.z=s*.246
 dome(head,s*(.568+t),-.136-j*.187,.519,.036)
 }
 sweep(head,black,[[s*.041,-.168,.655],[s*.378,-.04,.612],[s*.667,.108,.334]],[.093,.138,.093])
 sweep(head,brass,[[s*.031,-.108,.688],[s*.339,.049,.635],[s*.621,.154,.404]],[.035,.059,.009])
 sweep(head,gem,[[s*.086,-.221,.67],[s*.276,-.19,.663],[s*.513,-.091,.54]],[.003,.078,.008],lit)
 sweep(head,hot,[[s*.101,-.21,.677],[s*.279,-.189,.722],[s*.475,-.094,.566]],[.002,.037,.001],lit)
 glow(head,gem,s*.269,-.136,.681,.714,.97)
 for(let k=0;k<3;k++){
 let x=s*(.104+.091*k)
 sweep(head,0x0a0719,[[x,-.286,.663-k*.012],[x,-.418,.654-k*.025],[x*.86,-.56,.634-k*.034]],[.011,.036,.009])
 }
 sweep(head,brass,[[s*.382,-.49,.537],[s*.469,-.319,.629],[s*.524,-.176,.653]],[.081,.061,.001])
 }
 sweep(head,brass,[[0,-.331,.657],[0,.104,.694],[0,.493,.564],[0,.714,.078]],[.002,.079,.049,.012])
 jewel(head,0,.271,.692,.235)
 batch(head)
 for(let s of [-1,1]){
 let leg=group(b,s*.554,-.101,0);legs.push(leg)
 shape(leg,black,[[-1.728,.297,.289],[-.93,.334,.334],[-.517,.43,.392],[.073,.414,.344]],metal)
 for(let j=0;j<3;j++){
 let y=-.735+j*.218
 shape(leg,steel,[[y,.551,.527],[y+.053,.556,.514],[y+.242,.476,.467],[y+.271,.41,.388]],metal)
 shape(leg,j===2?brass:rim,[[y,.557,.533],[y+.041,.561,.539]],metal)
 for(let x of [-.316,.316])dome(leg,x,y+.091,.429,.043)
 }
 ball(leg,steel,0,-.957,.239,.368,.348,.261,metal);jewel(leg,0,-.941,.514,.237)
 shape(leg,steel,[[-1.592,.364,.396],[-1.533,.41,.419],[-1.145,.371,.342],[-1.092,.32,.319]],metal)
 box(leg,black,0,-1.647,.163,.814,.418,1.184,metal,.139)
 box(leg,steel,0,-1.601,.438,.834,.272,.621,metal,.12)
 box(leg,brass,0,-1.737,.436,.813,.061,.636,metal,.029)
 batch(leg)
 const a=group(b,1.234*s,1.299,0),el=group(a,0,-.909,0);arms.push([a,el])
 ball(a,black,0,-.463,0,.443,.724,.421,metal)
 for(let j=0;j<2;j++){
 let y=-.483+j*.246
 shape(a,j?steel:0x2a2748,[[y,.657,.655],[y+.057,.68,.674],[y+.263,.606,.606],[y+.492,.406,.434],[y+.55,.13,.171]],metal,32)
 shape(a,j?brass:rim,[[y+.021,.683,.687],[y+.075,.698,.698]],metal,32)
 }
 for(let k=-2;k<=2;k++)dome(a,.657*sin(k*.452),-.106,.657*cos(k*.452),.041)
 for(let j of [-1,0,1]){
 let x=.39*s,z=j*.368,y=j===0?.178:.052
 let path=[[x*.73,y,z],[x+.121*s,y+.232,z*1.13],[x+.366*s,y+.646-.139*abs(j),z*1.27]]
 ball(a,black,x*.834,y,z,.26,.23,.217,metal)
 sweep(a,0x932edb,path,[.161,.107,.002])
 }
 jewel(a,0,.09,.617,.195)
 ball(el,black,0,-.35,0,.448,.613,.459,metal)
 shape(el,steel,[[-.982,.478,.484],[-.91,.54,.536],[-.4,.553,.546],[-.182,.467,.472],[-.093,.317,.32]],metal,32)
 for(let j=0;j<3;j++){
 let y=-.948+.079*j
 cyl(el,j===1?black:brass,0,y,0,.543,.537,.069,metal,32)
 }
 jewel(el,0,-.531,.556,.281)
 box(el,black,0,-1.122,.013,.674,.512,.652,metal,.17)
 for(let j=0;j<4;j++)box(el,steel,.14*s,-1.213,(j-1.5)*.177,.517,.342,.167,metal,.061)
 ball(el,steel,-s*.241,-1.133,.235,.171,.196,.196,metal)
 if(s<0){
 let w=group(el,0,-1.189,.068);w.rotation.x=1.971;w.rotation.z=.592
 cyl(w,black,0,0,0,.106,.111,1.26,metal)
 for(let j=0;j<7;j++)cyl(w,brass,0,.53-.195*j,0,.131,.126,.041,metal)
 box(w,steel,0,.714,0,.958,.164,.292,metal,.063)
 jewel(w,0,.719,.141,.32)
 shape(w,rim,[[.791,.328,.109],[.953,.414,.134],[2.614,.251,.084],[3.283,.002,.001]],metal,6)
 for(let k of [-1,1])sweep(w,gem,[[0,.856,.114*k],[0,1.315,.138*k],[0,2.568,.092*k],[0,3.151,.019*k]],[.022,.049,.032,.002],lit)
 batch(w)
 }
 batch(a);batch(el)
 }
 batch(b)
 p.scale.setScalar(.378)
 p.userData.pose=(t,walk,swing,cast)=>{
 let str=sin(t*7)*walk,hit=sin(swing*PI),lift=sin(cast*PI)
 b.position.y=1.958+.034*sin(t*2.7)+.106*abs(str)+lift*.372
 b.rotation.y=-.32+.17*str+hit*.972;b.rotation.x=.066+.144*walk-.24*lift
 head.rotation.y=-b.rotation.y*.812+.074*sin(t*2);head.rotation.x=.054*sin(t*2.2)
 arms.forEach(([a,e],k)=>{a.rotation.x=(k?1:-1)*(.152+.51*str)-lift*2.47-(k?0:1.961*hit);a.rotation.z=(k?1:-1)*(.341+.038*sin(3*t)+lift*.82);e.rotation.x=k?-.44:-.621;legs[k].rotation.x=(k?-1:1)*(.168+.572*str);legs[k].rotation.z=k?.153:-.162})
 }
 p.userData.pose(0,0,0,0);return p
}
