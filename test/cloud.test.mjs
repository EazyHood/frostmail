import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Glance} from '../src/glance.mjs'
import {Valley,ground,gap,stops} from '../src/valley.mjs'
import {Roam} from '../src/weave.mjs'
import {gores,bodyRadius,liftHeight,hull} from '../src/float.mjs'
import {frameRider} from '../src/lens.mjs'
import {PerspectiveCamera,Group,Vector3} from 'three'

const book=new Valley(),site=book.towns[5],dt=1/120
const floor=ground(site.x,site.z)
function arrive(){
  const a=new Roam(null,true,book)
  for(let tick=0;tick<120*104;tick++){
    a.step(dt,{tuck:true,post:a.distance<14})
    if(a.active.has(5))return a
    a.events.length=0
  }
  throw new Error('cloud camp never reached')
}

test('the balloon rises continuously from its cradle and restores at the same height',()=>{
  const a=arrive()
  let h=liftHeight(a)
  assert.ok(h<.9)
  assert.equal(hull(a,floor,floor,floor+1.91),3.19)
  for(let i=0;i<120*10;i++){
    a.step(dt,{brake:true})
    const next=liftHeight(a)
    assert.ok(Math.abs(next-h)<dt*5.67)
    h=next
    if(!(i%149))assert.equal(liftHeight(new Roam(a.snapshot(),true,book)),h)
  }
  assert.ok(h>13&&h<20)
  assert.equal(hull(a,floor,floor,floor+1.91),0)
  assert.ok(hull(a,floor,floor+h+14,floor+h+16)>8)
  assert.equal(hull(a,floor,floor+h+26,floor+h+28),0)
  for(const [r,y] of gores)assert.ok(bodyRadius(y)>=r)
})

test('runners can pass under the airborne basket, save and resume under it',()=>{
  const a=arrive()
  a.guide=false
  a.airClock+=7.2
  a.clock+=7.2
  a.events.length=0
  const {x,z}=site
  a.x=x;a.z=z+3.6;a.y=ground(a.x,a.z);a.yaw=0
  a.speed=12;a.side=0
  for(let k=0;k<35;k++)a.step(dt,{})
  assert.ok(gap(a,site)<.84)
  assert.ok(gap(a,stops[5])<16)
  assert.ok(!a.events.some(e=>e.kind==='impact'))
  const back=new Roam(a.snapshot(),false,book)
  assert.ok(gap(back,a)<.09)
  assert.equal(liftHeight(a),liftHeight(back))
  assert.equal(back.speed,0)
  for(let k=0;k<120;k++)back.step(dt,{tuck:true})
  assert.ok(back.z<site.z-3.19)
  assert.ok(!back.events.some(e=>e.kind==='impact'))
})

test('a second finger can steer without taking over the view and interruption always clears it',()=>{
  const cam=new Glance()
  assert.equal(cam.down(3,30,210,390,820),true)
  assert.equal(cam.down(4,40,560,390,820),false)
  cam.move(4,175,900)
  cam.update(.01,false,false)
  assert.equal(cam.yaw,0)
  cam.move(3,220,789)
  for(let i=0;i<21;i++)cam.update(.016,false,false)
  assert.ok(cam.yaw< -2.55&&cam.pitch<-.6)
  cam.up(4)
  assert.ok(cam.pointer)
  cam.up(3)
  for(let i=0;i<45;i++)cam.update(.016,false,false)
  assert.equal(cam.pitch,0)
  assert.equal(cam.yaw,0)
  cam.stick(.99,.67)
  cam.update(.03,false,false)
  assert.ok(cam.yaw>0)
  cam.clear()
  assert.equal(cam.pointer,null)
  cam.update(.008,true,true)
  assert.equal(cam.yaw,Math.PI)
  cam.update(.008,true,false)
  assert.equal(cam.yaw,0)
  assert.equal(cam.pitch,0)
})

test('the front hooks and the rear skid both fit after orbit and camera retraction',()=>{
  const frame=new Group()
  for(const portrait of [true,false])for(const d of [2.38,4.4,6.51]){
    for(let i=0;i<20;i++){
      const lens=new PerspectiveCamera(d===2.38?71:58,portrait?.485:1.777,.05,650)
      lens.position.set(d*Math.sin(i*.314),2.72,d*Math.cos(i*.314))
      lens.lookAt(0,1.47,0)
      frameRider(lens,frame,0,portrait)
      lens.updateMatrixWorld()
      for(const x of [-.36,.36])for(const z of [-1.15,1.12]){
        const pos=new Vector3(x,0,z).project(lens)
        assert.ok(pos.y>=-.691)
      }
    }
  }
})
