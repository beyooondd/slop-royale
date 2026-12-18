// The dial is drawn in stage coordinates so it follows the rotated mobile board.
export function makeDial(stage,canvas,readout){
 const g=canvas.getContext('2d'),tau=Math.PI*2
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const labels=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
 function draw(age,x,y){
  const w=Math.min(1500,Math.round(stage.clientWidth*devicePixelRatio)),h=Math.round(w*stage.clientHeight/stage.clientWidth)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const fade=Math.min(1,(3-age)*4),r=h*.219,burst=Math.min(1,age/.56)
  g.clearRect(0,0,w,h)
  g.save();g.translate(w*x,h*y)
  const grad=g.createRadialGradient(0,0,r*.56,0,0,h*.94)
  grad.addColorStop(0,'#00000000');grad.addColorStop(.58,'#05050545');grad.addColorStop(1,'#000000ca')
  g.fillStyle=grad;g.fillRect(-w,-h,2*w,2*h)
  function ring(radius,width,alpha,end=tau){
   g.beginPath();g.arc(0,0,radius,-Math.PI/2,end-Math.PI/2)
   g.strokeStyle='rgba(255,255,255,'+alpha+')';g.lineWidth=width;g.stroke()
  }
  g.globalAlpha=fade
  if(!reduced){
   if(burst<1){
    const R=r*.35+burst*burst*w*1.35
    ring(R,.07*r,.46*(1-burst));ring(R*.95,2,.85*(1-burst))
    ring(R,.24*r,.14*(1-burst))
   }
   for(let j=0;j<104;j++){
    const a=j*2.39996,dx=Math.sin(a),dy=Math.cos(a),q=(1+Math.sin(j*137))*.5
    const l=h*(.26+q*.53+burst*.11+.032*Math.sin(7*age+j))
    g.fillStyle='rgba(255,255,255,'+(.055+.3*q+.2*(1-burst))+')'
    g.beginPath();g.moveTo(dx*l,dy*l)
    g.lineTo(dx*w*1.5+dy*6,dy*w*1.5-dx*6)
    g.lineTo(dx*w*1.5-dy*6,dy*w*1.5+dx*6);g.fill()
   }
  }
  g.scale(r/200,r/200)
  ring(200,6,.45);ring(192,2,.9);ring(142,1,.48);ring(210,1,.5)
  ring(200,5,.96,tau*(1-age/3))
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'
  g.font='bold 23px Georgia, serif';g.shadowColor='#000';g.shadowBlur=3
  for(let k=0;k<60;k++){
   g.rotate(tau/60)
   g.fillRect(k%5?-1:-2.3,-190,k%5?2:4.6,k%5?7:13)
   if(!(k%5))g.fillText(labels[(k/5+1)%12],0,-161)
  }
  g.rotate(-tau*age/3)
  g.beginPath();g.moveTo(-4,-121);g.lineTo(0,-152);g.lineTo(4,-121);g.lineTo(0,-69);g.fill()
  g.restore()
  const t=(Math.ceil((3-age)*10)/10).toFixed(1).replace('.',',')
  if(readout.textContent!==t)readout.textContent=t
 }
 return {draw,show:()=>stage.classList.add('stopped'),hide:()=>stage.classList.remove('stopped')}
}
