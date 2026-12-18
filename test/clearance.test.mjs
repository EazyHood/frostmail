import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3} from 'three'
import {rockCrown,hazardScale} from '../src/route.mjs'
import {ground,Valley,plantingDepth} from '../src/valley.mjs'
import {rock} from '../src/scenery.mjs'
import {Roam} from '../src/weave.mjs'
import {Ride} from '../src/ride.mjs'

const book=new Valley(),dt=1/120
test('Boulder clearance follows the rendered cap including burial depth and individual scale',()=>{
  for(const seed of [873,94]){
    const cap=new Box3().setFromObject(rock(seed)).max.y
    assert.ok(Math.abs(cap-rockCrown)<1e-6)
  }
  for(const {x,z,size} of book.boulders){
    const item=book.local(x,z).find(o=>o.kind==='rock'&&o.x===x&&o.z===z)
    assert.ok(item&&Math.abs(item.height+plantingDepth-rockCrown*size)<1e-6)
  }
})
test('A full jump clears a low stone on a hillside. A short hop still clips the crown',()=>{
  const o=book.boulders.find(o=>Math.abs(o.x+96.289)<.01)
  for(const hold of [0,26,54]){
    const a=new Roam(null,false,book)
    Object.assign(a,{x:o.x,z:o.z+19,y:ground(o.x,o.z+19),yaw:0,speed:19})
    a.ink=[{x:a.x,z:a.z}];a.rebuild()
    for(let i=0;i<180;i++)a.step(dt,{tuck:true,pump:i<hold})
    assert.equal(a.events.some(e=>e.kind==='impact'&&e.material==='rock'),hold<54)
    if(hold===54)assert.ok(a.z<o.z-4&&a.speed>14)
  }
})

test('A trial rock cannot be cleared through its top on either bank',()=>{
  const a=new Ride(1),o=a.route.rocks.find(q=>q.type==='rock')
  for(const margin of [-.08,.08]){
    a.place(o.s-.04,o.x);a.phase='go';a.grace=0
    a.jump=rockCrown*hazardScale+margin;a.speed=16;a.airtime=1
    a.step(dt,{})
    assert.equal(a.phase,margin<0?'recover':'go')
  }
})

test('Brake shortens a jump. Boost is reserved for snow contact even with both keys down',()=>{
  function fly(input){
    const a=new Ride(0,'guided');a.start()
    for(let k=0;k<1500&&!a.jump;k++)a.step(dt,{pump:a.s>84&&a.s<94})
    let ticks=0,charge=a.charge
    while(a.jump>0&&ticks<500){
      a.step(dt,input);ticks++
      assert.ok(a.charge>=charge)
      charge=a.charge
    }
    assert.ok(ticks>50&&ticks<150)
    return {ticks,s:a.s,speed:a.speed,charge}
  }
  const free=fly({}),brake=fly({brake:true})
  assert.ok(brake.ticks<free.ticks&&brake.s<free.s&&brake.speed<free.speed)
  assert.deepEqual(brake,fly({tuck:true,brake:true}))
  assert.equal(fly({tuck:true}).charge,free.charge)
})
