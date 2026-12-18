import {randomId,validStream,maxTicks} from './rooms.js'

const same=(a,b)=>a.every((v,i)=>v===b[i])
// Early commands can affect the display, never the confirmed simulation
// boundary, saved game or result. Only the room can advance peer.through.
export function preview(peer,rows,changed){
 const prior=peer.early||peer.actions
 if(!peer.deck||!validStream(maxTicks,rows,peer.deck)||rows.length<=prior.length||
    rows[prior.length][0]<=peer.through||!prior.every((r,j)=>same(r,rows[j])))return
 const added=rows.slice(prior.length)
 peer.early=prior.concat(added)
 changed(added[0][0],added)
}
export function commit(peer,update,changed){
 const early=peer.early,start=peer.actions.length
 peer.actions.push(...update.actions)
 peer.through=update.through
 peer.latency=update.latency
 let k=start
 if(early){
  while(k<peer.actions.length&&early[k]&&same(early[k],peer.actions[k]))k++
  if(k===peer.actions.length&&early[k]?.[0]>peer.through)return
  delete peer.early
 }
 const tick=Math.min(early?.[k]?.[0]??Infinity,peer.actions[k]?.[0]??Infinity)
 if(tick<Infinity)changed(tick,peer.actions.slice(k))
}

// One optional data-only channel per duel. The existing HTTP stream still
// carries every action, including when NAT or browser settings block ICE.
export function directLink(host,read,receive){
 if(!globalThis.RTCPeerConnection)return
 let pc,channel,signal,received,closed=false,answered=false,timeout
 function close(){
  closed=true
  clearTimeout(timeout)
  channel?.close()
  pc?.close()
 }
 function send(){
  if(channel?.readyState==='open'&&channel.bufferedAmount<32768){
   try{channel.send(JSON.stringify(read()))}catch{close()}
  }
 }
 function publish(){
  if(closed||signal||!pc.localDescription)return
  const sdp=pc.localDescription.sdp
  if(sdp.includes('a=candidate:')&&sdp.length<=6000)signal={id:host?randomId(8):received,sdp}
 }
 async function local(){
  await pc.setLocalDescription(host?await pc.createOffer():await pc.createAnswer())
  if(pc.iceGatheringState==='complete')publish()
  else timeout=setTimeout(publish,950)
 }
 async function accept(remote){
  if(closed||!remote||received||host&&remote.id!==signal?.id)return
  received=remote.id
  try{
   await pc.setRemoteDescription({type:host?'answer':'offer',sdp:remote.sdp})
   if(!host)await local()
  }catch{close()}
 }
 try{
  pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
  channel=pc.createDataChannel('plays',{negotiated:true,id:0})
  channel.onopen=send
  channel.onmessage=e=>{
   if(closed||typeof e.data!=='string'||e.data.length>20000)return
   let rows
   try{rows=JSON.parse(e.data)}catch{return}
   receive(rows)
  }
  pc.onicecandidate=e=>{if(!e.candidate)publish()}
  if(host)local().catch(close)
 }catch{close();return}
 return {close,send,accept,
  get open(){return channel.readyState==='open'},
  get signal(){return !closed&&!answered?signal:undefined},
  get received(){return received},
  acknowledge(id){if(id&&signal?.id===id)answered=true}
 }
}
