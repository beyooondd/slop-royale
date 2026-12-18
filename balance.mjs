import {Battle,hz} from './battle.js'
import {createBot,modes,decks} from './bot.js'
export function simulate(first,second,seed,mode1=modes.demon,mode2=modes.demon){
 const match=new Battle({left:decks[first].ids,right:decks[second].ids,seed})
 const players=[createBot(1,mode1,seed),createBot(-1,mode2,seed+1024)]
 while(!match.result&&match.tick<hz*330){
  for(const p of players)p(match)
  match.step()
 }
 if(!match.result||match.all.some(a=>!Number.isFinite(a.hp+a.x+a.z)))throw Error('Invalid battle '+seed)
 return match
}
const n=Math.max(1,Number(process.argv[2]||1))
const records=decks.map(d=>({name:d.name,wins:0,losses:0,damage:0,spent:0})),totals={left:0,right:0,draw:0,games:0,time:0,ot:0,core:0}
for(let r=0;r<n;r++)for(let j=0;j<decks.length;j++)for(let k=0;k<decks.length;k++){
 if(k===j)continue
 const game=simulate(j,k,r*1e5+j*101+k*277+413)
 const win=Math.sign(game.result.diff)
 totals.games++;totals.time+=game.tick/hz;totals.ot+=+game.overtime
 if(!game.tower(1,2).hp||!game.tower(-1,2).hp)totals.core++
 totals[win>0?'left':win<0?'right':'draw']++
 for(const side of [1,-1]){
  const record=records[side===1?j:k],team=game.teams[side]
  if(win)record[win===side?'wins':'losses']++
  record.damage+=team.stats.reduce((s,t)=>s+t.buildings,0)
  record.spent+=team.spent
 }
}
console.table(records.map(r=>({deck:r.name,wins:r.wins,losses:r.losses,efficiency:Math.round(r.damage/r.spent)})))
console.log({...totals,time:Math.round(totals.time/totals.games)})
