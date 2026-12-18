import {getCache} from '@vercel/functions'
import {roomRequest,protocol} from '../rooms.js'
const response=(data,status)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export default {
 async fetch(req){
  if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return response({error:'Требуется POST'},405)
  const data=await req.text()
  if(data.length>24576)return response({error:'Размер'},413)
  let body
  try{body=JSON.parse(data)}catch{return response({error:'Формат'},400)}
  const result=await roomRequest(getCache({namespace:'slop.duel.v'+protocol}),body)
  return response(result.body,result.status)
 }
}
