import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Ride,REACH} from '../src/ride.mjs'
const dt=1/120
const near=(a,m)=>{for(let i=0;i<15000&&a.distance>m;i++)a.step(dt)}
for(let k=0;k<3;k++){
  test('A controller at rest cannot complete route '+k,()=>{
    for(const mode of ['standard','guided']){
      const a=new Ride(k,mode)
      a.start()
      for(let i=0;i<15000;i++)a.step(dt)
      assert.equal(a.next,0);assert.equal(a.waiting,true)
      const s=a.s,t=a.time
      a.step(dt);assert.equal(a.s,s);assert.ok(a.time>t)
      a.step(dt,{post:true})
      assert.equal(a.waiting,false)
      for(let i=0;i<6800;i++)a.step(dt,{post:true})
      assert.equal(a.next,1)
      assert.equal(a.events.filter(e=>e.kind==='post').length,1)
    }
  })
  test('The green zone grants an exact stamp only on route '+k+' timing',()=>{
    for(const [m,expect] of [[85,0],[REACH-1,1],[25,2],[14,1]]){
      const a=new Ride(k,'guided')
      a.start();near(a,m);a.step(dt,{post:true})
      assert.equal(a.prepared,expect)
      if(expect===0){assert.ok(a.events.some(e=>e.kind==='early'));continue}
      for(let i=0;i<1800&&!a.next;i++)a.step(dt)
      assert.equal(a.next,1);assert.equal(a.sealed,+(expect===2))
      assert.equal(a.prepared,0)
    }
  })
}
test('An unstamped crossing in manual mode rewinds once, then accepts a fresh letter',()=>{
  const a=new Ride(1);a.start()
  const steer=()=>.42*(a.route.hint(a.s+13)-a.x)-a.dx*.14
  for(let i=0;i<4500&&a.phase==='go';i++)a.step(dt,{steer:steer()})
  assert.equal(a.reason,'late');assert.equal(a.next,0)
  assert.equal(a.penalty,2.8)
  for(let i=0;i<3000&&!a.next;i++)a.step(dt,{steer:steer(),post:a.distance<21&&a.phase==='go'})
  assert.equal(a.next,1);assert.equal(a.sealed,1)
})
