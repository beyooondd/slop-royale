import * as T from 'three'
import {PI,TAU,sin,cos,abs,max,min,pow,sqrt,R,pick,clamp,C,V,group,stone,metal,silk,skin,lit,mesh,ball,box,cyl,tor,rod,line,geo,shape,batch,glow,shade,terrainCanvas,paving} from './mesh.js'
import {lanes} from './board.js'
export {lanes}
export const blue=0x40dbff,red=0xff4b68
const gold=0xf5b649,wood=0x962d26,navy=0x1d2542
function meadow(compact){
 const a=terrainCanvas(2048,1536,compact,(c,w,h)=>{
 c.fillStyle='#89c841';c.fillRect(0,0,w,h)
 for(let j=0;j<(compact?900:3200);j++){
 let x=R(0,w),z=R(0,h),r=R(8,165)
 let g=c.createRadialGradient(x,z,0,x,z,r);g.addColorStop(0,pick(['#b2d7545c','#35856666','#2365634a','#e3d97166']));g.addColorStop(1,'#58925a00');c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)
 }
 for(let j=0;j<(compact?18000:78000);j++){
 c.fillStyle=pick(['#16395126','#f0f68240','#51ac7e44','#ffffff24'])
 let x=R(0,w),z=R(0,h);c.fillRect(x,z,R(1,6),R(1,4))
 }
 for(let j=0;j<16;j++)for(let k=0;k<21;k++){
  c.fillStyle=(j+k)%2?'#e4ff6f29':'#28883919';c.fillRect(24+100*k,18+100*j,100,100)
 }
 c.translate(w*.5,h*.5);c.scale(100,100)
 for(let z of lanes){
 for(let j=-1;j<2;j++){
 let x=-10.4+R(-.44,0)
 while(x<10.3){
 let d=R(.59,1.23),y=z+j*.57-.274
 c.fillStyle=pick(['#d9b677','#e1bf80','#dbb777','#d2ad71','#e1c689'])
 c.shadowColor='#172b46';c.shadowBlur=6;c.shadowOffsetY=3
 c.beginPath();paving(c,x,y,d-.019,.556,R(.023,.096));c.fill()
 c.shadowBlur=c.shadowOffsetY=0;c.lineWidth=.016;c.strokeStyle='#fbf1d085';c.stroke()
 if(R()<.51){c.beginPath();c.moveTo(x,y+.22);c.lineTo(x+.147,y+.25);c.lineTo(x+.265,y+.418);c.strokeStyle='#54656b61';c.stroke()}
 x+=d
 }}
 for(let j of [-1,1]){
 c.fillStyle='#3c605e';c.fillRect(-10,z+j*.921-.06,20,.12)
 c.fillStyle='#f3cd86';c.fillRect(-10,z+j*.921-.016,20,.032)
 }
 for(let j=-9;j<=9;j+=2){
 c.save();c.translate(j,z);c.rotate(.785);c.strokeStyle='#726f634f';c.lineWidth=.035;c.strokeRect(-.192,-.192,.384,.384);c.restore()
 }
 }
 for(let s of [-1,1]){
 for(let [x,z,r] of [[8.34,-.36,1.54],[5.97,...lanes.slice(0,1),1.2],[5.97,lanes[1],1.2]]){
 c.save();c.translate(s*x,z)
 for(let j=0;j<5;j++){
 c.beginPath();c.arc(0,0,r-j*.071,0,TAU);c.fillStyle=['#455c62','#9b9e91','#ffe29b','#777d79','#adb5aa'][j];c.fill()
 }
 c.lineWidth=.021;c.strokeStyle='#747367'
 for(let k=0;k<16;k++){c.rotate(PI/8);c.beginPath();c.moveTo(.74*r,0);c.lineTo(r,0);c.stroke()}
 c.restore()
 }
 }
 for(let k=0;k<31000;k++){
 const x=R(-11,11),y=R(-8,8)
 c.fillStyle=pick(['#22375919','#faf7bd24']);c.fillRect(x,y,R(.01,.08),R(.012,.044))
 }
 for(let k=0;k<2100;k++){
 let x=R(-10,10),y=R(-7,7)
 if(abs(x)<6&&abs(y)<3&&R()<.8)continue
 c.fillStyle=pick(['#ffabc7','#fff2de','#f47398','#ffddbd']);c.beginPath();c.ellipse(x,y,R(.016,.047),R(.009,.021),R(0,PI),0,TAU);c.fill()
 }
 if(compact)return
 let pixels=c.getImageData(-0,0,w,h)
 for(let k=0;k<pixels.data.length;k+=4){let f=R(-4,4);for(let j=0;j<3;j++)pixels.data[k+j]+=f}
 c.putImageData(pixels,0,0)
 })
 const m=new T.MeshStandardMaterial({map:a,bumpMap:a,bumpScale:.042,roughness:.89})
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 p = (vMapUv-.5)*vec2(20.48,15.36);
 float ao=smoothstep(.71,1.19,abs(p.x))*(1.-smoothstep(4.7,7.,abs(p.y)));
 float trees=sin(2.4*p.x+1.6*p.y+.6*sin(6.*p.x))*sin(3.21*p.y+.5*sin(7.*p.x));
 float shade=smoothstep(.61,1.,length(p*vec2(.085,.156))+trees*.074);
 outgoingLight *= mix(vec3(.33,.51,.73),vec3(.93,.99,.98),.45+.55*ao-.4*shade);
 outgoingLight *= 1.-.54*shade;
 float occ=length(vec2(abs(p.x)-5.97,min(abs(p.y-2.6),abs(p.y+1.87))));
 float occ2=length(vec2(abs(p.x)-8.34,p.y-.36));
 outgoingLight*=.45+.55*smoothstep(.57,1.62,min(occ,occ2*.8));
 float pool=length(vec2(abs(p.x)-1.21,min(abs(p.y-4.67),abs(p.y+3.84))));
 outgoingLight+=vec3(.6,.25,.03)*exp(-pool*pool*2.7);
 #include <opaque_fragment>`)}
 return m
}
function river(p){
 const m=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 uniform float time;varying vec2 v;
 void main(){
 vec2 q=v*vec2(2.2,17.);float t=time;
 float a=sin(21.*q.x+5.*q.y+3.*t+sin(7.*q.y+t)),b=sin(22.*q.y+t*6.+a+sin(q.x*8.+t)),c=sin(17.*q.y+t*5.+sin(q.x*14.+b));
 float l=abs(v.x-.5)*2.+.038*a+.022*b;
 vec3 col=mix(vec3(.009,.171,.29),vec3(.017,.655,.658),smoothstep(.06,.89,l));
 col+=vec3(.12,.22,.21)*smoothstep(1.02,2.,b+c);
 col+=vec3(.54,.91,.92)*(smoothstep(1.63,2.,b+c)*(.5+.5*a)+smoothstep(.702,.797,l)*.57);
 col*=.9+.11*cos(q.y*3.+t)+.07*sin(5.*q.x+q.y*2.);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
 let o=new T.Mesh(new T.PlaneGeometry(2.2,17),m);p.add(o);o.rotation.x=-PI/2;o.position.y=-.146
 return m.uniforms.time
}
function bridge(p,z){
 let b=group(p,0,0,z)
 for(let i=-9;i<=9;i++){
 let x=i*.153,h=.185-.092*x*x
 box(b,pick([0xbd6941,0x964832,0xaa5435]),x,h-.074,0,.148,.144,1.718,stone,.012).rotation.z=-.184*x
 for(let s of [-1,1]){
 box(b,wood,x,h-.074,s*.857,.157,.21,.128)
 if(i%3===0){
 cyl(b,wood,x,h+.19,s*.863,.049,.061,.46)
 cyl(b,gold,x,h+.4,s*.863,.069,.069,.061,metal)
 ball(b,gold,x,h+.472,s*.863,.056,.084,.056,metal)
 }
 }
 }
 for(let s of [-1,1])for(let y of [.15,.34,.382])line(b,y===.382?gold:0xd43b26,[-1.42,-.8,0,.8,1.42].map(x=>[x,y+.185-.092*x*x,.86*s]),y===.382?.019:.049,y===.382?metal:stone)
 batch(b)
}
function tree(p,x,z,r,compact){
 let a=group(p,x,0,z);a.scale.setScalar(r)
 rod(a,0x472a3c,[0,0,0],[.22,1.26,.084],.229,.136)
 const pts=[],cs=[]
 for(let k=0;k<12;k++){
 let angle=k*2.39,x=sin(angle)*(k%3===0?.52:1.034),z=cos(angle),y=R(1.55,2.4)+.43*(k%3===0)
 rod(a,0x633043,[.144,.79,.063],[x*.75,y*.826,z*.69],.129,.051)
 rod(a,0x462635,[x*.75,y*.826,z*.69],[x,y,z],.057,.019)
 for(let j=0;j<(compact?58:245);j++){
 let u=R(0,TAU),v=R(-1,1),w=R(.37,.927),d=sqrt(1-v*v)*w
 let X=x+d*sin(u),Y=y+v*w*.63,Z=z+d*cos(u),f=R(.048,.14),color=C(pick([0xffaecc,0xff87a9,0xffc6d9,0xf45492])).multiplyScalar(.52+.245*v+.21*(y-1.6))
 let b=R(0,TAU)
 for(let l=0;l<6;l++){
 let q=b+[0,1,2,2,3,0][l]*PI*.5,w=f*(l===1||l===4?.72:1)
 pts.push(X+sin(q)*w,Y+cos(q)*w*.73,Z-cos(q+.51)*w*.67)
 cs.push(color.r,color.g,color.b)
 }
 }
 }
 batch(a)
 let g=geo(pts);g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
 let o=new T.Mesh(g,lit);o.castShadow=true;a.add(o)
}
function lamp(p,x,z){
 let c=group(p,x,0,z); c.rotation.y=.4
 for(let [y,w,h,col] of [[.102,.462,.2,navy],[.37,.201,.394,0x48506a],[.572,.404,.095,navy],[.793,.315,.396,0xffcf69],[1.013,.528,.086,navy]]){
 box(c,col,0,y,0,w,h,w,col===0xffcf69?lit:stone)
 }
 for(let s of [-1,1])for(let k of [-1,1])box(c,wood,.144*s,.783,.144*k,.04,.42,.04)
 cyl(c,navy,0,1.149,0,.088,.381,.208,stone,4).rotation.y=PI/4
 ball(c,gold,0,1.315,0,.077,.13,.077,metal)
 batch(c);glow(c,0xff9023,0,.87,.16,2.23,.99);shade(c,0,0,1.42,1.22)
}
export function tower(p,side,x,z,big,compact=false){
 let a=group(p,x,0,z),base=group(a),hue=side===2?0xd88112:side===1?0x1762b9:0xba213e,color=side===2?0xffd143:side===1?blue:red
 if(big)a.scale.setScalar(1.28)
 for(let [y,r,d,h,c] of [[.11,.732,.807,.22,0x42435a],[.265,.75,.76,.14,0xb6b0a7],[.46,.581,.69,.32,0x626678],[.652,.718,.728,.12,navy],[.74,.703,.71,.068,gold],[.945,.461,.46,.39,hue]]){
 cyl(base,c,0,y,0,r,d,h,c===gold?metal:stone,8).rotation.y=PI/8
 }
 for(let i=0;i<8;i++){
 let s=sin(i*PI/4),k=cos(i*PI/4)
 cyl(base,navy,s*.505,.99,k*.505,.057,.065,.492)
 cyl(base,gold,s*.505,.819,k*.505,.067,.067,.074,metal)
 box(base,color,s*.439,.987,k*.439,.206,.232,.063,lit).rotation.y=i*PI/4
 box(base,gold,s*.588,.487,k*.588,.139,.166,.074,metal).rotation.set(0,i*PI/4,.785)
 }
 for(let j=0;j<4;j++){
 let roof=group(base);roof.rotation.y=j*PI/2
 for(let k=-8;k<=8;k+=compact?2:1){
 let v=k/8,x=v*.726,y=.165*pow(abs(v),3)
 line(roof,abs(k)===8?gold:(compact?k/2:k)%2?hue:C(hue).multiplyScalar(.47),[[x*.213,1.63,.151],[x*.565,1.33+y*.27,.397],[x,1.191+y,.732]],abs(k)===8?.047:compact?.102:.064,abs(k)===8?metal:stone,compact?4:6)
 }
 line(roof,gold,[-1,-.65,0,.65,1].map(f=>[.733*f,1.145+.171*pow(abs(f),3),.749]),.042,metal)
 ball(roof,gold,.735,1.394,.741,.061,.132,.061,metal);ball(roof,0xff7526,.654,.938,.593,.079,.139,.079,lit);cyl(roof,gold,.654,1.144,.593,.014,.014,.252,metal);batch(roof)
 }
 cyl(base,gold,0,1.637,0,.185,.25,.081,metal)
 let core=group(a,0,1.976,0)
 mesh(core,new T.OctahedronGeometry(.221),color,0,0,0,lit).scale.y=1.44
 tor(core,gold,0,0,0,.315,.021).rotation.y=.63
 if(big)tor(core,gold,0,0,0,.415,.013).rotation.x=.64
 glow(core,color,0,0,0,1.65,.94);ball(core,0xffffff,0,0,.03,.095,.189,.104,lit)
 batch(core);batch(base);base.rotation.y=.29;shade(a,0,0,3.54,2.87,.97)
 return {a,core}
}
export function garden(scene,compact=false){
 let p=group(scene),water=river(p),m=meadow(compact)
 for(let s of [-1,1]){
 let g=new T.PlaneGeometry(9.4,15.36),u=g.attributes.uv
 for(let i=0;i<u.count;i++)u.setX(i,(u.getX(i)*9.4+(s===1?11.08:0))/20.48)
 let o=new T.Mesh(g,m);o.rotation.x=-PI/2;o.position.x=5.54*s;p.add(o);o.receiveShadow=true
 let edge=group(p)
 for(let j=0;j<92;j++){
 let z=R(-8,8)
 mesh(edge,new T.DodecahedronGeometry(R(.075,.243),0),pick([0x3f5159,0x758674,0x395661]),R(.845,.945)*s,-.039,z).scale.y=.69
 }
 for(let z of [-5.64,4.87]){
 for(let x=1;x<10;x+=.74){
 box(edge,wood,x*s,.286,z,.105,.69,.105);box(edge,gold,x*s,.652,z,.138,.079,.138,metal)
 }
 for(let h of [.178,.49,.575])box(edge,h===.575?navy:wood,5.51*s,h,z,9.174,.077,.081)
 }
 for(let [x,z,r] of [[9.33,-4.88,1.18],[6.89,-6.32,1.06],[2.98,-6.26,1.03],[9.54,6.1,1.03],[6.783,7.36,1.13],[2.31,8.48,1.18]])tree(p,x*s,z,r,compact)
 for(let [x,z] of [[1.21,-4.67],[5.28,-5.27],[8.93,-3.39],[9.07,2.684],[5.48,4.44],[1.32,3.843]])lamp(p,s*x,z)
 for(let j=0;j<(compact?46:180);j++){
 let x=R(1.18,10),z=pick([-1,1])*R(4.88,7.8)
 let radius=R(.182,.686)
 mesh(edge,new T.DodecahedronGeometry(radius,1),pick([0x274448,0x273c51,0x417068,0x245d54]),x*s,R(-.141,.186),z)
 for(let k=0;k<6;k++){
 let g=pick([0x3c9859,0x66af56,0x307056,0x255554,0x507f37])
 let X=x*s+R(-.27,.27),Y=radius*.58+R(.012,.229),Z=z+R(-.35,.35)
 ball(edge,g,X,Y,Z,.193,.094,.093,stone,6).rotation.z=R(-1,1)
 if(k===1)ball(edge,pick([0xffc258,0xff6587,0xf2f9af]),X,Y+.07,Z,.076,.085,.077,lit,6)
 }
 }
 batch(edge)
 }
 lanes.forEach(z=>bridge(p,z))
 let pos=[],cs=[]
 for(let i=0;i<(compact?420:1090);i++){
 let x=R(-10,10),z=R(-6.3,5.5)
 if(abs(x)<.964||lanes.some(l=>abs(z-l)<.99)||abs(x)>7&&abs(z)<1.76)continue
 for(let j=0;j<9;j++){
 let a=R(0,TAU),u=x+R(-.128,.128),v=z+R(-.128,.128),h=R(.054,.167)
 pos.push(u-.024,0,v,u+.027,0,v,u+.103*cos(a),h,v+.067*sin(a))
 cs.push(.058,.142,.054,.107,.232,.07,.456,.672,.174)
 }}
 let g=geo(pos);g.setAttribute('color',new T.Float32BufferAttribute(cs,3));p.add(new T.Mesh(g,lit))
 let petals=new T.InstancedMesh(new T.CircleGeometry(.046,7),new T.MeshBasicMaterial({color:0xffb5c9,side:T.DoubleSide}),240),d=new T.Object3D()
 let seeds=Array.from({length:240},()=>[R(0,20),R(0,6),R(-8,6),R(.32,1.38)])
 p.add(petals)
 return time=>{water.value=time;seeds.forEach(([x,y,z,k],j)=>{
 d.position.set((x+time*.423*k)%20-10,6-(y+time*.339*k)%6,z+.55*sin(time+j));d.scale.set(k,.61*k,k);d.rotation.set(time*2.16+j,time*k,time+j);d.updateMatrix();petals.setMatrixAt(j,d.matrix)
 });petals.instanceMatrix.needsUpdate=true}
}

// An open three-way court. The roads, spawn circles and physical keeps
// all use the same positions as the simulation.
import {bases,zoneRadius} from './board.js'
export function court(scene,compact){
 const root=group(scene),stones=group(root)
 const ink=['#27ceff','#ff3f62','#ffc226']
 const ground=terrainCanvas(2048,1536,compact,(c,w,h)=>{
  c.translate(w/2,h/2);c.scale(100,100)
  const wash=c.createRadialGradient(0,0,.7,0,0,10)
  wash.addColorStop(0,'#a8dc59');wash.addColorStop(.64,'#56af73');wash.addColorStop(1,'#117379')
  c.fillStyle=wash;c.fillRect(-11,-8,22,16)
  for(let i=-13;i<13;i++)for(let j=-10;j<10;j++){
   c.fillStyle=(i+j)%2?'#ffff9a21':'#19686516';c.fillRect(i*.85,j*.85,.85,.85)
  }
  for(let i=0;i<27000;i++){
   c.fillStyle=pick(['#28434a23','#e4ffe444','#f4ac9244']);c.fillRect(R(-10,10),R(-7,7),R(.01,.08),R(.01,.045))
  }
  for(const [j,b] of bases.entries()){
   const t=bases[(j+1)%3]
   c.save();c.translate(b.x,b.z);c.rotate(Math.atan2(t.z-b.z,t.x-b.x))
   c.fillStyle='#695443';c.fillRect(0,-.59,7.4,1.18)
   for(let n=0;n<12;n++)for(const r of [-1,0,1]){
    c.fillStyle=pick(['#edc68e','#f2d394','#d9b477','#eabb83'])
    c.beginPath();paving(c,.62*n,.38*r-.18,.597,.36,.045);c.fill()
   }
   c.restore()
  }
  for(const [j,b] of bases.entries()){
   c.save();c.translate(b.x,b.z)
   for(const [r,color] of [[zoneRadius,ink[j]+'28'],[1.46,'#143347'],[1.39,ink[j]],[1.27,'#403856'],[1.18,'#e1cda0']]){
    c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=color;c.fill()
   }
   c.setLineDash([.2,.11]);c.lineWidth=.066;c.strokeStyle=ink[j]
   c.beginPath();c.arc(0,0,zoneRadius,0,TAU);c.stroke()
   c.restore()
  }
  c.translate(0,.54)
  for(const r of [1.01,.92,.75]){
   c.strokeStyle='#fff0af';c.lineWidth=.036;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()
  }
  for(let n=0;n<3;n++){
   c.beginPath();c.moveTo(0,-.81);c.lineTo(.22,-.16);c.lineTo(0,0);c.lineTo(-.22,-.16);c.closePath()
   c.fillStyle=ink[(n+2)%3];c.fill();c.stroke();c.rotate(TAU/3)
  }
 })
 const floor=new T.Mesh(new T.PlaneGeometry(20.48,15.36),new T.MeshStandardMaterial({map:ground,bumpMap:ground,bumpScale:.03}))
 floor.rotation.x=-PI/2;floor.receiveShadow=true;root.add(floor)
 for(const s of [-1,1]){
  for(let i=-6;i<=6;i++){
   box(stones,0x645e79,7.66*s,.09,i*.83,.63,.38,.79,stone,.075)
   if(i%3===0)tree(root,8.85*s,i*.83,.81,compact)
  }
  for(let j=-10;j<=10;j++){
   box(stones,0x756780,.74*j,.084,s*5.45,.7,.33,.6,stone,.058)
   if(j%3===1||j%3===-1)tree(root,.87*j,s*6.35,.76,compact)
  }
 }
 batch(stones)
 const buildings=bases.map(b=>tower(root,b.side,b.x,b.z,true,compact))
 return {root,buildings,update(){}}
}
