import {test} from 'node:test'
import assert from 'node:assert/strict'
import {handoff} from '../src/lens.mjs'
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillText(){},fillRect(){}})})}

import * as T from 'three'
import {village} from '../src/post.mjs'
import {Ride} from '../src/ride.mjs'

import {Alpine} from '../src/view.mjs'
import {Boom} from '../src/lens.mjs'
const nop=()=>{}
// Draw the real chase camera and rider pose. Stub only the WebGL passes.
function chase(r,aspect){
 const eye=new T.PerspectiveCamera(61,aspect,.08,780)
 return Object.assign(Object.create(Alpine.prototype),{
   camera:eye,aspect,phone:aspect<.88,clock:0,jolt:0,previous:null,route:r,boom:new Boom(),
   rider:{root:new T.Group(),shadow:new T.Mesh(),pose:nop},
   ground:nop,trees:nop,houses:{update:nop},gates:nop,stamps:nop,
   sky:{update:nop},landmarks:nop,flurry:{draw:nop},optic:{draw:nop},canvas:{height:812}
 })
}
function trace(a,view,town,tuck,reduced,check){
 const dt=1/120
 let sent=-1,i,delay,seen=0,bell=0
 a.start()
 for(let step=0;step<16800&&a.phase!=='done';step++){
   a.step(dt,{post:a.distance<22,tuck})
   for(const e of a.events.splice(0)){
     if(e.school)bell++
     if(e.kind!=='post')continue
     sent=step;i=e.gate.id
     delay=e.duration
     assert.ok(delay>=.358&&delay<=.552)
   }
   if(step%2===0)view.render(a,dt*2,0,reduced)
   if(sent<0||(step-sent)*dt<delay)continue
   const b=town.builds[i]
   view.camera.updateMatrixWorld()
   let msg=b.mail.clone().project(view.camera),rider=view.rider.root.position.clone()
   rider.y+=.85;rider.project(view.camera)
   check({i,msg,rider,a,b})
   seen++;sent=-1
 }
 assert.equal(seen,a.route.letters.length)
 assert.equal(bell,a.route.level===0?1:0)
}

for(const level of [0,1,2])test('Airmail arrives in the shot, with room for both skids, route '+level,()=>{
  const town=village(new T.Scene(),new Ride(level).route)
  for(const aspect of [360/852,390/844,.75,.88,1,1.27,1.5,16/9]){
    for(const tuck of [false,true]){
      const a=new Ride(level,'guided')
      trace(a,chase(a.route,aspect),town,tuck,false,({i,msg,rider,a,b})=>{
        assert.ok(Math.abs(msg.x)<.9&&Math.abs(msg.y)<.78&&msg.z<1)
        assert.ok(Math.abs(rider.x)<.47&&Math.abs(rider.y)<.56)
        assert.ok(!handoff(a,aspect,true))
        town.update(a,i,a.time)
        assert.equal(b.windows.visible,false)
        town.update(a,-1,a.time)
        assert.equal(b.windows.visible,true)
        const h=b.mail.y-a.route.height(-b.mail.z,b.mail.x-a.route.center(-b.mail.z))
        assert.ok(h>1.05&&h<3.52)
      })
    }
  }
})
test('Bell, cloth and lit windows react to posting at the school and reset',()=>{
  const ride=new Ride(0,'guided'),world=new T.Scene()
  const town=village(world,ride.route),site=town.builds[1]
  ride.s=412;ride.next=1;ride.prepared=2
  town.update(ride,-1,1)
  const [ring,flag]=site.root.children
  const pos=flag.geometry.getAttribute('position')
  const start=pos.array.slice()
  town.update(ride,-1,1.292)
  assert.ok(ring.rotation.z>.38)
  assert.notDeepEqual(pos.array,start)
  for(let i=0;i<6;i++)assert.equal(pos.getX(i),0)
  ride.prepared=0
  town.update(ride,-1,1.31)
  assert.equal(ring.rotation.z,0)
  ride.prepared=2
  town.update(ride,-1,3,true)
  const still=pos.array.slice()
  town.update(ride,-1,3.29,true)
  assert.equal(ring.rotation.z,0)
  assert.deepEqual(pos.array,still)
  for(let v of pos.array)assert.ok(Number.isFinite(v))
})
