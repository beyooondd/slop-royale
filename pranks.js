import {blackout} from './scare-audio.js'
// Cosmetic only. No simulation RNG, no game inputs and no replay history.
export function combination(){
 const held=new Set(),keys=['KeyV','KeyB','KeyN','KeyM']
 let pos=0,last=0
 function reset(){held.clear();pos=0}
 function down(code,now){
  if(now-last>1000)pos=0
  last=now
  if(keys.includes(code))held.add(code)
  pos=keys[pos]===code?pos+1:Number(code===keys[0])
  if(pos!==4&&held.size!==4)return false
  reset()
  return true
 }
 return {reset,down,up:code=>held.delete(code)}
}

export function pranks({channel,active,hint,note,hush,scream,silence}){
 const $=id=>document.getElementById(id)
 const toggle=$('prankOpt'),stage=$('stage'),layer=$('prankLayer'),panel=$('prankPanel')
 const combo=combination()
 let timer,last=-1,pending
 function receive(kind){
  if(!active()||document.hidden)return
  if(kind>=4)return show(kind)
  reset()
  pending=kind
  timer=setTimeout(placed,6000)
 }
 function placed(){
  if(pending==null)return
  const kind=pending
  pending=undefined
  clearTimeout(timer)
  if(!toggle.checked||!active()||document.hidden)return
  show(kind)
 }
 function reset(){
  clearTimeout(timer);combo.reset();pending=undefined;silence()
  stage.classList.remove('flipped')
  layer.hidden=true;layer.replaceChildren();panel.hidden=true
 }
 function show(kind){
  if(!active()||document.hidden)return
  reset()
  layer.hidden=false
  layer.className='prank'+kind
  if(kind<4){
   const face=document.createElement('div')
   face.style.backgroundPosition=(kind%2*100)+'% '+(kind>1?100:0)+'%'
   layer.append(face)
   layer.classList.add('blackout')
   hush()
   scream(kind)
   timer=setTimeout(()=>{
    layer.classList.remove('blackout')
    timer=setTimeout(()=>{layer.hidden=true;layer.replaceChildren()},2400)
   },blackout*1000)
   return
  }else if(kind===4){
   stage.classList.add('flipped')
   note(725,.47,.07,108,'triangle')
  }else if(kind===5){
   layer.innerHTML='<article><b>Slop.exe <span>×</span></b><div><i>×</i>Критическая ошибка<br>skill.dll не найден</div><strong>Смириться</strong></article>'
   note(523,.18,.065,523,'triangle');note(392,.36,.07,392,'triangle',.14)
  }else if(kind===6){
   for(let j=0;j<32;j++){
    const cursor=document.createElement('i')
    cursor.style.cssText='left:'+Math.random()*95+'%;top:'+Math.random()*89+'%;animation-delay:-'+Math.random()+'s'
    layer.append(cursor)
   }
   for(let j=0;j<5;j++)note(900,.03,.035,144,'triangle',j*.1)
  }else if(kind===7){
   layer.innerHTML='<article><b>:(</b>Башня столкнулась с проблемой.<br>Собираем оправдания…<br><small>SLOP ROYALE · 99% · КОД — Я ЛАГАЛ</small></article>'
   note(170,.48,.045,100,'square')
  }else{
   layer.innerHTML='<article>ГА-ГА-ГА!</article>'
   for(let k=0;k<7;k++){
    const goose=document.createElement('i')
    goose.style.cssText='top:'+k*13+'%;animation-delay:'+k*.06+'s'
    layer.append(goose)
   }
   for(let j=0;j<3;j++)note(260,.16,.04,488,'sawtooth',.21*j)
  }
  timer=setTimeout(()=>{
   stage.classList.remove('flipped')
   layer.hidden=true;layer.replaceChildren()
  },kind===4?1650:1460)
 }
 function send(kind){
  if(!active())return
  panel.hidden=true
  if(kind<0){
   const pool=[0,1,2,3].filter(n=>n!==last)
   kind=pool[Math.floor(Math.random()*pool.length)]
  }
  const duel=channel()
  if(duel){
   if(!toggle.checked)return hint('Включи розыгрыши в меню 👻')
   const wait=duel.prank(kind)
   if(wait<0)return hint('Соперник не включил розыгрыши')
   if(wait)return hint('Перезарядка · '+wait+' с')
   hint('Отправлено · '+(kind<4?'Скример':names[kind-4]),1.1)
  }else show(kind)
  if(kind<4)last=kind
 }
 const names=['Переворот','Ошибка','Курсоры','Синий экран','Гуси']
 const keys=['G','H','J','K','L']
 const enable=$('prankSwitch')
 function label(){
  enable.textContent=toggle.checked?'Розыгрыши включены ✓':'Включить розыгрыши'
  enable.setAttribute('aria-pressed',String(toggle.checked))
 }
 enable.onclick=()=>{toggle.checked=!toggle.checked;label();if(!toggle.checked)reset()}
 $('prankButton').onclick=()=>{
  label()
  enable.hidden=!channel()
  $('prankMode').textContent=channel()?'Сопернику · раз в 12 с':'Показать себе'
  panel.hidden=!panel.hidden
 }
 for(const [j,name] of ['Скример',...names].entries()){
  const b=document.createElement('button')
  b.innerHTML='<kbd>'+(j?keys[j-1]:'VBNM')+'</kbd>'+name
  b.onclick=()=>send(j?j+3:-1)
  panel.append(b)
 }
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.altKey||e.ctrlKey||!active()||e.target.closest?.('input,textarea,[contenteditable]'))return
  if(e.code==='Escape'){reset();return}
  if(combo.down(e.code,performance.now()))send(-1)
  const k=keys.indexOf(e.code.slice(3))
  if(k>=0&&e.code.startsWith('Key'))send(4+k)
 })
 window.addEventListener('keyup',e=>combo.up(e.code))
 window.addEventListener('blur',reset)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()})
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#prankButton,#prankPanel'))panel.hidden=true})
 return {enabled:()=>toggle.checked,receive,placed,reset}
}
