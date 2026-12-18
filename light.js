import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
export function lights(scene,renderer,shadows=true){
 const gen=new T.PMREMGenerator(renderer), room=new RoomEnvironment()
 scene.environment=gen.fromScene(room,.03).texture;scene.environmentIntensity=.31;room.dispose();gen.dispose()
 const sun=new T.DirectionalLight(0xffe6c6,1.77);sun.position.set(-6,11,4);scene.add(sun)
 if(shadows){
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:11,bottom:-11,near:.1,far:34})
 sun.shadow.normalBias=.021;sun.shadow.bias=-.00032;sun.shadow.radius=3
 }
 const rim=new T.DirectionalLight(0xa6c9ff,1.73);rim.position.set(1,4,-6);scene.add(rim)
 scene.add(new T.HemisphereLight(0xfffaff,0xe2beff,.89))
}
