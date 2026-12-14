import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {rig,sway} from '../src/alpine.mjs'
import {windAt} from '../src/runners.mjs'
import {reflectPose} from '../src/reflection.mjs'
import {Roam} from '../src/weave.mjs'
import {Valley,spurs} from '../src/valley.mjs'

test('Windsock sections keep their length and indicate downwind at each jump',()=>{
  const line=[]
  for(const anchor of spurs){
    const start={x:anchor.x,y:4,z:anchor.z}
    for(let t=0;t<120;t+=.174){
      const w=windAt(start.x,start.z,t,4)
      rig(line,t,start)
      assert.ok((line.at(-1).x-start.x)*w.x+(line.at(-1).z-start.z)*w.z>0)
      assert.equal(line[0].y,start.y)
      for(let i=1;i<line.length;i++){
        const a=line[i],b=line[i-1]
        assert.ok(Math.abs(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)-.152)<1e-8)
      }
    }
  }
})

test('Trees lean without sliding, and hold still with reduced motion',()=>{
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),1)
  mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(12,9,4))
  const trees={trees:[mesh]},data=mesh.instanceMatrix.array
  const a={x:14,z:15,airClock:0}
  for(let i=0;i<150;i++){a.airClock+=1/60;sway(trees,a,false,1/60)}
  assert.deepEqual([...data.slice(12,15)],[12,9,4])
  assert.ok(Math.hypot(data[4],data[6])>.001&&Math.hypot(data[4],data[6])<.12)
  sway(trees,a,true,1/60)
  assert.equal(Math.hypot(data[4],data[6]),0)
})

test('The mirror preserves the waterline through banked camera turns',()=>{
  for(const aspect of [.42,1,1.76,2.4]){
    const eye=new T.PerspectiveCamera(57,aspect,.04,800)
    const mirror=new T.PerspectiveCamera()
    eye.position.set(-12,5,40);eye.lookAt(8,2,5);eye.rotateZ(-.14);eye.updateMatrixWorld()
    reflectPose(mirror,eye,new T.Vector3())
    for(let i=1;i<=20;i++){
      const point=new T.Vector3(5+i*.23,.044,26-i)
      const q=point.clone().project(eye),r=point.project(mirror)
      assert.ok(Math.abs(q.x-r.x)+Math.abs(q.y+r.y)+Math.abs(q.z-r.z)<1e-8)
    }
  }
})

test('An angled collision transfers yaw over time, then a reset clears the impulse',()=>{
  const world=new Valley(),a=new Roam(null,false,world)
  a.speed=19
  const post={x:a.x-.51,z:a.z-1.03,kind:'rock',r:1.12}
  world.local=()=>[post]
  a.step(1/120,{tuck:true})
  assert.ok(a.events.some(e=>e.kind==='impact'))
  assert.ok(Math.abs(a.yaw)<.002&&a.bodySpin>1.4)
  assert.ok(Math.hypot(a.speed,a.side)<19)
  world.local=()=>[]
  for(let i=0;i<48;i++){
    const angle=a.yaw
    a.step(1/120,{})
    assert.ok(Math.abs(a.yaw-angle)<.038)
  }
  assert.ok(a.yaw>.22&&Math.abs(a.bodySpin)<.16)
  a.reset()
  assert.equal(a.bodySpin,0)
})

test('Landing consumes the vertical velocity before the next cloth update',()=>{
  const a=new Roam(null,false)
  a.jump=.024;a.y+=a.jump;a.speed=12;a.vy=-6
  a.step(1/120,{})
  assert.ok(a.events.some(e=>e.kind==='land'&&e.sink>0))
  assert.equal(a.jump,0)
  assert.equal(a.vy,0)
  assert.ok(a.impact>0)
})
