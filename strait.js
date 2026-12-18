import * as T from 'three'
import {indexed} from './optimize.js'
import {lanes} from './garden.js'
import {group,box,cyl,rod,tor,ball,batch,line,stone,metal,lit,R,pick,mesh} from './mesh.js'

const ivory=0xf5fbff,blue=0x1e5987,scarlet=0xff4232,sand=0xe8c382
function span(p,z,rail){
 const d=group(p,0,0,z)
 box(d,0x496982,0,-.23,0,20.4,.4,2.25)
 box(d,rail?0x696667:0x394455,0,-.046,0,20.4,.096,2.14)
 for(const side of [-1,1]){
  box(d,ivory,0,.016,side*.965,20,.026,.045)
  box(d,blue,0,.071,side*1.084,20,.095,.077)
  box(d,ivory,0,.215,side*1.084,20,.042,.046)
  for(let x=-10;x<=10;x+=.5)box(d,ivory,x,.123,side*1.084,.038,.238,.048)
  for(const x of [3.4,5,7.8,9.46]){
   box(d,0x85979f,side*x,-.69,0,.387,.88,1.747)
   box(d,ivory,side*x,-.443,0,.62,.15,2.06)
   box(d,0x4f7284,side*x,-.966,0,.69,.27,2.185)
  }
  for(let k=0;k<4;k++){
   const x=side*(3.58+1.9*k)
   rod(d,blue,[x,.13,-1.04],[x,.94,-1.04],.042,.024)
   rod(d,ivory,[x,.94,-1.04],[x,1.06,-.73],.026)
   box(d,0xffe798,x,1.06,-.688,.104,.048,.228,lit)
  }
 }
 if(rail){
  for(let j=-36;j<=36;j++)box(d,0x443b42,j*.28,.02,0,.129,.046,1.53)
  for(const s of [-1,1])box(d,0xbfcdd2,0,.064,s*.528,20,.08,.071,metal)
 }else{
  for(let j=-14;j<=14;j++)box(d,ivory,j*.733,.011,0,.377,.015,.047)
  for(const s of [-1,1])for(const x of [2,3,4])for(const k of [-1,1]){
   box(d,0xffd860,x*s,.012,.44*s+k*.068,.201,.014,.06).rotation.y=k*s*.76
  }
 }
 // Keep the foreground railing low so the silhouettes remain readable.
 const arch=x=>.18+1.52*(1-(x/3.38)**2)
 for(const back of [-1.12,-.849]){
  const pts=Array.from({length:25},(_,j)=>{const x=(j-12)*3.38/12;return [x,arch(x),back]})
  line(d,ivory,pts,.088,stone,44)
  box(d,ivory,0,.208,back,6.95,.152,.104)
 }
 for(let j=-9;j<=9;j++){
  const x=j*.338,y=arch(x)
  box(d,ivory,x,(y+.2)/2,-1.077,.033,y-.2,.046)
  box(d,ivory,x,y,-.98,.062,.09,.315)
  if(j%2===0)ball(d,0xffca58,x,y+.079,-1.108,.047,.047,.048,lit)
 }
 for(let j=-12;j<=12;j++)box(d,j%2?ivory:blue,j*.26,.128,1.081,.262,.153,.09)
 batch(d)
}
function harbour(p,s){
 const d=group(p)
 box(d,0x728994,s*9.053,-.571,-.366,3.32,1.09,9.86)
 box(d,sand,s*9.053,-.121,-.366,3.38,.16,9.68)
 for(let k=0;k<150;k++){
  const z=R(-5.56,4.91)
  if(lanes.some(l=>Math.abs(z-l)<1.24))continue
  const o=mesh(d,new T.DodecahedronGeometry(R(.19,.49)),pick([0x718899,0x425872,0xa2b4b4]),s*R(6.79,7.6),-.47,z)
  o.rotation.x=R(0,4)
 }
 const x=8.41*s,z=4.44
 for(let j=0;j<5;j++)cyl(d,j%2?scarlet:ivory,x,j*.299+.135,z,.449-j*.048,.5-j*.048,.304)
 cyl(d,blue,x,1.56,z,.42,.42,.109)
 cyl(d,0xffdd70,x,1.78,z,.233,.233,.39,lit)
 cyl(d,scarlet,x,2.13,z,.038,.39,.31)
 for(const k of [-1,1])box(d,blue,x+k*.225,1.8,z,.033,.409,.06)
 batch(d)
}
function boat(p){
 const d=group(p)
 box(d,ivory,0,.084,0,1.48,.329,.604,stone,.142)
 box(d,scarlet,0,.125,0,1.467,.074,.614)
 box(d,blue,.193,.365,0,.651,.29,.432,stone,.069)
 box(d,ivory,.193,.536,0,.742,.08,.532)
 cyl(d,scarlet,.364,.682,0,.068,.074,.239)
 tor(d,0xff7246,-.36,.285,.295,.119,.032)
 for(const s of [-1,1])rod(d,0xaaf6ff,[.63,.016,s*.16],[1.95,.016,s*.461],.061,0,lit)
 batch(d)
 // Indexed batches stay independent when the static arena is merged.
 return indexed(d)
}
export function strait(p){
 const time={value:0},sea=new T.Mesh(new T.PlaneGeometry(23,22),new T.ShaderMaterial({
  uniforms:{time},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float time;void main(){
   float t=time*.73;
   float x=v.x+sin(v.y*3.+t)*.18;
   float w=sin(v.y*21.+x*1.13+t*2.+sin(x*4.+t))+sin(v.y*28.-t*3.+cos(x*7.+t));
   float shoal=smoothstep(2.,8.,abs(v.x)+.34*w);
   vec3 c=mix(vec3(.006,.138,.324),vec3(.02,.67,.596),shoal);
   c*=.93+.14*w+.08*sin(3.*v.y+t);
   c+=vec3(.41,.87,1.)*smoothstep(1.68,2.,w);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 sea.rotation.x=-Math.PI/2;sea.position.y=-.88;sea.receiveShadow=true;p.add(sea)
 for(const side of [-1,1]){
  harbour(p,side)
  // Both causeways share a dry, paved deployment apron on each bank.
  const deck=group(p,side*4.79,0,-.365)
  box(deck,0x425574,0,-.345,0,7.16,.52,8.01)
  box(deck,0xb5bfc2,0,-.062,0,7.21,.115,7.93)
  for(let k=-6;k<=6;k++){
   box(deck,0x8694a1,k*.54,-.004,0,.019,.006,7.88)
   box(deck,0x8a97a7,0,-.004,k*.56,7.17,.006,.02)
  }
  for(const s of [-1,1]){
   box(deck,ivory,0,.026,s*3.944,7.2,.101,.092)
   box(deck,0x297eaa,0,-.218,s*3.99,7.21,.18,.09)
   for(let k=-3;k<=3;k++)box(deck,0xffb23e,k*1.07,.097,s*3.953,.176,.195,.126)
  }
  for(const r of [.495,.598])tor(deck,side===1?0x107aad:0xde484f,-.878*side,.008,0,r,.027).rotation.x=Math.PI/2
  batch(deck)
 }
 lanes.forEach((z,i)=>span(p,z,i===0))
 const boats=[boat(p),boat(p)]
 return t=>boats.forEach((b,i)=>{
  time.value=t
  b.position.set(10.8-((t*.73+6+i*9)%22),-.822+.045*Math.sin(t*2),i?5.71:-5.72)
  b.rotation.z=.056*Math.sin(t*2+i)
 })
}
