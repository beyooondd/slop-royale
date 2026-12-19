import {whiner} from './whiner.js'
import {streetPair} from './street-pair.js'
import {barista,fallen} from './celestials.js'
import {goyardik} from './goyardik.js'
import {rocketModel} from "./rocket.js"
import {relic,trunk,eclipse,skeleton} from './relics.js'
import {messenger} from './messenger.js'
import {slop} from './slop.js'
import {wolf,goose,capybara} from './mascots.js'
import {menagerie} from './menagerie.js'
import {PI,TAU,sin,cos,abs,max,C,V,group,stone,metal,silk,skin,lit,mesh,ball,box,cyl,tor,rod,line,geo,shape,batch,glow} from './mesh.js'
const gold=0xffbd54,white=0xece7e6,night=0x1b1933,ink=0x180f22,flesh=0xffc19b
import {roster} from './tactics.js'
import {streetModel} from './street.js'
export {roster}
import {ignis,rafik} from './legends.js'
import {textureHero} from './textile.js'
import * as T from 'three'
import {sentinel,sweep} from './armor.js'
import {canvas,clamp} from './mesh.js'
const {sqrt,exp,pow}=Math
function faceMap(i){
return canvas(1024,1024,c=>{
 c.scale(1.024,1.024)
 c.fillStyle='#ffcfad';c.fillRect(0,0,1000,1000)
 function fill(path,col){c.fillStyle=col;c.fill(new Path2D(path))}
 function wash(x,y,w,h,clr){
 c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,clr);g.addColorStop(1,'#e4474800');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 wash(500,249,560,342,'#b85c50ab')
 wash(500,707,52,29,'#c8574185')
 fill('M500 624 L516 708 489 720 505 706Z','#bc5d47a8')
 fill('M484 686 Q488 683 497 685 L491 693Z','#fff1d3')
 wash(501,814,76,19,'#cd694160')
 fill('M420 802 Q467 788 503 790 Q553 791 576 801 Q536 796 502 797 Q462 795 420 802','#6e2d38')
 fill('M472 816 Q493 820 529 815 Q500 828 472 816','#ffe6d4')
 for(let s of [1,-1]){
 c.save();if(s<0){c.translate(1000,0);c.scale(-1,1)}
 wash(739,646,159,61,i%2?'#f5696b8f':'#e2595055')
 wash(675,516,139,84,'#bd59469c')
 c.translate(677,563);c.scale(1,i%2?1.03:.78);c.translate(-677,-563)
 fill('M552 561 Q658 487 778 496 Q754 480 701 479 Q628 484 552 561','#a7514966')
 const eye='M565 575 Q660 495 784 512 Q790 622 689 631 Q606 630 565 575'
 c.save();c.clip(new Path2D(eye));c.fillStyle='#fff7e7';c.fillRect(536,480,266,183)
 let iris=c.createLinearGradient(0,499,0,633)
 iris.addColorStop(0,'#1c1022');iris.addColorStop(.4,'#'+C(roster[i].eye).multiplyScalar(.49).getHexString());iris.addColorStop(.84,'#'+C(roster[i].eye).getHexString());iris.addColorStop(1,['#ffa866','#ffe882','#ffdb62','#92ffdd'][i]||'#ffcb79')
 function disc(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()}
 disc(669,558,67,86,'#291129');disc(669,558,61,79,iris)
 disc(667,551,23,51,'#230f20')
 fill('M612 564 Q657 480 732 555 L727 484 601 488Z','#230f2199')
 fill('M553 600 Q619 507 796 547 L790 480 554 480Z','#49234555')
 disc(644,535,13,16,'white');disc(707,599,7,9,'white');disc(653,603,4,7,'#ffe996')
 c.restore()
 fill('M556 586 Q597 508 736 500 Q774 497 805 476 L787 505 812 502 Q770 522 779 560 L765 528 Q640 510 556 586','#201628')
 if(i%2)fill('M757 515 L821 487 783 527 803 521 778 540','#261731')
 fill('M757 598 Q722 652 636 626 Q710 644 757 598','#723139')
 c.restore()
 c.save();if(s<0){c.translate(1000,0);c.scale(-1,1)}
 fill(i%2?'M541 483 Q698 389 806 433 Q682 410 554 495Z':'M530 461 Q542 493 565 490 Q721 405 823 440 Q747 385 556 470Z','#312032')
 c.restore()
 }
 if(i===1)fill('M500 371 L514 416 500 456 486 416Z','#c31636')
})
}
function interp(rows,y){
 let j=0;while(j<rows.length-2&&rows[j+1][0]<y)j++
 let a=rows[j],b=rows[j+1],f=clamp((y-a[0])/(b[0]-a[0]))
 return [1,2,3,4,5].map(k=>(1-f)*(a[k]||0)+f*(b[k]||0))
}
function headMesh(p,i){
 const points=[],indices=[],uv=[],n=88
 const rows=[[-.5,.016,.026,0,.253],[-.473,.094,.084,0,.198],[-.42,.175,.164,0,.149],[-.316,.274,.251,0,.097],[-.212,.346,.34,0,.039],[-.12,.382,.398,0,.006],[.046,.403,.426],[.184,.399,.421],[.31,.353,.36],[.431,.294,.284],[.5,.149,.153],[.54,.005,.01]]
 for(let j=0;j<=66;j++){
 let y=j/66*1.04-.5,[w,d,,z]=interp(rows,y)
 for(let k=0;k<=n;k++){
 let a=k/n*TAU-PI,x=sin(a)*w,v=cos(a),off=z+d*v
 if(v>0){
 const hill=(X,Y,b,h)=>exp(-((abs(x)-X)**2/(b*b)+(y-Y)**2/(h*h)))
 off+=v*(.079*hill(0,-.191,.046,.054)+.058*hill(0,-.112,.043,.106)+.021*hill(.216,-.151,.12,.086)-.016*hill(.173,-.053,.11,.064)+.011*hill(0,-.298,.121,.078)+.04*hill(.237,-.043,.18,.224))
 }
 let l=points.length/3;points.push(x,y,off);uv.push(v>.17?.5+x:.02,.5+y)
 if(k&&j)indices.push(l-n-2,l-n-1,l,l-n-2,l,l-1)
 }}
 let g=geo(points,indices);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 let mat=new T.MeshStandardMaterial({map:faceMap(i),roughness:.87,emissive:0x401c1f,emissiveIntensity:.6})
 let o=new T.Mesh(g,mat);p.add(o);o.castShadow=true
 for(let s of [-1,1]){
 ball(p,flesh,s*.389,-.129,.032,.069,.119,.07,skin,22)
 ball(p,0xd37f65,s*.415,-.131,.079,.033,.076,.026,skin)
 if(i&&i!==6&&i!==38&&i!==42){ball(p,gold,s*.427,-.205,.078,.031,.034,.032,metal);rod(p,roster[i].tone,[s*.428,-.22,.075],[s*.448,-.438,.074],.023,.008,lit)}
 }
}
// Swept sections with a central crease and a fine dark edge
function lock(p,c,path,width,normal,mat=silk){
 let curve=new T.CatmullRomCurve3(path.map(q=>V(...q))),pos=[],ix=[],N=V(...normal)
 for(let j=0;j<=12;j++){
 let u=j/12,t=curve.getTangent(u),v=curve.getPoint(u),side=t.clone().cross(N).normalize(),up=side.clone().cross(t)
 let w=width*(.036+.964*pow(1-u,.69)*(.75+.57*sin(PI*u)))
 for(let k=0;k<8;k++){
 let a=k*PI/4,b=v.clone().addScaledVector(side,w*sin(a)).addScaledVector(up,w*cos(a)*(k===0?.37:.265))
 pos.push(...b.toArray())
 let l=j*8+k,r=j*8+(k+1)%8
 if(j)ix.push(l-8,l,r,r,r-8,l-8)
 }}
 mesh(p,geo(pos,ix),c,0,0,0,mat)
}
function hair(p,i){
 let base=C(roster[i].hair),hi=base.clone().lerp(C(i===1?0xffcdf2:0xb39dd9),i===1?.26:.045)
 ball(p,base,0,.204,-.045,.463,.399,.482,silk,36)
 ball(p,base,0,-.011,-.196,.422,.419,.34,silk,28)
 for(let j=0;j<39;j++){
 let a=1.02+j*(TAU-2.04)/38,s=sin(a),f=cos(a),off=.083*sin(j*4),col=j%4?base:hi
 let end=i===2?-.23:-.391
 lock(p,col,[[.068,.546,-.057],[s*.338,.431,f*.352],[s*.466,.129,f*.494],[s*(.473+off),end+.103*cos(j*7),f*.532-.106]],.112,[s,0,f])
 lock(p,j%3?base:hi,[[.072,.583,-.012],[s*.324,.506,f*.34],[s*.457,.319,f*.47],[s*(.53+off),.047+off,f*.567-.061]],.093,[s,0,f])
 }
 for(let s of [-1,1]){
 for(let k=0;k<4;k++){
 let d=k*.046
 lock(p,k%2?base:hi,[[.058,.579,.071],[s*(.218+d),.425,.33-d],[s*(.321+d),.096,.338-d],[s*(.349+d),-.28+d*1.22,.238-d]],.081,[s*.63,0,1])
 }
 }
 let bangs=[[-.485,.064,.276],[-.311,-.045,.378],[-.208,.028,.436],[-.098,-.091,.461],[-.045,.036,.461],[.093,-.126,.467],[.207,.017,.456],[.324,-.076,.371],[.443,.019,.255]]
 bangs.forEach(([x,y,z],k)=>{
 const root=i===50?.226:i===2?-.032:.105,side=x<root?-1:1,mid=x*.74+side*.048
 let f=i===2?.114:i===50?.107:0
 lock(p,k%3?base:hi,[[root,.59,.049],[root*.54+x*.52,.466,.333-abs(x)*.22],[mid,.231+f*.42,.495-abs(mid)**2*.69],[x,y+f,z]],.114+.019*sin(k*7),[x,0,1])
 lock(p,k%2?base:hi,[[root,.588,.088],[root*.42+x*.59,.462,.346-abs(x)*.23],[mid+.026,.274,.511-abs(mid)**2*.67],[x+.065,y+.062+f,z-.008]],.047,[x,0,1])
 })
 for(let s of [-1,1])for(let k=0;k<4;k++)lock(p,k%2?hi:base,[[.081,.579,-.106],[s*.214,.561,.124],[s*.42,.332+k*.042,.173-k*.098],[s*(.609-.036*k),.246+k*.067,.076-k*.077]],.051,[0,1,.4])
 if(!i)lock(p,base,[[.127,.534,0],[.197,.672,.003],[.144,.767,.01],[-.02,.771,.01]],.032,[0,0,1])
 if(i===1||i===2)for(let s of [-1,1]){
 if(i===1){
 lock(p,base,[[.257*s,.289,-.09],[.344*s,.532,-.109],[.508*s,.831,-.102]],.169,[0,0,1])
 lock(p,0xe9859b,[[.304*s,.419,-.013],[.365*s,.562,-.035],[.488*s,.777,-.08]],.09,[0,0,1])
 }else lock(p,gold,[[.304*s,.16,.406],[.417*s,.321,.32],[.509*s,.62,.19]],.093,[s,0,1],metal)
 }
 if(i===50){
  const pin=group(p,-.321,.203,.433)
  pin.rotation.y=-.66
  for(const angle of [-.54,1.03])box(pin,0xff77bc,0,0,0,.067,.265,.051,lit,.017).rotation.z=angle
  ball(pin,0xffdeef,0,0,.019,.032,.032,.018,lit);batch(pin,false)
 }
 if(i===3||i===1)for(let k=0;k<3;k++){
 const x=.442-.063*k,y=.162+k*.134,z=.167+k*.061
 for(let j=0;j<6;j++)ball(p,i===1?0xe53258:white,x+.051*sin(j*PI/3),y+.051*cos(j*PI/3),z,.039,.043,.024,silk)
 ball(p,gold,x,y,z+.027,.033,.035,.021,metal)
 }
 batch(p)
}
function curls(p,blond){
 const shades=blond?[0x995118,0xf4b94f,0xe68c22,0xffcf6a]:[0x19141e,0x231920,0x2d1f24,0x382632]
 ball(p,shades[0],0,.302,-.035,.492,.303,.485,silk,28)
 ball(p,shades[1],0,.085,-.219,.413,.363,.291,silk,26)
 // Each curl bends around its local tangent and tapers toward the temple.
 for(let row=0;row<4;row++){
  const n=[19,18,14,8][row],r=[.422,.426,.319,.165][row]
  for(let k=0;k<n;k++){
   const a=TAU*(k+.41*row)/n,s=sin(a),f=cos(a),phase=k*2.39+row
   const y=[.01+.238*f,.349,.463,.529][row]+.038*sin(phase*4)
   const z=f*r-.011+(f>.6&&row===0?.045:0)
   const curl=.075+.019*sin(phase)
   const path=[]
   for(let j=0;j<=12;j++){
    const u=j/12,t=u*TAU*1.32+phase,dx=curl*cos(t),dy=curl*sin(t),d=.105*u-.054
    path.push([s*(r+d)+dx*f+.027*sin(phase),y+dy+.058-.107*u,z+f*d-dx*s+.018*sin(t*2)])
   }
   line(p,shades[(k+row)%4],path,.056+.009*cos(phase),silk,18)
  }
 }
 batch(p)
}
function romanHead(p){
 const black=0x181521,frame=0xeed6aa
 ball(p,black,0,.261,-.044,.477,.393,.486,silk,28)
 ball(p,black,0,.04,-.21,.447,.441,.362,silk,26)
 // Curled locks in staggered tiers with lifted tips.
 for(let i=0;i<36;i++){
  const a=i*2.4,s=sin(a),f=cos(a),top=i%2,side=.06*sin(i*7.6)
  const low=.03-.35*(1-top)+.11*sin(i*3.6)
  if(f>.59)continue
  lock(p,i%4?black:0x282133,[[.06,.63,-.04],[s*.33,.56,f*.34],[s*.468+side,.31,f*.47],[s*.45-side,.14+low*.37,f*.477],[s*(.554+side),low+.1,f*.534],[s*.46,low,f*.45]],.148,[s,.2,f])
 }
 for(let i=0;i<16;i++){
  const x=(i-7.5)*.057,s=x>0?1:-1,z=.528-x*x*.92,off=.045*sin(i*5.2)
  lock(p,i%3?black:0x30293b,[[x*.11,.601,0],[x*.63+s*.071,.59+off,.222],[x+off,.469+off,z-.03],[x-.072*s,.281+off,z],[x+.038*s,.147+off,z+.008],[x+.114*s,.191+off,z-.03]],.091+.014*sin(i),[x,0,1])
 }
 for(let s of [-1,1]){
  const x=.208*s
  ball(p,0x0d1020,x,-.046,.452,.181,.17,.036,metal,32)
  tor(p,frame,x,-.046,.454,.177,.012,metal,48)
  line(p,frame,[[.382*s,-.02,.459],[.437*s,-.025,.365],[.437*s,-.058,.061]],.011,metal)
  box(p,frame,.398*s,-.03,.451,.05,.024,.021,metal,.005)
  line(p,0x9ca5c2,[[x-.123,.013,.479],[x-.091,.056,.478],[x-.034,.094,.474]],.006,lit)
  line(p,0x52506a,[[x+.022,-.184,.472],[x+.088,-.134,.481],[x+.126,-.094,.476]],.007,silk)
 }
 line(p,frame,[[-.045,-.012,.471],[0,.004,.473],[.045,-.012,.471]],.012,metal)
 batch(p)
}
function watch(p,x,y,z,r){
 const bronze=0xf2bc68
 ball(p,0x171728,x,y,z,r,r,.039,metal,24)
 tor(p,bronze,x,y,z+.046,r,.019,metal)
 for(let j=0;j<12;j++){
  const a=j*PI/6
  box(p,j%3?bronze:0xfff9d4,x+r*.81*sin(a),y+r*.81*cos(a),z+.054,.012,r*(j%3?.14:.24),.012,lit).rotation.z=-a
 }
 for(let a of [-1,.68])rod(p,0xffe189,[x,y,z+.06],[x+sin(a)*r*.69,y+cos(a)*r*.69,z+.06],.014,.005,lit)
}
function romanCoat(b,dark=false){
 const coat=0x151625,trim=0x383749
 fabric(b,0x101324,[[-.21,.57,.372],[-.045,.56,.349],[.71,.56,.318],[1.33,.65,.274],[1.48,.29,.165]],.03)
 ball(b,coat,0,1.42,-.238,.712,.349,.374,silk,26)
 fabric(b,dark?0x0b0a15:0xfff9ef,[[-.15,.294,.13,0,.28],[.28,.306,.131,0,.246],[1.1,.358,.16,0,.23],[1.39,.36,.117,0,.165],[1.568,.201,.102,0,.129]],.016)
 for(let s of [-1,1]){
  let rows=[]
  for(let i=0;i<5;i++){
   let y=i*.317-.246,off=.339+.019*i
   rows.push([y,.208,.411,off*s,-.031],[y+.123,.257,.447,off*s,-.022],[y+.269,.246,.433,off*s,-.029])
  }
  rows.push([1.345,.26,.37,s*.39,-.017],[1.53,.174,.315,s*.334,-.049],[1.684,.106,.244,s*.317,-.111])
  fabric(b,coat,rows,.022)
  line(b,trim,[[.106*s,-.22,.357],[.174*s,.73,.392],[.242*s,1.265,.332],[.38*s,1.567,.134]],.031,silk)
  line(b,0xa39ba5,[[.095*s,-.22,.37],[.169*s,.73,.414],[.231*s,1.265,.352],[.36*s,1.567,.152]],.008,metal)
  if(!dark)lock(b,0xfffdf5,[[s*.127,1.557,.175],[s*.171,1.412,.296],[s*.126,1.22,.421]],.11,[0,0,1])
  line(b,0x060915,[[s*.283,.077,.41],[s*.457,.37,.398],[s*.527,.514,.347]],.025,silk)
  for(let k=0;k<4;k++)ball(b,0xa59c92,s*(.149+.018*k),.16+k*.29,.423,.017,.017,.011,metal)
 }
 if(dark){
  for(const s of [-1,1]){
   line(b,0x302d46,[[s*.21,1.44,.274],[s*.165,1.37,.342],[0,1.314,.391]],.026,silk)
   line(b,0x8556bd,[[s*.14,.12,.408],[s*.196,.84,.404],[s*.241,1.241,.35]],.008,lit)
  }
  for(const r of [.085,.046])box(b,r>.05?0x755392:0xd9aeff,.383,1.025,.437,r,r,.021,lit,.006).rotation.z=PI/4
  batch(b);return
 }
 for(let j=0;j<3;j++)ball(b,0xc9ccd9,0,1.314-.128*j,.391,.023,.023,.015,metal)
 line(b,gold,[[-.25,1.46,.242],[-.112,.99,.428],[.012,.855,.435],[.14,1.02,.429],[.235,1.455,.222]],.01,metal)
 watch(b,.012,.779,.439,.104)
 batch(b)
}

