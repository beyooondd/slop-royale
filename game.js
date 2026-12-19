import {takeoverDisplay} from './takeover.js'
import {tournamentUI} from './cup.js'
import {friends} from './friends.js'
import {mix} from './sound.js'
import covers from './art/covers.js'
import {Battle,hz,keepHP} from './battle.js'
import {makeCamera,targeting,squadView} from './field.js'
import {battleEffects} from './fx.js'
import {practice} from './practice.js'
import {controls,relativePoint} from './controls.js'
import {showcase,fullscreen} from './lobby.js'
import {connectDuel,inviteLink,asRoomId,previousDuel,forgetDuel} from './duel.js'
import {collection} from './album.js'
import {treasury,activeIds,rank,rarity,boxes} from './loot.js'
import {makeDial} from './chrono.js'
import {modes,createBot,draftPairs,decks} from './bot.js'
import {createRaids} from './raids.js'
import {occlude} from './ao.js'
import {reaction} from './finale.js'
import {indexed,opponent,stats} from './optimize.js'
import * as T from 'three'
import {hero,roster} from './hero.js'
import {lights} from './light.js'
import {court,lanes,blue,red} from './garden.js'
import {titles,arena,climate} from './arenas.js'
import {seeded,PI,TAU,sin,cos,abs,min,max,R,C,V,group,clamp,glow,shade,box,ball,batch,cyl,metal,tor,lit,stone} from './mesh.js'
const $=id=>document.getElementById(id),view=$('view'),modal=$('modal'),hud=$('hud')
const svg=path=>'<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>',keep=svg('M4 3h4v4h2V3h4v4h2V3h4v7l-2 2 1 7h2v3H3v-3h2l1-7-2-2zm7 12v5h2v-5z')
$('pause').innerHTML=svg('M5 4h5v16H5zm9 0h5v16h-5z')
$('gallery').innerHTML=svg('M12 2a5 5 0 1 0 0 10 5 5 0 1 0 0-10M3 22v-3q1-5 9-5t9 5v3z')
const settings={music:26,effects:76,muted:false}
try{
 const saved=JSON.parse(localStorage.getItem('slop.audio'))
 for(const k of ['music','effects'])if(Number.isFinite(saved?.[k]))settings[k]=clamp(saved[k],0,100)
 settings.muted=saved?.muted===true
}catch{}
let ac,mixer
function saveMix(){
 try{localStorage.setItem('slop.audio',JSON.stringify(settings))}catch{}
 mixer?.levels()
}
const soundIcon=()=>$('sound').innerHTML=svg('M2 9h4l6-5v16l-6-5H2z'+(settings.muted?'M15 8l3 3 3-3 1 1-3 3 3 3-1 1-3-3-3 3-1-1 3-3-3-3z':'M15 7q6 5 0 10v-3q2-2 0-4zm2-4q12 9 0 18l-1-2q10-7 0-14z'))
soundIcon()
function note(f,d=.23,amp=.04,end=f,type='sine',delay=0){
 if(!mixer||settings.muted)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(mixer.fx);o.start(t);o.stop(t+d+.03)
}
function unlockAudio(){
 if(!ac){
  try{ac=new AudioContext()}catch{return}
  mixer=mix(ac,settings)
  document.addEventListener('visibilitychange',mixer.levels)
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{})
}
document.addEventListener('pointerdown',unlockAudio,{capture:true})
document.addEventListener('keydown',unlockAudio,{capture:true,once:true})
$('sound').onclick=()=>{settings.muted=!settings.muted;saveMix();soundIcon();note(740)}
const mobile=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<540
function graphicsError(lost){
 const loading=$('loading'),id=asRoomId(location.href)||previousDuel()?.id
 loading.hidden=false
 loading.textContent=lost?'Потеряно соединение с видеокартой.':'Для игры нужен WebGL 2. Откройте ссылку в Chrome или Safari с аппаратным ускорением.'
 if(id){
  const address=document.createElement('input')
  address.readOnly=true;address.value=inviteLink(id)
  address.setAttribute('aria-label','Ссылка на комнату')
  address.onclick=()=>address.select()
  loading.append(' Комната '+id.toUpperCase(),address)
 }
 const retry=document.createElement('button')
 retry.className='minor';retry.textContent='Перезагрузить'
 retry.onclick=()=>location.reload()
 loading.append(retry)
}
let renderer
try{renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:!mobile,powerPreference:'high-performance'})}
catch{graphicsError(false)}
if(renderer)start(renderer)

function start(r){
view.addEventListener('webglcontextlost',event=>{
 event.preventDefault()
 graphicsError(true)
})
const scene=new T.Scene(),studio=new T.Scene(),viewpoint=makeCamera(),cam=viewpoint.camera,photocam=new T.OrthographicCamera(-1,1,1,-1,.1,50)
lights(scene,r)
r.shadowMap.autoUpdate=false
if(mobile){
 const light=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)
 light.shadow.mapSize.set(1024,1024)
}
studio.environment=scene.environment;studio.environmentIntensity=.46
for(let o of scene.children)if(o.isLight){let l=o.clone();l.castShadow=false;studio.add(l)}
for(let [x,c] of [[-5,0xff5583],[5,0x538aff]]){let o=new T.DirectionalLight(c,2.4);o.position.set(x,1,-4);studio.add(o)}
// Only build a rig when it is first shown. The album and deck use baked
// portraits so loading a room never has to synchronously read back the GPU.
const models=[]
for(let i=0;i<roster.length;i++){
 let model
 Object.defineProperty(models,i,{get:()=>model??=seeded(317+i,()=>indexed(occlude(hero(i))))})
}
const pictures=covers.map(src=>src?'url('+src+')':'none')
$('left').querySelector('i').style.backgroundImage=pictures[0];$('right').querySelector('i').style.backgroundImage=pictures[1]

