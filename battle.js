import {inOutage,roster,rotate,tempo,resolveDamage,verdict,canCast,canHitAir} from './tactics.js'
import {bases,direction,placement,formation,lanes,middle,laneOf,dist2,distance,clamp,contain,steer,separate} from './board.js'
export const hz=30,dt=1/hz
export const takeoverTicks=4*hz
export const whineRadius=3.3
export const spillRadius=1.5,spillTicks=2*hz,cycleTicks=7*hz
export const cycleSpeed=tick=>tick<=3*hz?1.5:tick<=5*hz?.5:1
export const wingHP=2800,keepHP=4350
const {min,max,abs,round}=Math
const noop=()=>{}
const cardStats=()=>({dealt:0,buildings:0,healing:0,kills:0,plays:0,casts:0})
const sideState=deck=>({
 deck:deck.slice(),mana:6,lock:0,confusedUntil:0,stats:roster.map(cardStats),spent:0,wasted:0
})
export const bodySize=i=>i===30?.5:[19,21,23,43,45].includes(i)?.213:[2,13,20,22].includes(i)?.385:roster[i]?.stationary?.53:.306
export const scaleOf=i=>i===30?1.13:[19,21,23,43,45].includes(i)?.52:[0,1,3,6,38,42].includes(i)?.94:[2,4,5,13,18,22,25,26,39,40,41].includes(i)?.85:.762
export function randomStream(seed){
 let s=seed>>>0
 return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
}
function tower(side,l,uid){
 const big=l===2,hp=big?keepHP:wingHP
 return {uid,side,l,big,x:-side*(big?8.34:5.97),z:big?middle:lanes[l],hp,maxhp:hp,
  structure:true,body:big?.91:.76,awake:!big,range:big?4.22:4.02,rate:big?.96:.91,dmg:big?133:110,
  cd:0,slow:0,stun:0,ward:0,barrier:0,flash:0,hits:0,epoch:0,angle:side*Math.PI/2}
}
function bump(a,x,z,length){
 if(a.structure||a.stationary)return
 let dx=a.x-x,dz=a.z-z
 if(dx*dx+dz*dz<.001){dx=-a.side;dz=0}
 const d=Math.hypot(dx,dz),k=(length<0?max(-d,length):length)/d
 a.x+=dx*k;a.z+=dz*k;contain(a)
 a.running=0
}
function interrupt(d,t){
 if(!d.hp)return
 d.stun=max(d.stun,t);d.swing=0;d.epoch++;d.ramp=0;d.running=0;d.cd=max(d.cd,.18)
}
function grantShield(a,n){
 a.barrier=min(650,a.barrier+n)
}
function charge(a,n){
 if(a.hp&&a.ultimate)a.q=clamp(a.q+n*.5*a.charge*(a.i===6?.55:a.i===0?.85:1),0,100)
}
function nearest(a,candidates,filter){
 let found,best=Infinity
 for(const t of candidates){
  if(!t.hp||!filter(t))continue
  const d=dist2(a,t)
  if(d<best){best=d;found=t}
 }
 return found
}
export class Battle{
 constructor({left,right,partners,third,values,emit=noop,rush=false,double=false,seed=42}){
  this.teams={1:sideState(left),[-1]:sideState(right)}
  this.trio=!!third
  if(third)this.teams[2]=sideState(third)
  if(partners){this.teams[2]=sideState(partners[0]);this.teams[-2]=sideState(partners[1])}
  this.players=Object.values(this.teams)
  this.values=values||((side,i)=>roster[i])
  this.emit=emit;this.rush=rush;this.double=double;this.random=randomStream(seed)
  this.buildings=[]
  this.tick=0;this.elapsed=0;this.clock=180;this.overtime=false
  this.stop=null;this.result=null;this.serial=0
  if(this.trio){
   for(const base of bases)this.buildings.push({...tower(base.side,2,++this.serial),...base,trio:true,awake:true,range:3.25})
  }else for(const s of [1,-1])for(let l=0;l<3;l++)this.buildings.push(tower(s,l,++this.serial))
  this.all=this.buildings.slice()
  this.events=[];this.journal=[];this.spills=[]
 }
 // Scheduled attacks close over the original actors. Restore their fields
 // in place so an in-flight projectile still lands on the right target.
 checkpoint(){
  const {tick,elapsed,clock,overtime,result,serial,spills}=this
  const stop=this.stop&&{...this.stop},events=this.events.slice(),length=this.journal.length
  const all=this.all.slice(),actors=all.map(a=>({...a}))
  const players=this.players.map(p=>({...p,deck:p.deck.slice(),stats:p.stats.map(row=>({...row}))}))
  return ()=>{
   Object.assign(this,{tick,elapsed,clock,overtime,result,serial,stop,events,all,spills})
   this.journal.length=length
   for(let j=0;j<all.length;j++){
    const a=all[j],saved=actors[j]
    for(const key in a)if(!(key in saved))delete a[key]
    Object.assign(a,saved)
   }
   this.players.forEach((p,j)=>Object.assign(p,players[j]))
  }
 }
 tower(side,l){return this.trio?this.buildings.find(b=>b.side===side):this.buildings[(side===1?0:3)+l]}
 hand(side){return this.teams[side].deck.slice(0,4)}
 energyRate(){return this.double?.92:max(this.rush?2:1,tempo(this.clock,this.overtime))*.46}
 after(seconds,go){this.events.push({at:this.elapsed+max(1,round(seconds*hz)),go})}
 allies(a){return this.all.filter(t=>t.hp&&t.side===a.side&&!t.structure)}
 foes(a){return this.all.filter(t=>t.hp&&!t.veil&&t.side!==a.side)}
 record(a){return this.teams[a.owner??a.side]?.stats[a.source??a.i]}
 check(owner,i,x,z,uid=0){
  const side=this.trio?owner:Math.sign(owner)
  const team=this.teams[owner]
  if(this.stop||this.result||!team||!roster[i]||roster[i].retired)return {ok:false,reason:'Сейчас нельзя'}
  if(this.trio&&!this.tower(side).hp)return {ok:false,reason:'Крепость разрушена'}
  if(uid){
   const unit=this.all.find(a=>a.uid===uid)
   if(!unit||unit.i!==i||unit.owner!==owner||!unit.hp||!unit.ultimate||unit.q<100||unit.stun>0||unit.deploy>0)
    return {ok:false,reason:'Ульта недоступна'}
   if(i===37&&!this.all.some(t=>inOutage(unit,t)))return {ok:false,reason:'МАКС · нет бойцов врага в радиусе 3,6 м'}
   if(team.lock>0)return {ok:false,reason:'До ульты '+Math.ceil(team.lock)+' с'}
   return {ok:true,unit}
  }
  if(!this.hand(owner).includes(i))return {ok:false,reason:'Карта не в руке'}
  const p=placement(this,side,i,x,z)
  if(!p.ok)return p
  if(team.mana+1e-6<roster[i].cost)return {...p,ok:false,reason:'Нужно энергии · '+roster[i].cost}
  return p
 }
 // All inputs, including AI and replays, go through the same transaction.
 play(owner,i,x=0,z=0,uid=0){
  const side=this.trio?owner:Math.sign(owner)
  const p=this.check(owner,i,x,z,uid)
  if(!p.ok)return false
  this.journal.push([this.tick,owner,i,x,z,uid])
  const team=this.teams[owner]
  if(uid){
   team.lock=3.4;team.stats[i].casts++
   this.ult(p.unit)
   return true
  }
  const card=this.values(side,i)
  team.mana=max(0,team.mana-card.cost);team.spent+=card.cost
  team.stats[i].plays++
  rotate(team.deck,i)
  this.emit('play',{side,owner,i,x:p.x,z:p.z})
  if(card.radius)this.spell(side,i,p.x,p.z,card,owner)
  else for(const [n,f] of formation(i,p.x,p.z,side,this.trio).entries())this.spawn(side,i,f,card,.7+n*.065,i,false,owner)
  return true
 }
 spawn(side,i,p,spec=roster[i],delay=0,source=i,foot=false,owner=side){
  const hp=foot?435:spec.hp
  const a={...spec,trio:this.trio,i,side,owner,source,uid:++this.serial,x:p.x,z:p.z,l:p.l??laneOf(p.z),
   hp,maxhp:hp,barrier:i===7?340:0,body:spec.mini?.18:bodySize(i),foot,
   q:0,charge:spec.charge||1,ultimate:canCast(i),cast:0,healIn:3,launch:.1,
   cd:.14,walk:0,angle:side*Math.PI/2,deploy:delay,delay,taunt:i===14?2:0,
   hits:0,running:0,epoch:0,ramp:0,rescue:true,flash:0,overdrive:0,
   swing:0,haste:0,dance:0,slow:0,ward:0,stun:0,jump:0}
  if(i===40)a.cycle=0
  if(foot)Object.assign(a,{siege:false,body:.24,speed:1.46,range:.77,dmg:82,rate:.84})
  if(this.trio&&!this.tower(side).hp){a.hp=0;return a}
  contain(a);this.all.push(a)
  this.emit('spawn',a)
  return a
 }
 damage(a,b,n,skill=false,reflected=false){
  if(!b.hp||b.veil||!n||b.side===1&&this.practice?.safe)return
  if(!skill&&a.sad>0)n*=.75
  const cap=b.structure&&skill?(a.radius?.3:.4):1
  const raw=a.i===44?n:n*cap*(b.ward>0?.55:1),before=b.hp,armor=b.barrier
  resolveDamage(b,raw)
  const lost=before-b.hp+armor-b.barrier
  const stat=this.record(a)
  if(stat){stat.dealt+=lost;if(b.structure)stat.buildings+=lost}
  b.flash=.17
  if(b.big)b.awake=true
  if(!skill&&!this.stop){
   charge(a,11)
   charge(b,min(7,2+lost/65))
  }
  if(b.i===0&&b.rescue&&b.hp>0&&b.hp<=b.maxhp*.3){
   b.rescue=false;grantShield(b,380);this.emit('shield',b)
  }
  this.emit('hit',b,{a,lost,skill})
  // Reflect actual damage once, including a lethal hit. Snapshot targets
  // before deaths can spawn more units, and never reflect another mirror.
  if(!reflected&&b.mirror>0&&lost>0){
   const targets=this.foes(b)
   this.emit('mirror',b,targets)
   for(const enemy of targets)this.damage(b,enemy,lost,true,true)
  }
  if(!b.hp){
   if(stat)stat.kills++
   this.death(b)
  }
 }
 death(a){
  if(a.dead)return
  a.dead=true;a.hp=0;a.epoch++
  if(a.structure&&this.trio){
   a.outAt=this.tick
   for(const u of this.allies(a)){u.hp=0;u.dead=true;u.epoch++;this.emit('death',u)}
  }else if(a.structure)this.tower(a.side,2).awake=true
  this.emit('death',a)
  if(a.i===22&&!a.foot)this.spawn(a.side,22,a,roster[22],.23,22,true,a.owner)
  if(a.i===33&&!a.mini){
   const mini={...roster[33],mini:true,hp:185,dmg:54,speed:1.71,range:.84,rate:.82}
   this.emit('burst',a,{r:1.03,tone:a.tone})
   for(const d of [-.37,.37])this.spawn(a.side,33,{x:a.x,z:a.z+d},mini,.18,33,false,a.owner)
  }
  if(a.i===26)this.cats(a,1)
 }
 heal(a,b,n){
  if(!b.hp||b.stationary||b.structure)return
  const restored=min(n,b.maxhp-b.hp)
  if(restored<=0)return
  b.hp+=restored;this.record(a).healing+=restored;this.emit('heal',b,restored)
 }
 cats(a,count){
  const factor=a.dmg/roster[26].dmg
  for(let n=0;n<count;n++){
   const z=a.z+(n?1:-1)*(count===1?0:.49)
   this.spawn(a.side,19,{x:a.x+a.side*.52,z},{...roster[19],dmg:round(68*factor)},.28,a.i,false,a.owner)
  }
 }
 spell(side,i,x,z,spec,owner=side){
  const a={...spec,i,side,owner,x,z}
  if(i===44){
   this.emit('spell',a,{life:1.35,delay:.6})
   this.after(.6,()=>{
    this.emit('burst',a,{r:a.radius,tone:a.tone})
    // Resolve a single snapshot. Death summons are not struck a second time.
    for(const t of this.foes(a)){
     if(t.structure||t.stationary||dist2(a,t)>a.radius**2)continue
     this.damage(a,t,t.hp+t.barrier,true)
    }
   })
   return
  }
  if(i===45){
   this.emit('spell',a,{life:6,delay:0})
   const skeleton={name:'Скелет',hp:97,dmg:a.dmg,cost:.5,range:.85,speed:1.52,rate:1.02,tone:a.tone}
   for(let j=0;j<10;j++)this.after(.3+j*.6,()=>{
    const angle=j*2.39996,r=a.radius*(.45+.19*(j%3))
    const p={x:x+r*Math.cos(angle),z:z+r*Math.sin(angle)}
    this.spawn(side,i,p,skeleton,.28,i,false,owner)
   })
   return
  }
  if(i===36){
   const dir=a.dir=this.trio?direction(this.tower(side),a):{x:side,z:0}
   this.emit('spell',a,{life:1.2,delay:0})
   // A fresh hit list per step keeps rollback checkpoints immutable.
   const roll=(step,hits)=>{
    const at=x+dir.x*step/3,az=z+dir.z*step/3,next=hits.slice()
    for(const d of this.foes(a)){
     if(d.flying||abs((d.z-az)*dir.x-(d.x-at)*dir.z)>a.radius||abs((d.x-at)*dir.x+(d.z-az)*dir.z)>.59||hits.includes(d.uid))continue
     next.push(d.uid);this.damage(a,d,a.dmg,true)
     if(d.hp&&!d.structure&&!d.stationary){interrupt(d,.36);bump(d,d.x-dir.x,d.z-dir.z,1.6)}
    }
    if(step<18)this.after(2/hz,()=>roll(step+1,next))
   }
   roll(0,[]);return
  }
  if(i===46){const base=this.tower(side,2);a.startX=base.x;a.startZ=base.z}
  const delay=i===46?1.2:i===34?.55:i===16?.8:i===29?1.6:.1
  const life=({35:3.1,17:3.35,27:1.55,28:5})[i]||delay+.3
  this.emit('spell',a,{life,delay})
  const pulses=({17:4,27:15,28:25})[i]||1
  for(let j=0;j<pulses;j++)this.after(delay+j*(i===17?1:i===28?.2:.1),()=>{
   if(i===28){
    for(const b of this.allies(a))if(dist2(a,b)<=a.radius**2){b.dance=.28;b.boost=.42*(spec.strength||1)}
    return
   }
   const tick=i!==27||j%5===0
   if(tick)this.emit('pulse',a)
   for(const d of this.foes(a))if(dist2(a,d)<=a.radius**2){
    if(tick)this.damage(a,d,a.dmg,true)
    if(i===35)interrupt(d,3)
    if(i===34)interrupt(d,.6)
    if(i===15)interrupt(d,.85)
    if(i===16||i===29)bump(d,x,z,.89)
    if(i===17)d.slow=max(d.slow,1.2)
    if(i===27)bump(d,x,z,-.146)
   }
   if(i===29){
    for(let k=0;k<3;k++){
     const f=k*2*Math.PI/3
     this.spawn(side,19,{x:x+Math.cos(f)*.82,z:z+Math.sin(f)*.82},{...roster[19],dmg:round(68*spec.dmg/94)},.28,29,false,owner)
    }
   }
  })
 }
 chain(a,first,n,limit,stun=0){
  const visited=new Set()
  let prev=a,b=first
  while(b&&visited.size<limit){
   this.emit('arc',prev,b)
   this.damage(a,b,n,!!stun)
   if(stun)interrupt(b,stun)
   visited.add(b);prev=b
   if(!stun)n*=.75
   b=nearest(prev,this.all,t=>!t.veil&&t.side!==a.side&&!visited.has(t)&&dist2(prev,t)<2.14**2)
  }
 }
 ult(a){
  a.q=0;a.cast=1;a.swing=0;a.epoch++
  this.emit('ult',a)
  const {x,z,i,side}=a
  if(i===49){
   // Share the timer between teammates. New troops read it on deployment.
   for(const base of this.buildings)if(base.big&&base.side!==side)
    this.teams[base.side].confusedUntil=this.elapsed+takeoverTicks
   for(const unit of this.all)if(unit.side!==side&&this.confused(unit)){
    unit.target=null;unit.epoch++;unit.cd=0;unit.swing=0
    unit.leap=null;unit.jump=0
   }
   return
  }
  if(i===47){a.overdrive=4;a.cd=0;return}
  if(i===48){a.veil=4*hz;a.cd=0;return}
  if(i===6){
   a.cd=0;this.stop={actor:a,ticks:0,age:0}
   return
  }
  const enemies=this.foes(a),team=this.allies(a)
  const line=this.trio?enemies.filter(t=>abs((t.x-x)*Math.cos(a.angle)-(t.z-z)*Math.sin(a.angle))<1.6):enemies.filter(t=>t.big||laneOf(t.z)===a.l)
  const b=nearest(a,enemies,()=>true)
  const target=nearest(a,line,()=>true)||b
  const area=(p,r,dmg,extra=()=>{})=>{
   this.emit('burst',p,{r,tone:a.tone})
   for(const t of this.foes(a))if(dist2(t,p)<=r*r){this.damage(a,t,dmg,true);extra(t)}
  }
  switch(i){
   case 50:{
    area(a,2.6,360)
    for(const ally of team)if(ally===a||ally.i===0){
     grantShield(ally,300)
     if(ally!==a)this.emit('bond',a,ally)
     this.emit('shield',ally)
    }
    break
   }
   case 30:{
    const victims=enemies.filter(t=>!t.structure&&!t.stationary&&!t.flying&&dist2(a,t)<=3.6**2)
    for(const t of victims){
     this.emit('undertow',a,t)
     bump(t,x,z,-max(0,distance(a,t)-a.body-t.body-.12))
     interrupt(t,1.1)
     this.damage(a,t,360,true)
    }
    this.heal(a,a,min(640,victims.length*160))
    break
   }
   case 0:
    for(const d of line)if((this.trio?(d.x-x)*Math.sin(a.angle)+(d.z-z)*Math.cos(a.angle):(d.x-x)*side)>=-.15)this.after(.36+abs(d.x-x)*.028,()=>{
     if(!d.hp)return
     this.damage(a,d,460,true);interrupt(d,.65);this.emit('burst',d,{r:.82,tone:a.tone})
    })
    break
   case 1:
    if(b){const p={x:b.x,z:b.z};for(let j=0;j<3;j++)this.after(.23+j*.31,()=>area(p,2.3,165))}
    break
   case 2:
    this.heal(a,a,420);a.ward=3
    this.after(.27,()=>area({x,z},2.45,345))
    break
   case 3:
    if(b){const p={x:b.x,z:b.z};this.after(.38,()=>area(p,2,245))}
    for(const t of team)if(dist2(t,a)<10)this.heal(a,t,190)
    break
   case 4:
    if(b)for(let j=0;j<4;j++){
     const p={x:b.x+.72*Math.cos(j*1.7),z:b.z+.72*Math.sin(j*1.7)}
     this.after(j*.23+.04,()=>this.emit('meteor',p))
     this.after(j*.23+.48,()=>area(p,2.1,130))
    }
    break
   case 5:for(const t of line){this.damage(a,t,300,true);t.slow=3}break
   case 7:
    for(const t of team)if(dist2(t,a)<9){grantShield(t,270);this.emit('shield',t)}
    break
   case 8:
    if(target){
     a.x=target.x-.95*Math.sign(side);a.z=target.z;a.running=0;contain(a)
     this.emit('dash',{x,z},a);this.damage(a,target,385,true)
    }
    break
   case 9:
    if(target)area(target,2.5,245,t=>bump(t,target.x,target.z,-1.28))
    break
   case 10:
    for(const t of team)if(dist2(a,t)<=9){this.heal(a,t,340);t.haste=3}
    break
   case 11:
    for(const t of team)if(t.l===a.l)t.haste=4
    for(const t of enemies)if(!t.structure&&dist2(t,a)<=4)interrupt(t,1)
    break
   case 12:{
    const tower=nearest(a,line,t=>t.stationary||t.structure)
    if(tower){this.emit('arc',a,tower);this.damage(a,tower,350,true)}
    grantShield(a,250);break
   }
   case 13:
    this.heal(a,a,410)
    for(const t of enemies)if(dist2(t,a)<2.8**2)t.slow=3
    break
   case 14:area(a,2,180,t=>bump(t,x,z,1.38));break
   case 18:a.overdrive=4;break
   case 20:area(a,2.27,365,t=>bump(t,x,z,1.1));break
   case 38:a.mirror=4;break
   case 37:
    for(const t of enemies)if(inOutage(a,t)){
     interrupt(t,1.2)
     this.damage(a,t,160,true)
    }
    break
   case 42:
    if(b)area(b,2.6,480,t=>{if(!t.structure&&!t.stationary)interrupt(t,1)})
    break
   case 24:if(b&&dist2(a,b)<4.5**2)this.chain(a,b,210,5,.8);break
  }
 }