export function portrait(i){let p=group();headMesh(p,i);if(i===38||i===42)curls(p,i===42);else if(i===6)romanHead(p);else hair(p,i);return p}
function blade(p,i,h){
 if(i===0||i===2){
 for(let j of [-1,1])sweep(p,gold,[[0,.184,0],[.151*j,.227,0],[.173*j,.358,0]],[.024,.018,.001])
 tor(p,gold,0,-.214,0,.052,.014)
 line(p,0xc62038,[[0,-.243,0],[.078,-.342,-.04],[.076,-.459,-.067]],.014,silk)
 const w=i===2?.117:.056
 cyl(p,night,0,.02,0,.035,.034,.42,silk)
 for(let j=0;j<7;j++)tor(p,gold,0,-.14+.049*j,0,.034,.005).rotation.x=PI/2
 ball(p,gold,0,.199,0,w*1.93,.038,.071,metal)
 shape(p,0xe9f9ff,[[.216,w,.026],[1.11,w*.88,.02,.064],[1.37,.001,.001,.13]],metal,6)
 line(p,h.tone,[[0,.221,.024],[.027,.834,.024],[.128,1.35,0]],.011,lit)
 line(p,h.tone,[[0,.221,-.024],[.027,.834,-.024],[.128,1.35,0]],.011,lit)
 }else if(i===1){
 cyl(p,gold,0,.086,0,.022,.025,1.14,metal)
 tor(p,gold,0,.745,0,.175,.023)
 for(let k=0;k<8;k++)box(p,gold,.17*sin(k*PI/4),.745+.17*cos(k*PI/4),0,.05,.083,.05,metal).rotation.z=-k*PI/4;ball(p,h.tone,0,.745,0,.088,.128,.088,lit);glow(p,h.tone,0,.745,0,.74)
 }else{
 for(let s of [-1,1]){
 sweep(p,0x106758,[[0,0,0],[0,s*.381,.034],[0,s*.616,-.169],[0,s*.937,-.183]],[.031,.076,.044,.001])
 sweep(p,gold,[[0,s*.141,.079],[0,s*.361,.123],[0,s*.511,.049],[0,s*.68,.112]],[.026,.041,.016,.001])
 for(let k=0;k<4;k++)sweep(p,k%2?gold:0x1ccfa3,[[0,s*(.291+.068*k),.044],[0,s*(.41+.082*k),.16],[0,s*(.49+.081*k),.236-.035*k]],[.036,.029,.001])
 line(p,gold,[[0,0,0],[0,s*.24,.062],[0,s*.49,-.05],[0,s*.71,-.28]],.027,metal)
 line(p,h.tone,[[0,0,.019],[0,s*.32,.076],[0,s*.62,-.159]],.012,lit)
 rod(p,white,[0,0,-.314],[0,s*.71,-.28],.004,.003,lit)
 }
 }
 batch(p)
}
function fabric(p,c,rows,amount=.05,mat=silk){
 let pos=[],ix=[],n=36
 for(let j=0;j<=32;j++){
 let y=rows[0][0]+j/32*(rows.at(-1)[0]-rows[0][0])
 let [w,d,x,z]=interp(rows,y)
 for(let k=0;k<n;k++){
 let a=k*TAU/n,f=1+amount*(.47*sin(a*7+y*6)+.25*sin(a*11-y*2)+.18*cos(a*3+26*y)+.45*sin(y*13+3*cos(a*2)))
 let l=j*n+k,r=j*n+(k+1)%n
 pos.push(x+w*f*sin(a),y,z+d*f*cos(a));if(j)ix.push(l-n,r-n,l,l,r-n,r)
 }}
 mesh(p,geo(pos,ix),c,0,0,0,mat)
}
function outfit(b,i,h){
 if(i===42){
  shape(b,flesh,[[1.32,.22,.21],[1.84,.184,.174]],skin)
  fabric(b,h.robe,[[-.27,.53,.36],[-.18,.565,.37],[.08,.51,.32],[.55,.47,.33],[1.14,.6,.38],[1.38,.61,.33],[1.56,.29,.238]],.059)
  cyl(b,0x699408,0,1.56,0,.248,.313,.08,silk)
  for(const s of [-1,1])box(b,0x1b2b18,s*.06,1+s*.13,.39,.12,.328,.035,silk,.01).rotation.z=-.49
  batch(b);return
 }
 if(i===6||i===38){shape(b,flesh,[[1.32,.22,.21],[1.84,.184,.174]],skin);romanCoat(b,i===38);return}
 const blue=0x242f6a,coat=i?h.robe:blue,body=i===1?white:coat,trim=i?gold:0xe6ebff
 const w=i===2?1.18:i?.88:1
 shape(b,flesh,[[1.31,.345,.24],[1.52,.184,.174],[1.867,.171,.171],[1.984,.241,.205]],skin)
 fabric(b,i?body:0xfaf5e9,[[-.16,.476*w,.318],[.04,.49*w,.335],[.13,.463*w,.307],[.32,.419*w,.283],[.582,.416*w,.277],[.947,.494*w,.299],[1.156,.548*w,.331],[1.36,.588*w,.261],[1.458,.49*w,.191],[1.559,.178,.161]],.045)
 if(!i){
 // open tracksuit, piping, yoke and ribbed hem
 for(let s of [-1,1]){
 const rows=[[-.234,.252,.367,.312*s,-.056],[-.103,.258,.372,.315*s,-.031],[.061,.274,.388,.303*s,-.034],[.347,.231,.341,.293*s,-.019],[.821,.216,.32,.333*s,-.009],[1.128,.221,.324,.373*s,.002],[1.388,.232,.264,.378*s,-.014],[1.486,.147,.207,.308*s,-.023],[1.697,.057,.18,.244*s,-.04]]
 fabric(b,blue,rows,.058)
 fabric(b,0x151f49,[[-.263,.255,.368,.312*s,-.054],[-.163,.262,.376,.312*s,-.043]],.011)
 line(b,0xaab4d6,[[s*.113,-.24,.216],[s*.105,.086,.251],[s*.155,.731,.221],[s*.21,1.126,.238],[s*.247,1.445,.171],[s*.218,1.68,.112]],.012,metal)
 for(let k of [-1,1])line(b,trim,[[s*.284,1.509,.106+k*.051],[s*.49,1.468,.104+k*.049],[s*.625,1.383,.091+k*.042]],.019,silk)
 line(b,0x111932,[[s*.322,.083,.349],[s*.393,.226,.312],[s*.493,.423,.204]],.015,silk)
 lock(b,white,[[s*.121,1.552,.119],[s*.193,1.426,.182],[s*.153,1.234,.339]],.092,[0,0,1])
 }
 for(let y of [.68,.903,1.133])ball(b,0xbcc5df,0,y,.334,.019,.019,.014,metal)
 for(let s of [-1,1]){
 sweep(b,0x151938,[[s*.146,1.682,.076],[s*.296,1.668,-.116],[s*.167,1.63,-.261],[0,1.612,-.273]],[.033,.099,.094,.084],silk)
 line(b,0xe6e1d5,[[s*.296,1.529,.103],[s*.238,1.446,.204],[s*.158,1.26,.327]],.017,silk)
 }
 line(b,white,[[.307,1.068,.339],[.406,1.068,.345],[.361,.992,.357],[.307,1.068,.339]],.011,silk)
 box(b,blue,0,.62,-.247,.594,1.65,.18,silk,.082)
 }else{
 fabric(b,coat,[[-.676,.812,.569,0,-.009],[-.55,.738,.532,0,-.008],[-.03,.555,.389],[.319,.398,.304]],.042)
 for(let k=0;k<2;k++){
 let a=.071*k
 fabric(b,k?night:gold,[[-.682+a,.829-a*.59,.581-a*.3,0,-.009],[-.644+a,.809-a*.59,.577-a*.3,0,-.009]],.062,k?silk:metal)
 }
 for(let s of [-1,1]){
 if(i!==2)for(let k=0;k<2;k++)line(b,k?gold:night,[[s*.185,1.548,.137],[s*.213,1.345,.268],[s*.037,1.068,.353+k*.046],[-s*.293,.59,.249+k*.028]],k?.017:.057,k?metal:silk)
 line(b,gold,[[s*.097,.289,.342],[s*.179,-.05,.418],[s*.34,-.635,.529]],.017,metal)
 for(let j=0;j<4;j++)box(b,gold,s*(.092+.021*j),.353-.17*j,.348+.036*j,.062,.062,.042,metal).rotation.z=PI/4
 }
 shape(b,night,[[.073,.519,.38],[.31,.473,.353],[.534,.452,.339]],silk)
 for(let k=0;k<3;k++)shape(b,gold,[[.082+k*.2,.531-k*.033,.388-k*.018],[.107+k*.2,.529-k*.033,.387-k*.018]],metal)
 tor(b,gold,0,.29,.383,.119,.022)
 box(b,h.tone,0,.29,.392,.126,.126,.052,lit).rotation.z=PI/4
 if(i===1||i===3){
 for(let s of [-1,1]){
 for(let j=0;j<3;j++){
 let x=s*(.316+.128*j),y=-.393-.036*j,z=.409-.042*j
 for(let k=0;k<5;k++)ball(b,i===1?white:0xbdfdc6,x+.048*cos(k*TAU/5),y+.052*sin(k*TAU/5),z,.039,.037,.021,silk,9)
 ball(b,gold,x,y,z+.024,.036,.035,.01,metal,9)
 }
 }
 tor(b,gold,0,1.196,.364,.103,.015)
 box(b,h.tone,0,1.196,.378,.111,.111,.048,lit).rotation.z=.785
 }
 for(let s of [-1,1]){
 for(let j=0;j<4;j++)line(b,j%2?gold:coat,[[s*.116,.306,.396],[s*(.211+.036*j),.212,.372],[s*(.309+.022*j),.273,.308],[s*.414,.346,.225]],.014,metal)
 }
 if(i===2)for(let k=0;k<5;k++){
 const w=.95+k*.047
 box(b,k%2?0x351b37:night,0,.601+k*.162,.249,w,.194,.232,metal,.046)
 box(b,gold,0,.544+k*.162,.366,w,.019,.012,metal)
 for(let s of [-1,1])ball(b,gold,s*(w*.5-.093),.596+k*.162,.372,.031,.031,.014,metal)
 }
 }
 batch(b)
}
function limb(b,i,s,h,arms,legs){
 const roman=i===6||i===38||i===42
 let hue=i===1?white:h.robe,trim=i?gold:white
 let leg=group(b,s*.239,0,0),knee=group(leg,0,-1.509,.092)
 legs.push([leg,knee])
 const pants=roman?0x191b26:!i?0x202442:0x241e36
 fabric(leg,pants,[[-1.631,.181,.18,0,.085],[-1.436,.195,.214,0,.092],[-1.297,.214,.23,0,.074],[-.986,i&&!roman?.19:.212,i&&!roman?.17:.226,0,.05],[-.442,i&&!roman?.17:.263,i&&!roman?.137:.295],[-.201,i&&!roman?.131:.273,i&&!roman?.11:.297],[.006,i&&!roman?.13:.251,i&&!roman?.102:.274]],.081)
 ball(leg,pants,0,-1.499,.094,.192,.197,.191,silk)
 fabric(knee,i?0x211d38:pants,[[-1.483,.136,.152,0,-.145],[-1.312,.159,.178,0,-.134],[-1.194,.153,.161,0,-.129],[-.876,.173,.172,0,-.113],[-.533,.205,.211,0,-.077],[-.269,.174,.196,0,-.023],[.013,.177,.177]],.073)
 if(!i)line(leg,white,[[s*.254,-.194,-.012],[s*.253,-.617,.031],[s*.208,-1.137,.067],[s*.185,-1.509,.086]],.014,silk)
 shape(knee,trim,[[-1.376,.174,.189,0,-.147],[-1.314,.167,.187,0,-.137]],silk)
 const shoe=group(knee,0,-1.515,-.111);shoe.rotation.y=s*.164
 shape(shoe,night,[[-.116,.177,.33,0,.118],[-.027,.179,.34,0,.109],[.051,.169,.316,0,.099],[.113,.154,.181],[.205,.134,.165]],silk)
 shape(shoe,i&&!roman?0x493447:0xe1ecff,[[-.174,.181,.336,0,.121],[-.141,.186,.347,0,.117],[-.089,.179,.34,0,.122]],silk)
 for(let j=0;j<4;j++)rod(shoe,trim,[-.094,.069+j*.018,.313-j*.046],[.094,.069+j*.018,.297-j*.046],.013,.013,silk)
 if(i&&!roman){
 shape(knee,night,[[-1.42,.156,.186,0,-.143],[-1.016,.179,.203,0,-.131],[-.659,.211,.234,0,-.089],[-.546,.217,.236,0,-.079]],silk)
 for(let j=0;j<2;j++)shape(knee,gold,[[-.69+j*.121,.221,.245,0,-.091],[-.661+j*.121,.223,.248,0,-.086]],metal)
 box(knee,gold,0,-.637,.168,.135,.135,.034,metal,.014).rotation.z=PI/4
 box(knee,h.tone,0,-.637,.189,.075,.075,.015,lit).rotation.z=PI/4
 }
 batch(shoe);batch(knee);batch(leg)
 const a=group(b,(i===2?.682:roman?.646:.564)*s,1.304,0),el=group(a,0,-.824,0)
 arms.push([a,el])
 ball(a,hue,0,-.037,0,.181,.191,.207,silk)
 fabric(a,hue,[[-.902,.163,.18],[-.718,.196,.181],[-.417,.181,.204],[-.162,.202,.215],[.03,.18,.19],[.128,.119,.128]],.061)
 ball(el,hue,0,-.023,0,.198,.232,.203,silk)
 fabric(el,hue,[[-.762,.106,.112],[-.668,.112,.119],[-.56,i?.123:.161,i?.132:.166],[-.46,i?.125:.168,i?.133:.173],[-.273,.169,.181],[-.035,.172,.181],[.046,.164,.179]],.085)
 if(!i){
 for(let k of [-1,1]){
 line(a,white,[[s*.04,.139,.081+k*.04],[s*.183,-.093,.059+k*.04],[s*.18,-.483,.033+k*.04],[s*.165,-.844,.019+k*.04]],.018,silk)
 line(el,white,[[s*.166,.029,.014+k*.04],[s*.186,-.234,.025+k*.04],[s*.17,-.483,.024+k*.04],[s*.127,-.648,.03+k*.04]],.017,silk)
 }
 }else if(roman){
 for(let j=0;j<3;j++){
  const y=-j*.282
  shape(a,hue,[[y-.298,.198,.192],[y-.213,.236,.241],[y-.095,.244,.248],[y,.202,.214]],silk)
 }
 for(let j=0;j<2;j++)ball(el,hue,0,-.196-.263*j,0,.208-j*.026,.249,.216-j*.021,silk,18)
 cyl(el,0x19192a,0,-.632,0,.166,.134,.173,silk)
 if(s>0&&i===6)watch(el,0,-.639,.158,.131)
 }else{
 shape(el,night,[[-.729,.126,.131],[-.317,.206,.21]],metal)
 for(let k=0;k<4;k++)cyl(el,gold,0,-.72+.122*k,0,.144+.023*k,.139+.023*k,.025,metal)
 if(i===3){
 for(let j=0;j<4;j++){
 let y=j*.107
 sweep(a,j%2?0x115e64:0x259c85,[[0,-.31+y,0],[s*.202,-.24+y,0],[s*(.55-.041*j),-.038+y,.011]],[.129,.151,.002])
 sweep(a,gold,[[.096*s,-.369+y,.14],[.223*s,-.275+y,.138],[s*(.55-.041*j),-.038+y,.011]],[.021,.013,.001])
 }
 }
 if(i===1){
 for(let k=0;k<3;k++)shape(a,k===1?gold:h.robe,[[-.58+.067*k,.21,.215],[-.512+.067*k,.21,.215]],k===1?metal:silk)
 }
 if(i===2)for(let k=0;k<3;k++){
 cyl(a,night,0,-k*.162,0,.246,.303,.21,metal,12)
 cyl(a,gold,0,-k*.162-.095,0,.301,.311,.027,metal,12)
 }
 }
 cyl(el,i?gold:night,0,-.708,0,.145,.12,.155,i?metal:silk)
 const hand=group(el,0,-.781,.011)
 ball(hand,flesh,0,-.113,.003,.088,.169,.122,skin)
 for(let k=0;k<4;k++){
 let z=k*.058-.084,tip=-.344+.027*abs(k-2)
 line(hand,flesh,[[0,-.174,z],[.011*s,-.269,z],[-.057*s,tip,z],[-.102*s,tip+.05,z]],.033,skin,6)
 }
 line(hand,flesh,[[-.033*s,-.081,.075],[-.091*s,-.171,.126],[-.101*s,-.238,.073]],.045,skin,8)
 batch(hand)
 if(s<0&&!roman){
 const weapon=group(hand,.053,-.23,0)
 weapon.scale.setScalar(i===2?2.45:2.04);weapon.rotation.x=i%2?.54:1.73;if(i===3)weapon.rotation.y=-.83;weapon.rotation.z=i%2?.4:.94
 blade(weapon,i,h)
 }
 batch(a);batch(el)
}
import {artes} from './artes.js'
export function hero(i){
 if(i===36)return trunk()
 if(i===47)return barista()
 if(i===48)return fallen()
 if(i===49)return goyardik()
 if(i===46)return rocketModel()
 if(i===44)return eclipse()
 if(i===45)return skeleton()
 if(i===34||i===35)return relic(i===35)
 if(i===33)return slop()
 if(i===38||i===42||i===50)return textureHero(buildHero(i))
 if(i===37)return messenger()
 if(i===39||i===40)return streetPair(i)
 if(i===41)return whiner()
 if(i===30)return artes()
 if(i===11)return wolf()
 if(i===13)return capybara()
 if(i===14)return goose()
 return i>=19?menagerie(i):i>=7?streetModel(i,roster[i]):textureHero(buildHero(i))}