r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
scene.background=C(0x263953)
let mapIndex=0,current,mode=modes.easy
const mainBank=treasury(roster)
let temporaryDeck=null
const bank={
 ...mainBank,
 get active(){return temporaryDeck?-1:mainBank.active},
 get deck(){return temporaryDeck?.slice()||mainBank.deck},
 get welcome(){return !temporaryDeck&&mainBank.welcome},
 get owned(){return temporaryDeck?activeIds.length:mainBank.owned},
 get saved(){return mainBank.saved},
 values(i){
  const row=mainBank.values(i)
  return temporaryDeck?{...row,owned:true,copies:0,need:0}:row
 },
 place(i,pos){
  if(!temporaryDeck)return mainBank.place(i,pos)
  const old=temporaryDeck.indexOf(i)
  if(old>=0)temporaryDeck[old]=temporaryDeck[pos]
  temporaryDeck[pos]=i
  return true
 },
 levelUp(i){return !temporaryDeck&&mainBank.levelUp(i)}
}
let lineup=bank.deck,rival=bank.deck
const rarityColor=['#daf9ff','#42c6ff','#f875ff','#ffcb39','#9053ff','#ffad23','#ff235c']
const badge=i=>'<span data-hero="'+i+'" class="rank rank'+rank[i]+'">'+rarity[rank[i]]+'</span>'
let bot=modes.easy,duel=null,sideMe=1,home=true,firstMap=0,roundNo=0,points=[0,0],loot=null,openedAt=-1,waiting=false
let gallery=-1,turn=0,trial=0,playing=false,done=false,tm=0,hintEnd=0,ending=null,endTime=0
let game,botThink,accum=0,format='series',draftDeck=null,training=false,readyToPlay=true,spin=null
const pending=new Set(),endings=[]
const dial=makeDial($('stage'),$('dial'),$('remaining'))
let splash
const draftKey='slop.solo.draft.v1'
function savedDraft(){
 try{
  const data=JSON.parse(sessionStorage.getItem(draftKey))
  if(!data||Date.now()-data.time>1800000||data.mine.length!==8||data.other.length!==8)return null
  const cards=[...data.mine,...data.other]
  if(new Set(cards).size===16&&cards.every(i=>Number.isInteger(i)&&rank[i]>=0))return data
 }catch{}
 return null
}
function forgetDraft(){
 try{sessionStorage.removeItem(draftKey)}catch{}
}
let compact=mobile||navigator.deviceMemory<=4
$('resumeDraft').onclick=()=>{
 const saved=savedDraft()
 if(!saved)return menu()
 compact=true;format='draft';draftDeck=saved
 chooseBot()
}
fullscreen($('stage'),$('full'))
const formats={
 series:['Серия до 3 побед','Арены меняются после каждого раунда. Сундук за победу в серии.'],
 quick:['Один бой','Одна арена, одна попытка. Сундук за каждые 3 победы в одиночных боях.'],
 draft:['Драфт','Выбери восемь карт из пар. Остальные достанутся боту. Уровни равны.'],
 double:['Эликсир ×2','Удвоенное восстановление для обеих сторон с первой секунды и в овертайме. Без бомб.'],
 rush:['Хаос ×2','Двойная энергия со старта. Уворачивайся от бомб. В овертайме энергия ×3.']
}
const roomNames={double:'Эликсир ×2',trio:'Каждый за себя',duel:'Дуэль 1 на 1',teams:'Бой 2 на 2',draft:'Драфт 1 на 1'}
let netMode='duel',seatMe=1,roomDecks=null
const formatName=()=>duel?roomNames[duel.mode]:formats[format][0]
const series=()=>duel?duel.mode!=='trio':format==='series'
const banners={1:'Синие',[-1]:'Красные',2:'Золотые'}
const spectating=()=>duel?.mode==='trio'&&!home&&game?.trio&&!!game.tower(seatMe).outAt&&game.tower(seatMe).outAt<=duel.confirmedTick
hud.insertAdjacentHTML('beforeend','<section id="forts"></section><div id="observer">КРЕПОСТЬ ПАЛА · ВЫ НАБЛЮДАЕТЕ</div>')
function resetSeries(){
 points=[0,0];roundNo=0;loot=null;openedAt=-1;training=false
}
function hint(msg='',duration=2){$('hint').textContent=msg;hintEnd=tm+duration}
let social,cup
function menu(message='',keepInvite=false){
 if(cup?.fighting)return cup.returnToBoard(message)
 social?.close()
 if(draftDeck)forgetDraft()
 const canResume=!!savedDraft()
 $('resumeDraft').hidden=!canResume
 $('formatButton').hidden=canResume
 album.hide();bank.reload();album.notify()
 if(duel){duel.close(!message&&!spectating()&&(!done||series()&&Math.max(...points)<3));duel=null;resize()}
 seatMe=sideMe=1;roomDecks=null;mode=bot;waiting=false;resetSeries();draftDeck=null
 $('stage').classList.remove('guest','online','trio','spectating')
 done=playing=false;home=true;ending=null;dial.hide();raids.clear();input.clear()
 close();hud.hidden=true;$('home').hidden=false;$('draft').hidden=true
 $('metrics').hidden=true
 $('roomStatus').textContent=message
 $('shareBox').hidden=true;$('createBox').hidden=false
 $('rooms').hidden=!message;$('homeChoices').hidden=!!message
 $('homePanel').classList.toggle('room',!!message)
 $('roomCode').value=''
 $('roomTitle').textContent='Игра по сети'
 $('rooms').classList.remove('invited')
 $('manualInvite').hidden=true
 $('resume').hidden=!previousDuel()
 $('formatButton').textContent=formats[format][0]
 if(!keepInvite&&asRoomId(location.href))try{
  const url=new URL(location.href)
  url.searchParams.delete('duel');url.hash=''
  history.replaceState(null,'',url)
 }catch{}
}
function pickFormat(){
 $('draft').hidden=false
 $('draft').innerHTML='<div class="chooser"><h1>Режим игры</h1><section></section><button class="minor">Назад</button></div>'
 $('draft').querySelector('button').onclick=()=>{$('draft').hidden=true}
 for(const [id,[name,description]] of Object.entries(formats)){
  const b=document.createElement('button')
  b.className='modeChoice'
  b.setAttribute('aria-pressed',String(format===id))
  b.innerHTML='<b>'+name+'</b><span>'+description+'</span>'
  b.onclick=()=>{
   format=id;$('formatButton').textContent=name;$('draft').hidden=true;note(491)
  }
  $('draft').querySelector('section').append(b)
 }
}
$('formatButton').onclick=pickFormat
function draft(choices=draftPairs(),submit=null){
 const mine=[],other=[],picks=[]
 const panel=$('draft')
 // Capture the actual arena once. No live blur pass or animated lobby behind the draft.
 r.shadowMap.enabled=!compact
 enterMap(submit?firstMap:mapIndex)
 const backdrop=document.createElement('canvas')
 backdrop.width=900;backdrop.height=488
 const hidden=scene.children.filter(o=>o.visible&&!o.isLight&&o!==current.root)
 const towers=current.buildings.map(o=>o.a.visible)
 hidden.forEach(o=>o.visible=false)
 current.buildings.forEach(o=>o.a.visible=true)
 r.shadowMap.needsUpdate=true
 renderFrame(scene,makeCamera().camera)
 backdrop.getContext('2d').drawImage(view,0,0,900,488)
 hidden.forEach(o=>o.visible=true)
 current.buildings.forEach((o,j)=>o.a.visible=towers[j])
 panel.classList.add('drafting')
 panel.hidden=false
 panel.innerHTML=`<button class="minor draftExit">‹ Меню</button>
 <header class="rack opponentRack"><strong>Соперник</strong><div></div></header>
 <section class="duoPick"><h1>Выбери карту</h1><div class="pair"></div>
 <div class="draftProgress"><i></i><b></b></div>
 <p>${submit?'Ещё 4 карты передаст соперник':'Вторая карта достанется боту'}</p></section>
 <footer class="rack playerRack"><strong>Вы</strong><div></div></footer>
 <button class="minor draftHelp" aria-label="Описание карт">?</button>
 <section class="draftDetails" hidden></section>`
 panel.prepend(backdrop)
 const details=panel.querySelector('.draftDetails')
 panel.querySelector('.draftHelp').onclick=()=>details.hidden=false
 function leave(){panel.hidden=true;panel.classList.remove('drafting');panel.replaceChildren()}
 panel.querySelector('.draftExit').onclick=()=>{leave();menu()}
 function rack(selector,ids){
  const row=panel.querySelector(selector+' div')
  row.replaceChildren()
  for(let k=0;k<8;k++){
   const i=ids[submit&&seatMe<0?k-4:k],slot=document.createElement('span')
   if(i==null)slot.textContent='?'
   else{
    slot.dataset.hero=i;slot.dataset.rank=rank[i];slot.style.setProperty('--picture',pictures[i]);slot.style.backgroundImage=pictures[i]
    slot.title=roster[i].name
    slot.innerHTML='<em>'+roster[i].cost+'</em>'
    if(k===ids.length-1+(submit&&seatMe<0?4:0))slot.className='dealt'
   }
   row.append(slot)
  }
 }
 function show(){
  const n=mine.length
  if(n===choices.length){
   leave()
   if(submit)return submit(picks)
   draftDeck={mine,other}
   try{sessionStorage.setItem(draftKey,JSON.stringify({mine,other,time:Date.now()}))}catch{}
   chooseBot();return
  }
  rack('.opponentRack',other);rack('.playerRack',mine)
  panel.querySelector('.draftProgress i').style.width=100*n/choices.length+'%'
  panel.querySelector('.draftProgress b').textContent='Карта '+(n+1)+' из '+choices.length
  const pair=panel.querySelector('.pair')
  pair.replaceChildren()
  details.innerHTML=choices[n].map(i=>'<article><b>'+roster[i].name+' · '+roster[i].skill+'</b><p>'+roster[i].info+'</p></article>').join('')+'<button class="minor">К выбору</button>'
  details.querySelector('button').onclick=()=>details.hidden=true
  for(const [pos,i] of choices[n].entries()){
   const h=roster[i],b=document.createElement('button')
   b.className='draftCard';b.dataset.hero=i;b.dataset.rank=rank[i]
   b.style.setProperty('--rim',rarityColor[rank[i]])
   b.setAttribute('aria-label',h.name+', '+h.cost+' энергии. '+h.info)
   b.title=h.info
   b.innerHTML='<span></span><b>'+h.name+'</b><em>'+h.cost+'</em>'
   b.firstChild.style.backgroundImage=pictures[i]
   b.onclick=()=>{picks.push(pos);mine.push(i);other.push(choices[n][1-pos]);note(422+n*40);show()}
   pair.append(b)
  }
 }
 show()
}
function chooseBot(){
 if(format==='draft'&&!draftDeck)return draft()
 bank.reload();lineup=draftDeck?.mine||bank.deck
 resetSeries()
 if(!draftDeck){
  home=false;$('home').hidden=true;init();note(613,.21,.045,911)
  return
 }
 // Let the browser release the picker and paint feedback before arena creation.
 $('draft').replaceChildren()
 $('loading').textContent='Загружаем арену…'
 $('loading').hidden=false
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(r.getContext().isContextLost())return
  try{
   init()
   home=false;$('home').hidden=true
   $('loading').hidden=true
   note(613,.21,.045,911)
  }catch(error){
   console.error(error)
   $('loading').textContent='Не удалось открыть арену. Колоду можно восстановить после перезагрузки.'
   const retry=document.createElement('button')
   retry.className='minor';retry.textContent='Перезагрузить'
   retry.onclick=()=>location.reload()
   $('loading').append(retry)
  }
 }))
}
const filePlay=location.protocol==='file:'
function selectNetMode(mode){
 netMode=mode
 for(const button of $('netModes').children)button.setAttribute('aria-pressed',String(button.dataset.net===mode))
 const help={double:'Дуэль до трёх побед. Эликсир ×2 с первой секунды, без бомб.',trio:'Три крепости, каждый за себя. Через 3 минуты побеждает крепость с наибольшим запасом здоровья.',duel:'Серия до трёх побед. Уровни и бонусы отключены.',draft:'Каждый выбирает по 4 карты из пар и отдаёт остальные сопернику.',teams:'Первые двое играют вместе против следующих двух. У каждого своя энергия.'}
 $('roomStatus').textContent=help[mode]+(filePlay?' Локальный файл работает только во вкладках одного браузера.':'')
}
for(const button of $('netModes').children)button.onclick=()=>selectNetMode(button.dataset.net)
function roomPage(){
 $('rooms').hidden=false;$('homeChoices').hidden=true;$('homePanel').classList.add('room')
 $('resume').hidden=!previousDuel()
 selectNetMode(netMode)
}
function roomProgress(count,total){
 if(!duel||!home)return
 if(seatMe===1&&count<total&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
  $('roomStatus').textContent='Игроки '+count+' / '+total+' · Эта ссылка работает только на этом компьютере. Для Wi-Fi нужен сетевой адрес сервера.'
  return
 }
 const team=total===4?'Команда '+(sideMe===1?'А':'Б')+' · ':''
 $('roomStatus').textContent=team+'Игроки '+count+' / '+total+' · '+(count===total?'Загружаем арену…':seatMe===1?'Отправьте код или ссылку друзьям.':'Ждём остальных…')
}
async function prepareDraft(channel,picks,attempt=0){
 if(duel!==channel)return
 try{
  const state=await channel.pick(picks)
  if(duel!==channel)return
  if(state.ready){
   lineup=state.deck
   prepareDuel()
   return
  }
  if(state.joined&&!state.picks)return draft(state.pairs,choices=>prepareDraft(channel,choices))
  if(state.picks)$('roomStatus').textContent='Карты выбраны. Ждём соперника…'
  else roomProgress(1,2)
  setTimeout(()=>prepareDraft(channel),600)
 }catch(err){
  if(duel!==channel)return
  if(attempt<4&&(!err.status||err.status>=500))return setTimeout(()=>prepareDraft(channel,picks,attempt+1),750)
  menu(err.status?err.message:'Потеряно соединение при выборе карт')
 }
}
let joining=0
async function findGame(code,saved=null,friend=null){
 if(waiting)return
 const nonce=++joining
 waiting=true
 $('roomStatus').textContent='Подключение…'
 $('createBox').hidden=true;$('resume').hidden=true
 try{
  practiceMode.resetAll();bank.reload()
  const channel=await connectDuel(code,mapIndex,bank.deck,saved,netMode)
  if(nonce!==joining){channel.close();return}
  duel=channel;seatMe=duel.seat;sideMe=duel.side
  $('roomTitle').textContent=roomNames[duel.mode]
  lineup=duel.deck;resetSeries();firstMap=duel.arena
  saved=channel.resume
  if(saved){points=saved.points;roundNo=saved.round}
  if(seatMe===1){
   social?.created(duel,friend)
   $('inviteCode').textContent=duel.id.toUpperCase()
   $('shareBox').hidden=false;$('copyRoom').textContent=filePlay?'Копировать код':'Копировать ссылку'
  }
  $('roomStatus').textContent=saved?'Восстанавливаем ход боя…':'Подключение…'
  if(channel.mode==='draft'&&!channel.draft.ready)prepareDraft(channel)
  else prepareDuel()
 }catch(e){
  if(nonce!==joining)return
  if(saved&&e.status&&e.status<500)forgetDuel()
  waiting=false
  $('resume').hidden=!previousDuel()
  $('createBox').hidden=false;$('roomStatus').textContent=e.status?e.message:filePlay?'Браузер запретил локальное хранилище. Откройте сетевую версию.':'Нет связи с сервером. Повторите попытку.'
 }
}
function prepareDuel(){
 waiting=true
 // Bake one opening card per idle frame in the lobby. Stop as soon as
 // this room starts or closes so expensive work cannot interrupt play.
 const room=duel,opening=lineup.slice(0,4)
 function warm(){
  if(!waiting||duel!==room||!opening.length)return
  void models[opening.shift()]
  if(opening.length)requestAnimationFrame(()=>requestIdleCallback(warm))
 }
 if(window.requestIdleCallback)requestIdleCallback(warm)
 duel.round(roundNo,(other,decks)=>{
  roomDecks=decks;rival=other
  waiting=false;home=false;$('home').hidden=true
  $('stage').classList.toggle('guest',sideMe<0);$('stage').classList.add('online')
  mapIndex=(firstMap+roundNo)%titles.length
  resize();init();playing=true;refresh(0);cup?.ready()
  hint(game.trio?'Вы — '+banners[seatMe]+' · Ставьте карты в свой круг':'Раунд '+(roundNo+1)+'  •  '+titles[mapIndex],game.trio?4:2)
 },msg=>menu(msg),points,roomProgress,()=>game.checkpoint())
}
function nextRound(){
 if(waiting)return
 roundNo++
 if(duel){
  const btn=modal.querySelector('.action')
  btn.textContent='Ждём остальных…';btn.disabled=true;prepareDuel()
 }else{
  mapIndex=(firstMap+roundNo)%titles.length;init();playing=true;refresh(0)
  hint('Раунд '+(roundNo+1)+'  •  '+titles[mapIndex])
 }
}
$('solo').onclick=chooseBot
$('soloDraft').onclick=()=>{format='draft';draft()}
$('pvp').onclick=roomPage
$('createRoom').onclick=()=>findGame('')
$('resume').onclick=()=>{const prev=previousDuel();if(prev)findGame(prev.id,prev)}
$('joinRoom').onclick=()=>{
 const id=asRoomId($('roomCode').value)
 const prev=previousDuel()
 if(id)findGame(id,prev?.id===id?prev:null)
 else $('roomStatus').textContent='Введите 10 символов или вставьте ссылку'
}
$('roomCode').onkeydown=e=>{if(e.key==='Enter')$('joinRoom').click()}
$('copyRoom').onclick=async()=>{
 if(!duel)return
 const invite=filePlay?duel.id.toUpperCase():inviteLink(duel.id)
 try{await navigator.clipboard.writeText(invite);$('copyRoom').textContent=filePlay?'Код скопирован!':'Ссылка скопирована!'}
 catch{
  const field=$('manualInvite')
  field.hidden=false;field.value=invite;field.focus();field.select()
  $('roomStatus').textContent='Скопируйте выделенный текст'
 }
}
$('backHome').onclick=()=>{joining++;menu()}
$('menuBack').onclick=()=>menu()

