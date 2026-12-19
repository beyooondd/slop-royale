import {canCast} from './tactics.js'
const key='slop.album.v2',legacy='slop.rewards.v1'
export const celestialChance=1/10000
export const rank=[3,0,1,0,1,1,4,0,1,0,1,1,2,0,0,0,1,1,0,0,1,0,1,0,2,1,0,1,0,1,2,-1,-1,1,3,2,1,2,4,1,2,1,4,5,6,5,2,5,6,5,5],rarity=['Обычная','Редкая','Эпическая','Небесная','Абсолютная','Легендарная','Трансцендентная']
export const tierOrder=[0,1,2,5,3,4,6]
export const activeIds=rank.flatMap((r,i)=>r<0?[]:[i])
export const chances=[[70,25,5],[40,45,15],[15,45,40]]
export const boxes=['Лазурный','Магический','Легендарный']
export const starter=[11,19,3,15,7,21,16,10],maxLevel=6
const stats=['hp','dmg','charge']
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
export function treasury(heroes){
 let saved=true,album
 function read(){
  let data,old
  try{data=JSON.parse(localStorage.getItem(key));old=JSON.parse(localStorage.getItem(legacy))}catch{}
  const rows=heroes.map((_,i)=>{
   if(rank[i]<0)return {owned:false,level:1,copies:0,bonus:{hp:0,dmg:0,charge:0}}
   const row=data?.rows?.[i],bonus={}
   for(const k of stats){
    const val=row?.bonus?.[k]??old?.[i]?.[k]
    bonus[k]=integer(val,0,25)?val:0
   }
   const owned=[2,5,8,9,12,14,17,18,20,22,23,26,28,30,42,33,34,35,36,37,38,39,40,41,43,44,45,46,47,48,49,50].includes(i)||starter.includes(i)||Object.values(bonus).some(Boolean)||row?.owned===true
   return {owned,level:owned&&integer(row?.level,1,maxLevel)?row.level:1,copies:owned&&integer(row?.copies,0,1e6)?row.copies:0,bonus}
  })
  const valid=deck=>Array.isArray(deck)&&[4,8].includes(deck.length)&&new Set(deck).size===deck.length&&deck.every(i=>integer(i,0,heroes.length-1)&&rows[i].owned)
  const active=integer(data?.active,0,2)?data.active:0
  const decks=[starter,[7,21,9,15,20,26,16,12],[22,19,3,14,11,28,18,17]].map((fallback,n)=>{
   const saved=data?.decks?.[n]??(n===active?data?.deck:null)
   // Replace only the removed slot with an owned starter outside this deck.
   const deck=Array.isArray(saved)?saved.slice():null
   deck?.forEach((i,k)=>{
    if(rank[i]<0)deck[k]=i===31&&!deck.includes(42)?42:starter.find(id=>!deck.includes(id))
   })
   return valid(deck)?[...new Set([...deck,...starter])].slice(0,8):fallback.slice()
  })
  return {rows,decks,active,deck:decks[active],welcome:data?.welcome===true,dry:integer(data?.dry,0,2)?data.dry:0}
 }
 function reload(){if(saved)album=read()}
 function write(){
  try{localStorage.setItem(key,JSON.stringify(album))}catch{saved=false}
 }
 reload()
 function values(i){
  const h=heroes[i],{owned,level,copies,bonus:b}=album.rows[i]
  const at=(k,l)=>Math.round((h[k]??0)*(100+b[k]+(l-1)*4)/100)
  const next=level<maxLevel?level:0
  return {...h,...(i===44?{radius:(25+level)/10,nextRadius:(26+level)/10}:{}),owned,level,copies,need:next,hp:at('hp',level),dmg:at('dmg',level),nextHP:at('hp',level+1),nextDmg:at('dmg',level+1),charge:1+b.charge/100,strength:1+(b.dmg+(level-1)*4)/100,bonus:{...b}}
 }
 function place(i,slot){
  reload()
  if(!integer(slot,0,7)||!album.rows[i]?.owned)return false
  const deck=album.deck,prev=deck.indexOf(i)
  if(prev>=0)deck[prev]=deck[slot]
  deck[slot]=i
  write();return true
 }
 function switchDeck(n){
  reload()
  if(!integer(n,0,2))return false
  album.active=n;album.deck=album.decks[n]
  write();return true
 }
 function levelUp(i){
  reload()
  const r=album.rows[i]
  if(!r?.owned||r.level>=maxLevel||r.copies<r.level)return false
  r.copies-=r.level;r.level++
  write();return true
 }
 function prize(random=Math.random,welcome=false){
  reload()
  if(welcome&&album.welcome)return null
  const roll=random(),tier=welcome?1:roll<.57?0:roll<.90?1:2
  const celestial=!welcome&&random()<celestialChance
  const pool=activeIds.filter(i=>i!==0),locked=pool.filter(i=>!album.rows[i].owned)
  const guarantee=(welcome||album.dry>=2)&&locked.length
  // Pick a rarity first, then an eligible hero within that rarity.
  const allowed=guarantee?locked:pool
  const sets=chances[tier].map((weight,r)=>({weight,ids:allowed.filter(i=>(rank[i]>=4?2:rank[i])===r)})).filter(s=>s.ids.length)
  let pick=random()*sets.reduce((n,s)=>n+s.weight,0)
  const chosen=sets.find(s=>(pick-=s.weight)<0)||sets.at(-1)
  const fresh=chosen.ids.filter(i=>!album.rows[i].owned)
  const useful=chosen.ids.filter(i=>album.rows[i].level<maxLevel)
  const options=fresh.length?fresh:useful.length?useful:chosen.ids
  const thunder=!welcome&&!guarantee&&tier===2&&random()>.92&&album.rows[34].level<maxLevel
  const i=celestial?0:thunder?34:options[Math.floor(random()*options.length)],row=album.rows[i]
  const isNew=!row.owned
  row.owned=true
  if(welcome)album.welcome=true
  else album.dry=isNew||!locked.length?0:Math.min(2,album.dry+1)
  const copies=welcome?1:[1,2,3][tier]-(isNew?1:0)
  row.copies+=copies
  const available=stats.filter(k=>row.bonus[k]<25&&(k==='charge'?canCast(i):heroes[i][k]>0||i===28&&k==='dmg'))
  let gain=0,label='',stat=null
  if(!welcome&&available.length){
   stat=available[Math.floor(random()*available.length)]
   gain=Math.min(25-row.bonus[stat],[3,5,8][tier])
   row.bonus[stat]+=gain
   label=i===28?'Ускорение':{hp:'Здоровье',dmg:'Урон атак',charge:'Заряд ульты'}[stat]
  }
  write()
  return {i,tier,isNew,copies,stat,gain,label,total:row.bonus[stat]||0,saved}
 }
 return {values,prize,place,levelUp,reload,switchDeck,get active(){return album.active},get saved(){return saved},get welcome(){return !album.welcome},get deck(){return album.deck.slice()},get owned(){return album.rows.filter(r=>r.owned).length}}
}
