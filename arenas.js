import {trimScenery} from './visibility.js'
import {strait} from './strait.js'
import * as T from 'three'
import {PI,TAU,sin,cos,abs,max,min,pow,sqrt,R,pick,clamp,C,V,group,stone,metal,silk,skin,lit,mesh,ball,box,cyl,tor,rod,line,geo,shape,batch,glow,shade,canvas,terrainCanvas,paving} from './mesh.js'
import {lanes,garden,tower,blue,red} from './garden.js'
import {sweep} from './armor.js'
import {flatten,indexed} from './optimize.js'
export const titles=['Сад духов','Лавовая кузня','Пустыня смерти','Крымский мост']
const iron=0x332c3d,steel=0x655568,trim=0xa46335,hot=0xff4c09,melt=0xffbf34,gold=0xf6c159,brass=0xc08d41,dirt=0xaf6342,khaki=0x68653f,ochre=0xc39357,night=0x2d2932
const rock=[0x302c40,0x453747,0x362b3b,0x473043,0x201e32]
function fogOfSparks(p,lava){
 const dust=new T.InstancedMesh(new T.CircleGeometry(1,6),new T.MeshBasicMaterial({transparent:true,opacity:lava?.9:.55,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false}),lava?310:163)
 dust.material.forceSinglePass=true
 const obj=new T.Object3D(),seeds=Array.from({length:dust.count},(_,i)=>{
 dust.setColorAt(i,C(pick(lava?[0xff4500,0xff8821,0xffdb77]:[0xffedb5,0xec9751])))
 return [R(0,20),R(0,4),R(-8,8),R(.25,1.3)]
 })
 dust.frustumCulled=false;p.add(dust)
 return t=>{seeds.forEach(([x,y,z,k],j)=>{
 const f=(t*k*.28+y)%1
 obj.position.set(lava?x-10+.56*sin(t*k+j):(x+1.94*t*k)%21-10.5,lava?f*3.1:.17+y*.283,z+.27*sin(t+j))
 obj.scale.set(lava?.013:.084,lava?.038:.011,.017).multiplyScalar(k*sin(PI*f));obj.rotation.z=lava?-.32+.44*sin(t+j):-.084;obj.updateMatrix();dust.setMatrixAt(j,obj.matrix)
 });dust.instanceMatrix.needsUpdate=true}
}
function groundTexture(lava,compact){
 return terrainCanvas(2048,1664,compact,(c,w,h)=>{
 c.fillStyle=lava?'#463845':'#dcab68';c.fillRect(0,0,w,h)
 for(let j=0;j<1250;j++){
 let x=R(0,w),z=R(0,h),r=R(9,173),g=c.createRadialGradient(x,z,0,x,z,r)
 g.addColorStop(0,pick(lava?['#99555870','#1f254c77','#13182baf']:['#fff2a772','#ffce8555','#b969436a']));g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)
 }
 if(!lava){
 // sand ripples and tyre prints
 for(let j=0;j<430;j++){
 let x=R(0,w),z=R(0,h)
 for(let k=0;k<8;k++){
 c.beginPath();c.moveTo(x+k*7,z);c.bezierCurveTo(x+38+k*7,z+32,x+11+k*8,z+69,x+34+k*8,z+101)
 c.lineWidth=R(.9,2.4);c.strokeStyle='#ffedaa4a';c.stroke()
 }}
 for(let j=0;j<3;j++){
 c.save();c.translate([630,1420,335][j],118);c.rotate([.57,-.39,-1.23][j])
 for(let k=0;k<160;k++)for(let s of [-1,1]){
 c.fillStyle='#77452533';c.fillRect(s*38,k*11,14,6);c.fillRect(s*38+5,k*11+6,3,3)
 }
 c.restore()
 }
 }else{
 for(let j=0;j<150;j++){
 let x=R(0,w),y=R(0,h),a=R(0,TAU)
 c.beginPath();c.moveTo(x,y)
 for(let k=0;k<13;k++){let l=R(6,33);a+=R(-1.16,1.16);c.lineTo(x+=sin(a)*l,y+=cos(a)*l)}
 c.lineWidth=9;c.strokeStyle='#191322';c.stroke();c.lineWidth=R(.75,3.8);c.shadowBlur=14;c.shadowColor='#ff4200';c.strokeStyle=j%3?'#ed4216':'#ffb541';c.stroke();c.shadowBlur=0
 }
 }
 c.translate(w/2,h/2);c.scale(100,100)
 for(let z of lanes){
 c.fillStyle=lava?'#211d32':'#b97643';c.fillRect(-10.2,z-1,20.4,2)
 for(let k=-1;k<=1;k++){
 let x=-10.64+.47*k
 while(x<10.4){
 const d=R(.774,1.198),y=z+k*.586-.285
 c.fillStyle=pick(lava?['#635666','#514958','#605467','#584958','#71606b']:['#dfb374','#e4bc81','#f2ca89','#dba969','#deb372']);c.strokeStyle=lava?'#b59a9d8c':'#fff0c692'
 c.beginPath();paving(c,x,y,d-.026,.557,R(.034,.091));c.fill();c.lineWidth=.016;c.stroke()
 const glaze=c.createLinearGradient(0,y,0,y+.56)
 glaze.addColorStop(0,'#fff6b342');glaze.addColorStop(.21,'#ffffff0d');glaze.addColorStop(.85,'#f8ce9700');glaze.addColorStop(1,'#2d133853')
 c.fillStyle=glaze;c.fill()
 if(R()<.51){c.beginPath();c.moveTo(x+.13,y);c.lineTo(x+.18,y+.158);c.lineTo(x+.347,y+.195);c.lineTo(x+.403,y+.297);c.strokeStyle='#281c372e';c.lineWidth=.019;c.stroke()}
 x+=d
 }}
 for(let s of [-1,1]){
 c.fillStyle=lava?'#f8882d':'#ffe6b4';c.fillRect(-10,z+s*.934-.017,20,.034)
 for(let k=-10;k<=10;k+=.51){
 c.fillStyle=lava?'#ffc475':'#8c4c32';c.fillRect(k,z+s*.938-.048,.069,.096)
 }
 }
 for(let s of [-1,1])for(let x of [2.28,4.212,7.44]){
 c.save();c.translate(x*s,z);c.rotate(PI*.25)
 c.strokeStyle=lava?'#ffc0677a':'#95512463';c.lineWidth=.046;c.strokeRect(-.219,-.219,.438,.438);c.strokeRect(-.111,-.111,.222,.222);c.restore()
 }
 }
 for(let s of [-1,1])for(let [x,z,r] of [[8.34,-.36,1.48],[5.97,lanes[0],1.186],[5.97,lanes[1],1.186]]){
 c.save();c.translate(s*x,z)
 for(let [j,col] of (lava?['#241d31','#b17342','#393043','#7f6d73','#473849']:['#935539','#ffe0a6','#a17955','#edc991','#b88861']).entries()){
 c.fillStyle=col;c.beginPath();c.arc(0,0,r-.066*j,0,TAU);c.fill()
 }
 for(let k=0;k<24;k++){c.rotate(PI/12);c.fillStyle=lava?'#ff8e47':'#854835';c.fillRect(.802*r,-.026,.111*r,.052)}
 c.restore()
 }
 for(let j=0;j<37042;j++){
 const x=R(-10.26,10.26),y=R(-8.33,8.33)
 c.fillStyle=pick(['#24132829','#f6cc852d','#fff3ad19']);c.fillRect(x,y,R(.01,.064),R(.01,.031))
 }
 if(compact)return
 let pixels=c.getImageData(0,0,w,h)
 for(let k=0;k<pixels.data.length;k+=4){let f=R(-6,6);for(let j=0;j<3;j++)pixels.data[k+j]+=f}
 c.putImageData(pixels,0,0)
 })
}
function land(p,lava,time,compact){
 const tex=groundTexture(lava,compact)
 let mat=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.056,roughness:.83})
 mat.onBeforeCompile=s=>{
 s.uniforms.stageTime=time
 s.fragmentShader='uniform float stageTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 loc=(vMapUv-.5)*vec2(20.48,16.64);
 float border=abs(loc.x)-.93;
 float shade=smoothstep(.57,1.06,length(loc*vec2(.079,.164)));
 float occ=length(vec2(abs(loc.x)-5.97,min(abs(loc.y-2.6),abs(loc.y+1.87))));
 float occ2=length(vec2(abs(loc.x)-8.34,loc.y-.36));
 outgoingLight*=.45+.55*smoothstep(.57,1.62,min(occ,occ2*.8));
 outgoingLight*=1.-.56*shade;
 ${lava?`
 float ember=smoothstep(.24,.57,diffuseColor.r-diffuseColor.b);
 outgoingLight+=vec3(1.,.139,.004)*ember*(.68+.164*sin(stageTime*3.+loc.x*7.));
 outgoingLight+=vec3(.69,.069,.006)*exp(-abs(border)*2.65)*(.91+.15*sin(stageTime*3.+loc.y*6.));
 outgoingLight+=vec3(.37,.036,.007)*smoothstep(3.2,5.63,abs(loc.y));
 `:`
 float haze=.5+.5*sin(loc.y*4.+sin(loc.x*2.-stageTime*.76)+stageTime);
 outgoingLight*=.93+.066*haze;
 outgoingLight*=.48+.52*smoothstep(-.05,.414,border);
 `}
 #include <opaque_fragment>`)
 }
 for(let sign of [-1,1]){
 let g=new T.PlaneGeometry(9.26,16.64),u=g.attributes.uv
 for(let i=0;i<u.count;i++)u.setX(i,(u.getX(i)*9.26+(sign===1?10.24+.98:0))/20.48)
 let o=new T.Mesh(g,mat);p.add(o);o.position.x=5.61*sign;o.rotation.x=-PI/2;o.receiveShadow=true
 }
}
function magma(p,time){
 let m=new T.ShaderMaterial({uniforms:{uTime:time},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float uTime;
 vec2 hash(vec2 p){return fract(sin(vec2(dot(p,vec2(133.1,317.7)),dot(p,vec2(285.4,187.1))))*45382.513);}
 float cells(vec2 p){
 vec2 a=floor(p),b=fract(p);vec2 d=vec2(9.);
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
 vec2 q=vec2(float(x),float(y));vec2 dx=q+.18+.64*hash(q+a)-b;
 float l=dot(dx,dx);d=vec2(min(l,d.x),min(d.y,max(l,d.x)));
 }return sqrt(d.y)-sqrt(d.x);}
 void main(){
 float t=uTime;vec2 p=v*vec2(3.1,18.);
 p.y+=t*.415;p+=.124*vec2(sin(4.3*p.y+t)+.36*cos(11.*p.x),cos(p.x*3.73+t*.59)+.41*sin(p.y*8.34-t));
 float n=cells(p*1.78);float m=cells(p*4.3+sin(t*.19));
 float heat=1.-smoothstep(.0,.51,n+.154*m);
 heat+=.12*sin(5.*p.y+t)+.21*cos(4.21*p.x-t+cos(p.y*3.));
 vec3 base=mix(vec3(.108,.007,.013),vec3(.94,.046,.001),smoothstep(-.08,.44,heat));
 base+=vec3(.54,.413,.006)*smoothstep(.36,.93,heat)+vec3(.57,.423,.127)*(1.-smoothstep(.004,.124,n));
 gl_FragColor=vec4(base,1.);
 #include <colorspace_fragment>
 }`})
 let o=new T.Mesh(new T.PlaneGeometry(3.1,18),m);p.add(o);o.rotation.x=-PI/2;o.position.y=-.126
}
function crossing(p,z,lava){
 const b=group(p,0,0,z)
 for(let i=-7;i<=7;i++){
 let x=i*.213,y=.184-.087*x*x
 box(b,lava?(i%2?steel:0x544e61):pick([0x86502c,0xad6d3e,0xb17b4c]),x,y-.091,0,.204,.176,1.68,lava?metal:stone,.019).rotation.z=-.174*x
 for(let s of [-1,1]){
 box(b,lava?iron:khaki,x,y,.872*s,.217,.146,.111,metal)
 ball(b,lava?gold:0x433622,x,y+.015,.699*s,.028,.029,.028,metal,8)
 if(i%3===0){
 let q=.881*s
 box(b,lava?iron:0x68412a,x,y+.149,q,.127,.461,.128,metal,.018)
 cyl(b,lava?trim:khaki,x,y+.341,q,.106,.106,.097,metal,8)
 if(lava){
 cyl(b,hot,x,y+.45,q,.008,.088,.167,lit,6);glow(b,hot,x,y+.461,q,.578,.72)
 }
 if(i<6)line(b,lava?trim:0xc2a06e,[[x,y+.351,q],[x+.31,.346-.087*(x+.31)**2,q],[x+.639,.534-.087*(x+.639)**2,q]],.023,lava?metal:stone)
 }
 }
 }
 for(let s of [-1,1])for(let x of [-1.22,1.22]){
 box(b,lava?trim:0x2e2522,x,.072,.525*s,.153,.068,.59,metal)
 for(let k=-1;k<=1;k++)box(b,lava?melt:0xffc942,x,.112,s*.525+k*.179,.158,.037,.068,lava?lit:stone).rotation.y=-.45
 }
 batch(b)
}
function fortress(p,side,x,z,big,lava){
 let a=group(p,x,0,z),base=group(a),core=group(a,0,1.91,0),glint=side===1?blue:red,hue=side===1?0x1870c6:0xc4263c
 if(big)a.scale.setScalar(1.273)
 const dark=lava?iron:0x514234,wall=lava?steel:0xc6a270
 for(let [y,r,d,h,c] of [[.101,.791,.852,.202,dark],[.24,.767,.803,.096,wall],[.51,.63,.74,.512,wall],[.762,.738,.727,.124,dark],[.856,.737,.727,.094,hue],[.966,.671,.691,.154,wall]]){
 cyl(base,c,0,y,0,r,d,h,stone,8).rotation.y=PI/8
 }
 for(let j=0;j<8;j++){
 let u=sin(j*PI/4),v=cos(j*PI/4)
 box(base,dark,u*.629,.509,v*.629,.245,.31,.069,metal,.015).rotation.y=j*PI/4
 box(base,glint,u*.677,.529,v*.677,.172,.095,.037,lit).rotation.y=j*PI/4
 }
 if(lava){
 for(let j=0;j<6;j++){
 const u=sin(j*PI/3),v=cos(j*PI/3)
 rod(base,iron,[u*.51,.954,v*.51],[u*.687,1.676,v*.687],.181,.037,metal)
 ball(base,trim,u*.598,1.319,v*.598,.146,.084,.144,metal)
 cyl(base,glint,u*.663,1.596,v*.663,.013,.067,.201,lit,6)
 }
 cyl(base,hue,0,1.161,0,.416,.487,.244,metal,12)
 tor(base,glint,0,1.308,0,.399,.034,lit).rotation.x=PI/2
 mesh(core,new T.OctahedronGeometry(.331),hue,0,0,0,metal).scale.y=1.48
 mesh(core,new T.OctahedronGeometry(.262),glint,0,.04,0,lit).scale.set(.85,1.89,1.064)
 for(let s of [-1,1])tor(core,trim,0,0,0,.422,.024).rotation.x=.74*s
 }else{
 let cap=group(base);cap.rotation.y=1.23*side
 box(cap,hue,0,1.26,0,1.017,.495,1.106,stone,.113)
 box(cap,dark,0,1.517,0,1.065,.134,1.139,metal,.044)
 box(cap,hue,0,1.613,0,.957,.127,.991,stone,.034)
 cyl(cap,glint,0,1.71,0,.259,.26,.055,lit,16)
 for(let s of [-1,1]){
 box(cap,dark,s*.321,1.304,.535,.223,.201,.081,metal)
 box(cap,glint,s*.321,1.304,.583,.176,.083,.013,lit)
 rod(cap,dark,[s*.243,1.383,.517],[s*.243,1.549,1.15],.098,.097,metal)
 rod(cap,0x817872,[s*.243,1.528,1.064],[s*.243,1.582,1.268],.139,.131,metal)
 rod(cap,0x161323,[s*.243,1.583,1.269],[s*.243,1.585,1.28],.093,.096,metal)
 }
 rod(cap,night,[-.42,1.56,-.406],[-.42,2.112,-.406],.022,.013,metal)
 ball(cap,glint,-.42,2.111,-.406,.047,.047,.047,lit)
 batch(cap)
 mesh(core,new T.OctahedronGeometry(.16),glint,0,0,0,lit)
 }
 glow(core,glint,0,0,0,lava?1.812:1.04,.76)
 batch(core);batch(base);shade(a,0,0,3.7,3.04,.97)
 return {a,core}
}
function basalt(p){
 let e=group(p)
 for(let s of [-1,1]){
 for(let j=0;j<93;j++){
 let z=R(-8.27,8.27),w=R(.071,.249)
 if(lanes.some(l=>abs(z-l)<1.02))continue
 cyl(e,pick(rock),s*R(.933,1.083),-.114,z,w,w*1.1,R(.22,.491),stone,6)
 }
 for(let z of [-5.214,5.002]){
 for(let j=0;j<118;j++){
 let x=R(1,10.6),Z=z+R(-.2,2.4)*Math.sign(z),r=R(.152,.674),h=(abs(Z)-4.5)*R(.227,.796)
 cyl(e,pick(rock),x*s,h*.5-.041,Z,r*.818,r,h,stone,6)
 if(j%3===0)cyl(e,hot,x*s,h*.67,Z,r*.969,r*.989,.045,lit,6)
 if(j%5===0){
 const X=s*x
 for(let k=0;k<3;k++){
 const Y=h*R(.62,1.33),dx=R(-.2,.2),dz=R(-.18,.18)
 rod(e,k===1?rubyRock:0xaa2019,[X,.062,Z],[X+dx,Y,Z+dz],.127,.074,metal,5)
 rod(e,k===1?melt:hot,[X+dx,Y,Z+dz],[X+dx*1.2,Y+.216,Z+dz*1.2],.076,.002,lit,5)
 }
 }
 }
 for(let x of [1.774,4.49,8.159]){
 let a=group(p,s*x,0,z+(z>0?.46:.61));if(z<0)a.scale.setScalar(.754)
 cyl(a,iron,0,.739,0,.433,.563,1.656,stone,8)
 for(let j=0;j<3;j++)cyl(a,j===1?hot:trim,0,.983+j*.193,0,.527,.549,.105,j===1?lit:metal,8)
 cyl(a,iron,0,1.511,0,.644,.438,.27,metal,8)
 cyl(a,hot,0,1.673,0,.458,.46,.069,lit,12)
 for(let j=0;j<9;j++){
 let x=R(-.288,.288),q=R(-.288,.288),h=R(.426,1.036)
 sweep(a,j%2?melt:hot,[[x,1.69,q],[x+.11,1.91,q],[x-.083,1.72+h,q+.18]],[.129,.087,.001],lit)
 }
 glow(a,0xff5608,0,1.883,0,3.126,1.12);glow(a,hot,0,1,.4,2.69,.55);batch(a)
 }
 for(let x=1.618;x<9.91;x+=.128){
 let t=(x-1.618)*PI/3.24
 let link=tor(e,0x897079,s*x,1.204-.383*abs(sin(t)),z+.243,.087,.026,metal,9)
 link.rotation.x=x%.256>.128?1.339:0;link.scale.x=1.49
 }
 }
 for(let j=0;j<81;j++){
 let x=R(1.05,9.98),z=R(-4.979,4.26)
 if(lanes.some(l=>abs(z-l)<1.17))continue
 mesh(e,new T.DodecahedronGeometry(R(.032,.127),0),pick(rock),s*x,0,z)
 }
 for(let z of [-4.3,-.43,3.86])glow(p,hot,s*.741,.22,z,2.44,.52)
 }
 batch(e)
}
const rubyRock=0xd33518
function sign(p,text,x,y,z,w,h,bg,fg){
 const tex=canvas(1024,176,(ctx,W,H)=>{
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.strokeStyle=fg;ctx.lineWidth=7;ctx.strokeRect(12,12,W-24,H-24)
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.font='900 130px Arial';ctx.fillText(text,W/2,H*.543,W*.94)
 })
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));p.add(o);o.position.set(x,y,z);o.rotation.x=-.704
}
function militaryOffice(p){
 let a=group(p,-4.098,0,-5.821)
 box(a,0xc0ad85,0,.694,0,3.696,1.439,1.826,stone,.034)
 box(a,0x6a7255,0,.215,0,3.737,.41,1.86)
 for(let i of [-1,1]){
 for(let j=0;j<2;j++){
 let x=i*(.736+.62*j)
 box(a,0xfce6be,x,.656,.94,.523,.617,.131)
 box(a,0x203345,x,.662,1.017,.427,.497,.043)
 for(let k of [-1,1])box(a,0x78949a,x+k*.092,.669,1.04,.146,.414,.021,metal)
 box(a,0xeee2ba,x,.73,1.063,.427,.049,.043)
 box(a,0xf7dfb4,x,.356,1.049,.577,.071,.172)
 }
 for(let j=0;j<3;j++)box(a,0x6a775b,i*1.764,.257+j*.322,.946,.178,.261,.119)
 }
 box(a,0x31352e,0,.452,.953,.782,.91,.08)
 for(let s of [-1,1]){
 box(a,0x597369,s*.18,.453,1.015,.327,.844,.083)
 box(a,0xccdbce,s*.18,.635,1.076,.237,.34,.037,metal)
 }
 for(let j=0;j<3;j++)box(a,0x908582,0,.178-j*.067,1.093+j*.167,1.123,.133,.211)
 for(let s of [-1,1]){
 box(a,0x5c6356,0,1.598,s*.454,3.894,.163,1.178,stone,.031).rotation.x=.317*s
 for(let k=0;k<22;k++)box(a,0x747565,-1.89+.181*k,1.683,s*.448,.041,.046,1.173,metal).rotation.x=.317*s
 }
 box(a,0x4c3231,0,1.246,1.069,3.038,.386,.421,metal,.047)
 sign(a,'ВОЕНКОМАТ',0,1.351,1.463,2.986,.522,'#a01923','#fff1c8')
 for(let j=0;j<2;j++){
 box(a,0x738483,-1.131+j*.639,1.829,-.268,.461,.422,.44,stone,.031)
 cyl(a,0x495456,-1.131+j*.639,2.039,-.268,.163,.163,.036,metal)
 }
 batch(a);shade(a,0,.844,5.957,2.144,.87)
 // Gate, barrier and warning lamps
 for(let sign of [-1,1]){
 const Q=group(p,sign*2.819,0,-4.532)
 box(Q,0x51574e,0,.278,0,.269,.556,.281,metal,.024)
 cyl(Q,0xff4131,0,.624,0,.081,.097,.142,lit)
 glow(Q,hot,0,.677,0,.714,.66)
 let bar=group(Q,0,.418,0);bar.rotation.z=-sign*.191
 for(let j=0;j<10;j++)box(bar,j%2?0xee3030:0xfffaeb,sign*(.09+j*.178),0,0,.18,.11,.102,stone,.006)
 batch(bar);batch(Q)
 }
}
function lookout(p,x,z){
 const a=group(p,x,0,z);a.rotation.y=-.294
 for(let s of [-1,1])for(let t of [-1,1]){
 rod(a,khaki,[s*.61,0,t*.61],[s*.45,1.76,t*.45],.073,.063,metal)
 rod(a,0x66412a,[s*.586,.114,t*.586],[-s*.465,1.244,t*.465],.039,.039,metal)
 }
 box(a,0x443733,0,1.197,0,1.465,.162,1.474)
 box(a,khaki,0,1.483,0,1.161,.49,1.161)
 box(a,0x24414b,0,1.892,0,1.091,.366,1.091,metal)
 for(let s of [-1,0,1])box(a,ochre,s*.546,1.88,.55,.067,.384,.078)
 box(a,khaki,0,2.13,0,1.46,.168,1.452,stone,.04)
 for(let j=-4;j<=4;j++)box(a,0x81825c,j*.153,2.225,0,.054,.041,1.424)
 rod(a,iron,[.484,2.154,-.364],[.484,2.994,-.364],.023,.014,metal)
 ball(a,0xff301e,.484,2.977,-.364,.053,.054,.053,lit)
 for(let s of [-1,1]){
 box(a,night,s*.466,1.527,.621,.184,.198,.126)
 ball(a,0xffe6a3,s*.466,1.518,.706,.061,.084,.056,lit)
 glow(a,0xffbf4b,s*.466,1.51,.754,.94,.95)
 }
 batch(a);shade(a,0,0,3.56,2.92,.85)
}
function palm(p,x,z,H){
 let a=group(p,x,0,z)
 let lean=.433*sin(x*2+z)
 for(let j=0;j<12;j++){
 let u=j/12,d=.137-.059*u
 rod(a,j%2?0x794729:0x98603b,[lean*u*u,u*H,0],[lean*(u+.092)**2,(u+.093)*H,0],d*.94,d*1.064,stone,9)
 }
 for(let j=0;j<13;j++){
 let theta=j*2.401,r=R(.748,1.643),up=R(.44,1.273),color=pick([0x3c7047,0x306748,0x6f9344,0x4b8449])
 let v=group(a,lean,H,0);v.rotation.y=theta
 for(let s of [-1,1]){
 let vs=[],ix=[]
 for(let k=0;k<19;k++){
 let u=k/18,Y=u*up-u*u*1.144,Z=.211*sin(u*PI)*(k%2?1:.76)
 vs.push(u*r,Y,0,u*r+.125*sin(PI*u),Y-Z*.694,s*Z)
 if(k)ix.push(2*k-2,2*k-1,2*k,2*k,2*k-1,2*k+1)
 }
 mesh(v,geo(vs,ix),color)
 }
 line(v,0x859048,[[0,0,0],[.5*r,.5*up-.286,0],[r,up-1.144,0]],.012)
 batch(v)
 }
 for(let k=-1;k<=1;k++)ball(a,0x634627,lean+k*.144,H-.132,.109,.123,.16,.126)
 batch(a);shade(a,0,0,1.484,1.441,.76)
}
function truck(p,x,z){
 let a=group(p,x,0,z);a.rotation.y=-.662
 for(let s of [-1,1])for(let t of [-1,1]){
 let w=cyl(a,0x282534,s*.699,.333,.668*t,.336,.336,.208,stone,18);w.rotation.x=PI/2
 cyl(a,khaki,s*.699,.333,.793*t,.167,.167,.044,metal,14).rotation.x=PI/2
 }
 box(a,khaki,0,.56,0,2.419,.566,1.231,stone,.067)
 box(a,0x373534,.397,1.005,0,1.076,.496,1.12,metal)
 box(a,0x85805b,.39,1.299,0,1.205,.162,1.28,stone,.054)
 for(let s of [-1,1]){
 box(a,0x73898d,-.168,1.028,s*.27,.06,.354,.43,metal)
 box(a,0x808358,.429,1.031,s*.56,.081,.497,.063)
 ball(a,0xffefbd,-1.213,.592,s*.413,.104,.121,.121,lit)
 }
 for(let i=0;i<5;i++)box(a,0x353622,-1.211,.573,-.23+.116*i,.061,.313,.051)
 box(a,night,-1.218,.326,0,.151,.13,1.37)
 tor(a,night,1.257,.7,0,.231,.108,stone).rotation.y=PI/2
 batch(a);shade(a,0,0,4.42,2.84,.93)
}
function sand(p){
 let d=group(p)
 box(d,0x874631,0,-.669,0,2.856,.236,17.1)
 for(let s of [-1,1]){
 for(let j=0;j<84;j++){
 let x=s*R(.792,1.137),z=R(-8.43,8.32)
 if(lanes.some(l=>abs(z-l)<1.02))continue
 cyl(d,pick([0x9e593a,0xc5804c,0xcf965d,0xa56947]),x,-.342,z,.187,R(.239,.363),R(.51,.912),stone,7)
 }
 for(let z of [-5.791,5.487]){
 for(let j=0;j<104;j++){
 let w=R(.133,.58)
 mesh(d,new T.DodecahedronGeometry(w),pick([dirt,0xb87544,0xd78f4c,0x885a47]),s*R(1.21,10.35),R(-.122,.371),z+Math.sign(z)*R(-.277,1.878))
 }
 for(let j=0;j<34;j++){
 let X=s*R(1.28,10),Z=z+R(-.587,.68)
 for(let k=0;k<9;k++)rod(d,pick([0xc78b3c,0x9e762f,0xe9ba62]),[X,0,Z],[X+R(-.191,.191),R(.083,.412),Z+R(-.215,.218)],.035,.001,stone,4)
 }
 }
 for(let x of [1.46,6.278,8.126]){
 let X=x*s,z=-4.708
 for(let j=0;j<4;j++)for(let k=0;k<3;k++)box(d,pick([0xaf8a56,0xc89f69,0xb79962]),X+j*.409+k%2*.168,.082+k*.15,z,.431,.184,.309,stone,.076)
 }
 for(let j=0;j<108;j++){
 let x=R(1.11,9.95),z=R(-4.58,4.67)
 if(lanes.some(l=>abs(z-l)<1.16))continue
 mesh(d,new T.DodecahedronGeometry(R(.021,.097)),pick([0xbd834a,0xe2be7e,0x925935]),s*x,0,z)
 }
 }
 // Spine and bleached ribs in the dry river bed
 for(let j=0;j<9;j++){
 let z=-1.447+j*.244
 ball(d,0xdec493,.05*sin(j),-.386,z,.148,.157,.142,stone)
 for(let s of [-1,1]){
 let r=.3+.283*sin(j*PI/9)
 sweep(d,0xefd298,[[0,-.322,z],[s*r*.73,-.193,z+.061],[s*r,.046,z+.131],[s*r*.718,.273,z+.179]],[.068,.057,.044,.008],stone)
 }
 }
 batch(d)
 militaryOffice(p);lookout(p,4.814,-4.944);truck(p,6.202,4.56)
 for(let [x,z,r] of [[-9.425,-4.36,2.32],[-6.593,-5.35,1.91],[7.176,-4.932,2.44],[9.652,-3.882,1.532],[-9.14,4.684,1.87],[-6.798,5.668,2.215],[9.337,4.829,2.27],[3.937,6.292,2.017],[-2.839,6.669,2.248]])palm(p,x,z,r)
}
export function arena(scene,index,compact=false){
 const root=group(scene),time={value:0},lava=index===1
 let update
 if(!index)update=garden(root,compact)
 else if(index===3)update=strait(root)
 else{
 land(root,lava,time,compact)
 if(lava){magma(root,time);basalt(root)}else sand(root)
 lanes.forEach(z=>crossing(root,z,lava))
 const move=fogOfSparks(root,lava)
 update=t=>{time.value=t;move(t)}
 }
 trimScenery(root)
 flatten(root)
 const buildings=[]
 for(let side of [1,-1])for(let l=0;l<3;l++){
 let big=l===2,x=-side*(big?8.34:5.97),z=big?-.36:lanes[l]
 buildings.push(index?fortress(root,side,x,z,big,lava):tower(root,side,x,z,big,compact))
 }
 for(let {a} of buildings){trimScenery(a.children[0]);flatten(a.children[0])}
 indexed(root)
 return {root,update,buildings}
}
export function climate(scene,index){
 const [sun,fill,sky]=scene.children.filter(o=>o.isLight)
 let [a,b,c,d,e,f,g]=[[0xffe6c6,1.77,0xa6c9ff,1.73,0xfffaff,0xe2beff,.89],[0xffd2b4,1.46,0xff6026,2.37,0xadb4ff,0xff5a27,1.064],[0xffe1b5,1.97,0xffca93,1.28,0xb8deff,0xffb779,.94],[0xffedcb,2.05,0x72c9ff,1.36,0xdbf4ff,0x99ccff,1.05]][index]
 sun.color.setHex(a);sun.intensity=b;fill.color.setHex(c);fill.intensity=d;sky.color.setHex(e);sky.groundColor.setHex(f);sky.intensity=g
}
