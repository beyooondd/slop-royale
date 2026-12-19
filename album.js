import {tierOrder,activeIds,rank,boxes,chances,rarity,maxLevel} from './loot.js'
import {opponent} from './optimize.js'
import {deckDrag,relativePoint} from './controls.js'
import {Color} from 'three'

const chestIcon='<svg viewBox="0 0 100 80"><g stroke="#3b193d" stroke-width="4" stroke-linejoin="round"><path fill="#8f39dd" d="M7 68V29Q7 7 28 7h44q21 0 21 22v39z"/><path fill="#ffd353" d="M14 68V21L25 7h9L27 22v46zm72 0V21L75 7h-9l7 15v46z"/><path fill="#ffb528" d="M4 31h92v12H4zm2 32h88v10H6z"/><path fill="#fff084" d="M50 20 66 36 50 55 34 36Z"/></g><path fill="#901468" d="m50 28 7 8-7 10-7-10z"/><path fill="#fff" d="M18 0l3 9 10 3-10 3-3 9-3-9-10-3 10-3z"/></svg>'
const lock='<svg viewBox="0 0 24 24"><rect x="3" y="10" width="18" height="13" rx="3"/><path fill="none" stroke="white" stroke-width="3" d="M7 11V7a5 5 0 0 1 10 0v4"/><circle fill="#22325b" cx="12" cy="16" r="2"/></svg>'

