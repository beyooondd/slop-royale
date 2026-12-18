import {rank,boxes,chances,rarity,maxLevel} from './loot.js'
import {opponent} from './optimize.js'
import {Color} from 'three'

const chestIcon='<svg viewBox="0 0 100 80"><g stroke="#3b193d" stroke-width="4" stroke-linejoin="round"><path fill="#8f39dd" d="M7 68V29Q7 7 28 7h44q21 0 21 22v39z"/><path fill="#ffd353" d="M14 68V21L25 7h9L27 22v46zm72 0V21L75 7h-9l7 15v46z"/><path fill="#ffb528" d="M4 31h92v12H4zm2 32h88v10H6z"/><path fill="#fff084" d="M50 20 66 36 50 55 34 36Z"/></g><path fill="#901468" d="m50 28 7 8-7 10-7-10z"/><path fill="#fff" d="M18 0l3 9 10 3-10 3-3 9-3-9-10-3 10-3z"/></svg>'
const lock='<svg viewBox="0 0 24 24"><rect x="3" y="10" width="18" height="13" rx="3"/><path fill="none" stroke="white" stroke-width="3" d="M7 11V7a5 5 0 0 1 10 0v4"/><circle fill="#22325b" cx="12" cy="16" r="2"/></svg>'

export function collection({bank,pictures,models,studio,cam,halo,badge,note,menu,gift}){
 const $=id=>document.getElementById(id),root=$('album'),clones=[]
 let selected=0,model,placing=false,angle,attack=0,pointer
 const ready=h=>h.owned&&h.need&&h.copies>=h.need
 function notify(){
  $('albumBtn').querySelector('i').hidden=!bank.welcome&&!models.some((_,i)=>ready(bank.values(i)))
 }
 function hide(){
  root.hidden=true;model?.removeFromParent();model=null;pointer=null
  root.replaceChildren()
 }
 function show(i){
  bank.reload()
  $('home').hidden=true
  root.hidden=false
  root.innerHTML=`
   <button id="leaveAlbum" class="minor">‹ МЕНЮ</button>
   <div id="spin" aria-label="Повернуть героя"></div>
   <section id="heroSheet"></section>
   <section id="book">
    <div class="bookTitle">БОЕВАЯ КОЛОДА<button class="minor" id="odds">ШАНСЫ</button></div>
    <div id="picks" class="albumGrid"></div>
    <div id="pickHint" role="status"></div>
    <div class="bookTitle">КОЛЛЕКЦИЯ <span id="owned"></span></div>
    <div id="shelf" class="albumGrid"></div>
   </section>
   <div id="rules" hidden>
    <div><strong>СУНДУКИ ЗА ПОБЕДУ</strong>
    <p>Один сундук за три победы в серии. Шанс получить лазурный — 57%, магический — 33%, легендарный — 10%.</p>
    <table><tr><th>Герой</th>${rarity.map(r=>'<th>'+r+'</th>').join('')}</tr>
    ${chances.map((row,j)=>'<tr><td>'+boxes[j]+'</td>'+row.map(n=>'<td>'+n+'%</td>').join('')+'</tr>').join('')}</table>
    <p>В каждой редкости сначала выпадают новые герои. После двух повторов гарантирован новый герой из оставшихся. В стартовом сундуке тоже есть эта гарантия.</p>
    <p>В сундуке 1, 2 или 3 карты героя. Первая открывает его, остальные идут на прокачку до ${maxLevel} уровня. Уровень даёт +4% к базовому здоровью и урону. В дуэлях уровни и бонусы отключены.</p>
    <button class="chunk sky">ПОНЯТНО</button></div>
   </div>`
  $('leaveAlbum').onclick=()=>menu()
  $('odds').onclick=()=>{$('rules').hidden=false}
  $('rules').onclick=()=>{$('rules').hidden=true}
  const zone=$('spin')
  const x=e=>root.getBoundingClientRect().width<root.clientWidth-1?e.clientY:e.clientX
  zone.onpointerdown=e=>{pointer=x(e);zone.setPointerCapture(e.pointerId)}
  zone.onpointermove=e=>{if(pointer!=null){angle+=(x(e)-pointer)*.016;pointer=x(e)}}
  zone.onlostpointercapture=()=>pointer=null
  zone.onclick=()=>attack=1
  choose(i??bank.deck[0],i!=null&&!bank.deck.includes(i))
 }
 function choose(i,place=true){
  selected=i;placing=place&&bank.values(i).owned
  model?.removeFromParent()
  model=clones[i]??=opponent(models[i]);studio.add(model)
  angle=.34;attack=0
  studio.background=new Color(0x102357)
  halo.material.color.set(bank.values(i).tone)
  paint()
  note(496,.14,.034,680)
 }
 function card(i,n){
  const h=bank.values(i),b=document.createElement('button'),inDeck=bank.deck.includes(i)
  b.className='portrait r'+rank[i]+(!h.owned?' locked':'')+(n==null&&selected===i?' picked':'')
  b.dataset.hero=i
  b.setAttribute('aria-label',(n==null?'':'Место '+(n+1)+' · ')+h.name+(h.owned?' · уровень '+h.level:' · закрыт'))
  b.innerHTML='<div></div><b>'+h.name+'</b><i>'+(n!=null?n+1:!h.owned?lock:ready(h)?'↑':'УР.'+h.level)+'</i>'+(n==null&&inDeck?'<em>✓</em>':'')
  b.firstChild.style.backgroundImage=pictures[i]
  if(ready(h)&&n==null)b.querySelector('i').className='canGrow'
  b.onclick=()=>{
   if(n==null||!placing){choose(i);return}
   if(bank.place(selected,n)){
    placing=false;paint('Готово! '+bank.values(selected).name+' · место '+(n+1));note(624,.21,.06,959)
   }
  }
  return b
 }
 function paint(message){
  const h=bank.values(selected),deck=bank.deck
  $('picks').replaceChildren(...deck.map(card))
  $('picks').classList.toggle('placing',placing)
  $('shelf').replaceChildren(...models.map((_,i)=>card(i)))
  const extra=document.createElement('button')
  extra.id=bank.welcome?'gift':'boxInfo'
  extra.innerHTML=chestIcon+'<span>'+(bank.welcome?'Забрать':'Сундуки')+'</span>'
  extra.onclick=bank.welcome?gift:$('odds').onclick
  $('shelf').append(extra)
  $('owned').textContent=bank.owned+' / '+models.length
  $('pickHint').textContent=message||(placing?h.name+' · нажми на место в колоде':'Первые двое начинают бой. Выбери героя внизу.')
  const advance=!!h.need&&h.owned
  const stat=(s,k,v)=>'<span>'+s+' <b>'+k+'</b>'+(advance?' <i>→ '+v+'</i>':'')+'</span>'
  $('heroSheet').innerHTML=`
   <div class="heroName">${h.name} ${badge(selected)}</div>
   <div class="job">${h.owned?'УР. '+h.level+' · ':''}${h.job} · ${h.cost} энергии</div>
   <div class="statRow">${stat('Здоровье',h.hp,h.nextHP)}${stat('Урон',h.dmg,h.nextDmg)}</div>
   <div class="job">${h.skill}${h.bonus.charge?' · Заряд +'+h.bonus.charge+'%':''}</div>
   <div class="actions">${h.owned?`
    <button class="chunk green" id="grow" ${ready(h)?'':'disabled'}>${advance?'Улучшить '+h.copies+'/'+h.need:'Макс. уровень'}</button>
    <button class="chunk" id="equip">${placing?'Отмена':deck.includes(selected)?'Сменить место':'В колоду'}</button>`
    :'<span>Открой героя в сундуке</span>'}</div>
   ${bank.saved?'':'<small>Прогресс сохранится только до закрытия игры</small>'}`
  if(h.owned){
   $('equip').onclick=()=>{placing=!placing;paint()}
   $('grow').onclick=()=>{
    if(!bank.levelUp(selected))return
    attack=1;paint(h.name+' · уровень '+(h.level+1)+'! Здоровье и урон выросли.')
    $('heroSheet').animate([{filter:'brightness(3)'},{filter:'none'}],{duration:720})
    ;[523,659,784,1047].forEach((f,j)=>note(f,.51,.06,f,'sine',j*.085))
   }
  }
 }
 window.addEventListener('keydown',e=>{
  if(root.hidden||e.key!=='Escape')return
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
  model.userData.pose(t,0,attack,0)
  return [studio,cam]
 }
 return {get active(){return !root.hidden},draw,show,hide,notify}
}
