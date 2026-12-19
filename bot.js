import {roster,canHitAir,inOutage} from './tactics.js'
import {randomStream,hz} from './battle.js'
import {lanes,laneOf,clamp,dist2} from './board.js'
// Difficulty changes reaction time, reserves and prediction. Except for Impossible income, both sides have
// the same income, tower damage, unit stats and deployment rules at level 1.
export const modes={
 easy:{name:'Изи',reaction:2.25,noise:5.5,reserve:0,skill:0},
 medium:{name:'Средний',reaction:1.1,noise:2.2,reserve:1,skill:1},
 demon:{name:'Демон',reaction:.63,noise:1.28,reserve:2,skill:2},
 death:{name:'Смерть',reaction:.38,noise:.71,reserve:2,skill:3},
 impossible:{name:'Impossible',reaction:.16,noise:.15,reserve:2,skill:4}
}
export const decks=[
 {name:'Стая',ids:[11,19,3,15,7,21,16,10]},
 {name:'Экспресс',ids:[22,23,9,15,3,11,24,7]},
 {name:'Огненный ливень',ids:[7,4,14,17,12,10,23,15]},
 {name:'Крепость',ids:[2,5,18,16,21,14,8,9]},
 {name:'Налёт',ids:[7,12,10,18,8,21,24,16]},
 {name:'Электрошок',ids:[24,13,19,23,20,27,25,9]},
 {name:'Кошкин дом',ids:[26,21,3,29,11,15,20,10]},
 {name:'Вихрь',ids:[20,4,1,27,14,22,24,23]},
 {name:'Час пик',ids:[6,14,24,18,29,11,17,1]},
 {name:'Разлом',ids:[0,3,12,19,10,15,21,25]},
 {name:'Чёрный прилив',ids:[30,24,21,15,10,19,16,12]},
 {name:'Бездна',ids:[30,3,11,43,25,27,6,19]}
]
export function draftPairs(rand=Math.random){
 const pool=[[11,13,2,7,20,30],[3,24,5,1,9,42,47,49,50,37,41],[12,22,29],[15,16,27,17,34,35,36,44,45,46],[18,25,26],[8,6,10,38,40],[4,48,21,39],[14,19,23,28,33,43]]
 return pool.map(group=>{
  const a=group.splice(Math.floor(rand()*group.length),1)[0]
  return [a,group[Math.floor(rand()*group.length)]]
 })
}
function skillScore(a,foes,team){
 const near=r=>foes.filter(t=>dist2(t,a)<r*r).length
 const hurt=a.hp/a.maxhp
 switch(a.i){
  case 50:return foes.filter(t=>dist2(t,a)<=2.6**2).length*3
  case 49:return foes.filter(t=>!t.structure&&!t.stationary).length>=2?5:0
  case 48:return near(4)+(hurt<.6?3:0)
  case 47:return near(4)*2
  case 42:return near(4)*2
  case 38:return near(4)*1.6
  case 37:return foes.filter(t=>inOutage(a,t)).length*2
  case 30:return foes.filter(t=>!t.structure&&!t.stationary&&!t.flying&&dist2(t,a)<=3.6**2).length*2
  case 0:return foes.filter(t=>(t.big||laneOf(t.z)===a.l)&&(t.x-a.x)*a.side>=0).length*1.3
  case 2:case 13:return near(2.4)+(hurt<.54?2:0)
  case 3:case 10:return team.filter(t=>dist2(t,a)<9&&t.maxhp-t.hp>160).length*2+(a.i===3?near(3.8):0)
  case 5:case 7:case 11:return near(3.55)+team.filter(t=>t!==a&&dist2(t,a)<7).length*.8
  case 14:case 20:return near(2)
  case 12:return 3
  default:return near(3.75)
 }
}
export function decide(game,side,mode,rand){
 const team=game.teams[side],mana=team.mana,own=[],foes=[]
 for(const a of game.all)if(a.hp&&(!a.veil||a.side===side))(a.side===side?own:foes).push(a)
 const enemies=foes.filter(t=>!t.structure)
 const friends=own.filter(t=>!t.structure)
 const options=[]
 const score=(n,i,x,z)=>{
  if(!game.check(side,i,x,z).ok)return
  options.push({score:n+rand()*mode.noise,i,x,z})
 }
 const frontline=l=>enemies.filter(a=>laneOf(a.z)===l&&!a.stationary)
 const lines=lanes.map((z,l)=>{
  const push=frontline(l),allies=friends.filter(a=>laneOf(a.z)===l)
  const tower=game.tower(-side,l)
  const front=Math.min(9,...push.map(t=>t.x*side))
  const threat=push.reduce((n,t)=>n+Math.max(0,1-t.x*side*.23)*Math.min(2,t.hp/600+.38),0)
  const support=allies.reduce((n,t)=>n+t.hp/t.maxhp,0)
  const tank=allies.some(a=>!a.stationary&&a.range<2&&a.hp>580)
  return {l,z,push,allies,tower,front,threat,support,tank}
 })
 const urgent=lines.some(a=>a.front<1.07&&a.threat>a.support)
 if(mode.skill===4&&!urgent&&game.hand(side).includes(30)&&mana<roster[30].cost&&!friends.some(t=>t.i===30))return null
 const pushing=lines.some(a=>a.tank&&a.allies.some(t=>t.side*t.x> -4))
 if(!urgent&&!pushing&&mana<(mode.skill?6.6:5.8))return null
 // Save for an affordable front line instead of cycling every cheap spell
 // as soon as a distant threat glances the river.
 if(mode.skill&&urgent&&mana<4&&lines.every(t=>t.front>-2.25||t.support>1)&&
    game.hand(side).some(i=>roster[i].cost>=4&&!roster[i].radius))return null
 for(const i of game.hand(side)){
  const card=roster[i]
  if(card.cost>mana+1e-6)continue
  if(card.radius){
   if(i===28){
    for(const a of friends){
     const n=friends.filter(t=>dist2(t,a)<5).length
     if(n>1&&a.x*side>-.2)score(2+n,i,a.x,a.z)
    }
    continue
   }
   if(i===45){
    for(const t of foes)if(t.structure&&t.awake)score((urgent?0:4)+1-t.hp/t.maxhp,i,t.x,t.z)
    continue
   }
   if(i===29){
    const b=lines.slice().sort((a,b)=>a.tower.hp-b.tower.hp)[0].tower
    const goal=b.hp?b:game.tower(-side,2)
    score((urgent?-.3:4)+(mana>7?1:0),i,goal.x+side*.45,goal.z)
    continue
   }
   for(const b of foes){
    if(b.structure&&!b.awake)continue
    const prediction=mode.skill&&b.walk?(i===46?1.1:i===16?.62:i===17?.42:.1):0
    const x=b.x+prediction*Math.sin(b.angle)*b.speed||b.x
    const z=b.z+prediction*Math.cos(b.angle)*b.speed||b.z
    let value=0
    for(const t of foes)if((t.x-x)**2+(t.z-z)**2<card.radius**2){
     if(i===44){if(!t.stationary&&!t.structure)value+=Math.min(5,t.hp/420+.4);continue}
     const dmg=card.dmg*(i===17?3:i===27?3:1)
     if(t.structure)value+=t.hp<=dmg*.30?18:.35
     else value+=Math.min(1.35,t.cost/(t.count||1)*.5)+(t.hp<=dmg?.73:.1)+(t.x*side<-2?.77:0)
    }
    if(value>1.25||mana>9.6&&i!==44)score(value*1.56-card.cost*.34,i,x,z)
   }
   continue
  }
  for(const a of lines){
   const {front,z,tank,threat,support,push,allies}=a
   const danger=front<1.4
   if(card.stationary&&i!==26&&!danger&&mana<9.3)continue
   const back=card.range>=2
   let value=1.8+Math.min(3,threat-support*.85)+card.cost*.19
   if(!danger&&support>0)value+=tank&&back?1.55:!tank&&!back?1:.08
   if(card.siege)value+=danger?-3:(!push.length?1.15:0)+(1-a.tower.hp/a.tower.maxhp)*.85
   if(card.stationary&&push.some(t=>t.siege))value+=2.55
   if(push.some(t=>t.flying))value+=canHitAir(i)?1.9:-2.6
   if(push.length>2&&(card.splash||i===24||i===23))value+=2
   if(push.some(t=>t.hp>=1200)&&[25,19,21].includes(i))value+=1.5
   if(i===10&&!allies.length)value-=1.3
   if(i===23&&!push.length&&!tank)value-=1.45
   if(mode.skill===4){
    if(i===30&&!tank&&!push.some(t=>t.flying))value+=3
    if(tank&&back)value+=1.8
    if(!danger&&a.tower.hp&&a.tower.hp<1100)value+=1.8
    if(!tank&&back&&danger)value-=1
   }
   if(i===0||i===6)value+=1.2
   if(card.cost>=4&&mana>6&&!danger)value+=1.3
   if(mana-card.cost<mode.reserve&&!danger&&mana<7&&!tank)value-=2.9
   let x=danger?clamp(front-(back?2.05:.65),-7.48,-1.66):back&&!tank?-6.99:card.speed<1?-4.25:-1.72
   let y=z+(rand()-.5)*.69
   if(card.stationary){
    y=z+(a.l?-.99:.99)
    x=i===26?-5.21:-3.28
   }else if(!a.tower.hp&&!danger&&mode.skill>=2)x=1.8
   if(!mode.skill){x=-2-rand()*3.3;y=z}
   score(value,i,x*side,y)
   if(danger)score(value-.24,i,-3.52*side,z+(a.l?-1:1)*.61)
  }
 }
 if(!options.length)return null
 let best=options.sort((a,b)=>b.score-a.score)[0]
 if(!urgent&&mana<5&&best.score<1.32&&mode.skill)return null
 return best
}
export function createBot(side,mode,seed){
 const rand=randomStream(seed)
 let next=Math.round(hz*(mode.skill===0?4.6:mode.reaction)),last=-1
 return game=>{
  if(game.tick<next||game.stop||game.result)return
  next=game.tick+Math.ceil(hz*mode.reaction*(.84+rand()*.48))
  const state=game.teams[side]
  if(!state.lock){
   let best=0,unit
   for(const a of game.all)if(a.side===side&&a.q>=100&&!a.stun){
    const value=skillScore(a,game.foes(a),game.allies(a))
    if(value>best){best=value;unit=a}
   }
   if(unit&&(!mode.skill?rand()<.52:true)){game.play(side,unit.i,0,0,unit.uid);if(game.stop)return}
  }
  if(game.tick-last<(mode.skill===4?.28:.56)*hz)return
  if(!mode.skill&&game.all.filter(a=>a.side===side&&a.hp&&!a.structure).length>4)return
  const action=decide(game,side,mode,rand)
  if(action&&game.play(side,action.i,action.x,action.z))last=game.tick
 }
}
