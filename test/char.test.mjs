import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {swimmers,escorts} from '../src/char.mjs'
import {Roam} from '../src/weave.mjs'
import {lake} from '../src/valley.mjs'

function setup(){
  const w=new Group(),update=swimmers(w)
  assert.equal(w.children.length,1)
  return {update,fish:w.children[0]}
}
test('The ferry current only has outriders on a live free ride across deep ice',()=>{
  const {update,fish}=setup(),sled=new Roam(null,true)
  update(sled,false,0,0)
  assert.equal(fish.visible,false)
  sled.select(2)
  let leading=0,before=0
  const pos=new Vector3(),m=new Matrix4()
  const active=new Set()
  for(let i=0;i<120*49;i++){
    sled.step(1/120,{tuck:true,post:sled.distance<14})
    if(sled.next===1&&sled.goal!==5)sled.select(5)
    if(i%4)continue
    update(sled,false,1/30,i/120)
    if(!fish.visible)continue
    assert.ok(fish.count<=fish.instanceMatrix.count)
    if(fish.count>40){
      assert.ok(sled.active.has(2)&&sled.terrain==='ice'&&sled.boost>.25)
      if(fish.count===40+escorts)leading++
    }else if(!sled.next&&sled.terrain==='ice')before++
    for(let j=0;j<fish.count;j++){
      fish.getMatrixAt(j,m)
      pos.setFromMatrixPosition(m)
      assert.ok(lake(pos.x,pos.z)<.926)
      assert.ok(pos.y<-.86)
    }
    active.add(fish.count)
  }
  assert.ok(leading>175&&before>32)
  assert.ok(active.has(40)&&active.has(42))
  assert.deepEqual([...sled.active],[2,5])
})

test('A rewind reproduces the same stroke, while reduced motion parks the shoal',()=>{
  const {fish,update}=setup(),a={x:-48,z:-35,active:new Set([2]),speed:21,yaw:.35,boost:1,jump:0}
  const frame=(t,still=false)=>{
    update(a,still,1/60,t)
    return [fish.instanceMatrix.array.slice(0,16*fish.count),fish.geometry.attributes.swim.array.slice(0,3*fish.count)]
  }
  const first=frame(37)
  const later=frame(55)
  assert.notDeepEqual(first,later)
  assert.deepEqual(frame(37),first)
  assert.deepEqual(frame(0,true),frame(82,true))
  assert.equal(fish.count,40)
  a.course={id:'ferry'}
  frame(34)
  assert.equal(fish.count,40)
  assert.ok(fish.geometry.index.count*42/3<71000)
})
