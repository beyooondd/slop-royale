// A small drum and synth bank. Pitch and sequencing use the audio clock,
// independently of simulation ticks, frame rate and network corrections.
export function instruments(ac){
 const rate=24000,tau=2*Math.PI,s=Math.sin,e=Math.exp
 let seed=127,last=0
 function sample(length,fn){
  const b=ac.createBuffer(1,Math.round(rate*length),rate),d=b.getChannelData(0)
  for(let i=0;i<d.length;i++){
   const t=i/rate,n=((seed=Math.imul(seed,16807)>>>0)/2147483648-1)
   d[i]=fn(t,n,n-last)*Math.min(1,i/24,(d.length-1-i)/500)
   last=n
  }
  return b
 }
 return [
  sample(.49,(t,n)=>.69*s(tau*(49*t+2.8*(1-e(-56*t))))*e(-9*t)+.18*n*e(-175*t)),
  sample(.29,(t,n)=>.32*(n+.7*s(tau*(178*t+.91*(1-e(-35*t)))))*e(-14*t)),
  sample(.15,(t,n,h)=>.09*h*e(-42*t)),
  sample(.95,(t,n,h)=>.13*h*e(-5*t)),
  sample(.45,t=>{const p=tau*55*t;return .32*Math.tanh(1.7*s(p)+.68*s(2*p)+.47*s(3*p)+.26*s(5*p))*e(-7*t)}),
  sample(1.3,t=>{const p=tau*220*t+.04*s(32*t);return .14*(s(p)+.48*s(2.003*p)+.32*s(3*p)+.21*s(p*.993)+.16*s(4*p))*Math.min(1,t*45)*e(-3.6*t)}),
  sample(.43,t=>{const p=tau*440*t;return .105*(s(p)+.48*s(2*p)+.26*s(3.008*p))*e(-11*t)})
 ]
}
export function conductor(ac,music,home){
 let state='home',id,track,step,when,bank
 function queue(){
  const fast=state==='last',beat=15/(fast?160:128),now=ac.currentTime
  if(when<now-.06)when=now+.01
  while(when<now+.17){
   const bar=Math.floor(step/16)%8,k=step%16,root=[2,2,-2,0,2,5,-2,1][bar]
   function play(i,shift=0,vel=1,delay=0){
    const src=ac.createBufferSource(),g=ac.createGain()
    src.buffer=bank[i];src.playbackRate.value=2**(shift/12);g.gain.value=vel
    src.connect(g).connect(track);src.start(when+delay)
   }
   if((fast?[0,3,6,8,10,14]:[0,6,8,11]).includes(k))play(0)
   if(k===4||k===12||bar%4===3&&k>12)play(1,0,k%4?.56:1)
   if(!(k%2)||fast&&k%4===3)play(2,k%3, k%4===2?1:.56)
   if(!k&&bar%2===0)play(3)
   if([0,3,6,8,10,14].includes(k)||fast&&k%2===0)play(4,root+(k===10?7:0))
   if(!k||k===6||k===10&&bar%2){
    play(5,root-12,1.14);play(5,root-5,.74,.012)
   }
   const lead=[5,9,12,14,12,10,9,4][bar]
   if(!k||k===8||fast&&k===12)play(5,lead+(k===8?([2,0,-3,1][bar%4]):0),1.05)
   if(k%2===0&&(fast||bar>=4)){
    const pitch=root+[0,7,12,7,0,7,15,12][k/2]
    play(6,pitch,.83);play(6,pitch,.24,beat*3)
   }
   when+=beat;step++
  }
 }
 return phase=>{
  if(state===phase)return
  state=phase;clearInterval(id)
  const t=ac.currentTime
  home.gain.setTargetAtTime(phase==='home'?1:0,t,.09)
  if(track){track.gain.setTargetAtTime(0,t,.045);track=null}
  if(phase==='home'||phase==='pause')return
  bank??=instruments(ac)
  track=ac.createGain();track.connect(music);track.gain.value=0
  track.gain.setTargetAtTime(phase==='last'?.96:.77,t,.022)
  step=0;when=ac.currentTime+.012;queue();id=setInterval(queue,48)
 }
}
