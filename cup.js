import {protocol,randomId,roomRequest,fileCache} from './rooms.js'

export function tournamentUI({pictures,deck,back,play}){
 const el=document.createElement('section'),live=document.createElement('div')
 el.id='cup';el.hidden=true;live.id='cupLive'
 document.querySelector('#stage').append(el)
 document.querySelector('#hud').append(live)
 const local=location.protocol==='file:',bookmark='slop.cup.1'
 let showGroups=null,polling=false,cache,state,token,id,active=false,battle=null,pending=null,epoch=0,queue=Promise.resolve(),last='',notice=''
 const all=()=>state.rounds.flat()
 const current=()=>all().find(m=>m.id===state.current)
 const opponent=()=>state.players[current()?.pair.find(i=>i!==state.me)]
 function persist(){
  try{sessionStorage.setItem(bookmark,JSON.stringify({id,token,pending}))}catch{}
 }
 async function send(data){
  const body={protocol,op:'cup',id,token,...data}
  let result
  if(local){
   cache??=fileCache(localStorage)
   result=await roomRequest(cache,body)
  }else{
   const res=await fetch('/api/duel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(9000)})
   result={status:res.status,body:await res.json()}
  }
  if(result.status!==200)throw Object.assign(Error(result.body.error),{status:result.status})
  return result.body
 }
 function stop(){
  if(!battle)return
  battle=null;live.replaceChildren();back();el.hidden=false;last=''
 }
 function close(){
  epoch++;showGroups=null;stop();active=false;el.hidden=true;state=pending=null;id='';last=notice=''
  try{
   sessionStorage.removeItem(bookmark)
   const url=new URL(location.href);url.searchParams.delete('cup');history.replaceState(null,'',url)
  }catch{}
 }
 function banner(text){
  notice=text
  const p=el.querySelector('.cupNote')
  if(p)p.textContent=text
 }
 function request(action,extra={}){
  if(action==='poll'){if(polling)return;polling=true}
  const generation=epoch
  queue=queue.then(async()=>{
   if(!active||generation!==epoch)return
   const data=pending||{action,...extra}
   if(state&&['create','join'].includes(action))return
   const next=await send(data)
   if(!active||generation!==epoch)return
   if(!state?.rounds.length&&next.rounds.length)notice=''
   state=next;id=next.id
   if(data.action==='report'){
    pending=null;notice=data.side===0?'Ничья':data.won?'Раунд выигран':'Раунд проигран'
   }
   if(data.action!=='poll')persist()
   if(notice.startsWith('Нет связи'))notice=''
   if(battle&&(battle.id!==next.current||battle.round!==current()?.round))stop()
   if(next.resume&&!battle){
    battle=next.resume;notice='';render()
    await play(battle)
   }
   if(generation===epoch)render()
  }).catch(err=>{
   if(generation!==epoch)return
   if(action==='enter')stop()
   if([403,404].includes(err.status)&&id&&!state){close();open()}
   if(err.status===403&&state&&!state.rounds.length){const code=id;close();open(code)}
   render()
   banner(err.status?err.message:'Нет связи. Проверьте подключение')
  }).finally(()=>{if(action==='poll')polling=false})
 }
 function open(code=''){
  active=true;token=randomId(16);el.hidden=false
  el.innerHTML='<div class="cupGate"><h2>🏆 ТУРНИР</h2><p>2–8 игроков · Случайные пары · До 3 побед в каждой паре</p><input id="cupName" maxlength="12" placeholder="Твой ник" aria-label="Ник"><div class="cupRules" role="group" aria-label="Режим нового турнира"><button class="minor" data-rule="duel" aria-pressed="true">Обычный</button><button class="minor" data-rule="double" aria-pressed="false">⚡ Эликсир ×2</button></div><button class="chunk" data-act="create">Создать турнир</button><div><input id="cupCode" maxlength="10" placeholder="Код турнира" aria-label="Код турнира"><button class="minor" data-act="join">Войти</button></div><small>Колода фиксируется на весь турнир</small><span class="cupNote"></span><button class="minor" data-act="exit">‹ Меню</button></div>'
  try{el.querySelector('#cupName').value=localStorage.cupName||JSON.parse(localStorage['slop.social.1']||'{}').name||''}catch{}
  el.querySelector('#cupCode').value=code.toUpperCase()
 }
 function ticker(){
  const others=all().filter(m=>!m.locked&&m.winner===null&&!m.pair.includes(null)&&m.id!==battle.id)
  const html=others.map(m=>'<span>'+state.players[m.pair[0]]+' <b>'+m.score.join(' : ')+'</b> '+state.players[m.pair[1]]+'</span>').join('')
  if(live.innerHTML!==html)live.innerHTML=html
 }
 function render(){
  if(!state)return
  if(battle&&el.hidden){ticker();return}
  const {players,me,rounds,champion}=state
  const snapshot=JSON.stringify([state,!!battle,notice,showGroups])
  if(last===snapshot)return
  last=snapshot
  const person=i=>i==null?'…':(i===me?'★ ':'')+players[i]
  let body='',footer='',title='ТУРНИР'
  if(!rounds.length){
   title+=' · '+players.length+' / 8'
   body='<div class="cupSeats">'+Array.from({length:8},(_,i)=>'<div class="'+(i===me?'mine':'')+'"><i></i>'+(players[i]?person(i):'Свободно')+'<small>'+(i===0?'Организатор':'№ '+(i+1))+'</small></div>').join('')+'</div>'
   footer='<button class="minor" data-act="copy">'+(local?'Код':'Пригласить')+' · '+id.toUpperCase()+'</button>'+(me===0?'<button class="chunk" data-act="start" '+(players.length<2?'disabled':'')+'>Начать турнир</button>':'Ждём старта')
  }else{
   title=champion===null?'ТУРНИРНАЯ СЕТКА':'ЧЕМПИОН · '+players[champion]
   const groups=state.tables&&(showGroups??!state.groupDone)
   const stages=state.tables?rounds.slice(3):rounds
   const bronze=stages.at(-1)[1]
   function card(m){
    const tag=m.bronze?'🥉 ЗА 3 МЕСТО':bronze&&m===stages.at(-1)[0]?'🏆 ФИНАЛ':''
    return '<article class="'+(m.pair.includes(me)?'mine':'')+'">'+(tag?'<strong>'+tag+'</strong>':'')+m.pair.map((p,j)=>
     '<div class="'+(p!==null&&p===m.winner?'won':'')+'">'+(m.bye&&j?'Автопроход':person(p))+'<b>'+(m.bye?'':m.walkover?(p===m.winner?'✓':'—'):p===null?'':m.score[j])+'</b></div>').join('')+'</article>'
   }
   if(groups){
    title='ГРУППОВОЙ ЭТАП'
    body='<div class="cupGroups">'+state.tables.map((rows,g)=>
     '<section><h3>ГРУППА '+['А','Б'][g]+'</h3><div class="cupTable"><div><span>Игрок</span><span>Победы</span><span>Раунды</span></div>'+
     rows.map((row,j)=>'<div><span>'+(j+1)+'. '+person(row.player)+'</span><span>'+row.wins+'</span><span>'+row.for+' : '+row.against+'</span></div>').join('')+'</div>'+
     rounds.slice(0,3).map((games,i)=>{
      const m=games[g]
      return '<div class="fixture '+(m.id===state.current?'mine':'')+'"><span>'+person(m.pair[0])+'</span><b>'+(m.locked?'Тур '+(i+1):m.walkover?(m.winner===m.pair[0]?'✓ : —':'— : ✓'):m.score.join(' : '))+'</b><span>'+person(m.pair[1])+'</span></div>'
     }).join('')+'</section>').join('')+'</div>'
   }else{
    body='<div class="cupTree '+(bronze?'withBronze':'')+'">'+stages.map((games,r)=>'<div><h3>'+[bronze?'МАТЧИ ЗА МЕДАЛИ':'ФИНАЛ','ПОЛУФИНАЛ','¼ ФИНАЛА'][stages.length-r-1]+'</h3><section>'+games.map(card).join('')+'</section></div>').join('')+'</div>'
   }
   if(bronze)body+='<svg class="cupLines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 M0 100 C58 100 42 0 100 0" stroke="#90ffee"/><path d="M0 100 H100 M0 0 C58 0 42 100 100 100" stroke="#ffb57d" stroke-dasharray="4 3"/></svg>'
   const toggle=state.tables?'<button class="minor" data-act="switch">'+(groups?'Плей-офф ›':'‹ Группы')+'</button>':''
   footer=toggle+(state.complete?(champion===me?'Кубок твой!':bronze?.winner===me?'Ты занял 3 место!':'Турнир завершён'):battle?'Ждём соперника · до 2 минут':pending||state.confirming?'Сверяем результат…':current()?'<button class="chunk" data-act="enter">'+(current().bronze?'За бронзу':'В бой')+' · Раунд '+(current().round+1)+'</button>':state.out?'Вы выбыли · Наблюдение':groups?'По двое из группы проходят дальше':'Ждём другие пары')
  }
  el.innerHTML='<header><button class="minor" data-act="exit">‹ Выйти</button><h2>🏆 '+title+'</h2><small>'+(state.mode==='double'?'⚡ ЭЛИКСИР ×2':'ОБЫЧНЫЙ')+'<br>ДО 3 ПОБЕД</small></header>'+body+'<footer><span class="cupNote"></span>'+footer+'</footer>'
  el.querySelectorAll('.cupSeats i').forEach((icon,i)=>{if(players[i])icon.style.backgroundImage=pictures[i]})
  el.querySelector('.cupNote').textContent=notice||(!rounds.length?({4:'Полуфиналы · Финал · За бронзу',6:'2 группы по 3 · Плей-офф'})[players.length]||'':'')
 }
 el.onclick=async e=>{
  const button=e.target.closest('button')
  if(button?.dataset.rule){
   for(const option of el.querySelectorAll('[data-rule]'))option.setAttribute('aria-pressed',String(option===button))
   return
  }
  const action=button?.dataset.act
  if(action==='switch'){showGroups=!el.querySelector('.cupGroups');render();return}
  if(action==='exit'){
   if(state&&state.rounds.length&&!state.complete&&!state.out&&!confirm('Выйти из турнира и сдаться?'))return
   if(id)send({action:'leave'}).catch(()=>{})
   close()
  }else if(action==='copy'){
   try{await navigator.clipboard.writeText(local?id:location.href.split(/[?#]/)[0]+'?cup='+id);banner('Скопировано!')}catch{banner('Код '+id.toUpperCase())}
  }else if(action==='create'||action==='join'){
   const name=el.querySelector('#cupName').value.trim()
   try{localStorage.cupName=name}catch{}
   request(action,{name,mode:el.querySelector('[data-rule][aria-pressed=true]').dataset.rule,deck:deck(),id:el.querySelector('#cupCode').value.trim().toLowerCase()})
  }else if(action==='start')request(action,{roster:state.players})
  else if(action==='enter')request(action,{match:state.current,round:current().round})
 }
 document.querySelector('#cupBtn').onclick=()=>open()
 setInterval(()=>{if(active&&id&&!state?.complete)request('poll')},2500)
 return {
  get open(){return active},get fighting(){return !!battle},opponent,
  restore(){
   const code=new URL(location.href).searchParams.get('cup')
   let saved
   try{saved=JSON.parse(sessionStorage.getItem(bookmark))}catch{}
   if(saved&&(!code||code===saved.id)&&!(window.opener&&performance.getEntriesByType('navigation')[0]?.type==='navigate')){
    open();({id,token,pending}=saved);request('poll');return true
   }
   if(code){open(code);return true}
   return false
  },
  ready(){if(battle){el.hidden=true;ticker()}},
  returnToBoard(message){stop();notice=message||'Бой можно продолжить';render()},
  finish(side,won){
   pending={action:'report',match:battle.id,round:battle.round,side,won}
   persist();stop();render();request('report')
  }
 }
}
