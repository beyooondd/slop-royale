const key='slop.album.v2',legacy='slop.rewards.v1'
export const rank=[2,0,1,0,1,1,2],rarity=['Обычная','Редкая','Мифическая']
export const chances=[[70,25,5],[40,45,15],[15,45,40]]
export const boxes=['Лазурный','Магический','Легендарный']
export const starter=[0,3,2,5],maxLevel=6
const stats=['hp','dmg','charge']
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
export function treasury(heroes){
 let saved=true,album
 function read(){
  let data,old
  try{data=JSON.parse(localStorage.getItem(key));old=JSON.parse(localStorage.getItem(legacy))}catch{}
  const rows=heroes.map((_,i)=>{
   const row=data?.rows?.[i],bonus={}
   for(const k of stats){
    const val=row?.bonus?.[k]??old?.[i]?.[k]
    bonus[k]=integer(val,0,25)?val:0
   }
   const owned=starter.includes(i)||Object.values(bonus).some(Boolean)||row?.owned===true
   return {owned,level:owned&&integer(row?.level,1,maxLevel)?row.level:1,copies:owned&&integer(row?.copies,0,1e6)?row.copies:0,bonus}
  })
  const deck=data?.deck
  const valid=Array.isArray(deck)&&deck.length===4&&new Set(deck).size===4&&deck.every(i=>integer(i,0,heroes.length-1)&&rows[i].owned)
  return {rows,deck:valid?deck:starter.slice(),welcome:data?.welcome===true,dry:integer(data?.dry,0,2)?data.dry:0}
 }
 function reload(){if(saved)album=read()}
 function write(){
  try{localStorage.setItem(key,JSON.stringify(album))}catch{saved=false}
 }
 reload()
 function values(i){
  const h=heroes[i],{owned,level,copies,bonus:b}=album.rows[i]
  const at=(k,l)=>Math.round(h[k]*(100+b[k]+(l-1)*4)/100)
  const next=level<maxLevel?level:0
  return {...h,owned,level,copies,need:next,hp:at('hp',level),dmg:at('dmg',level),nextHP:at('hp',level+1),nextDmg:at('dmg',level+1),charge:1+b.charge/100,bonus:{...b}}
 }
 function place(i,slot){
  reload()
  if(!integer(slot,0,3)||!album.rows[i]?.owned)return false
  const deck=album.deck,prev=deck.indexOf(i)
  if(prev>=0)deck[prev]=deck[slot]
  deck[slot]=i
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
  const pool=album.rows.map((_,i)=>i),locked=pool.filter(i=>!album.rows[i].owned)
  const guarantee=(welcome||album.dry>=2)&&locked.length
  // Pick a rarity first, then an eligible hero within that rarity.
  const allowed=guarantee?locked:pool
  const sets=chances[tier].map((weight,r)=>({weight,ids:allowed.filter(i=>rank[i]===r)})).filter(s=>s.ids.length)
  let pick=random()*sets.reduce((n,s)=>n+s.weight,0)
  const chosen=sets.find(s=>(pick-=s.weight)<0)||sets.at(-1)
  const fresh=chosen.ids.filter(i=>!album.rows[i].owned)
  const useful=chosen.ids.filter(i=>album.rows[i].level<maxLevel)
  const options=fresh.length?fresh:useful.length?useful:chosen.ids
  const i=options[Math.floor(random()*options.length)],row=album.rows[i]
  const isNew=!row.owned
  row.owned=true
  if(welcome)album.welcome=true
  else album.dry=isNew||!locked.length?0:Math.min(2,album.dry+1)
  const copies=welcome?1:[1,2,3][tier]-(isNew?1:0)
  row.copies+=copies
  const available=stats.filter(k=>row.bonus[k]<25)
  let gain=0,label='',stat=null
  if(!welcome&&available.length){
   stat=available[Math.floor(random()*available.length)]
   gain=Math.min(25-row.bonus[stat],[3,5,8][tier])
   row.bonus[stat]+=gain
   label={hp:'Здоровье',dmg:'Урон атак',charge:'Заряд ульты'}[stat]
  }
  write()
  return {i,tier,isNew,copies,stat,gain,label,total:row.bonus[stat]||0,saved}
 }
 return {values,prize,place,levelUp,reload,get saved(){return saved},get welcome(){return !album.welcome},get deck(){return album.deck.slice()},get owned(){return album.rows.filter(r=>r.owned).length}}
}
