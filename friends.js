import {randomId,protocol,fileCache,roomRequest} from './rooms.js'
const key='slop.social.1',get=id=>document.getElementById(id)
export function friends({available,host,join,names}){
 let profile,mail=[],busy=false,queued=null,target='',incoming=new URLSearchParams(location.hash.slice(1)).get('friend')
 try{profile=JSON.parse(localStorage.getItem(key))}catch{}
 const panel=document.createElement('section')
 panel.id='social';panel.hidden=true
 panel.innerHTML=`<article><header>ДРУЗЬЯ<button class="minor" aria-label="Закрыть" id="closeSocial">×</button></header>
 <div class="socialLine"><input maxlength="18" id="nick" aria-label="Моё имя" placeholder="ТВОЁ ИМЯ"><button class="minor" id="sendLink">↗ ССЫЛКА</button></div>
 <button id="myCode">МОЙ КОД</button>
 <div class="socialLine"><input id="friendId" maxlength="512" placeholder="КОД ИЛИ ССЫЛКА" aria-label="Код друга"><button class="minor" id="addFriend">+ ДОБАВИТЬ</button></div>
 <small id="socialNote" role="status"></small><div id="contacts"></div>
 <footer><select id="friendMode" aria-label="Формат боя"><option value="duel">ДУЭЛЬ 1 НА 1</option><option value="double">ЭЛИКСИР ×2</option><option value="draft">ДРАФТ</option><option value="trio">1 × 1 × 1</option><option value="teams">БОЙ 2 НА 2</option></select></footer></article>`
 get('stage').append(panel)
 get('pvp').insertAdjacentHTML('afterend','<button id="friendsBtn" class="minor">+ ДРУЗЬЯ <b></b></button>')
 get('copyRoom').insertAdjacentHTML('afterend','<button hidden class="minor" id="extraFriend">+ ПОЗВАТЬ ДРУГА</button>')
 const note=s=>get('socialNote').textContent=s
 function save(){try{localStorage.setItem(key,JSON.stringify(profile))}catch{note('Включите сохранение данных в браузере')}}
 async function request(action,to,more={}){
  const payload={protocol,op:'social',token:profile.token,name:profile.name,action,to,...more}
  const stored=profile.code
  const data=location.protocol==='file:'?(await roomRequest(fileCache(localStorage),payload)).body:
   await fetch('/api/duel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(8000)}).then(r=>r.json())
  if(data.error)throw new Error(data.error)
  profile.code=data.from
  mail=data.messages
  for(const m of mail)if(m.action==='accept'&&profile.pending[m.from]){
   profile.people[m.from]=m.name;delete profile.pending[m.from]
  }
  if(action!=='poll'||data.messages.length||!stored)save()
 }
 const run=async fn=>{
  if(busy){queued=fn;return}
  busy=true
  try{await fn()}catch(e){note(e instanceof TypeError||e.name==='TimeoutError'?'Нет связи. Попробуйте ещё раз':e.message)}
  finally{busy=false;render();if(queued){const next=queued;queued=null;run(next)}}
 }
 let last=''
 function render(){
  const {people,pending,code}=profile
  get('myCode').textContent=code?'МОЙ КОД  ·  '+code.toUpperCase()+'  ⧉':'ПОДКЛЮЧЕНИЕ…'
  const inbox=mail.filter(m=>m.until>Date.now()&&(m.action==='add'&&!people[m.from]||m.action==='play'&&people[m.from]))
  get('friendsBtn').querySelector('b').textContent=inbox.length||''
  if(panel.hidden)return
  const stamp=JSON.stringify([people,pending,inbox,target])
  if(last===stamp)return
  last=stamp
  const list=get('contacts')
  list.replaceChildren()
  function row(name,sub,buttons){
   const el=document.createElement('div'),label=document.createElement('div'),small=document.createElement('small')
   label.textContent=name;small.textContent=sub;label.append(small);el.append(label)
   for(const [text,fn] of buttons){
    const b=document.createElement('button');b.className='minor';b.textContent=text;b.onclick=()=>run(fn);el.append(b)
   }
   list.append(el)
  }
  if(!target)for(const m of inbox){
   const play=m.action==='play',id=m.from
   row(play?people[id]:m.name,play?names[m.mode]:'Заявка · '+id.toUpperCase(),[[play?'ВОЙТИ':'ПРИНЯТЬ',async()=>{
    if(!play){await request('accept',id);people[id]=m.name;delete pending[id];save();note('Друг добавлен')}
    if(play){panel.hidden=true;join(m.id)}
    await request('dismiss',id,{id:m.id})
   }],['×',()=>request('dismiss',id,{id:m.id})]])
  }
  for(const [id,name] of Object.entries(people)){
   row(name,id.toUpperCase(),[[target?'ПОЗВАТЬ':'В БОЙ',async()=>{
    if(target){await send(id,target);note('Приглашение отправлено');return}
    panel.hidden=true;host(get('friendMode').value,id)
   }],['−',()=>{if(confirm('Убрать из друзей — '+name+'?')){delete people[id];save()}}]])
  }
  for(const [id,time] of Object.entries(pending))row(id.toUpperCase(),Date.now()-time<86400000?'Заявка отправлена':'Заявка истекла',[['×',()=>{delete pending[id];save()}]])
  if(!list.children.length)list.textContent='Поделись ссылкой с другом или введи его код'
 }
 function open(room=null){
  target=room&&{id:room.id,mode:room.mode};panel.hidden=false;last=''
  profile??={token:randomId(16),people:{},pending:{},name:'Игрок '+randomId(2).toUpperCase()}
  get('nick').value=profile.name
  panel.querySelector('footer').hidden=!!room
  note(room?'Выбери друга для этой комнаты':'Приглашения приходят в главное меню')
  render();run(()=>request('poll'))
 }
 get('nick').onchange=e=>{e.target.value=profile.name=e.target.value.trim()||profile.name;save()}
 get('friendsBtn').onclick=()=>open()
 get('closeSocial').onclick=()=>panel.hidden=true
 async function copy(link){
  if(!profile.code)return
  const value=link?location.origin+location.pathname+'#friend='+profile.code:profile.code.toUpperCase()
  try{await navigator.clipboard.writeText(value);note(link?'Ссылка скопирована!':'Код скопирован!')}
  catch{prompt('Скопируй для друга',value)}
 }
 get('sendLink').onclick=()=>copy(location.protocol!=='file:')
 get('myCode').onclick=()=>copy(false)
 get('addFriend').onclick=()=>run(async()=>{
  const id=get('friendId').value.trim().toLowerCase().split('#friend=').pop()
  if(profile.people[id])return note('Уже в друзьях')
  if(id===profile.code)return note('Это твой код')
  await request('add',id);profile.pending[id]=Date.now();save();get('friendId').value='';note('Ждём подтверждения друга')
 })
 function deepLink(){
  if(!available()||!incoming||!/^[a-f0-9]{12}$/.test(incoming))return
  open();get('friendId').value=incoming;note('Нажми «Добавить», чтобы отправить заявку')
  history.replaceState(null,'',location.pathname)
 }
 window.addEventListener('hashchange',()=>{incoming=new URLSearchParams(location.hash.slice(1)).get('friend');deepLink()})
 deepLink()
 function poll(){
  if(!busy&&profile&&!document.hidden&&available())run(()=>request('poll'))
 }
 setInterval(poll,5500);document.addEventListener('visibilitychange',poll);poll()
 async function send(to,room){
  await request('play',to,{id:room.id,mode:room.mode})
 }
 return {close(){panel.hidden=true},async created(room,id){
  get('extraFriend').hidden=!['teams','trio'].includes(room.mode)
  get('extraFriend').onclick=()=>open(room)
  if(id)try{await send(id,room);if(!get('shareBox').hidden)get('roomStatus').textContent='Приглашение отправлено · ждём друга'}catch{if(available()===false)get('roomStatus').textContent='Отправь другу ссылку вручную'}
 }}
}
