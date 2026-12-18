import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,Matrix4} from 'three'
import {makeRoute} from '../src/route.mjs'
import {observatory,telescopePose,LOOKOUT} from '../src/observatory.mjs'
import {constellations} from '../src/stars.mjs'

function withMask(t){
  const saved=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({
    fillRect(){},createRadialGradient:()=>({addColorStop(){}})
  })})}
  t.after(()=>{if(saved)globalThis.document=saved;else delete globalThis.document})
}
function eachPoint(parent,check){
  const v=new Vector3(),pose=new Matrix4()
  parent.updateMatrixWorld(true)
  parent.traverse(o=>{
    if(!o.isMesh||o.material.transparent)return
    const p=o.geometry.attributes.position
    for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
      if(o.isInstancedMesh){o.getMatrixAt(j,pose);pose.premultiply(o.matrixWorld)}
      else pose.copy(o.matrixWorld)
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(pose)
        check(v)
      }
    }
  })
}
test('the telescope slews with the slit and no part emerges onto the postal road',t=>{
  withMask(t)
  const r=makeRoute(2),w=new Group(),move=observatory(w,r)
  const house=w.children[0],roof=house.children.find(q=>q.position.y>15)
  let space=Infinity
  for(let time=0;time<16;time+=1.329){
    move({s:LOOKOUT},time,false)
    const pose=telescopePose(time,false)
    assert.ok(house.visible&&roof.rotation.y===pose.yaw)
    assert.equal(roof.children[1].rotation.x,-pose.elevation)
    eachPoint(w,v=>{
      const x=v.x-r.center(-v.z)
      space=Math.min(space,Math.hypot(x,Math.max(0,v.y-r.height(-v.z,0))))
    })
  }
  assert.ok(space>10.1,'space '+space)
  assert.deepEqual(telescopePose(1,true),telescopePose(8,true))
  move({s:385},11,false)
  assert.ok(!house.visible)
})
test('the paper lights clear a jumping rider and stop swinging with reduced motion',t=>{
  withMask(t)
  const r=makeRoute(2),w=new Group(),move=constellations(w,r),p={s:324}
  const stars=w.children[0].children.filter(o=>o.isInstancedMesh)
  assert.equal(stars.filter(o=>o.material.isMeshBasicMaterial).reduce((n,m)=>n+m.count,0),33)
  let gap=Infinity
  for(let time=0;time<7;time+=.628){
    move(p,time,false)
    eachPoint(w,v=>{
      const s=-v.z,x=v.x-r.center(s)
      if(Math.abs(x)<11.6)gap=Math.min(gap,v.y-r.height(s,x))
    })
  }
  assert.ok(gap>8,'headroom '+gap)
  move(p,0,true)
  const steady=stars.map(m=>m.instanceMatrix.array.slice())
  move(p,4.414,true)
  for(const [i,m] of stars.entries())assert.deepEqual(m.instanceMatrix.array,steady[i])
  move({s:720},2,false)
  assert.ok(w.children.every(o=>!o.visible))
})
