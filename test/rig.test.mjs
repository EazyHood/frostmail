import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Line3,Group} from 'three'
import {Carrier} from '../src/courier.mjs'
import {Ride} from '../src/ride.mjs'
import {Roam} from '../src/weave.mjs'
import {grip} from '../src/rig.mjs'
import {Toss,looseAt,arrivalAt} from '../src/letter.mjs'

const rider=new Carrier(),near=new Vector3(),span=new Line3(),joint=new Vector3()
function checkContacts(a,t){
  rider.pose(a,t)
  for(const [i,arm] of rider.rig.arms.entries()){
    const s=i*2-1,leg=rider.rig.legs[i]
    const shoulder=near.set(.302*s,.454,-.059).applyMatrix4(rider.body.matrix)
    assert.ok(shoulder.distanceTo(arm.root)<.067,'shoulder left coat')
    if(i===0||!a.wave)assert.ok(arm.hand.position.distanceTo(grip(s))<.0001,'lost grip')
    assert.ok(leg.contact.distanceTo(near.set(s*.188,.509,-.648))<.0001,'boot moved')
    for(const q of [leg,arm]){
      assert.ok(Math.abs(q.joint.distanceTo(q.root)-q.top)<1e-5)
      assert.ok(Math.abs(q.joint.distanceTo(q.contact)-q.bottom)<1e-5)
      q.upper.updateMatrix();q.lower.updateMatrix()
      assert.ok(joint.set(0,-q.top,0).applyMatrix4(q.upper.matrix).distanceTo(q.joint)<.00001)
      assert.ok(joint.set(0,-q.bottom,0).applyMatrix4(q.lower.matrix).distanceTo(q.contact)<.00001)
    }
    const cuff=span.set(arm.joint,arm.contact).closestPointToPoint(leg.joint,true,near)
    assert.ok(cuff.distanceTo(leg.joint)>.212,'elbow crossed knee')
  }
}
test('palms, boots, cuffs and joints stay connected on three mountain runs and through the valley',()=>{
  for(const a of [new Ride(0,'guided'),new Ride(1,'guided'),new Ride(2,'guided'),new Roam(null,true)]){
    if(a instanceof Ride)a.start()
    for(let i=0;i<25000&&a.phase==='go';i++){
      a.step(1/120,{tuck:true,post:a.distance<(a instanceof Ride?23:14)})
      if(i%8===0)checkContacts(a,i/120)
    }
    assert.ok(a.phase==='done'||a.phase==='festival')
  }
})
test('hard turn, compression and braking cycle keep joints and planted feet inside the rig',()=>{
  for(let i=0;i<2400;i++){
    const t=i/60,lean=Math.sin(t*2.1)
    checkContacts({lean,speed:27,tuck:Math.cos(t)>.3?1:0,steering:lean,coil:Math.max(0,Math.sin(t*1.17)),
      flight:0,spin:0,seatRoll:-lean*.106,compression:Math.sin(t*3.8)*.055,
      braking:i%87>43?1:0,boost:0,drift:-lean*.43,headLag:.04*Math.cos(t)},t)
  }
})
test('an airborne personal best without recorded vertical velocity still has a rider',()=>{
  const frame={lean:.65,tuck:1,speed:29,jump:1.7,flight:.52,spin:.7,boost:.8}
  checkContacts(frame,10)
  rider.root.updateMatrixWorld(true)
  rider.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
})
test('the right hand clears the handle and comes back to the exact same spot',()=>{
  const a={lean:0,speed:0,tuck:0,flight:0,spin:0,boost:0,x:1}
  const hand=rider.rig.arms[1].hand
  for(let i=0;i<=200;i++){
    a.wave=1-Math.abs(i-100)/100;a.wiggle=Math.sin(i*.1)
    checkContacts(a,i/120)
    if(i===100)assert.ok(hand.position.y>1.3)
  }
  assert.ok(hand.position.distanceTo(grip(1))<.0001)
})

test('close and distant deliveries keep the other hand planted and enter the actual slot',()=>{
  const a=new Roam(null,false)
  const letter=new Group()
  const origin=new Vector3()
  for(let d of [2,10,25.98])for(let side of [-1,1])for(let facing of [0,.88,2.47]){
    a.yaw=facing;a.speed=19
    const dest={x:a.x+side*Math.cos(facing)*d,z:a.z+side*Math.sin(facing)*d}
    const thrower=new Toss(a,dest,0)
    assert.equal(thrower.side,side)
    const free=side<0?0:1
    const hand=rider.rig.arms[free].hand
    rider.root.position.set(a.x,a.y,a.z)
    rider.root.rotation.y=-a.yaw
    let released=0
    for(let i=0;i<=97;i++){
      const t=i/120
      rider.pose(a,t,false,false,thrower.gesture(t))
      thrower.attach(rider,t)
      thrower.place(letter,a,t,false,null)
      assert.deepEqual(rider.rig.arms[1-free].hand.position,grip(-side))
      assert.ok(letter.position.toArray().every(Number.isFinite))
      if(t<=looseAt&&letter.visible){
        assert.ok(hand.getWorldPosition(joint).distanceTo(letter.position)<.18)
      }
      if(thrower.detached){
        if(released++)assert.ok(thrower.start.equals(origin))
        origin.copy(thrower.start)
      }
      if(t>.59)assert.deepEqual(hand.position,grip(side))
      if(t>=arrivalAt){
        assert.ok(!letter.visible&&letter.position.distanceTo(thrower.slot)<.31)
        assert.ok(Math.abs(letter.position.y-thrower.slot.y)<.001)
      }
    }
  }
})

test('a fixed-step scarf has the same hem at 30, 60 and 144 Hz',()=>{
  function trace(hz){
    const a={lean:0,speed:24,flight:0,boost:0,pressure:20,crosswind:5}
    const hero=new Carrier()
    const fabric=hero.body.children.find(o=>o.isMesh&&!o.frustumCulled)
    for(let i=0;i<=hz;i++)hero.pose(a,i/hz)
    return Array.from(fabric.geometry.attributes.position.array)
  }
  const reference=trace(60)
  for(const rate of [30,144])assert.ok(trace(rate).every((v,i)=>Math.abs(v-reference[i])<.00015))
})
