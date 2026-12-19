import * as T from 'three'
import {canvas,group,tor,batch,lit,glow,shade,PI,TAU,sin,cos,C,V} from './mesh.js'
import {opponent} from './optimize.js'
import {roster} from './tactics.js'
import {scaleOf,spillRadius,spillTicks,cycleTicks,cycleSpeed} from './battle.js'
import {zoneRadius,direction,placement,gridX,gridZ,lanes,tile,rows,cols,formation,clamp,floorHeight} from './board.js'
import {blue,red} from './garden.js'
const real=s=>s===2?0xffca22:s===1?blue:red
const $=id=>document.getElementById(id)
export function makeCamera(){
 const camera=new T.PerspectiveCamera(20,10/5.424,.15,85)
 const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0),q=V()
 const angles=[.733,1.065,.592]
 let view=0,pitch=angles[0],zoom=1,focus=0,pan=0
 function update(dt,shake,hold){
  if(hold)return
  const ease=1-Math.exp(-dt*8.5)
  pitch+=(angles[view]-pitch)*ease
  camera.zoom+=(zoom-camera.zoom)*ease
  pan+=(focus-pan)*ease
  const ry=5.424/Math.tan(camera.fov*PI/360)
  const wobble=(Math.random()-.5)*shake
  camera.position.set(pan+wobble,.19+ry*sin(pitch),ry*cos(pitch))
  camera.lookAt(pan+wobble,.19,0)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 update(0,0,false)
 return {camera,update,
  cycle(){view=(view+1)%angles.length;zoom=1;focus=0;return ['Общий план','Вид сверху','Низкая камера'][view]},
  reset(){zoom=1;focus=0},
  zoomAt(x,sign){zoom=clamp(zoom-sign*.15,1,1.6);focus=clamp(x,-9*(zoom-1)/zoom,9*(zoom-1)/zoom)},
  world(p,side){
   ray.setFromCamera({x:(p.x*2-1)*side,y:1-p.y*2},camera)
   ray.ray.intersectPlane(plane,q)
   return {x:Math.round(q.x*100)/100,z:Math.round(q.z*100)/100}
  },
  project(x,y,z,side){q.set(x,y,z).project(camera);return {x:.5+.5*q.x*side,y:.5-.5*q.y}}
 }
}
function disc(parent,color,inner,outer,alpha,y){
 const o=new T.Mesh(new T.RingGeometry(inner,outer,72),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:alpha,depthWrite:false}))
 o.material.forceSinglePass=true
 o.rotation.x=-PI/2;o.position.y=y
 parent.add(o)
 return o
}
export function targeting(scene,models,camera){
 const layer=group(scene),grid=group(layer),aim=group(layer),feet=group(aim),preview=group(aim)
 const colors=[0x75efff,0xfc4553],hot=0xfff994
 const cells=new T.InstancedMesh(new T.PlaneGeometry(tile-.026,tile-.026),
  new T.MeshBasicMaterial({transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide}),rows*cols*2)
 cells.frustumCulled=false;cells.material.forceSinglePass=true
 const temp=new T.Object3D()
 temp.rotation.x=-PI/2
 grid.add(cells)
 const range=disc(aim,0x5aeaff,.986,1,.84,.155),wash=disc(aim,0x34dfee,0,1,.13,.14)
 const ring=disc(aim,hot,.8,1,.94,.2)
 const zone=disc(layer,0x56ffad,0,zoneRadius,.31,.06)
 const dots=Array.from({length:18},()=>disc(feet,0xffed85,0,.042,.94,.19))
 const stock=new Map()
 let active=-1,point=null,lastKey='',lastLayout=''
 layer.visible=false
 function clear(){
  layer.visible=false;active=-1;point=null;lastKey='';lastLayout=''
  $('aimText').hidden=true
 }
 function rebuild(game,side,i){
  const stationary=game.all.filter(t=>t.hp&&(t.stationary||t.structure)).map(t=>t.uid).join('.')
  const layout=side+':'+i+':'+stationary
  if(lastLayout===layout)return
  lastLayout=layout
  let k=0
  for(const s of [-1,1])for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const x=s*gridX(c),z=gridZ(r)
   const valid=placement(game,side,i,x,z).ok
   temp.position.set(x,.076,z);temp.updateMatrix()
   cells.setMatrixAt(k,temp.matrix)
   cells.setColorAt(k++,C(colors[+!valid]).multiplyScalar(valid?1:.69))
  }
  cells.instanceMatrix.needsUpdate=true;cells.instanceColor.needsUpdate=true
 }
 function show(game,owner,i,p){
  const side=Math.sign(owner)
  const spec=game.values(Math.sign(owner),i)
  layer.visible=true;grid.visible=!spec.radius&&!game.trio
  zone.visible=game.trio&&!spec.radius
  if(zone.visible){const home=game.tower(owner);zone.position.set(home.x,.05,home.z)}
  if(grid.visible)rebuild(game,side,i)
  if(active!==i){
   active=i
   preview.clear()
   const n=spec.count||1
   if(!stock.has(i))stock.set(i,Array.from({length:n},()=>{
    const m=opponent(models[i]);m.scale.multiplyScalar(spec.radius?.6:scaleOf(i))
    m.traverse(o=>{o.castShadow=false})
    return m
   }))
   preview.add(...stock.get(i))
  }
  aim.visible=!!p
  const text=$('aimText')
  text.hidden=false
  if(!p){
   point=null
   text.className='';text.textContent=spec.name+' · '+(spec.radius?'выбери точку удара':spec.count?'центр делит отряд':'выбери клетку')
   return
  }
  const world=camera.world(p,side)
  point=game.check(owner,i,world.x,world.z)
  const {ok,x,z}=point
  aim.position.set(x,0,z)
  const col=ok?hot:0xff374b
  ring.material.color.setHex(col);ring.scale.setScalar(spec.radius?.25:spec.stationary?.62:.46)
  const r=spec.radius||spec.range||.75
  const dir=i===36&&game.trio?direction(game.tower(owner),point):{x:side,z:0}
  for(const o of [range,wash]){
   o.position.x=i===36?3*dir.x:0;o.position.z=i===36?3*dir.z:0
   o.rotation.z=i===36?-Math.atan2(dir.z,dir.x):0
   o.scale.set(i===36?3.5:r,r,1)
   o.material.color.setHex(ok?spec.radius?spec.tone:0x48efff:0xff263d)
  }
  text.classList.toggle('bad',!ok)
  const split=spec.count>1&&point.row===6
  const status=ok?spec.name+' · '+(split?'два моста':i===36?'прокат на 6 м':spec.radius?'радиус '+spec.radius+' м':spec.stationary?'дальность '+r+' м':'отпусти для призыва'):point.reason
  if(status!==lastKey||text.textContent!==status)text.textContent=lastKey=status
  const places=spec.radius?[{x,z}]:formation(i,x,z,side,game.trio)
  preview.children.forEach((m,j)=>{
   const f=places[j]
   m.position.set(f.x-x,0,f.z-z)
   m.rotation.y=spec.radius?.3:side*1.11
  })
  feet.visible=!game.trio&&ok&&!spec.stationary&&!spec.radius&&!spec.flying&&x*side<0
  if(feet.visible){
   for(let k=0;k<dots.length;k++){
    const f=places[k%places.length],t=(1+Math.floor(k/places.length))/Math.ceil(dots.length/places.length)
    dots[k].position.set((f.x-x)*(1-t)+(-side*1.05-x)*t,.166,(f.z-z)*(1-t)+(lanes[f.l]-z)*t)
   }
  }
 }
 function animate(time){
  if(active<0||!point)return
  const spec=roster[active]
  preview.position.y=(spec.radius?.23:spec.flying?.94:.21)+.062*sin(time*6)
  preview.children.forEach((m,j)=>m.userData.pose(time+j,0,0,0))
  wash.material.opacity=.14+.04*sin(time*6)
  for(let k=0;k<dots.length;k++)dots[k].scale.setScalar(1.25+.43*sin(time*10-k*.86))
 }
 return {clear,show,animate}
}