let soloWins=0
try{soloWins=Number(localStorage.getItem('slop.solo'))%3||0}catch{}
function finishRound(dif,description,welcome=false){
 if(done)return
 if(draftDeck)forgetDraft()
 dial.hide();raids.clear();input.clear();done=true;playing=false
 duel?.finish()
 const win=dif>0
 if(!welcome&&dif)points[win?0:1]++
 if(cup?.fighting)return cup.finish(Math.sign(dif)*sideMe,win)
 const final=welcome||!series()||Math.max(...points)===3
 const title=welcome?'Подарок':!dif?'Ничья':final?(win?'Победа':'Поражение'):(win?'Раунд выигран':'Раунд проигран')
 const next=titles[(firstMap+roundNo+1)%titles.length]
 let chestWin=win&&final&&(!training||welcome)
 if(chestWin&&!welcome&&!series()){
  const n=soloWins+1
  soloWins=n%3
  chestWin=n>=3
  try{localStorage.setItem('slop.solo',String(soloWins))}catch{}
 }
 close();hud.hidden=true;modal.hidden=false
 modal.className='result '+(win?'won':'lost')+(chestWin?' treasure':'')
 ending=endings[+win]??=reaction(models[5],studio,win);endTime=tm
 const prize=chestWin?bank.prize(Math.random,welcome):null
 if(welcome&&!prize){menu();album.show();return}
 loot=prize;openedAt=-1
 const panel=document.createElement('div')
 panel.className='panel'
 panel.innerHTML='<div class="brand">SLOP <b>ROYALE</b></div><h1>'+title+'</h1><div class="scoreline"><b>'+points[0]+'</b><small>'+(series()?final?'ИТОГ СЕРИИ':'РАУНД '+(roundNo+1):formatName())+'</small><b>'+points[1]+'</b></div><p id="afterRound">'+(chestWin?boxes[prize.tier]+' сундук':training?'Тренировка · без наград':final?description+(!series()?' · До сундука '+(3-soloWins):''):'Далее · '+next)+'</p><button class="action">'+(chestWin?'Открыть сундук':final?series()?'Новая серия':'Ещё раз':'Следующий раунд')+'</button><button class="minor leave">В меню</button>'
 if(duel?.mode==='trio')panel.querySelector('.scoreline').innerHTML='<small>'+(game.result.winner?'Победили '+banners[game.result.winner]:'Каждый за себя')+'</small>'
 if(welcome)panel.querySelector('.scoreline').innerHTML='<small>СТАРТОВЫЙ СУНДУК</small>'
 modal.replaceChildren(panel)
 const action=panel.querySelector('.action'),exit=panel.querySelector('.leave')
 const again=()=>{
  if(duel){menu();roomPage();return}
  mapIndex=firstMap;if(draftDeck){menu();draft()}else chooseBot()
 }
 exit.onclick=()=>menu()
 action.onclick=final?again:nextRound
 if(chestWin){
  const touch=document.createElement('button');touch.id='openBox';touch.setAttribute('aria-label','Открыть награду')
  modal.append(touch)
  exit.hidden=true
  touch.onclick=action.onclick=()=>{
   if(openedAt>=0)return
   openedAt=tm;touch.remove();action.disabled=true
   modal.classList.add('revealed')
   const text=$('afterRound')
   text.setAttribute('aria-live','polite');modal.style.setProperty('--loot',['#65eaff','#cf82ff','#ffbf41'][prize.tier])
   {
    const copies=prize.copies?'+'+prize.copies+' '+['','карта','карты','карты'][prize.copies]:''
    const details=[copies,prize.gain?prize.label+' +'+prize.gain+'%':''].filter(Boolean).join(' · ')
    text.innerHTML='<span class="prizeFace"></span><span class="prizeName">'+roster[prize.i].name+'<b>'+(prize.isNew?'Новый герой!':copies)+'</b><small>'+(prize.isNew?details:prize.gain?prize.label+' +'+prize.gain+'%':'')+(prize.saved?'':' • До закрытия игры')+'</small></span>'
    text.firstChild.dataset.hero=prize.i;text.firstChild.dataset.rank=rank[prize.i];text.firstChild.style.setProperty('--picture',pictures[prize.i]);text.firstChild.style.backgroundImage=pictures[prize.i]
    text.firstChild.style.borderColor=rarityColor[rank[prize.i]]
    text.querySelector('.prizeName').insertAdjacentHTML('afterbegin',badge(prize.i))
   }
   note(127,.48,.076,542,'triangle');note(89,.63,.156,34,'sine',.4)
   if(prize.i===0){
    modal.style.setProperty('--loot','#ffd13d')
    text.animate([{filter:'brightness(4)',transform:'scale(.87)'},{filter:'brightness(1) drop-shadow(0 0 12px gold)',transform:'scale(1)'}],{duration:1300})
    for(const [j,f] of [660,880,1320,1760].entries())note(f,1.1,.045,f,'sine',.92+j*.14)
   }
   const melody=[[392,494,587,784],[440,554,659,880,1109],[523,659,784,1047,1319,1568]][prize.tier]
   melody.forEach((f,j)=>note(f,.87,.064,f,'sine',.44+j*.106))
   action.textContent='В коллекцию'
   setTimeout(()=>{action.onclick=()=>{menu();album.show(prize.i)};action.disabled=false;exit.hidden=false},1540)
  }
 }
 ;(win?[392,494,587,784,988]:[392,349,294,220]).forEach((v,j)=>note(v,.61,.039,v,'triangle',.117*j))
}
function drawResult(){
 renderFrame(...ending(tm-endTime,$('stage').clientWidth/$('stage').clientHeight,loot?.tier??0,openedAt<0?0:tm-openedAt))
}

