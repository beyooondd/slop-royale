// Session-only local practice. No persistent ownership changes.
export function practice({duel,enabled,canEdit,onChange,onAction,note}){
 const settings={mana:false,power:false,safe:false,freeze:false,all:false,rate:1}
 const root=document.getElementById('workshop')
 const items=[['mana','Энергия ∞'],['power','Мгновенные ульты'],['safe','Неуязвимость'],['freeze','Остановить врагов'],['all','Все карты в коллекции']]
 const moves=[['wipe','Убрать врагов'],['victory','Закончить победой'],['deck','Собрать колоду']]
 let last=0,keys=[]
 function dismiss(){root.hidden=true;root.replaceChildren()}
 function draw(){
  if(duel())return dismiss()
  root.innerHTML='<section><header>Песочница<button class="minor" id="hideWorkshop">×</button></header><p>Только против бота · без наград</p><div id="switches"></div><footer></footer></section>'
  const target=root.querySelector('#switches')
  function button(label,fn,on=false,disabled=false){
   const el=document.createElement('button');el.className='minor'
   el.textContent=label;el.disabled=disabled
   el.setAttribute('aria-pressed',String(on))
   el.onclick=()=>{if(!duel()){note(725,.12,.024,919);fn()}}
   target.append(el)
  }
  for(const [key,name] of items)button(name,()=>{
   settings[key]=!settings[key];onChange(key);draw()
  },settings[key],key==='all'&&!canEdit())
  button('Скорость ×'+settings.rate,()=>{
   const rates=[.5,1,2,4];settings.rate=rates[(rates.indexOf(settings.rate)+1)%4]
   onChange('rate');draw()
  },settings.rate!==1)
  for(const [key,label] of moves)button(label,()=>{dismiss();onAction(key)},false,key==='deck'?!canEdit():!enabled())
  root.querySelector('#hideWorkshop').onclick=dismiss
  const reset=document.createElement('button')
  reset.className='minor';reset.textContent='Выключить всё'
  reset.onclick=()=>{if(canEdit())resetAll();else{for(const key of ['mana','safe','power','freeze'])settings[key]=false;settings.rate=1}dismiss()}
  root.querySelector('footer').append(reset)
  root.hidden=false
 }
 function resetAll(){
  for(const [k] of items)settings[k]=false
  settings.rate=1;dismiss();onChange('reset')
 }
 const matches=seq=>seq.length===3&&seq.reduce((n,code)=>Math.imul(n^code.charCodeAt(3),16777619)>>>0,2166136261)===46536243
 const held=new Set()
 window.addEventListener('keydown',e=>{
  if(!root.hidden&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();dismiss();return}
  if(duel()||e.repeat||e.metaKey||e.altKey||e.ctrlKey||e.target.closest?.('input,textarea,[contenteditable]'))return
  if(!/^Key[A-Z]$/.test(e.code))return
  held.add(e.code)
  if(performance.now()-last>1300)keys=[]
  last=performance.now()
  keys=[...keys.slice(-2),e.code]
  if(matches(keys)||matches([...held].sort())){
   keys=[];held.clear();e.preventDefault();e.stopImmediatePropagation()
   if(root.hidden){onAction('clear');draw()}else dismiss()
  }else if(!root.hidden)e.stopImmediatePropagation()
 },true)
 window.addEventListener('keyup',e=>held.delete(e.code))
 window.addEventListener('blur',()=>{held.clear();keys=[]})
 root.addEventListener('click',e=>{if(e.target===root)dismiss()})
 return {settings,resetAll,get open(){return !root.hidden},get active(){return items.some(([k])=>settings[k])||settings.rate!==1}}
}
