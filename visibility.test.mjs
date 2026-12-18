import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rememberSolid,rememberBatch,trimInterior,trimScenery} from './visibility.js'
import {indexMesh} from './optimize.js'

function batch(...objects){
 const parts=objects.map(o=>{
  o.updateMatrix()
  const g=o.geometry.toNonIndexed().applyMatrix4(o.matrix)
  rememberSolid(g,o)
  return g
 })
 const g=mergeGeometries(parts)
 rememberBatch(g,parts)
 return g
}

test('rigid batches drop enclosed triangles and preserve the exterior with its UVs',()=>{
 const shell=new T.Mesh(new T.SphereGeometry(1,16,12))
 shell.scale.set(2,.7,1);shell.rotation.z=.6
 const internal=new T.Mesh(new T.BoxGeometry(.2,.2,.2))
 const exposed=new T.Mesh(new T.BoxGeometry(.1,.1,.1))
 exposed.position.x=3
 const g=batch(shell,internal,exposed),reference=batch(shell,exposed)
 indexMesh(g);indexMesh(reference)
 trimInterior(g)
 assert.deepEqual(g.index.array,reference.index.array)
 for(const name of ['position','normal','uv'])assert.deepEqual(g.attributes[name].array,reference.attributes[name].array)
})

test('open shells never hide other geometry',()=>{
 const g=batch(new T.Mesh(new T.SphereGeometry(1,16,12,0,Math.PI)),new T.Mesh(new T.BoxGeometry(.2,.2,.2)))
 indexMesh(g)
 const before=g.index.array.slice()
 trimInterior(g)
 assert.deepEqual(g.index.array,before)
})

test('static meshes keep open surfaces and faces visible only to the sun',()=>{
 const box=new T.Mesh(new T.BoxGeometry(1,1,1))
 box.position.x=-9
 const plane=new T.Mesh(new T.PlaneGeometry(1,1))
 plane.rotation.x=Math.PI/2
 const mesh=new T.Mesh(batch(box,plane))
 mesh.castShadow=true
 trimScenery(mesh)
 // Both X walls, top, front and the downward-facing plane.
 const {position,normal,uv}=mesh.geometry.attributes
 assert.equal(position.count,30)
 assert.equal(normal.count,position.count)
 assert.equal(uv.count,position.count)
 assert.equal(normal.array.filter((v,i)=>i%3===0&&v===-1).length,6)
})