try{const key=localStorage.getItem('slop.difficulty');if(Object.hasOwn(modes,key))mode=bot=modes[key]}catch{}
for(const button of $('difficulty').querySelectorAll('button')){
 button.onclick=()=>{
  if(playing||done||!modal.hidden)return
  const key=button.dataset.mode
  if(mode===modes[key])return
  mode=bot=modes[key]
  try{localStorage.setItem('slop.difficulty',key)}catch{}
  init()
  note(mode===modes.easy?510:186,.35,.065,mode===modes.easy?792:76,'triangle')
 }
}
try{let saved=localStorage.getItem('sakura.arena');if(['0','1','2','3'].includes(saved))mapIndex=+saved}catch{}
const maps=[]
function enterMap(index){
 if(current)current.root.visible=false
 mapIndex=index
 current=maps[index]??=seeded(9128+index,()=>arena(scene,index,compact))
 current.root.visible=true;climate(scene,index)
 $('title').textContent=titles[index]

 if(!duel&&!roundNo)try{localStorage.setItem('sakura.arena',String(index))}catch{}
}
const pedestal=group(studio)
cyl(pedestal,0x273150,0,-.116,0,1.1,1.167,.17,metal,80)
cyl(pedestal,0x3c4868,0,-.041,0,1.04,1.04,.057,stone,80)
for(let d of [.723,.893,1.108])tor(pedestal,0xf2bc68,0,d>1?-.118:-.01,0,d,.012).rotation.x=PI/2
for(let j=0;j<20;j++)box(pedestal,0xffdc92,.812*sin(j*PI/10),-.006,.812*cos(j*PI/10),.047,.008,.047,metal).rotation.y=j*PI/10+PI/4
batch(pedestal,false);shade(studio,0,0,2.33,1.61,.95,.004)
const halo=glow(studio,blue,0,1.23,-1,4.2,.51)
const album=collection({bank,pictures,models,studio,cam:photocam.clone(),halo,badge,note,menu,
 previewVoice:()=>mixer?.event('whine',{x:0},null,1),
 gift(){
 album.hide();home=false;finishRound(1,'',true)
}})
$('albumBtn').onclick=()=>album.show()

