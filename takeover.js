import {takeoverTicks} from './battle.js'

// Rebuild from confirmed simulation time after time stops, reconnects and rollback.
export function takeoverDisplay(hud){
 const layer=document.createElement('div')
 layer.id='takeover';layer.hidden=true;layer.setAttribute('aria-hidden','true')
 const streams=Array.from({length:16},(_,i)=>{
  let text=''
  for(let j=0;j<52;j++)text+='01⁺Σ<>∷∗01X'[(i*7+j*j+3*j)%11]+'\n'
  return '<i style="--column:'+(i%8)+';animation-delay:-'+i*.237+'s;animation-duration:'+(1.45+i%5*.26)+'s">'+text+'</i>'
 })
 layer.innerHTML='<div>'+streams.slice(0,8).join('')+'</div><div>'+streams.slice(8).join('')+'</div><section><b>&gt;_</b><span>СМЕНА СТОРОН</span><em></em></section>'
 hud.prepend(layer)
 const bar=layer.querySelector('em')
 return (game,done)=>{
  let until=0
  for(const team of game.players)until=Math.max(until,team.confusedUntil||0)
  const ticks=until-game.elapsed
  layer.hidden=done||ticks<=0
  if(layer.hidden)return
  layer.classList.toggle('paused',!!game.stop)
  bar.style.transform='scaleX('+ticks/takeoverTicks+')'
 }
}
