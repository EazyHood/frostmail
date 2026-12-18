import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {forest,mountainGround} from '../src/scenery.mjs'
import {makeRoute} from '../src/route.mjs'
import {glacierPlane,reflectPose} from '../src/reflection.mjs'
import {crust} from '../src/surface.mjs'

test('every trunk in the trials goes through the actual triangles',()=>{
  const ray=new T.Raycaster(),pos=new T.Vector3(),q=new T.Quaternion(),size=new T.Vector3(),m=new T.Matrix4()
  const down=new T.Vector3(0,-1,0)
  for(let i=0;i<3;i++){
    const w=new T.Scene(),r=makeRoute(i)
    mountainGround(w,r)
    const f=new T.Scene()
    forest(f,r)
    const under=[]
    w.traverse(o=>{if(o.isMesh&&o.geometry.attributes.bed&&!o.geometry.getAttribute('uv')&&o.geometry.attributes.bed.count>500)under.push(o)})
    let count=0
    f.traverse(x=>{
      if(!x.isInstancedMesh)return
      x.geometry.computeBoundingBox()
      const bounds=x.geometry.boundingBox
      if(bounds.max.y<4)return
      for(let j=0;j<x.count;j++){
        x.getMatrixAt(j,m);m.decompose(pos,q,size)
        ray.set(pos.clone().setY(pos.y+11),down)
        const hit=ray.intersectObjects(under,false)[0]
        assert.ok(hit)
        const gap=pos.y+size.y*bounds.min.y-hit.point.y
        assert.ok(gap<-.015,'floating at '+pos.toArray()+' by '+gap)
        assert.ok(gap>-4,'buried at '+pos.toArray()+' by '+gap)
        count++
      }
    })
    assert.ok(count>950)
  }
})

test('a point on a banked ice plane has the same screen x and flipped y in its reflection',()=>{
  const mirror=new T.PerspectiveCamera(),p=new T.Vector3(),plane=new T.Plane(),aim=p.clone()
  for(let i=0;i<3;i++){
    const r=makeRoute(i)
    const eye=new T.PerspectiveCamera(60,1.7,.1,780)
    for(const f of r.fields){
      const s=(f.s+f.end)/2,x=f.x
      eye.position.set(r.center(s)+x,r.height(s,x)+4,-s)
      eye.lookAt(r.center(s+11),r.height(s+11,0),-s-11)
      eye.rotateZ(-.27);eye.updateMatrixWorld()
      glacierPlane(r,eye,plane,p)
      reflectPose(mirror,eye,aim,plane)
      assert.ok(Math.abs(plane.distanceToPoint(mirror.position)+plane.distanceToPoint(eye.position))<1e-6)
      for(let n=1;n<25;n++){
        const spot=p.clone().add(new T.Vector3(.5*n-6,0,-n))
        plane.projectPoint(spot,spot)
        const a=spot.clone().project(eye),b=spot.clone().project(mirror)
        assert.ok(Math.abs(a.x-b.x)+Math.abs(a.y+b.y)<1e-6)
      }
    }
  }
})

test('snow texture is deterministic, neutral on average and mipmapped',()=>{
  const a=crust(),b=crust()
  assert.deepEqual(a.image.data,b.image.data)
  assert.equal(a.generateMipmaps,true)
  let slope=0
  for(let i=0;i<a.image.data.length;i+=4)slope+=a.image.data[i]+a.image.data[i+1]-255
  assert.ok(Math.abs(slope)<a.image.width*a.image.height*.5)
})

// Regression for the blank, single-colour walls above the upper groves.
test('the secondary ridges carry stone, shadow and snow and leave the run clear',()=>{
  const p=new T.Vector3()
  for(let level=0;level<3;level++){
    const w=new T.Group(),r=makeRoute(level)
    const show=mountainGround(w,r)
    let total=0,nearest=Infinity
    w.traverse(o=>{
      if(!o.isMesh||o.geometry.index||o.geometry.getAttribute('bed'))return
      const a=o.geometry.attributes
      assert.ok(o.material.vertexColors)
      let peak=0,floor=1
      for(let i=0;i<a.position.count;i++){
        p.fromBufferAttribute(a.position,i)
        nearest=Math.min(nearest,Math.abs(p.x-r.center(-p.z)))
        peak=Math.max(peak,a.color.getZ(i))
        floor=Math.min(floor,a.color.getZ(i))
      }
      assert.ok(peak>.87&&floor<.17)
      total++
    })
    assert.ok(nearest>23&&total>=16)
    for(const s of [0,r.length*.44,r.length]){
      show(s)
      let triangles=0
      w.traverseVisible(o=>{
        if(o.isMesh&&!o.geometry.index)triangles+=o.geometry.attributes.position.count/3
      })
      assert.ok(triangles>2500&&triangles<55000)
    }
  }
})
