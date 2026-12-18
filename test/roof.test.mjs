import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Ride} from '../src/ride.mjs'
import {compose,preset} from '../src/stills.mjs'
import {guild} from '../src/guild.mjs'
import {glacierPass} from '../src/icefall.mjs'
import {overpass} from '../src/crossing.mjs'
import {crossing} from '../src/passage.mjs'
import {highLine} from '../src/highline.mjs'
import {gondola} from '../src/landmarks.mjs'
import {at,orient} from '../src/scenery.mjs'

const tram=(w,r)=>highLine(w,r,328,1,gondola)
for(const [id,build,marks] of [[1,glacierPass,[527,535,542]],[2,guild,[846,853,859]],
  [2,overpass,[589,592,595,620]],[0,crossing,[87,98]],[1,tram,[328,340]]]){
  test(build.name+' · an aerial photo has an unobstructed view of the courier',t=>{
    // No browser is needed for geometric tests. Supply the lamp's glow texture.
    const old=globalThis.document
    t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
    globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
    const w=new T.Scene(),a=new Ride(id,'guided'),r=a.route,tick=build(w,r)
    const root=new T.Group(),eye=new T.PerspectiveCamera(33,16/9,.071,830)
    a.start()
    for(const s of marks){
      while(a.s<s&&a.elapsed<80)a.step(1/120,{post:a.sweetSpot,tuck:true})
      assert.ok(a.s>=s&&a.s<s+.3)
      tick(a,a.elapsed,false,1080);w.updateMatrixWorld(true)
      const meshes=[]
      w.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)meshes.push(o)})
      root.position.set(...at(r,a.s,a.x,a.jump+(a.terrain==='ice'?.081:.034)))
      orient(r,root,a.s,a.x);root.rotation.y-=a.dx*.031
      const frame=preset(3,a.jump)
      if(s===620)Object.assign(frame,{orbit:70,lift:25})
      compose(eye,root,a,frame,w);eye.updateMatrixWorld(true)
      assert.ok(eye.userData.subject>=5)
      for(const x of [-.45,0,.45])for(const y of [.08,.8,1.65])for(const z of [-1,0,1]){
        const target=new T.Vector3(x,y,z).applyQuaternion(root.quaternion).add(root.position)
        const delta=target.sub(eye.position)
        const ray=new T.Raycaster(eye.position,delta.clone().normalize(),.071,delta.length()-.4)
        assert.equal(ray.intersectObjects(meshes,false).length,0,'blocked at '+s+' m')
      }
    }
  })
}
