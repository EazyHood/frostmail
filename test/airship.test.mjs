import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {makeRoute} from '../src/route.mjs'
import {dirigible,hangarAt} from '../src/airship.mjs'

test('The airfield pad reaches the doors but leaves the timed route untouched',()=>{
  const r=makeRoute(2),{x,y,s,yaw}=r.apron
  let worst=0
  for(let z=13;z<=16;z+=.125)for(let dx=-7.611;dx<7.62;dx+=.125){
    const xx=x+Math.cos(yaw)*dx+Math.sin(yaw)*z
    const ss=s+Math.sin(yaw)*dx-Math.cos(yaw)*z
    worst=Math.max(worst,Math.abs(y-r.height(ss,xx-r.center(ss))))
  }
  assert.ok(worst<.09,'threshold height '+worst)
  const heights=[]
  for(let i=1161;i<=1239;i+=.43)for(let j=-11.61;j<=11.62;j+=.292)
    heights.push([i,j,r.height(i,j)])
  // Without the apron, calls touching its surface would now fail.
  r.apron=null
  for(let [i,j,h] of heights)assert.equal(r.height(i,j),h)
})

test('The moored dirigible swings around its nose clear of the run and banks',t=>{
  const before=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  t.after(()=>{if(before)globalThis.document=before;else delete globalThis.document})
  const world=new Group(),r=makeRoute(2)
  const move=dirigible(world,r)
  const mast=world.children.find(m=>m.position.z===-hangarAt)
  const pivot=mast.children.find(c=>c.isGroup&&c.position.y>21)
  const ship=pivot.children[0]
  const spot=world.children.find(m=>m.isSpotLight)
  const parts=[],v=new Vector3(),nose=new Vector3(),joint=new Vector3()
  ship.traverse(m=>{if(m.isMesh&&!m.material.transparent)parts.push(m)})
  assert.ok(parts.length>3)
  const rider={s:1140,x:0}
  let clearance=100,hull=100
  for(let period=0;period<100;period+=2.618){
    move(rider,period,false)
    world.updateMatrixWorld(true)
    assert.ok(spot.intensity>0&&spot.target.position.y<spot.position.y)
    nose.set(-24.72,0,0).applyMatrix4(ship.matrixWorld)
    assert.ok(nose.distanceTo(pivot.getWorldPosition(joint))<1e-6)
    for(const mesh of parts){
      const p=mesh.geometry.attributes.position
      for(let i=0;i<p.count;i+=3){
        v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
        const s=-v.z,x=v.x-r.center(s)
        const above=v.y-r.height(s,x)
        if(Math.abs(x)<11.8)clearance=Math.min(clearance,above)
        hull=Math.min(hull,above)
      }
    }
  }
  assert.ok(hull>8&&clearance>10)
  move(rider,1,true);world.updateMatrixWorld(true)
  const parked=parts.map(m=>m.matrixWorld.clone())
  move(rider,19.713,true);world.updateMatrixWorld(true)
  for(let i=0;i<parts.length;i++)assert.ok(parked[i].equals(parts[i].matrixWorld))
  move({s:0,x:0},0,false)
  assert.equal(mast.visible,false)
  assert.equal(spot.intensity,0)
})
