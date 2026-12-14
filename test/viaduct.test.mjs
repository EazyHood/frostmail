import {test} from 'node:test'
import assert from 'node:assert/strict'
import {aperture,headroom} from '../src/viaduct.mjs'
import {rail,railY,ground,Valley} from '../src/valley.mjs'
import {Roam} from '../src/weave.mjs'

test('The 25 arches follow the visual railway and clear the snow',()=>{
  for(const {x,z} of new Valley().piers){
    const cx=x+13.5,cz=.5*(z+rail(x+27))
    const centre=aperture(cx,cz)
    assert.ok(centre.bottom>ground(cx,cz)+3)
    assert.ok(Math.abs(centre.bottom-(railY(cx)-3.64))<1e-5)
    assert.ok(aperture(x,z).bottom<centre.bottom-8)
    assert.equal(aperture(cx,cz+15),null)
  }
})

test('A glider can pass under a span, hits its underside from below, and slides off the face',()=>{
  const x=13.5,z=rail(x)
  const limit=aperture(x,z,.61).bottom-1.99
  const a={x,z,jump:11,y:limit-3,speed:13,side:0,vy:3,yaw:0,emit(){}}
  headroom(a,x,z+.1,a.y-.01)
  assert.equal(a.vy,3)
  a.y=limit+.03
  headroom(a,x,z+.1,limit-.01)
  assert.equal(a.y,limit);assert.ok(a.vy<0)
  a.y=limit+2;a.vy=3
  headroom(a,x,z+.1,a.y-.03)
  assert.equal(a.z,z+.1);assert.ok(a.speed<11&&a.vy<0)
})

test('A pilot more than 17 metres above ground cannot fly through a tall pier',()=>{
  const a=new Roam()
  const x=162,z=rail(x)-4.01
  Object.assign(a,{x,z,jump:21,y:ground(x,z)+21,yaw:Math.PI,speed:19,
    vy:0,glider:1,fold:1,hang:.71,flightLength:4,tripLength:0})
  a.step(1/120,{tuck:true})
  assert.ok(a.events.some(e=>e.kind==='impact'&&e.material==='bridge'))
  assert.ok(Math.hypot(a.x-x,a.z-rail(x))>3.98)
  assert.ok(a.speed<18)
})
