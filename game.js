import {showcase,fullscreen} from './lobby.js'
import {connectDuel} from './duel.js'
import {collection} from './album.js'
import {treasury,rank,rarity,boxes} from './loot.js'
import {makeDial} from './chrono.js'
import {modes,choosePlay,shouldCast} from './bot.js'
import {createRaids} from './raids.js'
import {occlude} from './ao.js'
import {reaction} from './finale.js'
import {indexed,opponent,stats} from './optimize.js'
import * as T from 'three'
import {hero,roster} from './hero.js'
import {lights} from './light.js'
import {lanes,blue,red} from './garden.js'
import {titles,arena,climate} from './arenas.js'
import {seeded,PI,TAU,sin,cos,abs,min,max,R,C,V,group,clamp,glow,shade,box,ball,batch,cyl,metal,tor,lit,stone} from './mesh.js'
const $=id=>document.getElementById(id),view=$('view'),modal=$('modal'),hud=$('hud')
const svg=path=>'<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>',keep=svg('M4 3h4v4h2V3h4v4h2V3h4v7l-2 2 1 7h2v3H3v-3h2l1-7-2-2zm7 12v5h2v-5z')
$('pause').innerHTML=svg('M5 4h5v16H5zm9 0h5v16h-5z')
$('gallery').innerHTML=svg('M12 2a5 5 0 1 0 0 10 5 5 0 1 0 0-10M3 22v-3q1-5 9-5t9 5v3z')
let ac,muted=false
const soundIcon=()=>$('sound').innerHTML=svg('M2 9h4l6-5v16l-6-5H2z'+(muted?'M15 8l3 3 3-3 1 1-3 3 3 3-1 1-3-3-3 3-1-1 3-3-3-3z':'M15 7q6 5 0 10v-3q2-2 0-4zm2-4q12 9 0 18l-1-2q10-7 0-14z'))
soundIcon()
function note(f,d=.23,amp=.04,end=f,type='sine',delay=0){
 if(!ac||muted)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.03)
}
document.addEventListener('pointerdown',()=>{if(!ac)ac=new AudioContext();if(ac.state==='suspended')ac.resume()},{capture:true})
$('sound').onclick=()=>{muted=!muted;soundIcon();note(740)}
const mobile=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<540
let r
try{r=new T.WebGLRenderer({canvas:view,alpha:true,antialias:!mobile,powerPreference:'high-performance'})}catch(e){$('loading').textContent='Для игры нужен браузер с WebGL 2';throw e}
const scene=new T.Scene(),studio=new T.Scene(),cam=new T.OrthographicCamera(-10,10,5.424,-5.424,.1,80),photocam=new T.OrthographicCamera(-1,1,1,-1,.1,50)
lights(scene,r)
if(mobile){
 const light=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)
 light.shadow.mapSize.set(1024,1024)
 r.shadowMap.autoUpdate=false
}
studio.environment=scene.environment;studio.environmentIntensity=.46
for(let o of scene.children)if(o.isLight){let l=o.clone();l.castShadow=false;studio.add(l)}
for(let [x,c] of [[-5,0xff5583],[5,0x538aff]]){let o=new T.DirectionalLight(c,2.4);o.position.set(x,1,-4);studio.add(o)}
const pitch=.722,zH=cam.top/sin(pitch),models=roster.map((_,i)=>indexed(occlude(hero(i)))),pictures=[]
function portraits(){
 r.setSize(300,300,false)
 for(let [i,h] of models.entries()){
 studio.add(h);h.rotation.y=i%2?-.386:.45
 let y=[1.591,1.591,1.545,1.591,1.429,1.506,1.61][i],w=[.249,.249,.429,.249,.432,.327,.271][i]
 studio.background=C(roster[i].tone).multiplyScalar(.319)
 const aura=glow(studio,roster[i].tone,0,y,-.6,w*3.24,.89)
 Object.assign(photocam,{left:-w,right:w,top:w,bottom:-w});photocam.updateProjectionMatrix();photocam.position.set(0,y+.34,6);photocam.lookAt(0,y,0)
 r.render(studio,photocam)
 pictures.push('url('+view.toDataURL('image/webp',.94)+')');studio.remove(h,aura)
 }
}
portraits()
$('left').querySelector('i').style.backgroundImage=pictures[0];$('right').querySelector('i').style.backgroundImage=pictures[1]
cam.position.set(0,22*sin(pitch),22*cos(pitch));cam.lookAt(0,0,0)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
scene.background=C(0x263953)
let mapIndex=0,current,mode=modes.easy
const bank=treasury(roster)
let lineup=bank.deck,rival=bank.deck
const rarityColor=['#daf9ff','#42c6ff','#f875ff']
const badge=i=>'<span class="rank rank'+rank[i]+'">'+rarity[rank[i]]+'</span>'
const neutral={regen:1,hp:1,damage:1,tower:1,charge:1,guard:5,shield:.64,heal:650,teamHeal:400,respawn:4.5}
let bot=modes.easy,duel=null,sideMe=1,home=true,firstMap=0,roundNo=0,points=[0,0],roll=1,loot=null,openedAt=-1,waiting=false
const splash=showcase(studio,models)
fullscreen($('stage'),$('full'))
function rng(){
 if(!duel)return Math.random()
 roll=(Math.imul(1664525,roll)+1013904223)>>>0
 return roll/4294967296
}
function resetSeries(){
 points=[0,0];roundNo=0;loot=null;openedAt=-1
}
function menu(message=''){
 album.hide();bank.reload();album.notify()
 if(duel){duel.close(!message&&(!done||Math.max(...points)<3));duel=null}
 sideMe=1;mode=bot;waiting=false;resetSeries()
 $('stage').classList.remove('guest','online')
 done=playing=false;home=true;ending=null;releaseTime();raids.clear()
 close();hud.hidden=true;$('home').hidden=false
 $('metrics').hidden=true
 $('roomStatus').textContent=message
 $('shareBox').hidden=true;$('createBox').hidden=false
 $('rooms').hidden=!message;$('homeChoices').hidden=!!message
 $('homePanel').classList.toggle('room',!!message)
 $('roomCode').maxLength=10;$('roomCode').value=''
 if(location.hash)try{history.replaceState(null,'',location.pathname)}catch{}
}
function chooseBot(){
 bank.reload();lineup=bank.deck
 home=false;$('home').hidden=true;resetSeries();init();note(613,.21,.045,911)
}
function roomPage(){
 $('rooms').hidden=false;$('homeChoices').hidden=true;$('homePanel').classList.add('room')
 $('roomStatus').textContent=location.protocol==='file:'?'Для дуэли откройте slop-royale.vercel.app':'Свои колоды · уровни и бонусы отключены'
}
let joining=0
async function findGame(code){
 if(location.protocol==='file:')return roomPage()
 const nonce=++joining
 $('roomStatus').textContent='Подключение…'
 $('createBox').hidden=true
 try{
  bank.reload();lineup=bank.deck
  const channel=await connectDuel(code,mapIndex,lineup)
  if(nonce!==joining){channel.close();return}
  duel=channel;mode=neutral;sideMe=duel.side;resetSeries();firstMap=duel.arena
  if(!code){
   $('inviteCode').textContent=duel.id.toUpperCase()
   $('shareBox').hidden=false;$('copyRoom').textContent='Копировать ссылку'
  }
  $('roomStatus').textContent=code?'Ожидаем создателя…':'Отправьте ссылку или код другу. Ждём второго игрока…'
  prepareDuel()
 }catch(e){
  if(nonce!==joining)return
  $('createBox').hidden=false;$('roomStatus').textContent=e.status?e.message:'Не удалось подключиться. Попробуйте ещё раз.'
 }
}
function prepareDuel(){
 waiting=true
 duel.round(roundNo,other=>{
  rival=other
  waiting=false;home=false;$('home').hidden=true
  $('stage').classList.toggle('guest',sideMe<0);$('stage').classList.add('online')
  mapIndex=(firstMap+roundNo)%3
  init();playing=true;refresh(0)
  hint('Раунд '+(roundNo+1)+'  •  '+titles[mapIndex])
 },msg=>menu(msg))
}
function nextRound(){
 if(waiting)return
 roundNo++
 if(duel){
  const btn=modal.querySelector('.action')
  btn.textContent='Ждём друга…';btn.disabled=true;prepareDuel()
 }else{
  mapIndex=(firstMap+roundNo)%3;init();playing=true;refresh(0)
  hint('Раунд '+(roundNo+1)+'  •  '+titles[mapIndex])
 }
}
function order(side,i,l,x){
 if(done||stop||!(side===sideMe?lineup:rival).includes(i))return
 const a=slot(i,side)
 if(!a)return
 if(l===2){if(a.hp&&a.q>=100&&!a.stun)ult(a);return}
 const energy=side===1?mana:aiMana
 if(a.hp||a.cool>0||energy<a.cost)return
 if(side===1)mana-=a.cost
 else aiMana-=a.cost
 spawn(side,i,l,-side*clamp(x,1.58,7.56))
}
function issue(a){
 if(duel)duel.command(a.i)
 else ult(a)
}
$('solo').onclick=chooseBot
$('pvp').onclick=roomPage
$('createRoom').onclick=()=>findGame('')
$('joinRoom').onclick=()=>{
 const id=$('roomCode').value.trim().toLowerCase()
 if(/^[a-f0-9]{10}$/.test(id))findGame(id)
 else $('roomStatus').textContent='Введите 10 символов из приглашения'
}
$('copyRoom').onclick=async()=>{
 if(!duel)return
 const invite=location.origin+location.pathname+'#duel='+duel.id
 try{await navigator.clipboard.writeText(invite);$('copyRoom').textContent='Ссылка скопирована!'}
 catch{$('roomStatus').textContent='Передайте код другу или скопируйте ссылку';$('roomCode').maxLength=128;$('roomCode').value=invite;$('createBox').hidden=false;$('roomCode').select()}
}
$('backHome').onclick=()=>{joining++;menu()}
$('menuBack').onclick=()=>menu()
function finishRound(dif,description,welcome=false){
 if(done)return
 releaseTime();raids.clear();clearPlacement();done=true;playing=false
 duel?.finish()
 const win=dif>0
 if(!welcome&&dif)points[win?0:1]++
 const final=welcome||Math.max(...points)===3
 const title=welcome?'Подарок':!dif?'Ничья':final?(win?'Победа':'Поражение'):(win?'Раунд выигран':'Раунд проигран')
 const next=titles[(firstMap+roundNo+1)%3]
 const chestWin=win&&final
 close();hud.hidden=true;modal.hidden=false
 modal.className='result '+(win?'won':'lost')+(chestWin?' treasure':'')
 ending=endings[+win]??=reaction(models[5],studio,win);endTime=tm
 const prize=chestWin?bank.prize(Math.random,welcome):null
 if(welcome&&!prize){menu();album.show();return}
 loot=prize;openedAt=-1
 const panel=document.createElement('div')
 panel.className='panel'
 panel.innerHTML='<div class="brand">SLOP <b>ROYALE</b></div><h1>'+title+'</h1><div class="scoreline"><b>'+points[0]+'</b><small>'+(final?'ИТОГ СЕРИИ':'РАУНД '+(roundNo+1))+'</small><b>'+points[1]+'</b></div><p id="afterRound">'+(chestWin?boxes[prize.tier]+' сундук':final?description:'Далее · '+next)+'</p><button class="action">'+(chestWin?'Открыть сундук':final?'Новая серия':'Следующий раунд')+'</button><button class="minor leave">В меню</button>'
 if(welcome)panel.querySelector('.scoreline').innerHTML='<small>СТАРТОВЫЙ СУНДУК</small>'
 modal.replaceChildren(panel)
 const action=panel.querySelector('.action'),exit=panel.querySelector('.leave')
 const again=()=>{
  if(duel){menu();roomPage();return}
  mapIndex=firstMap;chooseBot()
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
    text.firstChild.style.backgroundImage=pictures[prize.i]
    text.firstChild.style.borderColor=rarityColor[rank[prize.i]]
    text.querySelector('.prizeName').insertAdjacentHTML('afterbegin',badge(prize.i))
   }
   note(127,.48,.076,542,'triangle');note(89,.63,.156,34,'sine',.4)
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
try{let saved=localStorage.getItem('sakura.arena');if(['0','1','2'].includes(saved))mapIndex=+saved}catch{}
const maps=[]
function enterMap(index){
 if(current)current.root.visible=false
 mapIndex=index
 current=maps[index]??=seeded(9128+index,()=>arena(scene,index))
 current.root.visible=true;climate(scene,index)
 $('title').textContent=titles[index]
 const opponent=duel?rival[0]:[1,4,5][index]
 $('right').querySelector('i').style.backgroundImage=pictures[opponent];$('opponent').textContent=roster[opponent].name
 if(!duel&&!roundNo)try{localStorage.setItem('sakura.arena',String(index))}catch{}
}
const enemy=models.map(opponent),pedestal=group(studio)
cyl(pedestal,0x273150,0,-.116,0,1.1,1.167,.17,metal,80)
cyl(pedestal,0x3c4868,0,-.041,0,1.04,1.04,.057,stone,80)
for(let d of [.723,.893,1.108])tor(pedestal,0xf2bc68,0,d>1?-.118:-.01,0,d,.012).rotation.x=PI/2
for(let j=0;j<20;j++)box(pedestal,0xffdc92,.812*sin(j*PI/10),-.006,.812*cos(j*PI/10),.047,.008,.047,metal).rotation.y=j*PI/10+PI/4
batch(pedestal,false);shade(studio,0,0,2.33,1.61,.95,.004)
const halo=glow(studio,blue,0,1.23,-1,4.2,.51)
const album=collection({bank,pictures,models,studio,cam:photocam.clone(),halo,badge,note,menu,gift(){
 album.hide();home=false;finishRound(1,'',true)
}})
$('albumBtn').onclick=()=>album.show()
let gallery=-1,turn=0,trial=0,playing=false,done=false,chosen=-1,drag=null,tm=0,clock=180,mana=6,aiMana,aiThink,shake=0,hintEnd=0
let all=[],fx=[],events=[],cards=[],slots=[]
const real=side=>side===1?blue:red
function resize(){
 let w=$('stage').clientWidth,h=$('stage').clientHeight
 r.setPixelRatio(min(devicePixelRatio,mobile?1.5:1.55,(mobile?1300:2100)/w));r.setSize(w,h,false)
 let aspect=w/h;Object.assign(photocam,{left:-1.38*aspect*.59,right:1.38*aspect*1.41,top:1.38,bottom:-1.38});photocam.updateProjectionMatrix()
}
resize();window.addEventListener('resize',resize)
function label(a){
 let tag=document.createElement('div');tag.className='tag'+(a.structure?' t':'');tag.innerHTML='<b></b><span></span>';tag.style.setProperty('--t','#'+C(real(a.side)).getHexString());$('labels').append(tag);a.tag=tag
}
function hint(msg='',duration=2){$('hint').textContent=msg;hintEnd=tm+duration}
function charge(a,n){
 if(a.structure||!a.hp||stop)return
 if(!duel&&a.side<0&&a.ward>0)return
 a.q=clamp(a.q+n*(a.charge||1)*(a.i===6?.5:1)*(a.side<0?mode.charge:1),0,100)
}
let ending=null,endTime=0,stop=null
const dial=makeDial($('stage'),$('dial'),$('remaining'))
function releaseTime(){
 if(!stop)return
 stop=null;dial.hide()
}
function freeze(a){
 a.q=0;a.cast=.5;a.cd=0;a.swing=0
 stop={actor:a,age:0}
 clearPlacement();hint('');shake=0;cam.position.x=0;dial.show()
 note(970,.8,.11,42,'triangle');note(89,.93,.12,29)
}
const endings=[]
const raids=createRaids(scene,$('raid'),{hit,note,blast,rumble:v=>shake=max(shake,v)},rng)
function init(){
 if(!roundNo)firstMap=mapIndex
 if(duel)roll=(parseInt(duel.id.slice(-8),16)+roundNo*719)>>>0
 releaseTime();clearPlacement();raids.reset();shadowTick=0
 ending=null;close()
 enterMap(mapIndex);hintEnd=0;shake=0;start=null
 events=[];for(let f of fx)drop(f);fx=[];all=[];$('labels').replaceChildren()
 for(const button of $('difficulty').querySelectorAll('button'))button.setAttribute('aria-pressed',mode===modes[button.dataset.mode])
 $('level').textContent=duel?'Дуэль':mode.name
 $('level').className=mode===modes.easy||duel?'easy':mode===modes.medium?'medium':mode===modes.death?'death':'demon'
 $('deck').replaceChildren(...lineup.map((i,n)=>{
  const el=cards[i],h=roster[i]
  el.title=(n+1)+' · '+h.skill+' — '+h.info+' · '+rarity[rank[i]]
  return el
 }))
 $('left').querySelector('i').style.backgroundImage=pictures[lineup[0]]
 $('myName').textContent=duel?'Вы':roster[lineup[0]].name;if(duel)$('opponent').textContent='Друг'
 $('series').children[0].textContent=points[0];$('series').children[1].textContent='РАУНД '+(roundNo+1);$('series').children[2].textContent=points[1]
 clock=180;mana=6;aiMana=duel?6:mode.startingMana;aiThink=duel?Infinity:mode.think;done=playing=false;chosen=-1;drag=null
 for(let side of [1,-1]){
 for(let l=0;l<3;l++){
 let big=l===2,x=-side*(big?8.34:5.97),z=big?-.36:lanes[l],maxhp=big?7200:3200
 let building=current.buildings[all.length]
 let a={...building,side,x,z,hp:maxhp,maxhp,l,big,structure:true,cd:.22};a.a.visible=true;all.push(a);label(a)
 }
 }

 if(!slots.length)for(let side of [1,-1])for(let [i,m] of (side===1?models:enemy).entries()){
 let a=group(scene);a.add(m)
 shade(a,0,0,1.99,1.44,.95)
 let ring=tor(a,real(side),0,.04,0,i===2?.74:.53,.026,lit,48);ring.rotation.x=PI/2;batch(a,false)
 let light=glow(a,real(side),0,.073,0,1.39,.38)
 slots.push({a,m,i,light,side,...roster[i]})
 }
 for(let a of slots){a.a.visible=false;a.hp=0;a.q=0;a.cool=0;label(a);all.push(a)}
 const left=sideMe===1?lineup:rival,right=sideMe===1?rival:lineup
 spawn(1,left[0],0,-2.62,false);spawn(-1,duel?right[0]:[1,4,5][mapIndex],0,duel?2.62:2.95,false)
 spawn(1,left[1],1,-3.39,false);spawn(-1,duel?right[1]:2,1,duel?3.39:2.73,false)
 for(let a of slots)if(a.hp)a.q=a.side<0&&mode===modes.easy?10:35
 hint('');modal.hidden=true
}
const slot=(i,side=sideMe)=>slots.find(a=>a.i===i&&a.side===side)
function spawn(side,i,l,x,burst=true){
 let a=slot(i,side)
 const spec=side===1&&!duel?bank.values(i):roster[i]
 Object.assign(a,{dmg:spec.dmg,charge:spec.charge||1,l,x,z:lanes[l],hp:a.maxhp=Math.round(spec.hp*(side<0?mode.hp:1)),q:0,walk:0,cd:.34,swing:0,cast:0,ward:0,stun:0,slow:0,flash:0})
 a.a.visible=true;a.m.rotation.y=side*1.32
 if(burst){blast(x,a.z,real(side),1.04);note(392,.33,.06,784)}
}
function drop(f){f.obj.removeFromParent();if(!f.obj.isSprite)f.obj.geometry?.dispose();if(f.obj.isInstancedMesh)f.obj.dispose();f.obj.material.dispose()}
function effect(obj,life,run){if(obj.material.transparent&&obj.material.side===T.DoubleSide)obj.material.forceSinglePass=true;scene.add(obj);fx.push({obj,life,remain:life,run,live:!!stop})}
function blast(x,z,c,radius=1){
 const circle=new T.Mesh(new T.RingGeometry(.914,1,64),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 circle.rotation.x=-PI/2;circle.position.set(x,.26,z)
 effect(circle,.57,t=>{circle.material.opacity=1-t;circle.scale.setScalar(radius*(.2+.8*t))})
 let flash=glow(scene,c,x,.7,z,2.9*radius,1)
 effect(flash,.45,t=>{flash.material.opacity=1-t})
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(.043),new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}),11)
 const part=new T.Object3D();part.scale.y=3;sparks.frustumCulled=false
 effect(sparks,.646,t=>{
 for(let j=0;j<11;j++){
 let a=j*TAU/11;part.position.set(x+sin(a)*t*radius,.31+sin(PI*t)*radius*.84,z+cos(a)*t*radius);part.rotation.z=a+t*7;part.updateMatrix();sparks.setMatrixAt(j,part.matrix)
 }
 sparks.material.opacity=1-t;sparks.instanceMatrix.needsUpdate=true
 })
}
function bolt(a,b,c,life=.29){
 let o=glow(scene,c,0,0,0,.98,1.7),x=a.x,z=a.z
 effect(o,life,t=>{o.position.set(x+(b.x-x)*t,1.16+.62*sin(t*PI)+(a.structure?.74:0)*(1-t),z+(b.z-z)*t)})
}
function slash(a,c){
 let o=new T.Mesh(new T.RingGeometry(.77,1.043,42,1,-1.23,2.46),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 o.position.set(a.x,1.04,a.z);o.rotation.x=-1.24
 effect(o,.32,t=>{o.rotation.z=(a.side===1?0:PI)+t*1.37-.73;o.scale.setScalar(.68+t*.74);o.material.opacity=1-t})
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function hit(a,b,n,skill=false){
 if(!b.hp)return
 const power=a.side<0?(a.structure?mode.tower:mode.damage):1
 const protection=b.ward>0?(b.side<0?mode.shield:.64):0
 let dmg=n*power*(1-protection)*(skill&&b.structure?.56:1)
 b.hp=max(0,b.hp-dmg);b.flash=.155
 if(!skill){charge(a,14);charge(b,7)}
 let flash=glow(scene,skill?a.tone:0xffe6a3,b.x,1.04,b.z,skill?2.36:1.06,1.12)
 effect(flash,.23,t=>flash.material.opacity=1-t)
 if(!b.hp){
 blast(b.x,b.z,real(b.side),b.structure?1.88:1);shake=.09;b.cool=b.side<0?mode.respawn:4.5;b.a.visible=false;b.q=0;note(133,.36,.069,34,'triangle')
 }
}
function after(t,go){events.push({t,go,live:!!stop})}
const foes=a=>all.filter(b=>b.hp&&b.side!==a.side)
function ult(a){
 if(stop||!a.hp||a.q<100||a.stun>0)return
 if(a.i===6)return freeze(a)
 a.q=0;a.cast=.98;a.ward=.89;shake=.118
 let c=a.tone,x=a.x,z=a.z,f=foes(a),b=f.sort((b,d)=>dist(a,b)-dist(a,d))[0]
 hint((a.side===sideMe?'':'Противник  •  ')+a.skill,1.45)
 for(let j=0;j<4;j++)note(261.6*pow2(j*.333),.83,.065,392*pow2(j*.333),'sine',j*.085)
 blast(x,z,c,1.66)
 if(a.i===0){
 for(let sign of [-1,1]){
 let trail=new T.Mesh(new T.PlaneGeometry(1,.052),new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,color:0x6adfff,depthWrite:false,side:T.DoubleSide}))
 trail.rotation.x=-PI/2
 effect(trail,.74,t=>{let len=(9*a.side-x)*min(1,t*1.83);trail.scale.x=len;trail.position.set(x+len*.5,.544+.24*sin(t*PI),z+sign*.44*sin(t*PI));trail.material.opacity=1-t})
 }
 for(let j=0;j<12;j++)after(.043*j,()=>{let q=x+(9*a.side-x)*j/11
 let o=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xb8fbff,transparent:true}));o.scale.set(.078,1.22,.082);o.rotation.z=-a.side*.8
 effect(o,.44,t=>{o.position.set(q,2.8-2.67*t,z+.62*cos(j*3));o.material.opacity=1-t*.8})})
 for(let d of f.filter(d=>d.big||d.l===a.l))after(.36+abs(d.x-x)*.028,()=>{hit(a,d,940,true);d.stun=1.8;blast(d.x,d.z,c,.83)})
 }else if(a.i===1&&b){
 let px=b.x,pz=b.z
 for(let j=0;j<3;j++)after(.31*j+.23,()=>{blast(px,pz,c,2.3);foes(a).filter(d=>Math.hypot(px-d.x,pz-d.z)<2.3).forEach(d=>hit(a,d,215,true))})
 }else if(a.i===2){
 a.hp=min(a.maxhp,a.hp+(a.side<0?mode.heal:650));a.ward=a.side<0?mode.guard:5;after(.38,()=>{blast(x,z,c,2.8);foes(a).filter(d=>dist(a,d)<2.8).forEach(d=>hit(a,d,420,true))})
 }else if(a.i===4&&b){
 let px=b.x,pz=b.z
 for(let j=0;j<4;j++)after(.236*j,()=>{
 const X=px+.475*sin(j*4.2),Z=pz+.489*cos(j*4.2)
 const meteor=new T.Mesh(new T.IcosahedronGeometry(.243,1),new T.MeshBasicMaterial({color:0xffdf68}))
 const spark=glow(scene,0xff4800,X,2,Z,2.242,1.22)
 effect(meteor,.433,t=>{meteor.position.set(X-1.6*a.side*(1-t),.14+4.22*(1-t),Z);meteor.rotation.y=9*t})
 effect(spark,.433,t=>{spark.position.copy(meteor.position);spark.scale.setScalar(1.48+t)})
 after(.433,()=>{blast(X,Z,c,2.1);shake=.076;foes(a).filter(d=>Math.hypot(X-d.x,Z-d.z)<2.1).forEach(d=>hit(a,d,165,true))})
 })
 }else if(a.i===5){
 for(let d of f.filter(d=>d.l===a.l||d.big)){
 hit(a,d,390,true);d.slow=4
 for(let j=0;j<3;j++){
 let swirl=new T.Mesh(new T.TorusGeometry(.637,.024,6,36,4.7),new T.MeshBasicMaterial({color:j?0xffbe44:0xfff0ac,transparent:true,depthWrite:false}))
 swirl.rotation.x=PI/2+.24*cos(j)
 effect(swirl,4,t=>{swirl.visible=!!d.hp;swirl.position.set(d.x,.246+.338*j+.189*sin(t*10+j),d.z);swirl.rotation.z=t*21+2*j;swirl.material.opacity=.68*(1-t*t);swirl.scale.setScalar(.91+.139*j)})
 }
 blast(d.x,d.z,c,.884)
 }
 }else{
 for(let d of f){bolt({x:d.x-.53,z:d.z-2},d,c,.5);after(.5,()=>hit(a,d,250,true))}
 for(let d of slots.filter(d=>d.side===a.side&&d.hp)){d.hp=min(d.hp+(a.side<0?mode.teamHeal:400),d.maxhp);blast(d.x,d.z,c,1.061)}
 }
}
const pow2=x=>Math.pow(2,x)
function processEvents(dt){
 for(const e of [...events]){
  if(stop&&!e.live)continue
  if((e.t-=dt)<=0){events.splice(events.indexOf(e),1);e.go()}
 }
}
function step(dt){
 if(stop){
  const t=min(dt,3-stop.age),a=stop.actor
  const tick=Math.floor(stop.age)
  stop.age+=t
  if(Math.floor(stop.age)>tick)note(1020,.14,.05,401,'triangle')
  processEvents(t)
  advance(a,t)
  if(stop.age>=3-1e-8){
   releaseTime();note(88,.48,.12,610,'triangle')
   for(const e of events)e.live=false
   for(const f of fx)f.live=false
  }
  checkResult()
  if(!stop&&playing&&dt-t>1e-8)step(dt-t)
  return
 }

 clock=max(0,clock-dt);const speed=clock<60?.81:.511
 mana=min(10,mana+dt*speed);aiMana=min(10,aiMana+dt*speed*mode.regen);aiThink-=dt
 processEvents(dt)
 if(!duel&&aiThink<=0){
 aiThink=R(...mode.delay)
 const play=choosePlay(mode,slots,all.filter(a=>a.structure),aiMana,R)
 if(play){
  spawn(-1,play.unit.i,play.lane,play.x)
  aiMana-=play.unit.cost
 }
 for(const a of slots)if(a.side<0&&a.hp&&a.q>=100&&!a.stun&&shouldCast(mode,a,foes(a),slots,dist)){
  ult(a)
  if(mode===modes.easy)break
 }
 }
 for(let a of all)advance(a,dt)
 for(let a of slots)if(a.hp)for(let b of slots)if(b.hp&&a.i<b.i&&a.l===b.l&&a.side===b.side&&dist(a,b)<.795){
 a.z-=dt*.84;b.z+=dt*.84
 }
 raids.update(dt,all)
 checkResult()
}
function advance(a,dt){
 if(!a.hp){if(!a.structure)a.cool=max(0,a.cool-dt);return}
 a.slow=max(0,(a.slow||0)-dt);let pace=a.slow>0?.5:1;a.cd-=dt*pace;a.stun=max(0,(a.stun||0)-dt)
 if(!a.structure){
 a.swing=max(0,a.swing-dt/.54);a.cast=max(0,a.cast-dt);a.ward=max(0,a.ward-dt);a.walk=0;charge(a,dt*4.85)
 }
 if(a.stun||(!stop&&a.cast>.32))return
 let goals=foes(a).filter(b=>a.structure?!b.structure:b.l===a.l||b.big)
 goals.sort((b,c)=>dist(a,b)-dist(a,c))
 let b=goals[0];if(!b)return
 let reach=a.structure?(a.big?3.62:3.26):a.range+(b.structure?.42:0)
 let d=dist(a,b)
 if(d>reach&&!a.structure){
 let f=min(a.speed*dt*pace*(stop?1.58:1)/d,1);a.x+=(b.x-a.x)*f;a.z+=(b.z-a.z)*f;a.walk=1
 }else if(d<=reach&&a.cd<=0){
 a.cd=a.rate||1.06
 const ranged=a.structure||a.range>2
 if(!a.structure)a.swing=1
 if(ranged)bolt(a,b,a.structure?real(a.side):a.tone)
 else slash(a,a.tone)
 const damage=(a.dmg||126)*(stop?2:1)
 const strike=()=>{if((ranged||a.hp)&&b.hp){hit(a,b,damage);note(ranged?560:163,.132,.02,ranged?238:47,'triangle')}}
 if(stop)strike();else after(ranged?.29:.21,strike)
 }
 }
