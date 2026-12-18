import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Scene,Vector3,Box3} from 'three'
import {tower} from '../src/bellhouse.mjs'
import {strikes,toll} from '../src/peal.mjs'
import {landmarks} from '../src/landmarks.mjs'
import {Ride} from '../src/ride.mjs'

test('the three strikes land on alternating arcs of the bell and release cleanly',()=>{
  const hits=strikes.map(t=>toll(t))
  assert.ok(hits[0].yoke>.41&&hits[1].yoke<-.41&&hits[2].yoke>.41)
  for(const hit of hits){
    assert.ok(Math.abs(hit.clapper)>.334&&Math.sign(hit.clapper)===-Math.sign(hit.yoke))
  }
  assert.ok(Math.abs(toll(6).yoke)<.013)
  for(const [t,calm] of [[0,false],[9,false],[.671,true]]){
    assert.deepEqual(toll(t,calm),{yoke:0,clapper:0})
  }
})

test('both the valley and trial build the casting, with aligned hands on all four dials',t=>{
  const before=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  t.after(()=>{if(before)globalThis.document=before;else delete globalThis.document})
  const root=new Scene(),animate=tower(root)
  const hands=root.children.find(e=>e.isInstancedMesh)
  const a={airClock:1.1,legs:[{id:4,time:.55}],night:.46}
  assert.equal(hands.count,8)
  animate(true,3,false,a)
  const start=new Matrix4(),end=new Matrix4(),pt=new Vector3()
  hands.getMatrixAt(0,start)
  a.night=1
  animate(true,5,true,a)
  for(let j=0;j<hands.count;j++){
    hands.getMatrixAt(j,end)
    assert.notDeepEqual(start.elements,end.elements)
    pt.setFromMatrixPosition(end)
    assert.ok(pt.y>9.33&&pt.y<9.59)
    assert.ok(Math.abs(Math.hypot(pt.x,pt.z)-2.947)<.05)
    pt.set(0,1,0).transformDirection(end)
    assert.ok(pt.y>.999)
  }
  const physical=new Box3()
  root.updateMatrixWorld(true)
  root.traverse(q=>{
    if(!q.isMesh||q.isInstancedMesh)return
    physical.expandByObject(q)
    const vertices=q.geometry.attributes.position
    assert.ok(vertices.array.every(Number.isFinite))
  })
  assert.ok(physical.max.y<25.85&&physical.max.y>25.25)
  const ride=new Ride(2,'guided'),track=new Scene()
  const near=landmarks(track,ride.route)
  ride.s=ride.route.letters.at(-1).s
  for(const calm of [true,false])near(ride,3,calm)
  assert.ok(track.children[0].visible)
  track.updateMatrixWorld(true)
  track.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
})
