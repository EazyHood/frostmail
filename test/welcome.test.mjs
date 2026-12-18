import {PerspectiveCamera,Group,Vector3} from 'three'
import {Ride} from '../src/ride.mjs'
import {coast} from '../src/finish.mjs'
import {salute,frameRider} from '../src/lens.mjs'
import {at,orient} from '../src/scenery.mjs'
import {footing} from '../src/footing.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {grandstand,gantry,railX} from '../src/welcome.mjs'

test('Sweeping victory camera keeps runners and helmet inside the frame even when the rider slides across the centre',()=>{
const mount=new Group()
for(const ratio of [16/9,.88,360/740,.45,320/840]){
 const phone=ratio<.88
 const cam=new PerspectiveCamera(61,ratio,.08,780)
 const max=[0,0],pos=[null,null]
 for(let level=0;level<3;level++){
  const base=new Ride(level,'guided'),r=base.route
  for(const x0 of [-r.width-1.06,-.075,.06,r.width+1.06])for(const slide of [-8,0,8])for(const speed of [7.25,21,32]){
   Object.assign(base,{phase:"done",s:r.length,x:x0,dx:slide,speed})
   for(let j=0;j<=59;j++){
    const t=.4+j/33,b=coast(base,t)
    const {s,x}=b
    const real=at(r,s,x,.03)
    orient(r,mount,s,x)
    mount.rotation.y-=b.dx*.031
    const hold=footing(r,s,x,mount.rotation.y,real[1]-.03,0)
    mount.rotation.x=hold.pitch;mount.rotation.z=hold.roll
    mount.position.set(real[0],hold.y+.03,-s)
    mount.updateMatrixWorld()
    const offset=phone?7.72:5.54
    const next=new Vector3(r.center(s+11)+x*.77,r.spine(s+11)+2,-s-11)
    cam.position.set(r.center(s-offset)+x*.94,r.height(s,x)+(phone?4.44:3.61),-s+offset)
    cam.fov=phone?64:59;cam.lookAt(next)
    frameRider(cam,mount,0,phone,1-b.celebrate);salute(cam,b,real,phone)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    for(const side of [-1,1])for(const [z,y] of [[-1.37,.225],[-.86,0],[1.14,.05],[.36,2.04],[-.37,1.93]]){
     const v=new Vector3(side*.425,y,z).applyMatrix4(mount.matrixWorld).project(cam)
     for(let i=0;i<2;i++){
      const val=Math.abs(i?v.y:v.x)
      if(val>max[i]){
       pos[i]=[level,x0.toFixed(2),slide,speed,t.toFixed(2),side,z]
       max[i]=val
      }
     }
    }
   }
  }
 }
 assert.ok(Math.max(...max)<.94,JSON.stringify({ratio,max,pos}))
}
})

for(let i=0;i<3;i++){
  test('Trial '+i+' · a hop over the timing beam must land before the wave without scoring again',()=>{
    const a=new Ride(i,'guided'),l=a.route.length
    a.start()
    for(let j=0;j<18000&&a.phase!=='done';j++)
      a.step(1/120,{post:a.distance<22,tuck:true,pump:a.s>l-24&&a.s<l-3.5})
    assert.equal(a.phase,'done')
    assert.ok(a.jump>.3&&a.vy>0)
    const score=a.points,first=a.jump
    for(const reduced of [false,true]){
      let touch=false
      for(let k=0;k<=(reduced?135:265);k++){
        const b=coast(a,k*.01,reduced)
        if(b.jump===0)touch=true
        if(touch)assert.equal(b.jump,0)
        else assert.equal(b.wave,0)
        assert.ok(Number.isFinite(b.compression))
        assert.equal(b.points,score)
        if(reduced)assert.equal(b.celebrate,0)
      }
      assert.ok(touch)
      const stop=coast(a,reduced?1.35:2.65,reduced)
      assert.equal(stop.speed,0)
      assert.equal(stop.flight,0)
      assert.equal(stop.wave,1)
    }
    assert.equal(a.s,l);assert.equal(a.jump,first)
  })
  test('Trial '+i+' · stands clear the banks and stay quiet in reduced motion',()=>{
    const a=new Ride(i),r=a.route,world=new Group(),m=new Group()
    const show=grandstand(world,r)
    show(a,0,false)
    assert.equal(world.children[0].visible,false)
    a.s=r.length-4
    show(a,0,true)
    const batches=[]
    world.traverse(o=>{if(o.isInstancedMesh)batches.push(o)})
    assert.equal(batches.length,3)
    assert.ok(batches[0].count>=80)
    const snapshot=batches.map(m=>m.instanceMatrix.array.slice())
    show(a,.39,true)
    for(const [idx,o] of batches.entries()){
      assert.deepEqual(o.instanceMatrix.array,snapshot[idx])
      assert.ok(o.count<=o.instanceMatrix.count)
      const point=new Vector3()
      for(let j=0;j<o.count;j++){
        o.getMatrixAt(j,m.matrix)
        point.setFromMatrixPosition(m.matrix)
        assert.ok(Math.abs(r.center(-point.z)-point.x)>r.width+2)
      }
    }
    show(a,.59,false)
    assert.notDeepEqual(batches[0].instanceMatrix.array,snapshot[0])
    const g=gantry(new Group(),r)
    g.updateMatrixWorld(true)
    for(const mesh of g.children[0].children){
      const v=new Vector3()
      const p=mesh.geometry.attributes.position
      for(let j=0;j<p.count;j++){
        v.fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld)
        const x=v.x-r.center(-v.z)
        if(Math.abs(x)<r.width+1.62)
          assert.ok(v.y-r.height(-v.z,x)>3.42)
      }
    }
    assert.ok(railX-r.width>3)
  })
}
