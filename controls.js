import {roster} from './tactics.js'
export function relativePoint(e,stage){
 const b=stage.getBoundingClientRect()
 let x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 return matchMedia('(max-aspect-ratio:1)').matches?{x:y,y:1-x}:{x,y}
}
// Pointer capture stays on a stable ancestor even when a card rotates out of
// the hand. A pointer release can commit at most one play.
export function controls({stage,view,cards,active,canUse,hover,play,cancel,inspect,selectSound,background,hand,cast,pause,cycle}){
 let selected=-1,press=null,cursor=null
 const update=i=>{
  if(selected>=0)cards[selected].classList.remove('chosen','dragging')
  selected=i
  if(i>=0)cards[i].classList.add('chosen')
  stage.classList.toggle('placing',i>=0)
 }
 function clear(){
  const old=press
  press=null;cursor=null
  if(old&&stage.hasPointerCapture(old.id))stage.releasePointerCapture(old.id)
  update(-1);cancel()
 }
 function select(i,toggle=true){
  if(!active()||i==null||!hand().includes(i))return
  const same=selected===i
  clear()
  if(same&&toggle||!canUse(i))return
  update(i);selectSound()
  hover(i,null)
 }
 function begin(e,i,fromCard){
  if(!active()||!e.isPrimary||e.button!==0||press)return
  e.preventDefault()
  const same=i===selected
  if(fromCard)select(i,false)
  if(selected<0)return
  press={id:e.pointerId,x:e.clientX,y:e.clientY,fromCard,same,moved:false}
  stage.setPointerCapture(e.pointerId)
  if(!fromCard)aim(e)
 }
 function aim(e){
  const p=relativePoint(e,stage)
  const over=document.elementFromPoint(e.clientX,e.clientY)
  const blocked=!!over?.closest('button,#mana,#upcoming,#deck,#modal')
  const inBounds=!blocked&&p.x>=0&&p.x<=1&&p.y>=.065&&p.y<=.796
  cursor=inBounds?p:null
  hover(selected,cursor,!!press?.moved)
 }
 for(const [i,card] of cards.entries()){
  card.onpointerdown=e=>begin(e,i,true)
  card.onclick=e=>{if(!e.detail&&!press)select(i)}
  card.ondragstart=()=>false
  card.oncontextmenu=e=>{
   e.preventDefault()
   if(e.pointerType==='touch')return
   if(press||selected>=0)clear()
   else inspect(i)
  }
 }
 view.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  if(selected>=0)begin(e,selected,false)
  else background(e)
 }
 view.oncontextmenu=e=>{e.preventDefault();clear()}
 window.addEventListener('pointermove',e=>{
  if(selected<0||!active()||!e.isPrimary)return
  if(press){
   if(press.id!==e.pointerId)return
   if(!press.moved&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<(e.pointerType==='touch'?9:5))return
   press.moved=true
   if(press.fromCard)cards[selected].classList.add('dragging')
  }
  aim(e)
 })
 window.addEventListener('pointerup',e=>{
  if(!press||press.id!==e.pointerId)return
  const current=press
  // Touch browsers sometimes coalesce the entire drag into down/up events.
  current.moved||=Math.hypot(e.clientX-current.x,e.clientY-current.y)>9
  // A thumb often travels more than 9px while tapping the same card.
  // Keep the selection unless the pointer actually left that card.
  const releasedOnCard=current.fromCard&&cards[selected]?.contains(document.elementFromPoint(e.clientX,e.clientY))
  if(current.fromCard&&(!current.moved||releasedOnCard)){
   cards[selected].classList.remove('dragging')
   press=null
   if(current.same)clear()
   return
  }
  if(!active()){clear();return}
  aim(e)
  const pos=cursor,i=selected
  press=null
  if(pos&&i>=0&&play(i,pos)===false){
   cards[i].classList.remove('dragging')
   return
  }
  clear()
 })
 const abort=e=>{if(e.pointerId===press?.id)clear()}
 stage.addEventListener('lostpointercapture',abort)
 window.addEventListener('pointercancel',abort)
 window.addEventListener('blur',clear)
 window.addEventListener('resize',clear)
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea'))return
  if(e.code==='Escape'||e.code==='Space'){
   if(pause.enabled()){
    e.preventDefault()
    if(selected>=0)clear();else pause.toggle()
   }
   return
  }
  if(!active()||press)return
  if(/^[1-4]$/.test(e.key))select(hand()[+e.key-1])
  if(e.key==='ArrowRight')cycle(1)
  if(e.key==='ArrowLeft')cycle(-1)
  if(e.code==='KeyQ'||e.code==='KeyL'){clear();cast()}
 })
 return {clear,get selected(){return selected},get cursor(){return cursor},get dragging(){return !!press?.moved}}
}

// Reordering and battle share the same pointer rules but have different drop
// targets. A missed drop never edits the player's saved deck.
export function deckDrag({stage,root,card,id,label,drop,allow}){
 let gesture,blockClick=false
 function end(){
  if(!gesture)return
  gesture.ghost?.remove()
  root.classList.remove('dragDeck')
  gesture.target?.classList.remove('dropHere')
  card.classList.remove('grabbed')
  gesture=null
 }
 card.draggable=false
 card.addEventListener('pointerdown',e=>{
  if(!allow||e.button!==0||!e.isPrimary)return
  blockClick=false
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY}
  card.setPointerCapture(e.pointerId)
 })
 card.addEventListener('pointermove',e=>{
  const g=gesture
  if(!g||g.id!==e.pointerId)return
  if(!g.ghost){
   if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<(e.pointerType==='touch'?10:6))return
   blockClick=true
   g.ghost=card.cloneNode(true)
   g.ghost.className='portrait floatingCard r'+card.dataset.rank
   g.ghost.setAttribute('aria-hidden','true')
   g.ghost.tabIndex=-1
   root.append(g.ghost)
   root.classList.add('dragDeck')
   card.classList.add('grabbed')
  }
  const {x,y}=relativePoint(e,stage)
  g.ghost.style.left=x*100+'%'
  g.ghost.style.top=y*100+'%'
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#picks .portrait')
  if(target!==g.target){
   g.target?.classList.remove('dropHere')
   g.target=target;target?.classList.add('dropHere')
  }
  label.textContent=roster[id].name+(target?' → место '+(+target.dataset.slot+1):' · перетащи в верхний ряд')
 })
 card.addEventListener('pointerup',e=>{
  if(!gesture||e.pointerId!==gesture.id)return
  const dragged=!!gesture.ghost,target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#picks .portrait')
  end()
  if(dragged)drop(id,target?+target.dataset.slot:-1)
 })
 for(const name of ['pointercancel','lostpointercapture'])card.addEventListener(name,()=>{
  if(!gesture)return
  const moved=!!gesture.ghost
  end();if(moved)drop(id,-1)
 })
 card.addEventListener('click',e=>{
  if(blockClick&&e.detail){blockClick=false;e.stopImmediatePropagation();e.preventDefault()}
 },true)
}
