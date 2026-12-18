import test from 'node:test'
import assert from 'node:assert/strict'
import {rail,railY,LIMIT} from '../src/valley.mjs'
import {tunnel} from '../src/tunnels.mjs'
import {Group,Raycaster,Vector3} from 'three'

test('Neither mountain can obstruct the railway or spill into playable snow',()=>{
  for(const side of [-324,351]){
    const root=tunnel(new Group(),side)
    root.updateMatrixWorld(true)
    let faces=0
    for(const piece of root.children){
      const geo=piece.geometry,v=new Vector3(),xyz=geo.attributes.position
      for(let i=0;i<xyz.count;i++){
        v.fromBufferAttribute(xyz,i).applyMatrix4(piece.matrixWorld)
        assert.ok(Math.hypot(v.x,v.z)>LIMIT+7.99)
        if((v.x-side)*Math.sign(side)<17&&Math.abs(v.z-rail(v.x))<2.3){
          assert.ok(v.y<=railY(v.x)+.13||v.y>=railY(v.x)+5.94)
        }
      }
      faces+=geo.index.count/3
    }
    assert.ok(faces<18000)
    for(let h=1;h<6;h++)for(const a of [-1.89,0,1.89]){
      const ray=new Raycaster(new Vector3(-2,h,a),new Vector3(1,0,0))
      ray.ray.applyMatrix4(root.matrixWorld)
      const hits=ray.intersectObjects(root.children)
      assert.ok(hits.length&&hits[0].distance>=20&&hits[0].distance<36)
    }
  }
})

import {gondola} from '../src/landmarks.mjs'
import {highLine,termini} from '../src/highline.mjs'
import {makeRoute} from '../src/route.mjs'
import {trolley,passage} from '../src/haul.mjs'

test('The four boarding platforms have slots for a moving car, with snow well below',()=>{
  const r=makeRoute(1)
  for(const [s,flip] of [[328,1],[837,-1]]){
    const [a,b]=termini(r,s,flip)
    const root=new Group(),tick=highLine(root,r,s,flip,gondola)
    const structure=root.children[0].children[0]
    for(const c of structure.children){
      const arr=c.geometry.attributes.position
      for(let i=0;i<arr.count;i++){
        const z=arr.getZ(i),x=arr.getX(i)
        if(arr.getY(i)-r.height(-z,x-r.center(-z))<7)assert.ok(Math.abs(x-r.center(-z))>19)
      }
    }
    for(let i=0;i<=160;i++)for(let side of [-1,1]){
      const {x,y,z,yaw}=trolley(a,b,i/160,side)
      for(let off of [-2,0,2])for(let w of [-1.62,0,1.62]){
        const xx=x+off*Math.cos(yaw)+w*Math.sin(yaw),zz=z+w*Math.cos(yaw)-off*Math.sin(yaw)
        assert.ok(y-3.81-r.height(-zz,xx-r.center(-zz))>3.8)
        if(i%4===0&&(i<24||i>136))for(const sign of [-1,1]){
          const ray=new Raycaster(new Vector3(xx,y-2.16,zz),new Vector3(0,sign,0))
          const [first]=ray.intersectObjects(structure.children)
          assert.ok(!first||first.distance>1.54)
        }
      }
    }
    for(let t=0;t<20;t+=.3){
      tick({s},t,false)
      root.updateMatrixWorld(true)
      root.traverse(q=>assert.ok(q.matrixWorld.elements.every(Number.isFinite)))
      assert.ok(Math.abs(passage(-t)-passage(20-t))<1e-9)
    }
  }
})

import {glacierPass} from '../src/icefall.mjs'
import {shelter} from '../src/route.mjs'