let resolution=1,sampleTime=0,sampleFrames=0,fastWindows=0
// Only change the drawing buffer after sustained load. DOM controls stay native.
function tuneResolution(dt){
 if(dt<=0||document.hidden)return
 sampleTime+=dt;sampleFrames++
 if(sampleTime<1.5)return
 const fps=sampleFrames/sampleTime
 sampleTime=sampleFrames=0
 fastWindows=fps>56?fastWindows+1:0
 const next=fps<44?max(.65,resolution-.125):fastWindows>=4?min(1,resolution+.125):resolution
 if(next!==resolution){resolution=next;fastWindows=0;resize()}
}
function resize(){
 let w=$('stage').clientWidth,h=$('stage').clientHeight
 r.setPixelRatio(min(devicePixelRatio,duel?1.2:mobile?1.5:1.55,(duel?(mobile?1024:1536):mobile?1300:2100)/w)*resolution);r.setSize(w,h,false)
 let aspect=w/h;Object.assign(photocam,{left:-1.38*aspect*.59,right:1.38*aspect*1.41,top:1.38,bottom:-1.38});photocam.updateProjectionMatrix()
}
resize();window.addEventListener('resize',resize)
const squad=squadView(scene,models,viewpoint,castUnit)
const aim=targeting(scene,models,viewpoint)
const effects=battleEffects(scene,viewpoint,note)
const raids=createRaids(scene,$('raid'),{
 hit:(a,b,n,s)=>game.damage(a,b,n,s),note,blast:effects.blast,rumble:v=>effects.shake(v)
},()=>game.random())
const practiceMode=practice({
 duel:()=>!!duel||waiting||!$('rooms').hidden,enabled:()=>game&&!home&&!done&&modal.hidden,
 canEdit:()=>!cup?.open&&home&&!album.active&&$('draft').hidden,
 onChange(key){
  if(key==='all'||key==='reset'){
   temporaryDeck=practiceMode.settings.all?mainBank.deck:null
   album.notify()
  }
  if(!home&&game&&!done&&practiceMode.active)training=true
 },
 onAction(key){
  input.clear()
  if(key==='deck')album.show()
  if(!game||home||done||key==='clear')return
  training=true;playing=true
  if(key==='wipe')for(const a of game.all)if(a.side<0&&!a.structure)game.death(a)
  if(key==='victory')game.death(game.tower(-1,2))
 },
 note
})
const cards=roster.map((h,i)=>{
 const el=document.createElement('button')
 el.className='card'
 el.setAttribute('aria-label',h.name);el.dataset.hero=i;el.dataset.rank=rank[i]
 el.innerHTML='<div style="background-image:'+pictures[i]+'"></div><span>'+h.name+'</span><i>'+h.cost+'</i><em hidden><b></b></em>'
 return el
})
const myTeam=()=>game.teams[seatMe]
function renderHand(replaced=-1){
 const next=myTeam().deck[4]
 $('upcoming').dataset.hero=next
 $('upcoming').dataset.rank=rank[next]
 $('upcoming').style.setProperty('--picture',pictures[next]);$('upcoming').style.backgroundImage=pictures[next]
 $('upcoming').textContent=roster[next].name
 const els=game.hand(seatMe).map((i,n)=>{
  const el=cards[i],h=roster[i]
  el.title=(n+1)+' · '+h.name+' · '+h.cost+' энергии · '+h.info
  el.dataset.key=n+1
  return el
 })
 if(replaced<0)$('deck').replaceChildren(...els)
 else{
  const at=[...$('deck').children].indexOf(cards[replaced])
  if(at>=0){
   cards[replaced].replaceWith(els[at])
   els[at].animate([{transform:'translate(-38%, 22%) rotateY(75deg)',opacity:.24},{transform:'none',opacity:1}],{duration:242,easing:'ease-out'})
  }else $('deck').replaceChildren(...els)
 }
}
function onBattle(type,a,b){
 if(duel?.recovering)return
 if(a?.veil&&a.side!==(game.trio?seatMe:sideMe)&&(type==='attack'||type==='heal'))return
 if(duel?.replaying&&!(duel.newAction&&(type==='spell'||type==='ult')))return
 mixer?.event(type,a,b,sideMe)
 if(type==='spawn'){squad.spawn(a);return}
 if(type==='play'){
  if(a.owner===seatMe){renderHand(a.i);note(392,.22,.058,784)}
  return
 }

 if(type==='overtime'){hint('Овертайм · до первой башни · '+(game.double?'×2':'×3'),3);note(392,.64,.06,784)}
 if(type==='death'&&a.structure&&!a.big)hint(a.side===sideMe?'Башня потеряна':'Путь за мост открыт!',1.6)
 if(type==='ult'){
  if(a.i===6){
   input.clear();hint('');dial.show();note(970,.8,.11,42,'triangle')
  }else hint((a.side===(game.trio?seatMe:sideMe)?'':'Соперник  •  ')+a.skill,1.32)
 }
 if(type==='resume')dial.hide()
 effects.event(type,a,b)
}
let announced=false,previousSecond=181
hud.insertAdjacentHTML('beforeend','<div id="rushEdges"></div><div id="rushCall">ПОСЛЕДНЯЯ МИНУТА<small></small></div>')
function init(){
 social?.close()
 announced=false;previousSecond=181
 hud.classList.remove('lastMinute','countdown','announce')
 r.shadowMap.enabled=!compact
 if(!roundNo)firstMap=mapIndex
 training||=!duel&&practiceMode.active
 const seed=duel?(parseInt(duel.id.slice(-8),16)+roundNo*719)>>>0:Math.floor(Math.random()*4294967296)
 const aiDeck=mode===modes.impossible?decks[10+roundNo%2]:decks[mode===modes.death&&roundNo===2?9:(mapIndex*2+roundNo+Object.values(modes).indexOf(mode))%9]
 if(!duel)rival=draftDeck?.other||aiDeck.ids
 const specs=roster.map((_,i)=>bank.values(i))
 game=new Battle({left:roomDecks?.[1]||lineup,right:roomDecks?.[-1]||rival,seed,
  third:duel?.mode==='trio'?roomDecks[2]:null,
  partners:duel?.mode==='teams'?[roomDecks[2],roomDecks[-2]]:null,
  values:(s,i)=>!duel&&!draftDeck&&s===1?specs[i]:roster[i],
  double:(duel?duel.mode:format)==='double',
  rush:!duel&&format==='rush',emit:onBattle})
 if(!duel)game.practice=practiceMode.settings
 if(!duel&&mode===modes.impossible)game.teams[-1].income=1.3
 botThink=duel?null:createBot(-1,mode,seed^0xdeca)
 dial.hide();input.clear();raids.reset();lastShadow=-1;effects.clean(sideMe);viewpoint.reset()
 ending=null;close();pending.clear()
 $('stage').classList.toggle('trio',game.trio)
 if(game.trio){
  if(current)current.root.visible=false
  current=maps[4]??=seeded(835,()=>court(scene,compact))
  current.root.visible=true;climate(scene,0)
  $('forts').innerHTML=game.buildings.map(b=>'<div data-side="'+b.side+'">'+(b.side===seatMe?'★ ВЫ · ':'')+banners[b.side]+' <b></b></div>').join('')
 }else enterMap(mapIndex)
 hint('');spin=null;accum=0
 squad.reset(game,current,mapIndex,seatMe)
 for(const button of $('difficulty').querySelectorAll('button'))button.setAttribute('aria-pressed',mode===modes[button.dataset.mode])
 $('level').textContent=duel?(duel.mode==='teams'?'2 × 2':duel.mode==='draft'?'Драфт':'1 × 1'):mode.name
 $('level').className=mode===modes.easy||duel?'easy':mode===modes.medium?'medium':mode===modes.impossible?'impossible':mode===modes.death?'death':'demon'
 renderHand()
 $('left').querySelector('i').style.backgroundImage=pictures[lineup[0]]
 $('right').querySelector('i').style.backgroundImage=pictures[rival[0]]
 $('myName').textContent=duel?.mode==='teams'?'Вы + союзник':'Вы'
 $('opponent').textContent=cup?.fighting?cup.opponent():duel?(duel.mode==='teams'?'Соперники':'Друг'):draftDeck?'Драфт':aiDeck.name
 $('series').children[0].textContent=points[0];$('series').children[1].textContent=series()?'РАУНД '+(roundNo+1):formatName().toUpperCase();$('series').children[2].textContent=points[1]
 done=playing=false;modal.hidden=true
 refresh(0)
}
function active(){return !home&&!done&&!spectating()&&modal.hidden&&!game?.stop&&!practiceMode.open}
function close(){
 if(gallery>=0){models[gallery].removeFromParent();gallery=-1}
 modal.className='';modal.hidden=true;hud.hidden=false
}
function step(){
 if(!playing||game.result)return
 if(botThink&&!game.practice?.freeze)botThink(game)
 const frozen=!!game.stop
 game.step()
 if(game.rush&&!frozen&&!game.result)raids.update(1/hz,game.all)
 if(!duel&&game.result)finishRound(game.result.diff*sideMe,game.result.reason)
}
function order(seat,i,x,z,uid){
 if(duel?.replaying){
  game.play(seat,i,x,z,uid)
  return
 }
 if(seat===seatMe)pending.delete(uid?-uid:i)
 const played=game.play(seat,i,x,z,uid)
 if(!played&&seat===seatMe)hint('Ход отменён · положение изменилось')
}
function issue(i,x,z,uid=0){
 const check=game.check(seatMe,i,x,z,uid)
 const key=uid?-uid:i
 if(!check.ok||pending.has(key)){hint(check.reason||'Ход уже отправлен');return false}
 playing=true;hint('')
 if(duel){
  if(duel.command(i,x,z,uid))pending.add(key)
  else hint('Дождитесь синхронизации')
 }else order(1,i,x,z,uid)
}
function candidate(){
 let best=null
 for(const a of game.all)if(a.hp&&a.owner===seatMe&&a.ultimate&&!a.stun&&(!best||a.q>best.q))best=a
 return best
}
function castUnit(a){
 if(!active())return
 input.clear()
 if(!a)return hint('Сначала призовите героя с ультой')
 if(a.q<100)return hint(a.name+' · '+a.skill+' · '+Math.floor(a.q)+'%')
 issue(a.i,0,0,a.uid)
}
const bigButton=$('ult')
bigButton.onclick=()=>castUnit(candidate())
function cycleMap(delta){
 if(home||duel||playing||done||!modal.hidden)return
 mapIndex=(mapIndex+delta+titles.length)%titles.length
 init();note(468,.22,.036,704)
}
$('prev').onclick=()=>cycleMap(-1)
$('next').onclick=$('title').onclick=()=>cycleMap(1)
$('angle').onclick=()=>{if(active()){input.clear();hint(viewpoint.cycle(),1.2)}}
window.addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&active())$('angle').click()})
view.addEventListener('wheel',e=>{
 if(!active()||input.selected>=0)return
 e.preventDefault()
 const pos=viewpoint.world(relativePoint(e,$('stage')),sideMe)
 viewpoint.zoomAt(pos.x,Math.sign(e.deltaY))
},{passive:false})
const input=controls({
 stage:$('stage'),view,cards,active,hand:()=>game.hand(seatMe),
 canUse:i=>{
  if(pending.has(i))return false
  if(myTeam().mana+1e-6>=roster[i].cost)return true
  cards[i].animate([{translate:'-4% 0'},{translate:'4% 0'},{translate:'0 0'}],{duration:158,iterations:2})
  hint('Недостаточно энергии · нужно '+roster[i].cost,1);return false
 },
 hover:(i,p)=>aim.show(game,seatMe,i,p),
 play:(i,p)=>{const {x,z}=viewpoint.world(p,sideMe);return issue(i,x,z)},
 cancel:()=>aim.clear(),
 inspect:i=>{if(!duel&&!game.stop)galleryView(i)},
 selectSound:()=>{hint('');note(590,.18,.04,830)},
 background:e=>{
  if(gallery>=0){spin=relativePoint(e,$('stage')).x;return}
  if(!home&&modal.hidden&&!playing&&!done)playing=true
 },
 pause:{enabled:()=>!home&&!done&&!practiceMode.open,toggle:()=>{if(modal.hidden)$('pause').click();else close()}},
 cycle:cycleMap,cast:()=>castUnit(candidate())
})
window.addEventListener('pointermove',e=>{
 if(spin===null||gallery<0)return
 const x=relativePoint(e,$('stage')).x
 turn+=(x-spin)*11;spin=x
})
window.addEventListener('pointerup',()=>spin=null)
window.addEventListener('pointercancel',()=>spin=null)
document.addEventListener('visibilitychange',()=>{if(!duel&&document.hidden&&playing&&modal.hidden&&!practiceMode.open)$('pause').click()})
const drawTakeover=takeoverDisplay(hud)
function refresh(dt){
 drawTakeover(game,done)
 const placing=input.selected>=0
 $('menuBack').hidden=$('difficulty').hidden=$('map').hidden=$('logo').hidden=playing||done||placing
 $('noReward').hidden=!training
 if(game.stop){
  const a=game.stop.actor,p=viewpoint.project(a.x,1,a.z,sideMe)
  dial.draw(game.stop.age,p.x,p.y)
 }
 if(tm>hintEnd&&$('hint').textContent)hint('')
 const hero=candidate(),amount=hero?Math.floor(hero.q):0,lock=myTeam().lock
 if(duel?.mode==='teams'){
  const partner=sideMe*(Math.abs(seatMe)===1?2:1)
  const name='Вы + союзник · '+Math.floor(game.teams[partner].mana+1e-6)+' ⚡'
  if($('myName').textContent!==name)$('myName').textContent=name
 }
 const ready=amount>=100&&!lock
 const idx=hero?hero.i:-1
 if(bigButton.dataset.hero!=idx){
  bigButton.dataset.hero=idx;bigButton.querySelector('i').hidden=!hero
  bigButton.querySelector('i').style.backgroundImage=pictures[idx]||'none'
  bigButton.title=hero?hero.name+' — '+hero.skill+' (L или Q)':'Сначала призовите героя с ультой'
 }
 bigButton.style.setProperty('--q',amount+'%')
 const state=!hero?'empty':ready?'charged':''
 if(bigButton.className!==state)bigButton.className=state
 const label=bigButton.querySelector('span'),caption=ready?'':lock?Math.ceil(lock)+'с':amount+'%'
 if(label.textContent!==caption)label.textContent=caption
 const phase=game.overtime?(game.double?'ОТ ×2':'ОТ ×3'):game.energyRate()>.6?'×2':''
 if($('timer').dataset.phase!==phase)$('timer').dataset.phase=phase
 const ct=Math.ceil(game.clock),display=Math.floor(ct/60)+':'+String(ct%60).padStart(2,'0')
 if($('timer').textContent!==display)$('timer').textContent=display
 if(playing&&ct!==previousSecond){
  previousSecond=ct
  hud.classList.toggle('lastMinute',ct<=60)
  hud.classList.toggle('countdown',ct<=10)
  if(ct<=60&&!game.overtime&&!announced){
   announced=true
   if(ct>=57){
    $('rushCall').querySelector('small').textContent=game.rush?'ХАОС  ×2':'ЭНЕРГИЯ  ×2'
    hud.classList.add('announce')
    note(155,.7,.21,36,'triangle')
    for(const [k,f] of [220,330,440].entries())note(f,.82,.098,f*1.008,'triangle',k*.12)
   }
  }
  if(ct>0&&ct<=10)note(ct<=3?1175:880,.17,.095,690)
 }
 if(game.trio){
  for(const [j,tower] of game.buildings.entries()){
   const el=$('forts').children[j].lastElementChild,txt=tower.hp?String(Math.ceil(tower.hp)):'✕'
   if(el.textContent!==txt)el.textContent=txt
  }
  $('stage').classList.toggle('spectating',spectating())
  if(spectating()&&placing)input.clear()
 }else for(const side of [1,-1]){
  const n=game.buildings.filter(a=>a.side===side&&a.hp).length,score=$(side===sideMe?'us':'them')
  if(score.dataset.n!=n){score.innerHTML=side===sideMe?keep+n:n+keep;score.dataset.n=n}
  $(side===sideMe?'left':'right').querySelector('b').style.width=100*game.tower(side,2).hp/keepHP+'%'
 }
 const energy=myTeam().mana
 $('mana').firstChild.style.width=energy*10+'%'
 const manaLabel=$('mana').lastChild,units=String(Math.floor(energy+1e-6))
 if(manaLabel.textContent!==units)manaLabel.textContent=units
 for(const i of game.hand(seatMe)){
  cards[i].classList.toggle('low',roster[i].cost>energy+1e-6)
  cards[i].classList.toggle('pending',pending.has(i))
 }
 viewpoint.update(dt,effects.rumble,placing)
 squad.draw(game,tm,dt,placing)
 if(placing&&!spectating()){aim.show(game,seatMe,input.selected,input.cursor);aim.animate(tm)}
}

