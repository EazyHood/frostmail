import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Roam} from '../src/weave.mjs'
import {Outlook} from '../src/outlook.mjs'
import {frameFinale,salute,curtain} from '../src/finale.mjs'
import {driveAt,trackAt,runAt,wheelRadius,festivalTime} from '../src/locomotive.mjs'
import {ground} from '../src/valley.mjs'

const a=new Roam(null,true)
for(let i=0;i<15500&&a.phase==='go';i++){
  a.step(1/120,{post:a.distance<14,tuck:true})
  a.events.length=0
}
const ref=a.snapshot()
const screen=new T.PerspectiveCamera(60,16/9,.07,800)
const eye=new T.Vector3(),look=new T.Vector3()
function setup(rider,aspect,time,reduced=false){
  rider.ending=time
  screen.aspect=aspect
  screen.fov=frameFinale(rider,screen,eye,look,reduced)
  screen.position.copy(eye);screen.lookAt(look)
  screen.updateProjectionMatrix();screen.updateMatrixWorld(true)
}
function inside(v,pad=.972){
  v.project(screen)
  assert.ok(Math.abs(v.x)<pad&&Math.abs(v.y)<pad&&v.z>=-1&&v.z<1,'Clipped '+v.toArray())
}
const sizes=[.36,.412,.46,.62,.932,.94,1,1.333,1.6,1.69,16/9,2.2]

test('the last letter, including an airborne stop, survives closing and reopening',()=>{
  assert.ok(a.completed&&ref.curtain)
  for(const skip of [false,true]){
    const r=new Roam(ref,true,a.world)
    assert.equal(r.phase,'festival')
    const h=ground(r.x,r.z)
    r.finalDrop=7;r.finalFold=1;r.jump=7;r.speed=14;r.side=1.75
    if(skip)r.ending=curtain
    let old=8
    do{
      r.step(1/120,{steer:1,tuck:true,post:true,pump:true})
      assert.ok(r.jump>=0&&r.jump<=old&&Math.abs(r.y-h-r.jump)<1e-6)
      old=r.jump
    }while(r.ending<curtain)
    assert.equal(r.speed+r.jump+r.fold+Math.abs(r.side),0)
    assert.equal(r.clock,a.clock)
    r.phase='rest'
    const reload=new Roam(r.snapshot(),true,a.world)
    assert.ok(reload.completed&&reload.phase==='go'&&reload.destination)
    const distance=reload.s
    for(let n=0;n<180;n++)reload.step(1/120,{tuck:true})
    assert.ok(reload.s>distance)
  }
})

test('all four tips and helmet are in shot for portrait and landscape arrivals',()=>{
  const model={rider:{root:new T.Group(),shadow:new T.Mesh()},halo:new T.PointLight()}
  const r=new Roam(ref,true,a.world)
  for(const aspect of sizes)for(let turn=0;turn<18;turn++){
    r.yaw=a.yaw+turn*Math.PI/9
    Outlook.prototype.place.call(model,r)
    for(let t=.82;t<2.82;t+=.097){
      setup(r,aspect,t)
      for(let s of [-1,1]){
        for(const [x,y,z] of [[s*.411,.032,1.136],[s*.421,.245,-1.364],[s*.38,1.89,-.11],[s*.18,2.084,-.2]]){
          inside(model.rider.root.localToWorld(new T.Vector3(x,y,z)))
        }
      }
    }
  }
})

test('cab, cowcatcher and roof fit the tracking shot and the stationary accessible view',()=>{
  function trainBounds(d){
    for(let u of [-5.44,6.13])for(let y of [.02,5.96])for(let s of [1.91,-1.91]){
      const f=trackAt(d+u)
      inside(new T.Vector3(f.x+Math.sin(f.yaw)*s,f.y+y,f.z+Math.cos(f.yaw)*s))
    }
  }
  for(const aspect of sizes){
    for(let t=2.82;t<5.86;t+=.04){
      setup(a,aspect,t)
      trainBounds(runAt(t))
    }
    setup(a,aspect,0,true)
    const still=screen.matrixWorldInverse.clone()
    setup(a,aspect,1.96,true)
    assert.ok(still.equals(screen.matrixWorldInverse))
    trainBounds(runAt(festivalTime(1.96,true)))
  }
})

test('couplers and piston rod keep their length through the bend',()=>{
  for(let s=-344;s<371;s+=.29){
    const p=trackAt(s),q=trackAt(s-11.45)
    assert.ok(Math.abs(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)-11.45)<.002)
    const right=driveAt(s,1),left=driveAt(s,-1)
    assert.ok(Math.abs(left.turn-right.turn-Math.PI/2)<1e-9)
    assert.ok(Math.abs(Math.sin(right.turn)+Math.sin(s/wheelRadius))<1e-9)
    for(const d of [left,right]){
      assert.ok(Math.abs(Math.hypot(d.x-d.slide,d.y)-2.1)<1e-9)
      assert.ok(Math.abs(d.y+2.1*Math.sin(d.angle))<1e-9)
    }
  }
})

test('the envelope salute has a red seal and leaves headroom for snow and exhaust',()=>{
  let red=0
  for(let i=1;i<curtain*60;i++){
    let n=0
    salute({put(x,y,z,size,c,alpha){
      n++
      if(c.r>2&&c.g<.2&&alpha>.7)red++
      assert.ok([x,y,z,size,c.r,alpha].every(Number.isFinite)&&size>0&&alpha>=0)
    }},i/60,{x:7,z:-6},true)
    assert.ok(n<1000)
  }
  assert.ok(red>300)
})
