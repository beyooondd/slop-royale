// Run the prebuilt game and a private duel broker with only Node 20+.
import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {networkInterfaces} from 'node:os'
import {pathToFileURL} from 'node:url'
import {roomRequest,memoryCache} from './rooms.js'
export function serve(){
 const cache=memoryCache()
 return http.createServer(async(req,res)=>{
  const send=(code,body,type='application/json')=>{
   res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
   res.end(type==='application/json'?JSON.stringify(body):body)
  }
  try{
   const path=req.url.split('?')[0]
   if(req.method==='GET'&&['/','/index.html','/Slop-Royale.html'].includes(path)){
    return send(200,await readFile(new URL('./Slop-Royale.html',import.meta.url)),'text/html')
   }
   if(path!=='/api/duel')return send(404,{error:'Нет такой страницы'})
   if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return send(405,{error:'Требуется POST'})
   if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return send(403,{error:'Откройте игру на этом сервере'})
   let data=''
   req.setEncoding('utf8')
   for await(const s of req){
    data+=s
    if(data.length>24576)return send(413,{error:'Размер'})
   }
   const {status,body}=await roomRequest(cache,JSON.parse(data))
   send(status,body)
  }catch{send(400,{error:'Не удалось обработать запрос'})}
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const lan=process.argv.includes('--lan'),port=Number(process.env.PORT||4877)
 const server=serve()
 server.on('error',err=>{console.error(err.message);process.exitCode=1})
 server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
  console.log('SLOP ROYALE   http://127.0.0.1:'+port+'/')
  if(lan)for(const rows of Object.values(networkInterfaces()))for(const row of rows||[]){
   if(!row.internal&&row.family==='IPv4')console.log('Адрес для игры по сети   http://'+row.address+':'+port+'/')
  }
  console.log('Оставьте это окно открытым во время матча. Для остановки нажмите Ctrl+C.')
 })
}
