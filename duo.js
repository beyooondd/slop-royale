import * as T from 'three'
import portrait from './art/duo.jpg'
import {PI,cos,sin,abs,group,ball,box,cyl,rod,line,geo,shape,batch,metal,lit,silk,skin} from './mesh.js'

const gold=0xffbb45,navy=0x172443,blue=0x215cd6,red=0x992d25,flesh=0xd99272
// Horizontal sections (row, half width, center) in the 800px card art.
// The two heads share a texture, but have independent geometry and poses.
const profiles=[
 [[63,8,244],[70,44,244],[86,72,244],[112,91,243],[142,102,243],[176,105,243],[200,102,245],[236,98,246],[274,91,247],[301,80,247],[320,56,248],[333,25,250],[336,1,250]],
 [[57,8,548],[66,55,548],[86,79,554],[112,94,555],[142,100,556],[173,101,556],[200,100,557],[238,98,560],[278,90,561],[312,74,562],[334,49,563],[346,21,564],[348,1,564]]
]
function head(parent,side,material){
 const right=side>0,h=group(parent,side*.327,.59,.048)
 const sections=profiles[+right],vertices=[],uv=[],indices=[],n=28
 for(const [row,width,cx] of sections){
  for(let j=0;j<=n;j++){
   const a=PI*(j/n-.5),x=width*sin(a),k=vertices.length/3
   const nose=23*Math.exp(-((x/17)**2+((row-236)/29)**2))
   vertices.push(x*.00262,(203-row)*.00257,(width*1.08+nose)*cos(a)*.0026)
   uv.push((cx+x)/800,1-row/800)
   if(j&&k>n)indices.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
 }
 const g=geo(vertices,indices)
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 h.add(new T.Mesh(g,material))
 const hair=right?0x573625:0x422e29
 ball(h,flesh,0,-.048,-.04,.255,.286,.216,skin)
 ball(h,hair,0,.085,-.085,.278,.281,.235,silk,22)
 if(right)ball(h,hair,0,-.191,-.034,.218,.176,.147,silk)
 for(const s of [-1,1])ball(h,flesh,s*.262,-.069,0,.046,.085,.056,skin)
 return batch(h)
}

export function duo(){
 const root=group(),body=group(root,0,1.27),joints=[]
 const map=new T.TextureLoader().load(portrait)
 map.colorSpace=T.SRGBColorSpace
 const faces=new T.MeshBasicMaterial({map})
 const cape=group(body,0,.07,-.29)
 shape(cape,0x243776,[[-1.13,.62,.07,0,-.27],[-.88,.56,.06,0,-.23],[.02,.49,.05]],silk,20,.11)
 shape(cape,gold,[[-1.13,.625,.073,0,-.27],[-1.08,.615,.073,0,-.26]],metal,20,.11)
 batch(cape)
 shape(body,navy,[[-.75,.39,.27],[-.55,.36,.26],[-.23,.49,.34],[.03,.62,.35],[.16,.58,.28]],metal)
 for(const y of [-.68,-.56])shape(body,gold,[[y,.403,.29],[y+.036,.4,.29]],metal)
 for(const s of [-1,1]){
  const color=s<0?blue:red,light=s<0?0x57ecff:0xff671b
  const face=head(body,s,faces)
  cyl(body,flesh,s*.32,.232,0,.168,.162,.237,skin)
  cyl(body,navy,s*.32,.164,0,.255,.267,.12,metal)
  cyl(body,gold,s*.32,.225,0,.26,.26,.035,metal)
  ball(body,color,s*.249,-.089,.14,.347,.272,.226,metal)
  for(const y of [.105,-.214])line(body,gold,[[0,y-.17,.364],[s*.285,y-.05,.365],[s*.56,y,.205]],.024,metal)
  line(body,light,[[s*.1,-.16,.375],[s*.28,-.111,.376],[s*.385,.011,.338]],.023,lit)
  const leg=group(body,s*.232,-.61,0)
  cyl(leg,navy,0,-.234,0,.186,.162,.46,metal)
  box(leg,navy,0,-.526,.048,.355,.268,.469,metal,.071)
  cyl(leg,color,0,-.374,0,.189,.18,.235,metal)
  cyl(leg,gold,0,-.272,0,.197,.198,.046,metal)
  box(leg,gold,0,-.586,.212,.352,.052,.152,metal,.022)
  batch(leg)
  const arm=group(body,s*.687,-.018,0)
  cyl(arm,navy,0,-.25,0,.147,.124,.5,metal)
  ball(arm,color,0,-.03,0,.289,.248,.324,metal)
  for(const y of [-.158,-.096])cyl(arm,gold,0,y,0,.289,.28,.032,metal)
  rod(arm,gold,[s*.13,.089,.008],[s*.264,.309,.013],.114,.006,metal)
  box(arm,light,0,.013,.315,.115,.115,.033,lit,.012).rotation.z=PI/4
  const fist=group(arm,0,-.37,0)
  cyl(fist,color,0,-.183,0,.148,.221,.342,metal,10)
  for(const y of [-.32,-.094])cyl(fist,gold,0,y,0,y<-.2?.23:.186,y<-.2?.23:.186,.052,metal)
  box(fist,navy,0,-.44,0,.409,.294,.375,metal,.075)
  for(let k=-1;k<=1;k++)box(fist,light,k*.116,-.425,.185,.075,.129,.048,lit,.016)
  batch(fist);batch(arm)
  joints.push({s,face,leg,arm,fist})
 }
 for(const [size,z,c,m] of [[.314,.388,gold,metal],[.236,.425,navy,metal],[.184,.454,0xffce33,lit]]){
  box(body,c,0,-.132,z,size,size,.066,m,.025).rotation.z=PI/4
 }
 batch(body)
 root.userData.pose=(t,walk,swing,cast)=>{
  const stride=walk*sin(8*t),punch=sin(PI*swing),power=sin(PI*cast)
  body.position.y=1.27+.016*sin(t*3)+.052*abs(stride)-.07*power
  body.rotation.y=.104*stride-.22*punch
  cape.rotation.x=.074+.15*walk+.062*sin(t*3)+.28*power
  for(const {s,face,leg,arm,fist} of joints){
   face.rotation.y=s*.075+.097*sin(t*1.65+s)-.17*s*power
   face.rotation.x=-.083+.048*cos(t*2+s)-.21*power
   leg.rotation.x=s*stride*.48
   arm.rotation.x=-.18-s*.43*stride-(s>0?1.29:.46)*punch-2.03*power
   arm.rotation.z=s*(.126+.044*sin(t*2+s)+.56*power)
   fist.rotation.x=-.65+.54*punch+.43*power
  }
 }
 root.userData.pose(0,0,0,0)
 return root
}
