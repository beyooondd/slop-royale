// Both opponents pay the printed card costs. Demon uses standard unit stats
// and spends its energy according to the pressure on each bridge.
export const modes={
 easy:{name:'Изи',hp:.70,damage:.70,tower:.80,startingMana:3,regen:.63,think:5.5,delay:[3.1,4.8],charge:.62,shield:.25,guard:1.5,heal:170,teamHeal:140,respawn:7},
 medium:{name:'Средний',hp:1,damage:1,tower:1,startingMana:6,regen:1,think:1.35,delay:[.42,.78],charge:1,shield:.4,guard:2.6,heal:350,teamHeal:260,respawn:4.5},
 demon:{name:'Демон',hp:1.04,damage:1.13,tower:1.08,startingMana:7,regen:1.23,think:1,delay:[.32,.56],charge:1.18,shield:.4,guard:2.6,heal:350,teamHeal:260,respawn:4.1},
 death:{name:'Смерть',hp:1.09,damage:1.25,tower:1.17,startingMana:8,regen:1.52,think:.7,delay:[.19,.34],charge:1.34,shield:.4,guard:2.6,heal:350,teamHeal:260,respawn:3.5}
}

export function choosePlay(mode,slots,buildings,energy,rand){
 const active=slots.filter(a=>a.hp&&a.side<0)
 const hand=slots.filter(a=>a.side<0&&(!a.playerOnly||mode===modes.death&&a.i===0)&&!a.hp&&a.cool<=0&&energy>=a.cost)
 if(!hand.length)return
 if(mode===modes.easy){
  if(active.length>=3)return
  return {unit:hand[Math.floor(rand(0,hand.length))],lane:rand()<.5?0:1,x:rand(3,4.85)}
 }
 const threats=slots.filter(a=>a.hp&&a.side>0)
 const lanes=[0,1].map(l=>{
  const enemies=threats.filter(a=>a.l===l),allies=active.filter(a=>a.l===l)
  const front=Math.max(-8,...enemies.map(a=>a.x))
  const tower=buildings.find(a=>a.side>0&&a.l===l)
  const score=front*.6+enemies.length*2.2-allies.length*2.3+(1-tower.hp/tower.maxhp)*1.5+rand(0,.35)
  return {l,front,score,enemies,allies}
 })
 const {l,front,enemies,allies}=lanes.sort((a,b)=>b.score-a.score)[0]
 const needFront=!allies.some(a=>a.range<2&&a.hp>a.maxhp*.28)
 const clustered=enemies.length>=2
 const order=needFront?[2,5,4,1,3]:clustered?[4,1,5,3,2]:[3,4,1,5,2]
 if(mode===modes.death&&hand.some(a=>a.i===0))order.unshift(0)
 const unit=hand.sort((a,b)=>order.indexOf(a.i)-order.indexOf(b.i))[0]
 const behind=unit.range>2?1.95:.43
 const x=Math.min(5,Math.max(unit.range>2?3:1.6,front+behind))
 return {unit,lane:l,x}
}

export function shouldCast(mode,unit,targets,team,dist){
 if(mode===modes.easy)return targets.some(b=>dist(unit,b)<3.8)
 switch(unit.i){
  case 2:return targets.some(b=>dist(unit,b)<2.65)||unit.hp<unit.maxhp*.38
  case 3:return team.some(b=>b.hp&&b.side<0&&b.maxhp-b.hp>=mode.teamHeal)||targets.some(b=>!b.structure&&b.hp<=250)
  case 5:return targets.some(b=>b.l===unit.l&&!b.structure)||targets.some(b=>dist(unit,b)<3.8)
  default:return targets.some(b=>dist(unit,b)<4.4)
 }
}
