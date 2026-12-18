// Mono, signed 16-bit PCM at 24 kHz. Trimmed and resampled from:
// starnezio, woman scream.wav (CC0) https://freesound.org/people/starnezio/sounds/609973/
// leonmire, Squeaky door (public domain) https://commons.wikimedia.org/wiki/File:Squeaky_door.ogg
import {door,cry} from './art/voices.js'
import {shriek,blast,roar} from './art/extra-voices.js'
const takes=[cry,shriek,blast,roar]
export const blackout=.5
function decode(encoded){
 const bytes=atob(encoded),pcm=new Float32Array(bytes.length/2)
 for(let j=0;j<pcm.length;j++){
  const v=bytes.charCodeAt(j*2)+256*bytes.charCodeAt(j*2+1)
  pcm[j]=(v>=32768?v-65536:v)/32768
 }
 return pcm
}
let hinge
export function screamBuffer(ctx,kind){
 hinge??=decode(door)
 const voice=decode(takes[kind])
 const rate=ctx.sampleRate,n=Math.floor(rate*(kind===3?4.38:3.45))
 const sound=ctx.createBuffer(2,n,rate),left=sound.getChannelData(0),right=sound.getChannelData(1)

 function sample(data,t){
  const at=t*24000,i=Math.floor(at)
  if(i<0||i>=data.length-1)return 0
  return data[i]+(data[i+1]-data[i])*(at-i)
 }
 for(let i=0;i<n;i++){
  const t=i/rate-blackout
  if(t<0){
   const fade=Math.min(1,i/(rate*.027),-t/.055)
   left[i]=right[i]=sample(hinge,t+blackout)*1.85*fade
   continue
  }
  const second=t-1.04
  const first=sample(voice,t)*Math.min(1,t*600)
  let dry
  if(kind===0){
   const reply=sample(voice,second*.78)+.28*sample(voice,(second-.036)*.63)
   dry=.49*Math.tanh(4.8*(first+reply))
  }else if(kind===1){
   dry=.49*Math.tanh(2.2*first)
  }else if(kind===2){
   // The shortest take gets a lower repeat on the second camera cut.
   const cross=Math.min(1,Math.max(0,second/.07))
   dry=.33*(first*(1-cross)+sample(voice,second*.87)*cross)
  }else{
   dry=.29*first*Math.min(1,(voice.length/24000-t)/.23)
  }
  const tail=Math.min(1,(n-i)/(.22*rate))
  left[i]=(dry+.16*(right[i-Math.round(.093*rate)]||0))*tail
  right[i]=(dry+.19*(left[i-Math.round(.138*rate)]||0))*tail
 }
 return sound
}
