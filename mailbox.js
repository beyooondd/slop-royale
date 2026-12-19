// Short-lived delivery only. The address is public, the device key never leaves
// the browser except in its own POST to the broker.
export async function mailbox(cache,{token,action,to,name,id,mode}){
 const fail=(error,status=400)=>({status,body:{error}})
 if(typeof token!=='string'||!/^[a-f0-9]{32}$/.test(token))return fail('Ключ игрока')
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('slop-social:'+token))
 const from=Array.from(new Uint8Array(hash,0,6),n=>n.toString(16).padStart(2,'0')).join('')
 const ok=messages=>({status:200,body:{from,messages}})
 const key='social:'+from,now=Date.now()
 const read=async k=>(await cache.get(k)||[]).filter(m=>m.until>now)
 if(action==='poll')return ok(await read(key))
 if(typeof to!=='string'||!/^[a-f0-9]{12}$/.test(to)||to===from)return fail('Проверьте код друга')
 if(action==='dismiss'){
  const list=(await read(key)).filter(m=>m.from!==to||m.id!==id)
  await cache.set(key,list,{ttl:86400})
  return ok(list)
 }
 if(!['add','accept','play'].includes(action)||typeof name!=='string'||!name.trim()||name.length>18)return fail('Проверьте имя')
 const play=action==='play'
 if(play&&(typeof id!=='string'||!/^[a-f0-9]{10}$/.test(id)||!['duel','teams','draft','trio','double'].includes(mode)))return fail('Комната')
 if(action==='accept'&&!(await read(key)).some(m=>m.action==='add'&&m.from===to))return fail('Заявка истекла')
 const dest='social:'+to,list=(await read(dest)).filter(m=>m.from!==from||(m.action==='play')!==play)
 if(list.length>=40)return fail('У друга слишком много заявок',429)
 list.push({from,name:name.trim(),action,until:now+(play?120000:86400000),...(play?{id,mode}:{})})
 await cache.set(dest,list,{ttl:86400})
 return ok(await read(key))
}
