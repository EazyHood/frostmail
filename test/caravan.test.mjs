import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {gait,herdSize} from '../src/caravan.mjs'
import {joints} from '../src/reindeer.mjs'
import {overpass,BRIDGE} from '../src/crossing.mjs'
import {makeRoute} from '../src/route.mjs'

test('all four legs keep their lengths and grip the planks during stance',()=>{
  const step=1/120
  for(let n=0;n<herdSize;n++){
    let prev=[],footfalls=0
    for(let j=0;j<375;j++){
      const {k,length,d,u}=gait(n,j*step)
      const height=1.332+.042*Math.cos(4*Math.PI*d/length+.104)
      for(let i=0;i<4;i++){
        const {points,h}=joints(i,d,length,height)
        const lengths=i<2?[.53,.474,.524]:[.465,.485,.524]
        for(let q=0;q<3;q++){
          const [x,y]=points[q],[a,b]=points[q+1]
          assert.ok(Math.abs(Math.hypot(a-x,b-y)-lengths[q])<1e-7)
        }
        const pos=u+k*points[3][0]
        if(h===0&&prev[i]!==undefined){
          const delta=Math.abs(prev[i]-pos)
          assert.ok(delta<1e-6||Math.abs(delta-62)<1e-6)
          footfalls++
        }
        prev[i]=h===0?pos:undefined
      }
    }
    assert.ok(footfalls>420)
  }
})

test('the pack bridge leaves more than eight metres above the track and stops for reduced motion',t=>{
  const saved=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({
    fillRect(){},createRadialGradient:()=>({addColorStop(){}})
  })})}
  t.after(()=>{if(saved)globalThis.document=saved;else delete globalThis.document})
  const r=makeRoute(2),w=new Group(),move=overpass(w,r)
  const v=new Vector3(),team=[]
  let headroom=Infinity
  move({s:BRIDGE,elapsed:23},71,false)
  w.updateMatrixWorld(true)
  w.traverse(o=>{
    if(o.isInstancedMesh){team.push(o);return}
    if(!o.isMesh||o.material.transparent)return
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
      const s=-v.z,x=v.x-r.center(s)
      if(Math.abs(x)<11.6)headroom=Math.min(headroom,v.y-r.height(s,x))
    }
  })
  assert.ok(headroom>8&&headroom<12)
  assert.ok(team.length>=6)
  move({s:BRIDGE,elapsed:22},2,true)
  const frozen=team.map(m=>m.instanceMatrix.array.slice())
  move({s:BRIDGE,elapsed:26},178,true)
  for(const [i,m] of team.entries()){
    assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    assert.deepEqual(m.instanceMatrix.array,frozen[i])
  }
  move({s:BRIDGE,elapsed:26},178,false)
  for(const [i,m] of team.entries())assert.notDeepEqual(m.instanceMatrix.array,frozen[i])
  move({s:218},25,false)
  assert.ok(!w.children[0].visible)
})