function buildHero(i){
 if(i===4)return ignis()
 if(i===5)return rafik()
 if(i===2)return sentinel()
 const p=group(),b=group(p,0,3.126),head=portrait(i),h=roster[i],arms=[],legs=[],tails=[]
 head.position.set(0,2.202,.091);head.scale.setScalar(1.09);b.add(head)
 const uniform=i===50?0:i
 outfit(b,uniform,h)
 for(let s of [-1,1]){
 limb(b,uniform,s,h,arms,legs)
 if(i&&i!==6&&i!==38&&i!==42){
 let t=group(b,s*.169,2.468,-.191);tails.push(t)
 for(let j=0;j<15;j++){
 let a=j*.413,r=.207*cos(a),z=.144*sin(a)
 lock(t,C(h.hair).multiplyScalar(.77+.21*cos(j*2)),[[0,.047,-.021],[s*(.164+r),-.638,-.266+z],[s*(.281+r),-1.566,-.537+z],[s*(.511+r*2),-2.615+z*2+.346*cos(j),-.951-r]],.15,[r,0,1])
 }
 batch(t)
 }
 }
 if(i===1){
 for(let k=-3;k<=3;k++){
 const u=k/3,t=group(b,0,.196,-.237);tails.push(t)
 const path=[[0,0,0],[u*1.193,-.495,-.603],[u*2.087,.067+.45*(1-abs(u)),-1.03],[u*2.348,1.336-.795*abs(u),-1.534],[u*2.041,2.785-1.29*abs(u),-1.751],[u*2.349,3.407-1.439*abs(u),-1.534]]
 sweep(t,0xffe6e5,path,[.124,.227,.377,.416,.316,.003],silk)
 for(let j of [-1,1])sweep(t,0xffd0db,[path[2],path[3],[path[4][0]+j*.295,path[4][1]-.357,-1.552]],[.17,.302,.001],silk)
 batch(t)
 }
 }
 if(!i){
 const hand=arms[1][1]
 for(let j=0;j<3;j++){
 let f=group(hand,-.081,-1.286,.106);f.rotation.set(.85,1.22,.72*j)
 tor(f,j===2?0x4abaff:0x86fdff,0,0,0,.317+j*.065,.014,lit,48)
 for(let k=0;k<6;k++)box(f,0xacecff,.404*cos(k*PI/3),.404*sin(k*PI/3),0,.05,.05,.019,lit).rotation.z=k*PI/3
 batch(f)
 }
 glow(hand,0x149cff,-.071,-1.286,.105,2.1,1.03)
 }
 if(i===6){
 const disk=group(b,0,1.88,-.75)
 for(let r of [.917,1.047])tor(disk,gold,0,0,0,r,.014,metal,72)
 for(let k=0;k<48;k++){
  const a=k*TAU/48
  box(disk,k%4?gold:0xffe299,.989*sin(a),.989*cos(a),0,k%4?.013:.043,k%4?.063:.17,.022,k%4?metal:lit).rotation.z=-a
 }
 batch(disk,false)
 }
 const orb=i===38||i===42?group(arms[0][1],0,-1.47,.05):null
 if(orb){
  ball(orb,i===42?0x447500:0x070410,0,0,0,.224,.224,.224,lit,24)
  for(let j=0;j<3;j++){
   tor(orb,i===42?0xeaff70:j===0?0xf0cdff:0x9b35ff,0,0,0,.254+.046*j,.017,lit).rotation.set(.4+j,.8*j,.2)
   for(let k=0;k<4;k++){
    const a=TAU*k/4+j
    mesh(orb,new T.OctahedronGeometry(.044),i===42?h.tone:0xebbcff,.39*cos(a),.39*sin(a),.16*sin(j*3+k),lit)
   }
  }
  batch(orb,false);glow(orb,i===42?h.tone:0x981cff,0,0,-.16,1.68,.74)
 }
 p.scale.setScalar(.302)
 p.userData.pose=(t,walk,swing,cast)=>{
 const st=sin(t*9)*walk,slash=sin(swing*PI),lift=sin(cast*PI)
 b.position.y=3.092+.023*sin(t*3)+.089*abs(st)+lift*.73
 b.rotation.x=.114*walk+.087*slash-lift*.084;b.rotation.y=(i===0?-.437:i===3?.24:-.32)-.112*st+1.126*slash
 b.rotation.z=-.028*sin(2*t)-.066*slash
 head.rotation.y=-b.rotation.y*.83+.082*cos(2*t);head.rotation.x=.047-.124*walk+.027*sin(t*2.8)
 legs.forEach(([l,k],j)=>{l.rotation.x=(j?-1:1)*(.49*st+.133+lift*.28)-.087;l.rotation.z=j?.254:-.207;k.rotation.x=.164+.429*max(0,(j?-1:1)*st)})
 arms.forEach(([a,e],j)=>{a.rotation.x=(j?(i===0?-.32:.238):.102)+(j?1:-1)*.52*st-(j?lift*1.4:1.85*slash+lift*2.4);a.rotation.z=(j?1:-1)*(.303+.038*sin(3*t)+lift*.83+slash*.52);e.rotation.x=j?(i===0?-1.24:-.491):i===3?-1.08:-.6;e.rotation.z=j?(i===0?-.77:-.216):-.175})
 if(orb){
  b.rotation.y=.46-.34*slash+.09*st
  head.rotation.y=-.83*b.rotation.y+.05*sin(2*t)
  arms[0][0].rotation.set(-.42-.89*slash-.67*lift,.24,.31+.82*lift)
  arms[0][1].rotation.set(-1.36+1.12*slash,-.19,.28)
  arms[1][0].rotation.x=.12+.53*st-1.42*lift
  orb.rotation.set(t*1.7,t*2.6,t*.83);orb.position.y=-1.52+.049*sin(4*t)-.34*slash
 }
 if(i===6){
  b.rotation.y=-.35+.98*slash+.16*st-.46*lift
  head.rotation.y=-.77*b.rotation.y+.04*cos(3*t)
  arms[0][0].rotation.x=-.19-.53*st-1.42*slash
  arms[0][1].rotation.x=-.92+.84*slash
  arms[1][0].rotation.x=-.41+.38*st-lift*1.72
  arms[1][1].rotation.x=-1.52+.67*lift
  arms[1][1].rotation.z=-.58
 }
 tails.forEach((a,k)=>{a.rotation.x=walk*.32+.077*sin(t*4+k)+lift*.44;a.rotation.z=sin(t*3+k)*.086})
 }
 p.userData.pose(0,0,0,0)
 return p
}
