// The roster is sealed at kickoff. Parallel matches never write each other's scores.
export async function tournament(cache,req,randomId,validDeck){
 const {token,action}=req,now=Date.now()
 const id=action==='create'?randomId(5):req.id
 const fail=(error,status=409)=>({status,body:{error}})
 const ok=body=>({status:200,body})
 if(typeof id!=='string'||!/^[a-f0-9]{10}$/.test(id))return fail('Проверьте код турнира',400)
 const key='cup:'+id
 const put=(k,v)=>cache.set(k,v,{ttl:7200})
 const cup=action==='create'?{players:[],rounds:[]}:structuredClone(await cache.get(key))
 if(!cup)return fail('Турнир не найден',404)
 const {players,rounds}=cup
 let me=players.findIndex(p=>p.token===token)
 if(me<0&&['create','join'].includes(action)){
  if(rounds.length)return fail('Сетка уже составлена')
  if(players.length>=8)return fail('Все 8 мест заняты')
  const name=String(req.name??'').trim()
  if(!/^[\p{L}\p{N} _.-]{1,12}$/u.test(name))return fail('Введите ник до 12 символов')
  if(players.some(p=>p.name.toLowerCase()===name.toLowerCase()))return fail('Этот ник занят')
  if(!validDeck(req.deck))return fail('Соберите колоду из 8 карт')
  me=players.length
  players.push({token,name,deck:req.deck,secret:randomId(16)})
  await put(key,cup)
 }
 if(me<0)return fail('Место не найдено',403)
 if(action==='leave'&&!rounds.length){
  players.splice(me,1)
  await put(key,cup)
  return ok({left:true})
 }
 if(action==='start'&&!rounds.length){
  if(me!==0||players.length<2)return fail('Стартует создатель при 2–8 игроках')
  const order=players.map((_,i)=>i)
  for(let i=order.length-1;i>0;i--){
   const j=Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*(i+1))
   ;[order[i],order[j]]=[order[j],order[i]]
  }
  cup.start=now
  for(let n=2**Math.ceil(Math.log2(order.length)-1);n>=1;n/=2){
   rounds.push(Array.from({length:n},(_,i)=>({id:randomId(5),
    pair:rounds.length?[null,null]:[order[i],order[n+i]??null]})))
  }
  await put(key,cup)
 }
 const view={id,players:players.map(p=>p.name),me,rounds,champion:null}
 if(!rounds.length)return ok(view)
 const presence=i=>key+':seen:'+i
 if(action==='leave')await put(presence(me),-1)
 const seen=await Promise.all(players.map((_,i)=>cache.get(presence(i))))
 if(seen[me]!==-1&&(!seen[me]||now-seen[me]>12000))await put(presence(me),seen[me]=now)
 const scores=new Map(await Promise.all(rounds.flat().map(async m=>[m.id,await cache.get(m.id+':score')])))
 for(const [stage,games] of rounds.entries()){
  for(const [i,m] of games.entries()){
   if(stage)m.pair=rounds[stage-1].slice(2*i,2*i+2).map(p=>p.winner)
   const {pair}=m,seat=pair.indexOf(me)
   Object.assign(m,{score:[0,0],round:0,winner:null},scores.get(m.id))
   if(pair.includes(null)){
    if(!stage){m.bye=true;m.winner=pair[0]}
    continue
   }
   if(m.winner!==null)continue
   const save=()=>put(m.id+':score',{round:m.round,score:m.score,winner:m.winner,walkover:!!m.walkover})
   const absent=pair.findIndex(p=>seen[p]===-1||now-(seen[p]||cup.start)>120000)
   if(absent>=0){
    m.winner=pair[1-absent];m.walkover=true;await save();continue
   }
   if(seat<0)continue
   const result=m.id+':result:'+m.round+':'
   if(req.match===m.id&&req.round===m.round&&action==='report'&&[1,0,-1].includes(req.side)){
    if(await cache.get(result+seat)==null)await put(result+seat,req.side)
   }
   const ready=m.id+':ready:'+m.round+':'
   const [reports,entered]=await Promise.all([result,ready].map(prefix=>Promise.all([cache.get(prefix+0),cache.get(prefix+1)])))
   if(action==='enter'&&req.match===m.id&&req.round===m.round&&!entered[seat]){
    await put(ready+seat,entered[seat]=now)
   }
   const missing=entered.findIndex(t=>!t)
   if(missing>=0&&entered[1-missing]&&now-entered[1-missing]>120000){
    m.winner=pair[1-missing];m.walkover=true;await save();continue
   }
   if(reports.every(v=>v!=null)){
    const [side,other]=reports
    // A conflicting result replays the round without awarding a point.
    if(side===other&&side)m.score[side===1?0:1]++
    m.round++
    if(m.score.includes(3))m.winner=pair[m.score.indexOf(3)]
    else if(m.round>30)m.winner=pair[m.score[0]>=m.score[1]?0:1]
    await save()
    if(m.winner!==null)continue
   }else if(reports[seat]!=null){view.confirming=true;continue}
   view.current=m.id
   if(action==='enter'&&req.match===m.id&&req.round===m.round){
    await Promise.all(pair.map((idx,j)=>put(m.id+':p'+(j?-1:1),{
     token:players[idx].secret,deck:players[idx].deck,arena:stage,mode:'duel',cup:true
    })))
    view.resume={id:m.id,token:players[me].secret,round:m.round,cup:true,
     points:seat?[...m.score].reverse():m.score}
   }
  }
 }
 view.champion=rounds.at(-1)[0].winner
 return ok(view)
}
