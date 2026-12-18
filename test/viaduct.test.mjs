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

test('the collision circle clears the inner chord, including the sides of the arch',()=>{
  for(const {x,z} of new Valley().piers){
    const y=railY(x+13.5)-13.25
    const cz=(z+rail(x+27))/2,slope=(rail(x+27)-z)/27
    for(let side=-9.6;side<=9.6;side+=.11){
      const m=aperture(x+13.5+side,cz+side*slope)
      assert.ok(Math.hypot(m.bottom-y,side)<9.64*Math.cos(Math.PI/50))
      assert.ok(m.bottom>y)
    }
  }
})
test('stone drums reach below the snow and new arch lights share a light mesh',async()=>{
  const {supports}=await import('../src/masonry.mjs')
  const {bridge}=await import('../src/express.mjs')
  const {Box3,Group,Vector3,Matrix4}=await import('three')
  const book=new Valley(),shell=new Group()
  const pieces=supports(shell,book.piers.map(q=>[q.x,railY(q.x)-11.8,q.z,0]))
  assert.ok(pieces.length<=5)
  for(let mesh of [...pieces,...bridge().children]){
    const {position,normal}=mesh.geometry.attributes
    assert.equal(position.count,normal.count)
    assert.ok(normal.array.every(Number.isFinite))
  }
  const footing=pieces[1],stone=new Box3().setFromBufferAttribute(footing.geometry.attributes.position)
  const p=new Vector3(),pose=new Matrix4()
  for(let i=0;i<book.piers.length;i++){
    const q=book.piers[i]
    footing.getMatrixAt(i,pose)
    p.set(0,stone.min.y,0).applyMatrix4(pose)
    assert.ok(Math.abs(p.x-q.x)<1e-4&&Math.abs(p.z-q.z)<1e-4)
    assert.ok(p.y<ground(q.x,q.z)-2)
  }
  const span=bridge()
  assert.equal(span.children.length,2)
  assert.ok(span.children.reduce((n,m)=>n+m.geometry.index.count/3,0)<3600)
})

test('the downhill train follows race time through a missed gate and matches its original wheel phase',async()=>{
  const {goodsAt,goodsSpeed,trackAt}=await import('../src/locomotive.mjs')
  const {LanternRun}=await import('../src/lamps.mjs')
  const r=new LanternRun(2,true)
  r.start()
  for(let i=0;i<120*20;i++){
    if(i===62)r.fail('reset')
    const before=goodsAt(r.sled.railClock)
    r.step(1/120,{tuck:true})
    const run=goodsAt(r.sled.railClock)
    assert.ok(Math.abs(run-before-goodsSpeed/120)<1e-8)
    assert.ok(Math.abs((i+1)/120-r.sled.railClock)<1e-8)
    if(i===268||i===1159||i===2027){
      const q=trackAt(run)
      assert.ok(q.x>r.sled.x+60&&q.x<351)
    }
    r.sled.events.length=0
  }
})
