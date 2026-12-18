import {getCache} from '@vercel/functions'
import {roomRequest,protocol,mailboxVersion} from '../rooms.js'
const response=(data,status)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export default {
 async fetch(req){
  if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return response({error:'Требуется POST'},405)
  const data=await req.text()
  if(data.length>24576)return response({error:'Размер'},413)
  let body
  try{body=JSON.parse(data)}catch{return response({error:'Формат'},400)}
  const start=performance.now()
  const version=body?.op==='social'?mailboxVersion:protocol
  const result=await roomRequest(getCache({namespace:'slop.duel.v'+version}),body)
  const reply=response(result.body,result.status)
  reply.headers.set('Server-Timing','room;dur='+(performance.now()-start).toFixed(1))
  return reply
 }
}