// Draw from simulation state so an existing spill can be restored on reconnect.
function spillTexture(){
 return canvas(192,192,c=>{
  c.translate(96,96)
  c.beginPath()
  for(let j=0;j<=144;j++){
   const a=j*TAU/144,r=85+4*sin(a*7)+3*cos(a*11)+2*sin(a*17)
   c.lineTo(r*sin(a),r*cos(a))
  }
  c.closePath()
  c.fillStyle='#cd5c00bd';c.fill()
  c.strokeStyle='#ffcc44';c.lineWidth=5;c.stroke()
  for(let j=0;j<19;j++){
   const r=31+42*(j%5)/5
   c.beginPath();c.arc(r*cos(j*2.4),r*sin(j*2.4),2+j%6,0,TAU)
   c.lineWidth=2;c.strokeStyle='#ffeca1';c.stroke()
  }
 })
}

// Models are pooled by card, not by side. A second cycle can deploy another
// independently animated copy without duplicating its geometry and textures.
// A single instanced draw per mage. Keep samples in world space so the
// smoke follows bends in the path instead of rotating with the caster.
function shadowWake(root){
 const n=24,trail=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),
  new T.MeshBasicMaterial({transparent:true,opacity:.68,depthWrite:false}),n)
 const temp=new T.Object3D(),samples=[]
 trail.frustumCulled=false;root.add(trail)
 for(let j=0;j<n;j++)trail.setColorAt(j,C(j%5===1?0x853eff:j%3?0x07020e:0x240a37))
 let last=-1
 return (a,time)=>{
  if(!a){samples.length=0;last=-1;trail.visible=false;return}
  if(a.walk&&time-last>.036){
   last=time
   samples.unshift({x:a.x,z:a.z,time})
   if(samples.length>n)samples.pop()
  }
  let count=0
  for(const p of samples){
   const u=(time-p.time)/.96
   if(u>=1)break
   const wave=p.time*43
   temp.position.set(p.x-a.x+.14*sin(wave),.15+u*(.65+.37*cos(wave)),p.z-a.z+.19*cos(wave))
   temp.scale.setScalar((1-u)*(count%5===1?.108:.285))
   temp.rotation.set(wave,u*6,0);temp.updateMatrix();trail.setMatrixAt(count++,temp.matrix)
  }
  trail.count=count;trail.visible=!!count;trail.instanceMatrix.needsUpdate=true
 }
}
export function squadView(scene,models,camera,fire){
 const members=new Map(),pool=new Map()
 let side=1,owner=1,map=0,spillMap
 const puddles=[]
 function drawSpills(game){
  for(let j=0;j<game.spills.length;j++){
   const p=game.spills[j],age=game.elapsed-p.start
   let pool=puddles[j]
   if(!pool){
    const mat=new T.MeshBasicMaterial({map:spillMap??=spillTexture(),transparent:true,depthWrite:false})
    pool=new T.Mesh(new T.PlaneGeometry(2*spillRadius,2*spillRadius),mat)
    pool.rotation.x=-PI/2
    scene.add(pool);puddles.push(pool)
   }
   pool.visible=true
   pool.position.set(p.x,floorHeight(p.x,p.z,map)+.087,p.z)
   pool.scale.setScalar(.35+.65*Math.min(1,age/5))
   pool.material.opacity=Math.min(1,(spillTicks-age)/10)
  }
  for(let j=game.spills.length;j<puddles.length;j++)puddles[j].visible=false
 }
 function label(a){
  const tag=document.createElement('div')
  tag.className='tag'+(a.structure?' t':a.count?' smallUnit':'')
  tag.style.setProperty('--t','#'+C(real(a.side)).getHexString())
  tag.innerHTML='<b></b><span></span><i></i>'
  const hp=tag.children[1],meter=tag.children[2]
  let quick
  if(!a.ultimate)meter.hidden=true
  if(a.ultimate&&a.owner===owner){
   quick=document.createElement('button')
   quick.className='quick';quick.title=a.name+' · '+a.skill;quick.hidden=true
   quick.setAttribute('aria-label',quick.title);quick.onclick=()=>fire(a)
   tag.append(quick)
  }
  $('labels').append(tag)
  return {tag,hp,meter,quick}
 }
 function rig(a){
  if(!pool.has(a.i))pool.set(a.i,[])
  const reuse=pool.get(a.i).pop()
  if(reuse)return reuse
  const root=group(),m=opponent(models[a.i]),body=group(root)
  body.add(m)
  const base=shade(root,0,0,1.86,1.28,.84,.024)
  const team=disc(root,real(a.side),.9,1,.97,.053)
  const light=glow(root,real(a.side),0,.1,0,1,.51)
  const dome=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshBasicMaterial({color:0xffd355,opacity:.17,transparent:true,depthWrite:false,wireframe:true}))
  body.add(dome)
  const clock=disc(root,0xffda3b,.77,1,.95,.064)
  const wake=a.i===38?shadowWake(root):null
  return {root,m,body,team,base,light,dome,clock,wake}
 }
 function remove(a){
  const v=members.get(a)
  if(!v)return
  v.tag.remove()
  if(v.m){
   v.root.removeFromParent()
   pool.get(a.i).push(v)
  }else v.root.visible=false
  members.delete(a)
 }
 function spawn(a,building){
  if(members.has(a))return
  if(building){
   const {a:root,core}=building
   root.visible=true
   members.set(a,{root,core,...label(a)})
  }else{
   const v=rig(a)
   Object.assign(v,label(a))
   scene.add(v.root)
   v.wake?.(null)
   v.angle=a.side*1.33
   v.team.material.color.setHex(real(a.side));v.light.material.color.setHex(real(a.side))
   v.team.scale.setScalar(a.body*1.35)
   v.base.scale.setScalar(a.body*3.23)
   v.clock.scale.setScalar(a.body*1.63)
   v.body.scale.setScalar(scaleOf(a.i)*(a.mini?.56:a.foot?.65:1))
   v.dome.scale.set(.64,1.04,.64);v.dome.position.y=.96
   members.set(a,v)
  }
 }
 // Rollback restores existing actors in place. Keep their meshes, animation
 // angles, labels and touch targets. Only recreate actors changed by replay.
 function reconcile(game,arena){
  const live=new Set(game.all.filter(a=>a.hp))
  for(const a of members.keys())if(!live.has(a))remove(a)
  game.buildings.forEach((a,n)=>{if(a.hp)spawn(a,arena.buildings[n])})
  for(const a of live)if(!a.structure)spawn(a)
 }
 function reset(game,arena,index,player){
  for(const a of members.keys())remove(a)
  $('labels').replaceChildren()
  map=game.trio?3:index;owner=player;side=Math.sign(player)
  game.buildings.forEach((a,n)=>{if(a.hp)spawn(a,arena.buildings[n]);else arena.buildings[n].a.visible=false})
  for(const a of game.all)if(!a.structure&&a.hp)spawn(a)
 }
 function draw(game,time,dt,placing){
  drawSpills(game)
  const placed=[]
  for(const [a,v] of members){
   if(!a.hp){remove(a);continue}
   if(a.i===48){
    const hidden=!!a.veil&&a.side!==(game.trio?owner:side)
    v.root.visible=!hidden;v.tag.hidden=hidden;v.body.visible=!a.veil
    if(hidden)continue
   }
   let y=floorHeight(a.x,a.z,map)
   let top=a.big?3.08:2.47
   v.root.position.set(a.x,y,a.z)
   let text=Math.ceil(a.hp)+''
   if(a.structure){
    v.core.rotation.y=time*1.41;v.core.position.y=1.947+sin(time*2.7)*.078
    v.tag.classList.toggle('dormant',a.big&&!a.awake)
   }else{
    const t=time+a.uid*.667+(a===game.stop?.actor?game.stop.age:0),shield=a.ward>0||a.barrier>0
    const deploy=a.deploy>0?a.deploy/a.delay:0
    v.tag.classList.toggle('protected',shield)
    v.tag.classList.toggle('sad',a.sad>0)
    v.tag.classList.toggle('rewired',game.confused(a))
    v.tag.classList.toggle('dazed',a.stun>0)
    v.tag.classList.toggle('frost',a.slow>0)
    if(a.veil)text+=' · '+Math.ceil(a.veil/30)+'с'
    if(a.coffee)text+=' −'+a.coffee*12+'%'
    if(a.barrier>0)text+=' +'+Math.ceil(a.barrier)
    if(a.stationary)text+=' · '+Math.ceil(a.lifetime)+'с'
    if(a.count&&!shield)text=''
    if(a.ultimate){
     v.meter.style.setProperty('--fill',a.q+'%')
     if(v.quick)v.quick.hidden=placing||a.q<100||a.stun>0||game.teams[owner].lock>0||!!game.stop
    }
    v.clock.visible=!!deploy
    if(deploy)v.clock.geometry.setDrawRange(0,Math.max(3,Math.round((1-deploy)*72)*6))
    v.body.position.y=(a.i===45?-1.35*deploy:0)+(a.flying?.85+.066*sin(t*4):0)+.59*deploy**3+sin(a.jump*PI/.37)*.62
    v.body.rotation.z=a.stun?.08*sin(36*t):0
    v.dome.visible=shield||a.mirror>0
    if(v.wake){
     v.wake(a,time)
     v.dome.material.color.setHex(a.mirror>0?0xab55ff:0xffd355)
     v.dome.material.opacity=a.mirror>0?.37+.15*sin(time*10):.17
     v.dome.rotation.y=time*2
     if(a.mirror>0)text+=' · '+Math.ceil(a.mirror)+'с'
    }
    v.m.position.x=sin(t*59)*a.flash*.31
    const delta=a.angle-v.angle
    v.angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*18)
    // Keep the chat face legible from the overhead camera on both teams.
    if(a.i===37){
     v.m.rotation.y=.63*sin(v.angle)
     v.m.rotation.x=-.47
    }else if(a.i===39||a.i===40||a.i===41){
     v.m.rotation.y=(a.i===41?.64:.81)*sin(v.angle)
     v.m.rotation.x=-.216
    }else v.m.rotation.y=v.angle-Math.sign(sin(v.angle))*.19
    if(a.i===40){
     const speed=a.cycle?cycleSpeed(a.cycle):1
     const use=deploy||Math.max(0,(a.cycle-cycleTicks+20)/20)
     v.m.userData.pose(t,a.walk,a.swing,use,false,speed-1)
     v.tag.classList.toggle('rush',speed>1)
     v.tag.classList.toggle('tired',speed<1)
     v.light.material.color.setHex(speed>1?a.tone:real(a.side))
    }else v.m.userData.pose(t,a.walk,a.swing,a.cast,a.foot)
    v.light.material.opacity=shield?.88:deploy?.78:.32
    v.light.scale.setScalar(a.body*(shield?7.6:4.2))
    top=scaleOf(a.i)*(a.mini?1.24:a.foot?1.18:a.i===40?2.31:a.i===2||a.i===11||a.i===4?2.48:a.i===13?1.68:2.09)+v.body.position.y
   }
   const p=camera.project(a.x,top+y,a.z,side)
   // Stagger nearby labels instead of painting numbers on top of one another.
   if(!a.structure)for(const b of placed)if(Math.abs(p.x-b.x)<.041&&Math.abs(p.y-b.y)<.032)p.y=b.y-.035
   placed.push(p)
   v.tag.style.left=100*p.x+'%';v.tag.style.top=100*clamp(p.y,.062,.956)+'%'
   v.tag.firstChild.style.width=(100*a.hp/a.maxhp)+'%'
   if(v.hp.textContent!==text)v.hp.textContent=text
  }
 }
 return {draw,reset,reconcile,spawn,remove}
}
