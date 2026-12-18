import {conductor} from './music.js'
// Original eight-bar loop. Wrap tails into the start so the seam is silent.
export function score(ac){
 const rate=24000,beat=.75,n=rate*beat*32
 const buffer=ac.createBuffer(2,n,rate)
 const left=buffer.getChannelData(0),right=buffer.getChannelData(1)
 const tau=Math.PI*2
 function key(at,midi,duration,gain,pan,pad=false){
  const start=Math.round(at*beat*rate),w=tau*440*2**((midi-69)/12)
  for(let i=0;i<duration*rate;i++){
   const t=i/rate,p=w*t,x=t/duration
   const env=pad?Math.sin(Math.PI*x)**2:Math.min(1,t*155)*(1-x)**4
   const body=Math.sin(p)+.26*Math.sin(2.001*p)+.085*Math.sin(3.004*p)
   const v=gain*env*(body+.23*Math.sin(p*1.003))
   const j=(start+i)%n
   left[j]+=v*(1-pan);right[j]+=v*(1+pan)
  }
 }
 const chords=[[38,53,60,64],[34,53,57,62],[41,52,57,60],[36,52,55,62]]
 for(let bar=0;bar<8;bar++){
  const [root,...chord]=chords[bar%4],at=bar*4
  key(at,root,3.5,.085,0)
  key(at+2.5,root+12,1.43,.031,-.12)
  chord.forEach((m,j)=>key(at-.5,m,3.8,.034,(j-1)*.36,true))
  const pattern=bar%2?[0,1.5,2.5]:[0,.75,1.5,3.25]
  pattern.forEach((offset,j)=>key(at+offset,chord[(j+bar)%3]+(bar>=4&&j===1?12:0),1.65,j?.032:.051,j%2?.28:-.28))
 }
 return buffer
}

export function mix(ac,settings){
 const master=ac.createGain(),fx=ac.createGain(),music=ac.createGain(),duck=ac.createGain()
 const limiter=ac.createDynamicsCompressor()
 limiter.threshold.value=-12;limiter.ratio.value=7;limiter.attack.value=.005;limiter.release.value=.19
 fx.connect(master);music.connect(duck).connect(master);master.connect(limiter).connect(ac.destination)
 const loop=ac.createBufferSource()
 loop.buffer=score(ac);loop.loop=true;const home=ac.createGain()
 loop.connect(home).connect(music);loop.start()
 const phase=conductor(ac,music,home)
 const noise=ac.createBuffer(1,Math.floor(ac.sampleRate*.83),ac.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function levels(){
  const t=ac.currentTime
  master.gain.setTargetAtTime(settings.muted||document.hidden?0:.88,t,.012)
  music.gain.setTargetAtTime(settings.music/100,t,.055)
  fx.gain.setTargetAtTime(settings.effects/100,t,.012)
 }
 master.gain.value=music.gain.value=fx.gain.value=0
 levels()
 function dip(seconds){
  const t=ac.currentTime
  duck.gain.cancelScheduledValues(t)
  duck.gain.setTargetAtTime(.11,t,.026)
  duck.gain.setTargetAtTime(1,t+seconds,.28)
 }
 // A nasal two-syllable slide, sent through the normal effects volume control.
 function whine(now,x){
  const voice=ac.createOscillator(),level=ac.createGain(),pan=ac.createStereoPanner()
  voice.type='sawtooth'
  voice.frequency.setValueAtTime(296,now)
  for(const [at,pitch] of [[.09,412],[.21,314],[.29,382],[.44,267],[.58,162]])
   voice.frequency.exponentialRampToValueAtTime(pitch,now+at)
  for(const [at,v] of [[0,0],[.021,.073],[.166,.048],[.21,.006],[.26,.074],[.41,.058],[.59,0]])
   level.gain.linearRampToValueAtTime(v,now+at)
  for(const freq of [620,1570]){
   const filter=ac.createBiquadFilter()
   filter.type='bandpass';filter.Q.value=3.7
   filter.frequency.setValueAtTime(freq,now)
   filter.frequency.linearRampToValueAtTime(freq*.78,now+.58)
   voice.connect(filter).connect(level)
  }
  pan.pan.value=Math.max(-.74,Math.min(.74,x*.088))
  level.connect(pan).connect(fx)
  voice.start(now);voice.stop(now+.6)
 }
 const times=new Map()
 function event(type,a,b,side){
  const now=ac.currentTime
  if((times.get(type)??-1)>now||settings.muted||!settings.effects||document.hidden)return
  if(type==='whine'){
   times.set(type,now+1.1)
   whine(now,a.x*side)
   return
  }
  const spec={
   attack:[.085,b?.travel?2300:870,.046,.085],
   hit:[.07,a?.structure?320:610,b?.skill?.12:.079,.125],
   land:[.14,275,.21,.22],death:[.14,405,.11,.21],
   shield:[.19,3040,.056,.32],spell:[.16,1800,.085,.41],
   arc:[.11,3440,.07,.14],dash:[.11,1170,.14,.28],
   ult:[.35,520,.19,.6],heal:[.29,2200,.029,.32]
  }[type]
  if(!spec)return
  let [gap,f,vol,duration]=spec
  if(type==='death'&&a.structure){f=175;vol=.48;duration=.8;dip(.53)}
  if(type==='ult')dip(.64)
  times.set(type,now+gap)
  const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain(),pan=ac.createStereoPanner()
  pan.pan.value=Math.max(-.74,Math.min(.74,a.x*side*.088))
  source.buffer=noise
  filter.type='bandpass'
  filter.frequency.setValueAtTime(f,now)
  filter.frequency.exponentialRampToValueAtTime(f*(type==='ult'||type==='heal'?2.7:.31),now+duration)
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(vol*(a.count?.5:1),now+.007)
  gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
  source.connect(filter).connect(gain).connect(pan).connect(fx)
  source.start(now,Math.random()*(.81-duration),duration)
 }
 return {levels,fx,event,phase}
}
