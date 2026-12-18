import {getCache} from '@vercel/functions'
import {randomBytes} from 'node:crypto'
const valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const fail=(msg,status=400)=>reply({error:msg},status)
// One writer per player. Each poll publishes the complete, ordered input log
// for this round so a missed response never drops a deployment or ultimate.
export default {
 async fetch(req){
  if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('POST',405)
  const data=await req.text()
  if(data.length>24576)return fail('Размер',413)
  let body
  try{body=JSON.parse(data)}catch{return fail('Формат')}
  const {op,token,round,through,actions,deck}=body||{}
  if((op==='create'||op==='join')&&(!Array.isArray(deck)||deck.length!==4||new Set(deck).size!==4||!deck.every(i=>valid(i,6))))return fail('Обновите игру для выбора колоды')
  if(!/^[a-f0-9]{32}$/.test(token))return fail('Игрок')
  const id=op==='create'?randomBytes(5).toString('hex'):body.id
  if(!/^[a-f0-9]{10}$/.test(id))return fail('Проверьте код комнаты')
  const cache=getCache({namespace:'slop.duel.v2'})
  const read=k=>cache.get(id+':'+k)
  const put=(k,v,ttl=1800)=>cache.set(id+':'+k,v,{ttl})
  if(op==='create'){
   const arena=valid(body.arena,2)?body.arena:0
   await put('host',{token,arena,deck})
   return reply({id,arena})
  }
  const [host,guest,closed]=await Promise.all([read('host'),read('guest'),read('closed')])
  if(!host||closed)return fail('Комната закрыта или не найдена',404)
  if(op==='join'&&!guest&&host.token!==token){
   await put('guest',{token,deck})
   return reply({id,arena:host.arena})
  }
  const side=host.token===token?1:guest?.token===token?-1:0
  if(!side)return fail('Комната уже занята',409)
  if(op==='join')return reply({id,arena:host.arena})
  if(op==='leave'){await put('closed',1);return reply({ok:true})}
  if(op!=='sync'||!valid(round,30)||!valid(through,14000)||!Array.isArray(actions)||actions.length>480)return fail('Раунд')
  const picks=(side===1?host:guest).deck
  let last=0
  for(const a of actions){
   if(!Array.isArray(a)||a.length!==4||!valid(a[0],through)||a[0]<last||!a[0]||!picks.includes(a[1])||!valid(a[2],2)||!valid(a[3],756))return fail('Ход')
   last=a[0]
  }
  const key=round+':'
  const [,other]=await Promise.all([put(key+side,{through,actions,deck:picks},600),read(key+(-side))])
  return reply({other:other||null})
 }
}
