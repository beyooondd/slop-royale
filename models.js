import {indexed} from './optimize.js'
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {hero} from './hero.js'
import {occlude} from './ao.js'
export async function exportCharacter(i){
 const h=indexed(occlude(hero(i))),nodes=[]
 h.traverse(o=>{if(o.isGroup){o.name='Joint_'+nodes.length;nodes.push(o)}if(o.isSprite)o.visible=false})
 const clips=[]
 for(let action of ['Idle','Run','Attack','Ultimate']){
 const duration=action==='Idle'?3.14:action==='Run'?2*Math.PI/(i===2?7:9):action==='Attack'?.56:1
 let times=[],poses=nodes.map(()=>({p:[],q:[]}))
 for(let k=0;k<=36;k++){
 let t=duration*k/36,f=k/36
 times.push(t);h.userData.pose(t,+(action==='Run'),action==='Attack'?1-f:0,action==='Ultimate'?1-f:0)
 nodes.forEach((o,j)=>{poses[j].p.push(...o.position.toArray());poses[j].q.push(...o.quaternion.toArray())})
 }
 let tracks=[]
 nodes.forEach((o,j)=>{
 for(let [key,prop,Kind,dim] of [['p','position',T.VectorKeyframeTrack,3],['q','quaternion',T.QuaternionKeyframeTrack,4]]){
 let values=poses[j][key]
 if(values.some((n,k)=>Math.abs(n-values[k%dim])>.00001)){
 if(action==='Idle'||action==='Run')for(let k=0;k<dim;k++)values[values.length-dim+k]=values[k]
 tracks.push(new Kind(o.name+'.'+prop,times,values))
 }
 }
 })
 clips.push(new T.AnimationClip(action,duration,tracks))
 }
 h.userData.pose(0,0,0,0);h.updateMatrixWorld(true)
 return new GLTFExporter().parseAsync(h,{binary:true,animations:clips,onlyVisible:true})
}
