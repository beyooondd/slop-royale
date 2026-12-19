// Each group plays three series, with one player resting in each fixture.
// The initial shuffled order breaks an exact three-way tie.
function standings(group,fixtures){
 const table=group.map(player=>({player,wins:0,for:0,against:0}))
 for(const game of fixtures){
  if(game.winner==null)continue
  for(const [j,p] of game.pair.entries()){
   const row=table.find(x=>x.player===p)
   row.wins+=Number(game.winner===p)
   row.for+=game.walkover&&game.winner===p?3:game.score[j]
   row.against+=game.walkover&&game.winner!==p?3:game.score[1-j]
  }
 }
 const compare=(a,b)=>b.wins-a.wins||(b.for-b.against)-(a.for-a.against)||b.for-a.for
 table.sort((a,b)=>{
  const diff=compare(a,b)
  if(diff||table.every(row=>!compare(a,row)))return diff
  const head=fixtures.find(m=>m.pair.includes(a.player)&&m.pair.includes(b.player))
  return head?.winner===a.player?-1:head?.winner===b.player?1:0
 })
 return table
}
// The roster is sealed at kickoff. Parallel matches never write each other's scores.
export async function tournament(cache,req,randomId,validDeck){
 const {token,action}=req,now=Date.now()
 const id=action==='create'?randomId(5):req.id
 const fail=(error,status=409)=>({status,body:{error}})
 const ok=body=>({status:200,body})
 if(typeof id!=='string'||!/^[a-f0-9]{10}$/.test(id))return fail('Проверьте код турнира',400)
 const key='cup:'+id
 const put=(k,v)=>cache.set(k,v,{ttl:7200})
 // Before kickoff each entrant owns a separate cache record. A stale roster
 // read must never overwrite everyone else's joins or an already sealed draw.
 const cup=action==='create'?{players:[],rounds:[],slots:true,mode:req.mode==='double'?'double':'duel'}:structuredClone(await cache.get(key))
 if(!cup)return fail('Турнир не найден',404)
 const {players,rounds}=cup
 const slotKey=n=>key+':seat:'+n
 if(cup.slots&&!rounds.length&&action!=='create'){
  const seats=await Promise.all(Array.from({length:8},(_,i)=>cache.get(slotKey(i))))
  players.push(...seats.filter(p=>p?.token).sort((a,b)=>a.joined-b.joined||a.slot-b.slot))
 }
 let me=players.findIndex(p=>p.token===token)
 if(me<0&&['create','join'].includes(action)){
  if(rounds.length)return fail('Сетка уже составлена')
  if(players.length>=8)return fail('Все 8 мест заняты')
  const name=String(req.name??'').trim()
  if(!/^[\p{L}\p{N} _.-]{1,12}$/u.test(name))return fail('Введите ник до 12 символов')
  if(players.some(p=>p.name.toLowerCase()===name.toLowerCase()))return fail('Этот ник занят')
  if(!validDeck(req.deck))return fail('Соберите колоду из 8 карт')
  me=players.length
  const free=Array.from({length:8},(_,i)=>i).filter(i=>!players.some(p=>p.slot===i))
  const slot=action==='create'?0:free[parseInt(token.slice(0,8),16)%free.length]
  const entrant={token,name,deck:req.deck,secret:randomId(16),slot,joined:Math.max(now,...players.map(p=>(p.joined||0)+1))}
  if(cup.slots){
   if(action==='create')await put(key,cup)
   if((await cache.get(slotKey(slot)))?.token)return fail('Место занято, повторите вход')
   await put(slotKey(slot),entrant)
   players.push(entrant)
  }else{
   players.push(entrant)
   await put(key,cup)
  }
 }
 if(me<0)return fail('Место не найдено',403)
 if(action==='leave'&&!rounds.length){
  if(cup.slots)await put(slotKey(players[me].slot),{left:true})
  else{players.splice(me,1);await put(key,cup)}
  return ok({left:true})
 }
 if(action==='start'&&!rounds.length){
  if(me!==0||players.length<2)return fail('Стартует создатель при 2–8 игроках')
  if(req.roster&&JSON.stringify(req.roster)!==JSON.stringify(players.map(p=>p.name)))return fail('Состав изменился. Проверьте игроков и повторите старт')
  const order=players.map((_,i)=>i)
  for(let i=order.length-1;i>0;i--){
   const j=Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*(i+1))
   ;[order[i],order[j]]=[order[j],order[i]]
  }
  cup.start=now
  if(order.length===6){
   cup.groups=[order.slice(0,3),order.slice(3)]
   for(const [a,b] of [[0,1],[1,2],[2,0]]){
    rounds.push(cup.groups.map(group=>({id:randomId(5),pair:[group[a],group[b]]})))
   }
  }
  for(let n=cup.groups?2:2**Math.ceil(Math.log2(order.length)-1);n>=1;n/=2){
   rounds.push(Array.from({length:n},(_,i)=>({id:randomId(5),
    pair:rounds.length?[null,null]:[order[i],order[n+i]??null]})))
  }
  if(order.length===4)rounds[1].push({id:randomId(5),pair:[null,null],bronze:true})
  await put(key,cup)
 }
 const view={id,mode:cup.mode||'duel',players:players.map(p=>p.name),me,rounds,champion:null}
 if(!rounds.length)return ok(view)
 const presence=i=>key+':seen:'+i
 if(action==='leave')await put(presence(me),-1)
 const seen=await Promise.all(players.map((_,i)=>cache.get(presence(i))))
 if(seen[me]!==-1&&(!seen[me]||now-seen[me]>12000))await put(presence(me),seen[me]=now)
 const scores=new Map(await Promise.all(rounds.flat().map(async m=>[m.id,await cache.get(m.id+':score')])))
 for(const [stage,games] of rounds.entries()){
  if(cup.groups&&stage===3){
   view.tables=cup.groups.map((group,j)=>standings(group,rounds.slice(0,3).map(row=>row[j])))
   view.groupDone=rounds[2].every(m=>m.winner!==null)
  }
  for(const [i,m] of games.entries()){
   if(cup.groups&&stage<3){
    m.locked=stage>0&&rounds[stage-1][i].winner===null
   }else if(cup.groups&&stage===3){
    if(view.groupDone)m.pair=[view.tables[i][0].player,view.tables[1-i][1].player]
   }else if(m.bronze){
    m.pair=rounds[0].map(g=>g.winner===null?null:g.pair.find(p=>p!==g.winner))
   }else if(stage)m.pair=rounds[stage-1].slice(2*i,2*i+2).map(p=>p.winner)
   const {pair}=m,seat=pair.indexOf(me)
   Object.assign(m,{score:[0,0],round:0,winner:null},scores.get(m.id))
   if(pair.includes(null)){
    if(!stage){m.bye=true;m.winner=pair[0]}
    continue
   }
   if(m.locked||m.winner!==null)continue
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
     token:players[idx].secret,deck:players[idx].deck,arena:stage%4,mode:view.mode,cup:true
    })))
    view.resume={id:m.id,token:players[me].secret,round:m.round,cup:true,
     points:seat?[...m.score].reverse():m.score}
   }
  }
 }
 const finals=rounds.at(-1)
 view.champion=finals[0].winner
 view.complete=finals.every(m=>m.winner!==null)
 const knockout=cup.groups?rounds.slice(3):rounds
 view.out=knockout.flat().some(m=>m.pair.includes(me)&&m.winner!==null&&m.winner!==me&&
   (!finals[1]||finals.includes(m)))||!!(view.groupDone&&!rounds[3].some(m=>m.pair.includes(me)))
 return ok(view)
}