export function collection({bank,pictures,models,studio,cam,halo,badge,note,menu,previewVoice,gift}){
 const $=id=>document.getElementById(id),root=$('album'),clones=[]
 let page=0,filter=0,tier=-1
 let selected=0,model,placing=false,angle,attack=0,pointer
 const featured=[50,49,47,48,46,44,45,43,42,6,38,34,41,39,40,37,35,36,33,30]
 const original=[...featured,...activeIds.filter(i=>!featured.includes(i))]
 let order=original
 const ready=h=>h.owned&&h.need&&h.copies>=h.need
 function notify(){
  $('albumBtn').querySelector('i').hidden=!bank.welcome&&!activeIds.some(i=>ready(bank.values(i)))
 }
 function hide(){
  root.hidden=true;model?.removeFromParent();model=null;pointer=null
  root.replaceChildren()
 }
 function show(i){
  bank.reload();order=original;tier=-1;filter=0;page=Math.floor(order.indexOf(i??order[0])/10)
  $('home').hidden=true
  root.hidden=false
  root.innerHTML=`
   <button id="leaveAlbum" class="minor">‹ МЕНЮ</button>
   <div id="spin" aria-label="Повернуть героя"></div>
   <section id="heroSheet"></section>
   <section id="book">
    <div class="bookTitle">КОЛОДА <span id="average"></span><nav id="deckTabs"></nav><button class="minor" id="odds">Шансы</button><aside id="present"></aside></div>
    <div id="picks" class="albumGrid"></div>
    <div id="pickHint" role="status"></div>
    <div class="bookTitle"><span id="owned"></span><button class="minor" id="tiers">Редкости</button><button class="minor" id="category"></button><nav id="pages"><button class="minor" id="prevPage" aria-label="Назад">‹</button><span></span><button class="minor" id="nextPage" aria-label="Далее">›</button></nav></div>
    <div id="shelf" class="albumGrid"></div>
   </section>
   <div id="rarities" hidden>
    <section role="dialog" aria-modal="true" aria-labelledby="tiersHeading">
     <header><h2 id="tiersHeading">ФИЛЬТР ПО РЕДКОСТИ</h2><button class="minor" id="tierClose" aria-label="Закрыть">×</button></header>
     <div id="tierGrid"></div>
     <div class="tierSort"><button class="minor" id="topTier">↓ Сначала высшие</button><button id="allTiers" class="chunk sky">Все редкости</button><button class="minor" id="lowTier">↑ Сначала низшие</button></div>
    </section>
   </div>
   <div id="rules" hidden>
    <div><strong>СУНДУКИ ЗА ПОБЕДУ</strong>
    <p>Один сундук за три победы в серии. Шанс получить лазурный — 57%, магический — 33%, легендарный — 10%.</p>
    <table><tr><th>Герой</th>${rarity.slice(0,3).map(r=>'<th>'+r+'</th>').join('')}</tr>
    ${chances.map((row,j)=>'<tr><td>'+boxes[j]+'</td>'+row.map(n=>'<td>'+n+'%</td>').join('')+'</tr>').join('')}</table>
    <p>Ван Лин · Небесная карта · 0,01% за победный сундук любого типа. В стартовом сундуке и гарантии его нет. Молния, Фриз и Бревно открыты сразу. До максимального уровня у Молнии есть шанс 8% в легендарном сундуке после проверки Ван Лина и гарантии нового героя. Для остальных наград действует таблица.</p><p>Копии «Судного дня», «Кладбища», Тёмного духа, Влада, Романа и Амира выпадают в группе эпических карт. В каждой редкости сначала выпадают новые герои. После двух повторов гарантирован новый герой из оставшихся. В стартовом сундуке тоже есть эта гарантия.</p>
    <p>В сундуке 1, 2 или 3 карты героя. Первая открывает его, остальные идут на прокачку до ${maxLevel} уровня. Уровень даёт +4% к базовому здоровью и урону. У «Судного дня» вместо этого растёт радиус на 0,1 м. В дуэлях уровни и бонусы отключены.</p>
    <button class="chunk sky">ПОНЯТНО</button></div>
   </div>`
  $('leaveAlbum').onclick=()=>menu()
  $('odds').onclick=()=>{$('rules').hidden=false}
  $('rules').onclick=()=>{$('rules').hidden=true}
  const panel=$('rarities')
  const dismiss=()=>{panel.hidden=true;$('tiers').focus()}
  $('tiers').onclick=()=>{
   panel.hidden=false
   $('tierGrid').replaceChildren()
   for(const r of tierOrder){
    const ids=order.filter(i=>rank[i]===r),i=ids[0]
    const b=document.createElement('button')
    b.dataset.tier=r
    b.setAttribute('aria-pressed',String(tier===r))
    b.innerHTML='<span class="portrait r'+r+'" data-hero="'+i+'" data-rank="'+r+'"><div></div></span><strong>'+rarity[r]+'</strong><span>'+ids.filter(id=>bank.values(id).owned).length+' / '+ids.length+'</span>'
    b.querySelector('div').style.backgroundImage=pictures[i]
    b.onclick=()=>{tier=r;filter=page=0;dismiss();choose(i,false)}
    $('tierGrid').append(b)
   }
   $('tierClose').focus()
  }
  $('tierClose').onclick=dismiss
  panel.onclick=e=>{if(e.target===panel)dismiss()}
  function sortTiers(dir){
   tier=-1;filter=page=0
   order=dir?original.slice().sort((a,b)=>dir*(tierOrder.indexOf(rank[a])-tierOrder.indexOf(rank[b]))):original
   $('tiers').dataset.direction=dir<0?' ↓':dir>0?' ↑':''
   dismiss();choose(order[0],false)
  }
  $('topTier').onclick=()=>sortTiers(-1)
  $('lowTier').onclick=()=>sortTiers(1)
  $('allTiers').onclick=()=>sortTiers(0)
  $('category').onclick=()=>{filter=tier<0?(filter+1)%5:0;tier=-1;page=0;paint()}
  $('prevPage').onclick=()=>{page--;paint()}
  $('nextPage').onclick=()=>{page++;paint()}
  const zone=$('spin')
  const x=e=>relativePoint(e,$('stage')).x*root.clientWidth
  zone.onpointerdown=e=>{pointer=x(e);zone.setPointerCapture(e.pointerId)}
  zone.onpointermove=e=>{if(pointer!=null){angle+=(x(e)-pointer)*.016;pointer=x(e)}}
  zone.onlostpointercapture=()=>pointer=null
  zone.onclick=()=>{
   attack=1
   if(selected===41)previewVoice()
  }
  choose(i??order[0],i!=null&&!bank.deck.includes(i))
 }
 function choose(i,place=true){
  selected=i;placing=place&&bank.values(i).owned
  model?.removeFromParent()
  model=clones[i]??=opponent(models[i]);studio.add(model)
  angle=i===41?0:.34;attack=0
  studio.background=new Color(0x102357)
  halo.material.color.set(bank.values(i).tone)
  paint()
  note(496,.14,.034,680)
 }
 function card(i,n){
  const h=bank.values(i),b=document.createElement('button'),inDeck=bank.deck.includes(i)
  b.className='portrait r'+rank[i]+(!h.owned?' locked':'')+(n==null&&selected===i?' picked':'')
  b.dataset.hero=i;b.dataset.rank=rank[i]
  if(n!=null)b.dataset.slot=n
  b.title=h.name+' · '+h.cost+' энергии · '+h.job
  b.setAttribute('aria-label',(n==null?'':'Место '+(n+1)+' · ')+h.name+(h.owned?' · уровень '+h.level:' · закрыт'))
  b.innerHTML='<div></div><b>'+h.name+'</b><i>'+(n!=null?n+1:!h.owned?lock:ready(h)?'↑':'УР.'+h.level)+'</i>'+(n==null&&inDeck?'<em>✓</em>':'')
  b.innerHTML+='<small>'+h.cost+'</small>'
  b.firstChild.style.backgroundImage=pictures[i]
  if(ready(h)&&n==null)b.querySelector('i').className='canGrow'
  b.onclick=()=>{
   if(n==null||!placing){choose(i);return}
   if(bank.place(selected,n)){
    placing=false;paint('Готово! '+bank.values(selected).name+' · место '+(n+1));note(624,.21,.06,959)
   }
  }
  deckDrag({stage:$('stage'),root,card:b,id:i,label:$('pickHint'),allow:h.owned,drop:(id,slot)=>{
   if(slot===-1||!bank.place(id,slot))return paint('Колода без изменений')
   choose(id,false);$('pickHint').textContent=h.name+' · место '+(slot+1)
  }})
  return b
 }
 function paint(message){
  const h=bank.values(selected),deck=bank.deck
  $('average').textContent='⚡ '+(deck.reduce((n,i)=>n+bank.values(i).cost,0)/8).toFixed(1)
  $('picks').replaceChildren(...deck.map(card))
  $('picks').classList.toggle('placing',placing)
  $('deckTabs').replaceChildren()
  if(bank.active>=0)for(const n of [0,1,2]){
   const button=document.createElement('button')
   button.className='minor';button.textContent=n+1;button.title='Колода '+(n+1)
   button.setAttribute('aria-pressed',String(bank.active===n))
   button.onclick=()=>{if(bank.switchDeck(n))choose(bank.deck[0],false)}
   $('deckTabs').append(button)
  }
  const ids=order.filter(i=>{
   if(tier>=0)return rank[i]===tier
   const c=bank.values(i)
   return [true,!c.radius&&!c.stationary,!!c.radius,!!c.stationary,c.owned][filter]
  })
  const count=Math.max(1,Math.ceil(ids.length/10))
  page=(page+count)%count
  $('tiers').classList.toggle('filtered',tier>=0)
  $('tiers').textContent=tier<0?'Редкости'+($('tiers').dataset.direction||' ▾'):rarity[tier]
  $('category').textContent=tier>=0?'Все карты ×':['Все карты','Бойцы','Магия','Здания','Открытые'][filter]+' ▾'
  $('pages').querySelector('span').textContent=(page+1)+' / '+count
  $('nextPage').disabled=$('prevPage').disabled=count<2
  $('shelf').replaceChildren(...ids.slice(page*10,page*10+10).map(i=>card(i)))
  const extra=document.createElement('button')
  extra.id=bank.welcome?'gift':'boxInfo'
  extra.innerHTML=chestIcon+'<span>'+(bank.welcome?'Забрать':'Сундуки')+'</span>'
  extra.onclick=bank.welcome?gift:$('odds').onclick
  $('present').replaceChildren(extra)
  $('owned').textContent=bank.owned+' / '+order.length
  $('pickHint').textContent=message||(placing?h.name+' · нажми на место в колоде':'Перетащи карту в колоду. Первые четыре начнут бой.')
  const advance=!!h.need&&h.owned
  const stat=(s,k,v)=>'<span>'+s+' <b>'+k+'</b>'+(advance?' <i>→ '+v+'</i>':'')+'</span>'
  $('heroSheet').innerHTML=`
   <div class="heroName">${h.name} ${badge(selected)}</div>
   <div class="job">${h.owned?'УР. '+h.level+' · ':''}${h.job} · ${h.cost} энергии</div>
   <div class="statRow">${selected===44?stat('Радиус',h.radius+' м',h.nextRadius+' м'):h.radius?'<span>Радиус <b>'+h.radius+' м</b></span>':stat('Здоровье',h.hp,h.nextHP)}${selected===44?'<span>Урон <b>Смертельный</b></span>':selected===28?stat('Бонус',Math.round(h.strength*42)+'%',Math.round((h.strength+.04)*42)+'%'):stat('Урон',h.dmg,h.nextDmg)}</div>
   <div class="job">${h.skill}${h.bonus.charge?' · Заряд +'+h.bonus.charge+'%':''}</div>
   <div class="description">${selected===28?h.info.replace('42%',Math.round(h.strength*42)+'%'):h.info}</div>
   <div class="actions">${h.owned?`
    <button class="chunk green" id="grow" ${ready(h)?'':'disabled'}>${advance?'Улучшить '+h.copies+'/'+h.need:'Макс. уровень'}</button>
    <button class="chunk" id="equip">${placing?'Отмена':deck.includes(selected)?'Сменить место':'В колоду'}</button>`
    :'<span>Открой героя в сундуке</span>'}</div>
   ${bank.saved?'':'<small>Прогресс сохранится только до закрытия игры</small>'}`
  if(h.owned){
   $('equip').onclick=()=>{placing=!placing;paint()}
   $('grow').onclick=()=>{
    if(!bank.levelUp(selected))return
    attack=1;paint(h.name+' · уровень '+(h.level+1)+'! Карта усилена.')
    $('heroSheet').animate([{filter:'brightness(3)'},{filter:'none'}],{duration:720})
    ;[523,659,784,1047].forEach((f,j)=>note(f,.51,.06,f,'sine',j*.085))
   }
  }
 }
 window.addEventListener('keydown',e=>{
  if(root.hidden||e.key!=='Escape')return
  if(!$('rarities').hidden){$('tierClose').click();return}
  if(!$('rules').hidden)$('rules').hidden=true
  else menu()
 })
 function draw(t,dt,aspect){
  const size=2.24
  if(cam.top!==size||cam.left!==-size*aspect*.41){
   Object.assign(cam,{left:-size*aspect*.41,right:size*aspect*1.59,top:size,bottom:-size})
   cam.position.set(0,1.26,6);cam.lookAt(0,.32,0);cam.updateProjectionMatrix()
  }
  attack=Math.max(0,attack-dt*1.25)
  model.rotation.y=angle+.13*Math.sin(t*1.13)
  model.userData.pose(t,0,selected===40?0:attack,selected===40?attack:0)
  return [studio,cam]
 }
 return {get active(){return !root.hidden},draw,show,hide,notify}
}