test('The gallery clears the banks and the chase camera throughout the jump',()=>{
  const world=new Group(),r=makeRoute(1)
  const step=glacierPass(world,r)
  step({s:521});world.updateMatrixWorld()
  let count=0,faces=0
  for(const part of world.children)part.traverse(o=>{
    if(!o.geometry)return
    const xyz=o.geometry.attributes.position
    faces+=(o.geometry.index?.count??xyz.count)/3
    for(let i=0;i<xyz.count;i++){
      const s=-xyz.getZ(i),x=xyz.getX(i)-r.center(s)
      if(Math.abs(x)<=11.85){
        assert.ok(xyz.getY(i)-r.height(s,x)>7.87)
        count++
      }
    }
  })
  assert.ok(count>=1200&&faces<45000)
  for(let s=460;s<=558;s+=2)for(let x=-10.9;x<=10.9;x+=1.3){
    const ray=new Raycaster(new Vector3(r.center(s)+x,r.spine(s)-7,-s),new Vector3(0,1,0))
    const [top]=ray.intersectObjects(world.children)
    if(!top)assert.ok(shelter(r.level,s,x)<.999)
    else assert.ok(top.point.y-r.height(s,x)>10.3)
  }
  assert.equal(shelter(1,521),1)
  assert.equal(shelter(1,487),0)
  assert.equal(shelter(1,549),0)
})

import {guild,GUILD} from '../src/guild.mjs'
test('Both pendulums swing clear of the course and park together for reduced motion',t=>{
  const before=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  t.after(()=>{if(before)globalThis.document=before;else delete globalThis.document})
  const world=new Group(),r=makeRoute(2),tick=guild(world,r)
  const hall=world.children[0]
  const moving=hall.children.filter(o=>!o.isSprite&&o.position.z>6.1)
  const values=(time,reduce)=>{
    tick({s:GUILD-42},time,reduce)
    hall.updateMatrixWorld(true)
    return moving.map(o=>o.rotation.z)
  }
  assert.equal(moving.length,6)
  assert.deepEqual(values(0,true),values(9,true))
  const first=values(.15,false),second=values(1.58,false)
  assert.ok(first.every((angle,i)=>second[i]!==angle))
  assert.ok(Math.abs(second[4]+second[5])<1e-6)
  const pieces=[],p=new Vector3()
  hall.traverse(o=>{
    if(!o.isMesh||o.isSprite)return
    pieces.push(o)
    const xyz=o.geometry.attributes.position
    for(let i=0;i<xyz.count;i++){
      p.fromBufferAttribute(xyz,i).applyMatrix4(o.matrixWorld)
      const s=-p.z,x=p.x-r.center(s)
      if(Math.abs(x)<11.57)assert.ok(p.y-r.height(s,x)>8)
    }
  })
  for(let s=GUILD-8;s<GUILD+9;s+=2)for(let x=-11.5;x<=11.5;x+=1.15){
    const ray=new Raycaster(new Vector3(r.center(s)+x,r.spine(s)-14,-s),new Vector3(0,1,0))
    const [top]=ray.intersectObjects(pieces)
    if(top)assert.ok(top.point.y-r.height(s,x)>8.1)
  }
  tick({s:0},0,false)
  assert.equal(hall.visible,false)
})

import {headMill,FLUME,waterArc,catchTime,wheelSpin} from '../src/flume.mjs'
test('Juniper water strikes a descending paddle, with snow below the whole wheel',()=>{
  const t=catchTime(),{x,y}=waterArc(t)
  assert.ok(x>.71&&y>6.278&&wheelSpin>0)
  assert.ok(Math.abs(Math.hypot(x-.71,y-6.278)-5.94)<.00002)
  assert.ok(Math.abs((waterArc(0).y-y)*2/t/t-9.81)<.0001)
  const world=new Group(),r=makeRoute(0)
  const tick=headMill(world,r),hall=world.children[0]
  const v=new Vector3()
  for(let u=0;u<21;u++){
    tick({s:FLUME-21},u*.27,false)
    world.updateMatrixWorld()
    for(const [idx,part] of hall.children.entries()){
      if(u&&idx===0)continue
      part.traverse(o=>{
        if(!o.geometry||o.isInstancedMesh)return
        const xyz=o.geometry.attributes.position
        for(let i=0;i<xyz.count;i++){
          v.fromBufferAttribute(xyz,i).applyMatrix4(o.matrixWorld)
          const s=-v.z,x=v.x-r.center(s),h=v.y-r.height(s,x)
          if(idx===1)assert.ok(h>1.8)
          assert.ok(Math.abs(x)>13.6)
        }
      })
    }
  }
  tick({s:FLUME},5,true)
  const angle=hall.children[1].rotation.z
  tick({s:FLUME},12,true)
  assert.equal(hall.children[1].rotation.z,angle)
  assert.equal(hall.children.find(o=>o.isInstancedMesh).visible,false)
})
