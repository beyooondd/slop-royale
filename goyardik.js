import {group,batch,ball,box,cyl,line,shape,silk,metal,skin,lit,sin,cos} from './mesh.js'

const hair=0x291e29,face=0xffb98a,ink=0x161324,hood=0xb2bed4,green=0x60ffc2
export function goyardik(){
 const root=group(),body=group(root),head=group(body,0,1.53),arms=[],legs=[]
 shape(body,ink,[[.5,.245,.176],[.8,.29,.21],[1,.331,.174],[1.14,.186,.166]],silk)
 shape(body,0xf6faff,[[.54,.114,.023,0,.181],[.97,.153,.045,0,.18],[1.11,.124,.036,0,.163]],silk)
 ball(body,hood,0,1.055,-.121,.468,.282,.312,silk)
 ball(head,face,0,0,0,.447,.487,.427,skin,40)
 ball(head,hair,0,.184,-.039,.487,.444,.454,silk,36)
 ball(head,hair,0,.374,.21,.418,.23,.221,silk,32)
 for(const s of [-1,1]){
  const leg=group(root,s*.134,.585)
  legs.push(leg)
  shape(leg,0x29354a,[[-.494,.09],[-.273,.105],[-.178,.128],[0,.128]],silk)
  ball(leg,0xf0f6ff,0,-.496,.047,.13,.087,.174,silk)
  box(leg,ink,0,-.55,.05,.255,.047,.321,silk,.021)
  batch(leg)
  const arm=group(body,s*.336,.986)
  arms.push(arm)
  ball(arm,0x1c2033,0,-.148,0,.148,.256,.14,silk)
  cyl(arm,hood,0,-.335,0,.113,.104,.124,silk)
  ball(arm,face,0,-.455,.029,.103,.119,.113,skin)
  batch(arm)
  line(body,hood,[[s*.358,1.18,-.034],[s*.326,1.085,.087],[s*.206,.955,.185],[s*.155,.548,.157]],.083,silk)
  line(body,0xffffff,[[s*.209,.985,.227],[s*.196,.84,.259],[s*.215,.74,.248]],.012,silk)
  ball(head,face,s*.431,-.067,.01,.084,.112,.069,skin)
  ball(head,0xd97556,s*.449,-.074,.06,.044,.061,.021,skin)
  const x=s*.175
  ball(head,0xfffcf6,x,-.062,.383,.119,.095,.047,lit,28)
  ball(head,0x663219,x-.014,-.056,.419,.072,.088,.023,silk,22)
  ball(head,ink,x-.014,-.054,.435,.048,.069,.016,silk)
  ball(head,0xffffff,x-.031,-.017,.451,.021,.022,.008,lit)
  ball(head,green,x+.017,-.095,.453,.019,.009,.006,lit)
  line(head,hair,[[s*.064,.04,.427],[s*.162,.086,.402],[s*.263,.103,.348],[s*.292,.099,.321]],.032,silk)
  ball(head,hair,s*.397,.125,.116,.061,.189,.107,silk).rotation.z=s*.16
 }
 ball(head,0xed8d69,0,-.139,.406,.054,.047,.047,skin)
 line(head,0x662339,[[-.112,-.244,.357],[0,-.266,.369],[.089,-.25,.354],[.132,-.213,.353]],.016,silk)
 // Layered, swept fringe with a soft centre part.
 for(let i=0;i<13;i++){
  const s=i<7?-1:1,k=i<7?i:i-7,w=.083+k*.058
  const x=s*w,z=.408-.73*x*x,h=.129+.036*sin(4*i)+.055*k/6
  const lock=shape(head,[0x30222b,0x211825,0x392833][i%3],[
   [h,.003,.003,x-s*.078,z+.026],[h+.052,.054,.044,x-s*.009,z+.028],
   [h+.14,.105,.076,x+s*.043,z+.012],[.429+.034*cos(i),.124,.116,x*.92,z-.06],
   [.538+.056*sin(i),.097,.098,x*.59,z-.161],[.574,.046,.054,x*.41,z-.262]],silk,16)
  lock.position.z-=k*.002
 }
 batch(head);batch(body)
 const laptop=group(body,0,.818,.453),lid=group(laptop,0,0,.203)
 laptop.name='notebook'
 box(laptop,0xadbcd3,0,0,0,.819,.045,.468,metal,.019)
 box(laptop,ink,0,.024,.044,.71,.011,.217,silk)
 box(lid,0xaabbd0,0,.262,0,.823,.532,.043,metal,.021)
 box(lid,0x07141b,0,.266,-.025,.774,.461,.014,silk)
 for(let i=0;i<8;i++)box(lid,green,-.084+.052*sin(i),.078+i*.05,-.036,.36+.181*sin(i*7),.015,.009,lit)
 for(const s of [-1,1])ball(lid,0xe9ffff,s*.029,.262,.024,.056,.075,.009,lit)
 ball(lid,0xffffff,.024,.357,.026,.016,.034,.008,lit).rotation.z=-.66
 batch(laptop);batch(lid)
 root.userData.pose=(t,w=0,a=0,u=0)=>{
  const typing=u>0
  body.position.y=.019*sin(3*t)+.023*w*Math.abs(sin(9*t))
  head.rotation.y=.126*sin(1.7*t);head.rotation.x=.045*cos(3*t)+.27*u
  legs.forEach((v,j)=>v.rotation.x=(j?1:-1)*.52*w*sin(t*9))
  arms.forEach((v,j)=>v.rotation.x=typing?-1.27+.11*sin(23*t+j*3):-.36-(j?.2:1.04)*a+.17*w*sin(9*t+3*j))
  laptop.visible=typing
  lid.rotation.x=.19-1.6*Math.max(0,1-7*(1-u))
 }
 root.userData.pose(0)
 return root
}