function checkResult(){
 const cores=all.filter(a=>a.big)
 if(!clock||cores.some(a=>!a.hp)){
 let score=s=>all.filter(a=>a.side===s&&a.structure).reduce((n,a)=>n+(a.hp?1e4:0)+a.hp+(a.big&&a.hp?1e6:0),0)
 finishRound(score(sideMe)-score(-sideMe),clock?'Главная башня пала.':'Время вышло.')
 }
}
function close(){
 if(gallery>=0){
 let a=slot(gallery);a.a.add(a.m);a.m.rotation.y=1.32;gallery=-1
 }
 modal.className='';modal.hidden=true;hud.hidden=false
}
function dialog(title,txt){
 close();clearPlacement();modal.hidden=false
 const pause=title==='Пауза'
 modal.innerHTML='<div class="panel"><h1>'+title+'</h1><p>'+txt+'</p><button class="action">Продолжить</button><button class="minor" id="restart">В меню</button></div>'
 modal.querySelector('button').onclick=close
 $('restart').onclick=()=>menu()
 if(pause){
 const toggle=document.createElement('button')
 toggle.id='toggleStats';toggle.textContent=$('metrics').hidden?'Показать счётчики · F3':'Скрыть счётчики · F3'
 toggle.onclick=()=>{flipStats();close()}
 modal.querySelector('.panel').append(toggle)
 }
}
function galleryView(i){
 close();clearPlacement();gallery=i;turn=i%2?-.49:.45;trial=0
 modal.hidden=false;modal.className='show';hud.hidden=true
 let h=duel?roster[i]:bank.values(i)
 studio.add(models[i]);halo.material.color.set(h.tone);studio.background=C(0x0d1529)
 modal.innerHTML='<div class="panel"><div id="tabs">'+pictures.map((src,j)=>'<button aria-label="'+roster[j].name+'" style="background-image:'+src+';'+(j===i?'border-color:#ffe295':'')+'"></button>').join('')+'</div><small>'+h.job+'　 •　'+h.cost+' энергии</small>'+badge(i)+'<h1>'+h.name+'</h1><p>Здоровье　'+h.hp+'　　 Урон　'+h.dmg+'</p>'+(h.bonus&&Object.values(h.bonus).some(Boolean)?'<p class="boost">Здоровье +'+h.bonus.hp+'% · Атака +'+h.bonus.dmg+'% · Заряд +'+h.bonus.charge+'%</p>':'')+'<small>'+h.skill+'</small><p>'+h.info+'</p><button class="action" id="attack">Показать атаку</button><p style="text-align:center;font-size:1.64cqh">Потяните за модель, чтобы повернуть</p></div><button class="round">×</button>'
 modal.querySelector('.round').onclick=close
 ;[...$('tabs').children].forEach((el,j)=>el.onclick=()=>galleryView(j))
 $('attack').onclick=()=>{trial=1;note(420,.44,.06,73,'triangle')}
}
$('gallery').onclick=()=>{if(!stop&&!duel)galleryView(0)}
$('logo').onclick=()=>{playing=true;hint('');note(622,.27,.046,986)}
$('pause').onclick=()=>dialog(duel?'Дуэль':'Пауза',duel?'В сетевом бою время не останавливается. При выходе дуэль завершится.':titles[mapIndex]+' · '+mode.name)
$('help').onclick=()=>dialog('Как играть','Победите в трёх раундах, чтобы получить сундук. Арены меняются по кругу. Улучшения из сундуков действуют в боях с ботом. В дуэли характеристики равны.<br><br>Разрушьте главную башню справа за три минуты. При равном числе башен решает их здоровье.<br><br>Коснитесь карты или нажмите 1–4, затем любой точки на нужной дороге. Герой выйдет на вашей стороне. Для точного размещения перетащите карту.<br><br>Фиолетовая энергия нужна для призыва. Проценты на карте показывают заряд ульты. Нажмите круглую молнию справа или Q, чтобы применить готовую ульту. Портрет укажет героя. Выбрать другого можно золотой картой.<br><br>По башням ульты наносят 56% урона. В последнюю минуту энергия растёт быстрее.<br><br>Красный круг отмечает место падения бомбы. Взрыв задевает героев и башни обеих команд. Ядерный удар возможен лишь раз за бой.')
function coord(e){
 let b=view.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 if(innerHeight>innerWidth)[x,y]=[y,1-x]
 return {x:x*20-10,z:(2*y-1)*zH,l:(2*y-1)*zH<-.365?0:1}
}
const field=$('lane'),ghost=$('ghost')
function clearPlacement(){
 chosen=-1;drag=null;field.hidden=true;ghost.hidden=true;field.removeAttribute('data-target')
}
function positionFor({x,l}){
 x=clamp(x,-7.56,-1.58)
 if(abs(x+5.97)<.974)x=x<-5.97?-7.06:-4.91
 return {x,l}
}
function preview(u){
 const {x,l}=positionFor(u)
 field.dataset.target=l
 ghost.hidden=false
 ghost.style.left=(50+5*x)+'%'
 ghost.style.top=(50+50*lanes[l]/zH)+'%'
}
function select(i){
 if(!lineup.includes(i)||home||stop||!modal.hidden||done)return
 const a=slot(i),cancel=chosen===i
 clearPlacement()
 if(!playing){playing=true;hint('')}
 if(a.hp){
  if(a.q>=100){if(a.stun>0)hint('Герой оглушён');else issue(a)}
  else hint(a.skill+'  •  '+Math.floor(a.q)+'% заряда')
  return
 }
 if(a.cool>0||(sideMe===1?mana:aiMana)<a.cost){hint(a.cool>0?'Герой восстанавливается':'Недостаточно энергии');return}
 hint('')
 if(cancel)return
 chosen=i;note(590,.18,.04,830)
 field.hidden=false;ghost.style.backgroundImage=pictures[i]
}
function deploy(u){
 if(stop||chosen<0||!modal.hidden||done)return
 const {x,l}=positionFor(u),a=slot(chosen)
 if((sideMe===1?mana:aiMana)>=a.cost&&!a.hp&&a.cool<=0){
  if(duel){duel.command(chosen,l,x);note(512,.14,.04,716)}else{mana-=a.cost;spawn(1,chosen,l,x)}
 }
 clearPlacement();hint('')
}
roster.forEach((h,i)=>{
 const el=document.createElement('button');el.className='card'
 el.setAttribute('aria-label',h.name)
 el.dataset.rank=rank[i]
 el.innerHTML='<div style="background-image:'+pictures[i]+'"></div><span></span><i></i><em><b></b></em>'
 cards.push(el)
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||stop)return
  e.preventDefault();select(i)
  if(chosen===i){el.setPointerCapture(e.pointerId);drag={id:e.pointerId,from:coord(e)}}
 }
 el.onclick=e=>{if(e.detail===0)select(i)}
 el.oncontextmenu=e=>{e.preventDefault();if(!duel&&!stop&&e.pointerType!=='touch'&&!mobile)galleryView(i)}
})
let start=null
view.onpointerdown=e=>{
 if(!e.isPrimary||stop||home)return
 if(gallery>=0){start=coord(e).x;return}
 if(!modal.hidden)return
 if(chosen>=0)deploy(coord(e))
 else if(!playing){playing=true;hint('')}
}
window.addEventListener('pointermove',e=>{
 if(!e.isPrimary)return
 if(start===null&&chosen<0)return
 let u=coord(e)
 if(start!==null){turn+=(u.x-start)*.55;start=u.x}
 if(chosen<0)return
 if(u.z<4.2&&(!drag||dist(drag.from,u)>.63))preview(u)
 else{ghost.hidden=true;field.removeAttribute('data-target')}
})
window.addEventListener('pointerup',e=>{
 if(!e.isPrimary)return
 if(drag&&drag.id===e.pointerId){
  const u=coord(e)
  if(u.z<4.2&&dist(drag.from,u)>.63)deploy(u)
 }
 drag=null;start=null
})
window.addEventListener('pointercancel',e=>{
 if(!e.isPrimary)return
 drag=null;start=null;ghost.hidden=true;field.removeAttribute('data-target')
})
window.addEventListener('keydown',e=>{
 if(e.repeat||home)return
 if(e.key==='Escape'||e.code==='Space'){e.preventDefault();if(!done){if(modal.hidden)$('pause').click();else close()}}
 if(/^[1-4]$/.test(e.key))select(lineup[+e.key-1])
 if(e.key==='ArrowRight')cycleMap(1)
 if(e.key==='ArrowLeft')cycleMap(-1)
})
document.addEventListener('visibilitychange',()=>{if(!duel&&document.hidden&&playing&&modal.hidden)$('pause').click()})
function cycleMap(delta){
 if(home||duel||playing||!modal.hidden||done)return
 mapIndex=(mapIndex+delta+titles.length)%titles.length
 init();note(468,.22,.036,704)
}
$('prev').onclick=()=>cycleMap(-1)
$('next').onclick=$('title').onclick=()=>cycleMap(1)
const bigButton=$('ult')
function candidate(){
 return slots.filter(a=>a.side===sideMe&&a.hp).sort((a,b)=>Number(b.stun<=0&&b.q>=100)-Number(a.stun<=0&&a.q>=100)||b.q-a.q||lineup.indexOf(a.i)-lineup.indexOf(b.i))[0]
}
function castPrimary(){
 if(home||stop||!modal.hidden||done)return
 const a=candidate()
 if(!a)return hint('Сначала призовите героя')
 if(a.q<100||a.stun>0){
 if(!playing)playing=true
 hint(a.name+'  •  '+(a.stun>0?'Оглушение':a.skill+'  '+Math.floor(a.q)+'%'))
 return
 }
 clearPlacement();issue(a)
}
bigButton.onclick=castPrimary
window.addEventListener('keydown',e=>{if(!e.repeat&&e.code==='KeyQ')castPrimary()})
function refresh(dt){
 $('menuBack').hidden=$('difficulty').hidden=$('map').hidden=$('logo').hidden=playing||done
 if(stop){
  const a=stop.actor
  dial.draw(stop.age,.5+sideMe*a.x/20,.5+(a.z*sin(pitch)-cos(pitch))*.5/cam.top)
 }
 if(tm>hintEnd&&$('hint').textContent)hint('')
 const hero=candidate(),amount=hero?Math.floor(hero.q):0,ready=amount>=100&&hero.stun<=0
 const idx=hero?hero.i:-1
 if(bigButton.dataset.hero!=idx){
 bigButton.dataset.hero=idx;bigButton.querySelector('i').hidden=!hero
 bigButton.querySelector('i').style.backgroundImage=pictures[idx]||'none'
 bigButton.title=hero?hero.name+' — '+hero.skill+' (Q)':'Сначала призовите героя'
 }
 bigButton.style.setProperty('--q',amount+'%')
 bigButton.className=!hero?'empty':ready?'charged':''
 bigButton.querySelector('span').textContent=ready?'':amount+'%'
 for(let a of all){
 a.tag.hidden=!a.hp;if(!a.hp)continue
 let y=(!a.structure&&abs(a.x)<1.42)?.185-.092*a.x*a.x:0
 a.a.position.set(a.x,y,a.z)
 let top=a.big?3.12:a.structure?2.45:(a.i===2?2.59:a.i===4?2.443:2.22)+y
 a.tag.style.left=(50+sideMe*a.x*5)+'%';a.tag.style.top=(50+50*(a.z*sin(pitch)-top*cos(pitch))/cam.top)+'%'
 a.tag.firstChild.style.width=(100*a.hp/a.maxhp)+'%'
 if(!stop||a===stop.actor)a.flash=max(0,(a.flash||0)-dt)
 if(a.structure){
 a.core.rotation.y=tm*1.41;a.core.position.y=1.947+sin(tm*2.7)*.078
 if(a.tag.lastChild.textContent!==String(Math.ceil(a.hp)))a.tag.lastChild.textContent=Math.ceil(a.hp)
 }else{
 const shield=a.ward>0
 a.tag.classList.toggle('protected',shield)
 const hpText=playing?String(Math.ceil(a.hp)):''
 if(a.tag.lastChild.textContent!==hpText)a.tag.lastChild.textContent=hpText
 a.m.position.x=sin(tm*59)*a.flash*.31
 a.m.rotation.y=a.side*(1.116+.257*a.walk)
 a.m.userData.pose(tm+a.i+(a===stop?.actor?stop.age:0),a.walk,a.swing,a.cast)
 a.light.material.opacity=a.ward>0?.95:.315;a.light.scale.setScalar(a.ward>0?2.94:1.35)
 }
 }
 let ct=Math.ceil(clock),display=Math.floor(ct/60)+':'+String(ct%60).padStart(2,'0');if($('timer').textContent!==display)$('timer').textContent=display
 for(let side of [1,-1]){
 let a=all.filter(a=>a.structure&&a.side===side&&a.hp).length,score=$(side===sideMe?'us':'them')
 if(score.dataset.n!=a){score.innerHTML=side===sideMe?keep+a:a+keep;score.dataset.n=a}
 $(side===sideMe?'left':'right').querySelector('b').style.width=100*all.find(a=>a.big&&a.side===side).hp/7200+'%'
 }
 const energy=sideMe===1?mana:aiMana
 $('mana').firstChild.style.width=energy*10+'%';if($('mana').lastChild.textContent!==String(Math.floor(energy)))$('mana').lastChild.textContent=Math.floor(energy)
 lineup.forEach(i=>{
 const el=cards[i]
 const a=slot(i),full=a.hp&&a.q>=100
 const status=[!!a.hp,Math.floor(a.q),Math.ceil(a.cool),chosen===i,a.cost>energy].join('/')
 if(el.dataset.status===status)return
 el.dataset.status=status
 el.className='card'+(a.hp?' played':'')+(full?' ready':'')+(chosen===i?' chosen':'')+(!a.hp&&(a.cool>0||a.cost>energy)?' low':'')
 el.querySelector('span').textContent=full?'УЛЬТА':a.name
 el.querySelector('i').textContent=a.hp?Math.floor(a.q)+'%':a.cool>0?Math.ceil(a.cool)+'с':a.cost
 el.querySelector('em').hidden=!a.hp;el.querySelector('b').style.width=a.q+'%'
 })
}
let last=0,lastRead=-1,shadowTick=0
function flipStats(){$('metrics').hidden=!$('metrics').hidden;lastRead=-1}
window.addEventListener('keydown',e=>{if(e.key==='F3'&&!e.repeat){e.preventDefault();flipStats()}})
// The default Three.js reset occurs AFTER the shadow pass. Reset explicitly
// before rendering so both shadow and colour submissions are counted.
r.info.autoReset=false
function renderFrame(scene,camera){
 if(mobile&&camera===cam&&shadowTick++%3===0)r.shadowMap.needsUpdate=true
 r.info.reset();r.render(scene,camera)
 if(!$('metrics').hidden&&tm-lastRead>.32){
 lastRead=tm
 const info=r.info.render,count=stats(scene)
 $('metrics').innerHTML='Треугольники · '+count.triangles.toLocaleString('ru')+'<br>С тенями · '+info.triangles.toLocaleString('ru')+'<br>Draw calls · '+info.calls+'<br>Текстуры · '+count.textureObjects+'  /  GPU · '+r.info.memory.textures
 }
}
function frame(now){
 let dt=min(.12,(now-last)/1000);last=now;if(!stop)tm+=dt
 if(album.active){
 renderFrame(...album.draw(tm,dt,$('stage').clientWidth/$('stage').clientHeight))
 }else if(home){
 renderFrame(...splash(tm,$('stage').clientWidth/$('stage').clientHeight))
 }else if(ending){
 drawResult()
 }else if(gallery>=0){
 let h=models[gallery];trial=max(0,trial-dt*1.17);h.rotation.y=turn+sin(tm*.83)*.083;h.userData.pose(tm,0,trial,0)
 photocam.position.set(0,1.784,6);photocam.lookAt(0,1.019,0);renderFrame(studio,photocam)
 }else if(modal.hidden||duel){
 if(playing&&duel){
  if(duel.advance(dt,order,step))hint('Ждём соединения…',.5)
 }else if(playing)for(let t=dt;t>0&&playing;t-=.033)step(min(t,.033))
 if(ending){drawResult();requestAnimationFrame(frame);return}
 for(let i=fx.length-1;i>=0;i--){
 let o=fx[i];if(stop&&!o.live)continue;o.remain-=dt;if(o.remain<=0){drop(o);fx.splice(i,1)}else o.run(1-o.remain/o.life)
 }
 if(!stop){shake=max(0,shake-.45*dt);cam.position.x=R(-shake,shake);current.update(tm)}
 refresh(dt);renderFrame(scene,cam)
 }
 requestAnimationFrame(frame)
}
const joinCode=location.hash.match(/^#duel=([0-9a-f]{10})$/i)?.[1]
menu();frame(performance.now());$('loading').hidden=true
if(joinCode){roomPage();$('roomCode').value=joinCode.toUpperCase();$('roomStatus').textContent='Вас пригласили в дуэль. Нажмите «Войти».'}