function dialog(title,txt){
 close();input.clear();modal.hidden=false
 const pause=title==='Пауза'
 modal.innerHTML='<div class="panel"><h1>'+title+'</h1><p>'+txt+'</p><button class="action">Продолжить</button><button class="minor" id="restart">В меню</button></div>'
 modal.querySelector('button').onclick=close
 if(cup?.fighting)$('restart').textContent='К сетке'
 $('restart').onclick=()=>menu()
 if(pause||duel){
  const rack=document.createElement('div')
  rack.id='audioRack'
  for(const [k,name] of [['music','Музыка'],['effects','Эффекты']]){
   const row=document.createElement('label')
   row.innerHTML=name+'<input type="range" min="0" max="100" value="'+settings[k]+'"><output>'+settings[k]+'%</output>'
   row.querySelector('input').oninput=e=>{
    settings[k]=Number(e.target.value);row.lastChild.textContent=settings[k]+'%';saveMix()
   }
   rack.append(row)
  }
  modal.querySelector('.action').before(rack)
 }
 if(pause){
 const toggle=document.createElement('button')
 toggle.id='toggleStats';toggle.textContent=$('metrics').hidden?'Показать счётчики · F3':'Скрыть счётчики · F3'
 toggle.onclick=()=>{flipStats();close()}
 modal.querySelector('.panel').append(toggle)
 }
}
function galleryView(i){
 close();input.clear();gallery=i;turn=i%2?-.49:.45;trial=0
 modal.hidden=false;modal.className='show';hud.hidden=true
 let h=duel?roster[i]:bank.values(i)
 studio.add(models[i]);halo.material.color.set(h.tone);studio.background=C(0x0d1529)
 modal.innerHTML='<div class="panel"><div id="tabs">'+activeIds.map(j=>'<button data-hero="'+j+'" data-rank="'+rank[j]+'" aria-label="'+roster[j].name+'" style="--picture:'+pictures[j]+';background-image:var(--picture);'+(j===i?'border-color:#ffe295':'')+'"></button>').join('')+'</div><small>'+h.job+'　 •　'+h.cost+' энергии</small>'+badge(i)+'<h1>'+h.name+'</h1><p>'+(h.radius?'Радиус '+h.radius:'Здоровье '+h.hp)+'　　 Урон　'+(i===44?'Смертельный':h.dmg)+'</p>'+(h.bonus&&Object.values(h.bonus).some(Boolean)?'<p class="boost">Здоровье +'+h.bonus.hp+'% · Атака +'+h.bonus.dmg+'% · Заряд +'+h.bonus.charge+'%</p>':'')+'<small>'+h.skill+'</small><p>'+h.info+'</p><button class="action" id="attack">Показать атаку</button><p style="text-align:center;font-size:1.64cqh">Потяните за модель, чтобы повернуть</p></div><button class="round">×</button>'
 modal.querySelector('.round').onclick=close
 ;[...$('tabs').children].forEach((el,j)=>el.onclick=()=>galleryView(activeIds[j]))
 $('attack').onclick=()=>{trial=1;note(420,.44,.06,73,'triangle')}
}
$('gallery').onclick=()=>{if(!game.stop&&!duel)galleryView(lineup[0])}
$('logo').onclick=()=>{playing=true;hint('');note(622,.27,.046,986)}
$('pause').onclick=()=>dialog(duel?formatName():'Пауза',spectating()?'Вы можете выйти. Соперники продолжат бой.':duel?'В сетевом бою время не останавливается. При выходе дуэль завершится.':titles[mapIndex]+' · '+mode.name)
$('help').onclick=()=>dialog('Как играть','Перетащи карту или нажми 1–4 и укажи место. Зелёная сетка — доступная земля. Отпусти карту вне поля для отмены. После четырёх ходов можно поставить второго такого же героя.<br><br>Котов можно разделить по мостам. Голуби летят над рекой. Вор и Хомяк идут к постройкам. Молния над бойцом или L / Q — ульта. Между ультами 3,4 с.<br><br>Разрушь боковую башню, чтобы открыть высадку за мостом. Снос главной даёт победу. Последняя минута ×2 энергии. При равенстве башен ещё минута ×3 до первой потери, затем сравнение слабейших башен.')
let last=0,lastRead=-1,lastShadow=-1,lastHome=-1
function flipStats(){$('metrics').hidden=!$('metrics').hidden;lastRead=-1}
window.addEventListener('keydown',e=>{if(e.key==='F3'&&!e.repeat){e.preventDefault();flipStats()}})
// The default Three.js reset occurs AFTER the shadow pass. Reset explicitly
// before rendering so both shadow and colour submissions are counted.
r.info.autoReset=false
function renderFrame(scene,camera){
 const shadowInterval=(duel?1/12:mobile?1/20:1/30)/resolution
 if(camera===cam&&tm-lastShadow>=shadowInterval-.001){
  r.shadowMap.needsUpdate=true
  lastShadow=tm
 }
 r.info.reset();r.render(scene,camera)
 if(!$('metrics').hidden&&tm-lastRead>.32){
 lastRead=tm
 const info=r.info.render,count=stats(scene)
 $('metrics').innerHTML='Треугольники · '+count.triangles.toLocaleString('ru')+'<br>С тенями · '+info.triangles.toLocaleString('ru')+'<br>Draw calls · '+info.calls+'<br>Текстуры · '+count.textureObjects+'  /  GPU · '+r.info.memory.textures
 }
}
function frame(now){
 if(r.getContext().isContextLost())return
 let dt=min(.12,(now-last)/1000);last=now;if((home||!game?.stop)&&!practiceMode.open)tm+=dt
 mixer?.phase(!playing||home||done?'home':document.hidden||!duel&&(!modal.hidden||practiceMode.open||album.active)?'pause':game.overtime||game.clock<=60?'last':'battle')
 if(album.active){
 renderFrame(...album.draw(tm,dt,$('stage').clientWidth/$('stage').clientHeight))
 }else if(home){
 if(now-lastHome>=32&&!draftDeck&&$('draft').hidden&&($('rooms').hidden||!waiting)){
 lastHome=now
 renderFrame(...(splash??=showcase(studio,models))(tm,$('stage').clientWidth/$('stage').clientHeight))
 }
 }else if(ending){
 drawResult()
 }else if(gallery>=0){
 let h=models[gallery];trial=max(0,trial-dt*1.17);h.rotation.y=turn+sin(tm*.83)*.083;h.userData.pose(tm,0,trial,0)
 photocam.position.set(0,1.784,6);photocam.lookAt(0,1.019,0);renderFrame(studio,photocam)
 }else if(modal.hidden||duel){
 if(playing&&duel){
  const restoring=duel.recovering
  if(duel.advance(dt,order,step,()=>{
   squad.reconcile(game,current)
   if(game.hand(seatMe).some((i,j)=>cards[i]!==$('deck').children[j])){
    if(input.selected>=0&&!game.hand(seatMe).includes(input.selected))input.clear()
    renderHand()
   }
   if(game.stop)dial.show();else dial.hide()
  }))hint('Ждём соединения…',.54)
  if(game.trio)for(const t of game.buildings)if(t.outAt)duel.eliminated(t.side,t.outAt)
  if(game.result&&game.tick<=duel.confirmedTick){
   const {winner,diff,reason}=game.result
   finishRound(game.trio?(!winner?0:winner===seatMe?1:-1):diff*sideMe,reason)
  }
  if(home){requestAnimationFrame(frame);return}
  if(restoring&&!duel.recovering&&!done){
   squad.reset(game,current,mapIndex,seatMe);renderHand();if(game.stop)dial.show()
   hint('Бой восстановлен')
  }
 }else if(playing&&!practiceMode.open){
  accum+=dt*practiceMode.settings.rate
  while(accum+1e-9>=1/hz&&playing){step();accum-=1/hz}
 }
 if(ending){drawResult();requestAnimationFrame(frame);return}
 effects.draw(dt*(duel?1:practiceMode.settings.rate),game.stop)
 if(!game.stop)current.update(tm)
 tuneResolution(dt);refresh(dt);renderFrame(scene,cam)
 }

 requestAnimationFrame(frame)
}
function openInvite(){
 const code=asRoomId(location.href)
 if(cup?.open||!home||waiting||album.active||!$('draft').hidden)return
 let prev=previousDuel()
 // A new window inherits a copy of the opener's sessionStorage. It needs
 // its own seat, whereas a reload must keep the original token.
 if(code&&prev?.id===code&&window.opener&&performance.getEntriesByType('navigation')[0]?.type==='navigate'){
  forgetDuel()
  prev=null
 }
 if(!code&&!prev)return
 roomPage()
 if(code){
  $('rooms').classList.add('invited')
  $('roomCode').value=code.toUpperCase()
  $('roomTitle').textContent='Приглашение'
  $('resume').hidden=true
  findGame(code,prev?.id===code?prev:null)
 }else $('roomStatus').textContent='В этой вкладке остался незавершённый матч.'
}
window.addEventListener('hashchange',openInvite)
cup=tournamentUI({pictures,deck:()=>{bank.reload();return bank.deck},
 back:()=>{duel?.close(false);duel=null;menu();resize()},
 play:async saved=>{
  practiceMode.resetAll()
  const channel=await connectDuel(saved.id,0,bank.deck,saved,'duel')
  if(!cup.fighting){channel.close(false);return}
  duel=channel;seatMe=duel.seat;sideMe=duel.side
  lineup=duel.deck;resetSeries();firstMap=duel.arena
  points=saved.points;roundNo=saved.round;prepareDuel()
 }})
menu('',true);if(!cup.restore())openInvite()
social=friends({names:roomNames,available:()=>!cup.open&&home&&!waiting&&!album.active&&$('draft').hidden,
 host:(mode,id)=>{roomPage();selectNetMode(mode);findGame('',null,id)},
 join:id=>{roomPage();findGame(id)}})
frame(performance.now());$('loading').hidden=true
}