 reach(a,b){return a.range+(a.structure||a.stationary?0:b.big?.56:b.structure?.41:b.stationary?.19:0)}
 confused(a){
  return !a.structure&&!a.stationary&&!a.veil&&this.teams[a.side].confusedUntil>this.elapsed
 }
 target(a){
  if(a.structure&&!a.awake)return
  const fixed=a.structure||a.stationary
  const canSee=canHitAir(a.i)||a.structure
  if(this.confused(a))return nearest(a,this.all,t=>
   t!==a&&t.side===a.side&&!t.structure&&!t.stationary&&!t.veil&&(!t.flying||canSee))
  const visible=t=>!t.veil&&t.side!==a.side&&(!t.flying||canSee)&&(!a.siege||t.structure||t.stationary)
  if(!fixed&&!a.siege){
   const goose=nearest(a,this.all,t=>visible(t)&&t.taunt>0&&!t.deploy&&dist2(a,t)<2.65**2)
   if(goose)return goose
  }
  if(a.target?.hp&&visible(a.target)&&dist2(a,a.target)<=(this.reach(a,a.target)+.08)**2)return a.target
  if(fixed)return nearest(a,this.all,t=>visible(t)&&!t.structure&&!t.stationary&&dist2(a,t)<=a.range**2)
  if(this.trio){
   const sight=max(2.92,a.range+.68)
   return nearest(a,this.all,t=>visible(t)&&dist2(a,t)<=sight**2)||nearest(a,this.buildings,visible)
  }
  // Keep the assigned crossing until the unit reaches the far bank. Nearby
  // defenders can pull it off its lane, but distant units cannot kite it home.
  const otherBank=a.side*a.x>1.18
  const sight=a.siege?3.36:max(2.92,a.range+.68)
  const nearby=nearest(a,this.all,t=>{
   if(!visible(t)||dist2(a,t)>sight**2)return false
   if(t.structure)return otherBank&&(t.big||t.l===a.l)
   if(!a.flying&&a.x*t.x<0&&laneOf(t.z)!==a.l&&abs(a.x)<1.5)return false
   return true
  })
  if(nearby)return nearby
  const wing=this.tower(-a.side,a.l)
  return wing.hp?wing:this.tower(-a.side,2)
 }
 vortex(a){
  const p={x:a.x,z:a.z},radius=2.4
  this.death(a)
  this.emit('vortex',p,{radius,life:1.5})
  const pulse=()=>{
   for(const t of this.foes(a)){
    const d=distance(t,p)
    if(d>radius)continue
    if(d>.04)bump(t,p.x,p.z,-Math.min(.43,d*.55))
    this.damage(a,t,a.dmg/10,true)
   }
  }
  pulse()
  for(let n=1;n<10;n++)this.after(.15*n,pulse)
 }
 attack(a,b){
  if(this.confused(a)){
   // Redirect basic hits only. Area skills and death triggers retain their owner.
   const epoch=a.epoch,ranged=a.range>=2
   a.cd=a.rate;a.running=0;a.swing=1
   this.after(ranged?.135:.19,()=>{
    if(!a.hp||a.epoch!==epoch||!this.confused(a)||!b.hp||b.veil)return
    if(!ranged&&dist2(a,b)>(this.reach(a,b)+.57)**2)return
    const travel=ranged?min(.37,.086+distance(a,b)*.049):0
    this.emit('attack',a,{target:b,travel})
    const hit=()=>{if(this.confused(a)&&a.epoch===epoch)this.damage(a,b,a.dmg)}
    if(travel)this.after(travel,hit);else hit()
   })
   return
  }
  if(a.i===43){
   a.leap={x:a.x,z:a.z,tx:b.x,tz:b.z,tick:this.elapsed}
   a.jump=.37;a.swing=1;a.running=0
   return
  }
  const {i}=a
  const ranged=a.structure||a.range>=2
  const jumping=i===20&&a.running>=1.99||i===23
  const boosted=i===8&&a.running>=1.99||i===22&&!a.foot&&a.running>=1.99
  if(jumping)a.jump=.37
  const pack=i===11&&this.all.some(t=>t.hp&&t.side===a.side&&!t.stationary&&!t.structure&&t!==a&&dist2(a,t)<2.5**2)
  const bonus=boosted?(i===8?1.6:2):pack?1.25:1
  a.running=0;a.cd=a.rate;a.swing=1
  const epoch=a.epoch
  const windup=a.structure?.085:ranged?.135:jumping?.29:.19
  const release=()=>{
   if(!a.hp||a.epoch!==epoch||!b.hp||b.veil||!ranged&&dist2(a,b)>(this.reach(a,b)+.57)**2)return
   const travel=ranged&&i!==25&&i!==24?min(.37,.086+distance(a,b)*.049):0
   const strike=()=>{
    if(!b.hp||b.veil)return
    a.hits++
    const third=a.hits%3===0
    const amount=a.dmg*(this.stop?1.35:1)*bonus*(i===0&&third?1.6:1)
    if(i===24){this.chain(a,b,amount,3);return}
    if(i===25){
     this.emit('beam',a,b);this.damage(a,b,amount*(1+min(5,a.ramp++)))
     return
    }
    if(i===23){
     this.emit('burst',b,{r:1.45,tone:a.tone})
     for(const t of this.foes(a))if(dist2(b,t)<1.45**2){
      this.damage(a,t,amount,true);interrupt(t,1)
     }
     this.death(a)
     return
    }
    this.damage(a,b,amount)
    if(i===47&&b.hp&&!b.stationary&&!b.structure){
     b.coffee=min(5,(b.coffee||0)+1);b.coffeeTicks=3*hz
     this.emit('coffee',b,b.coffee)
    }
    if(i===39){
     // Replace the array so a rollback keeps exactly the active puddles.
     const pool={x:b.x,z:b.z,side:a.side,start:this.elapsed}
     this.spills=this.spills.concat(pool)
     this.emit('spill',a,pool)
    }
    if(i===22&&!a.foot){this.death(a);return}
    if(i===37&&third&&b.hp&&!b.structure&&!b.stationary){
     interrupt(b,.6)
     this.emit('offline',b)
    }
    if(i===9&&!b.structure)b.slow=max(b.slow,.55)
    if(i===12&&b.structure&&a.rescue){
     a.rescue=false
     const victim=this.teams[this.trio?b.side:-a.owner],owner=this.teams[a.owner],stolen=min(1,victim.mana,10-owner.mana)
     victim.mana-=stolen;owner.mana+=stolen
     this.emit('steal',a,stolen)
    }
    const splash=jumping?1.56:i===13&&third?1.75:a.splash
    if(splash){
     this.emit('burst',b,{r:splash,tone:a.tone})
     for(const t of this.foes(a))if(t!==b&&dist2(t,b)<=splash**2&&(!t.flying||canHitAir(i)))
      this.damage(a,t,i===13?90:jumping?156:amount*.68,true)
    }
    if(i===0&&third||boosted)this.emit('burst',b,{r:1,tone:a.tone})
   }
   if(i===41){
    a.cries=(a.cries||0)+1
    if(a.cries%2){
     for(const t of this.foes(a)){
      if(!t.structure&&!t.stationary&&dist2(a,t)<=whineRadius**2)t.sad=1.5
     }
     this.emit('whine',a,{radius:whineRadius})
    }
   }
   if(i===48)for(const ally of this.allies(a))this.heal(a,ally,95)
   this.emit('attack',a,{target:b,travel})
   if(travel)this.after(travel,strike)
   else strike()
  }
  if(this.stop)release()
  else this.after(windup,release)
 }
 advance(a){
  if(!a.hp||a.side===-1&&this.practice?.freeze)return
  a.flash=max(0,a.flash-dt)
  if(a.sad)a.sad=max(0,a.sad-dt)
  if(a.deploy>0){
   a.deploy=max(0,a.deploy-dt)
   if(!a.deploy)this.emit('land',a)
   return
  }
  if(a.veil>0)a.veil--
  if(a.coffeeTicks>0&&!--a.coffeeTicks)a.coffee=0
  if(a.mirror>0)a.mirror=max(0,a.mirror-dt)
  a.slow=max(0,a.slow-dt);a.stun=max(0,a.stun-dt)
  if(!a.structure){
   a.jump=max(0,a.jump-dt);a.swing=max(0,a.swing-dt/.52);a.cast=max(0,a.cast-dt)
   a.haste=max(0,a.haste-dt);a.dance=max(0,a.dance-dt);a.taunt=max(0,a.taunt-dt)
   a.overdrive=max(0,a.overdrive-dt);a.ward=max(0,a.ward-dt)
   a.walk=0
   if(a.stationary&&(a.lifetime-=dt)<=0){this.death(a);return}
   if(!this.stop)charge(a,dt*3.68)
  }
  if(a.leap){
   if(a.stun){a.leap=null;a.jump=0;contain(a);return}
   const l=a.leap,u=min(1,(this.elapsed-l.tick)/11)
   a.x=l.x+(l.tx-l.x)*u;a.z=l.z+(l.tz-l.z)*u
   if(u===1)this.vortex(a)
   return
  }
  if(a.i===40){
   a.cycle=a.cycle%cycleTicks+1
   if(a.cycle===1)this.emit('boost',a)
   if(a.cycle===3*hz+1)this.emit('fatigue',a)
  }
  if(a.stun||(!this.stop&&a.cast>.48&&a.i!==48&&a.i!==47))return
  const pace=(1-.12*(a.coffee||0))*(a.slow?.5:1)*(a.overdrive?2:a.dance?1+a.boost:a.haste?1.33:1)
  const speed=pace*(a.i===40?cycleSpeed(a.cycle):1)
  a.cd-=dt*speed
  if(a.i===10&&!this.confused(a)&&(a.healIn-=dt)<=0){
   a.healIn=3
   const ally=this.allies(a).filter(t=>!t.stationary&&t.hp<t.maxhp&&dist2(a,t)<=9)
    .sort((b,c)=>b.hp/b.maxhp-c.hp/c.maxhp)[0]
   if(ally)this.heal(a,ally,95)
  }
  if(a.i===26){
   if((a.launch-=dt)<=0){a.launch=6;this.cats(a,2);a.swing=1}
   return
  }
  const b=this.target(a)
  if(b!==a.target){a.ramp=0;a.target=b}
  if(!b?.hp)return
  const reach=this.reach(a,b)
  if(dist2(a,b)>reach*reach){
   if(!a.stationary&&!a.structure)steer(a,b,a.speed*dt*speed*(this.stop?1.58:1),this.all)
  }else{
   a.angle=Math.atan2(b.x-a.x,b.z-a.z)
   if(a.cd<=0)this.attack(a,b)
  }
 }
 step(){
  if(this.result)return
  if(this.practice?.mana)this.teams[1].mana=10
  if(this.practice?.power){
   this.teams[1].lock=0
   for(const u of this.all)if(u.side===1&&u.ultimate)u.q=100
  }
  this.tick++
  if(this.stop){
   const stop=this.stop
   stop.age=++stop.ticks/hz
   this.advance(stop.actor)
   if(stop.ticks>=3*hz){this.stop=null;this.emit('resume',stop.actor)}
  }else{
   this.elapsed++
   const rate=this.energyRate()
   this.clock=max(0,(this.overtime?240:180)-this.elapsed/hz)
   if(rate!==this.energyRate())this.emit('double')
   for(const team of this.players){
    team.mana+=rate*dt*(team.income??1);team.wasted+=max(0,team.mana-10)
    team.mana=min(10,team.mana);team.lock=max(0,team.lock-dt)
   }
   if(this.events.length){
    const pending=this.events;this.events=[]
    for(const e of pending)if(e.at<=this.elapsed)e.go();else this.events.push(e)
   }
   if(this.spills.length){
    if(this.elapsed-this.spills[0].start>=spillTicks)
     this.spills=this.spills.filter(p=>this.elapsed-p.start<spillTicks)
    for(const t of this.all){
     if(!t.hp||t.flying||t.structure||t.stationary)continue
     if(this.spills.some(p=>p.side!==t.side&&dist2(t,p)<=spillRadius**2))t.slow=max(t.slow,2*dt)
    }
   }
   const count=this.all.length
   for(let j=0;j<count;j++)this.advance(this.all[j])
   separate(this.all)
  }
  if(this.all.some(t=>!t.hp&&!t.structure))this.all=this.all.filter(t=>t.hp||t.structure)
  if(this.trio){
   const alive=this.buildings.filter(b=>b.hp>0)
   if(alive.length>1&&this.clock>0)return
   const high=max(0,...alive.map(b=>b.hp)),first=alive.filter(b=>b.hp===high)
   const winner=first.length===1?first[0].side:0
   this.result={winner,reason:!winner?'Равенство крепостей':alive.length===1?'Последняя крепость':'Больше здоровья крепости'}
   this.emit('finish',this.result);return
  }
  const v=verdict(this.buildings,this.clock,this.overtime)
  if(v?.extend){this.overtime=true;this.clock=60;this.emit('overtime')}
  else if(v){this.result=v;this.emit('finish',v)}
 }
}
