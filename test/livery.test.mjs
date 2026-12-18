import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {coverLens} from '../src/lens.mjs'
import {bentRail} from '../src/bendrail.mjs'
import {Ride} from '../src/ride.mjs'
import {PerspectiveCamera,Vector3,Matrix4} from 'three'
import {at,orient} from '../src/scenery.mjs'
import {footing} from '../src/footing.mjs'
import {Carrier} from '../src/courier.mjs'

test('the cover fits both runners, pack, helmet and raised mitten on each pass',()=>{
  const rider=new Carrier(),root=rider.root,pt=new Vector3(),proj=new Matrix4(),model=new Matrix4()
  const widths=[.33,.411,.46,.56,.87,.88,.89,1,1.12,1.232,1.333,1.5,1.591,1.778,1.85,2,2.16,2.361,2.6,3]
  let limits=widths.map(asp=>[1,-1,1,-1])
  for(let l=0;l<3;l++){
   const a=new Ride(l,'guided')
   const {s,x,route:r}=a,real=at(r,s,x,.034)
   for(let t of [1.23,4.52,5.079,5.65,10.82,16.26]){
     const wait=Math.sin(t*.26)
     orient(r,root,s,x);root.rotation.y+=Math.PI*.733+.042*Math.cos(t*.49)
     const hold=footing(r,s,x,root.rotation.y,real[1]-.034)
     root.position.set(...real);root.position.y=hold.y+.034
     root.rotation.x=hold.pitch;root.rotation.z=hold.roll
     rider.pose(a,t,1)
     root.updateMatrixWorld(true)
     for(let i=0;i<widths.length;i++){
      const asp=widths[i],b=coverLens(asp,wait),c=new PerspectiveCamera(b.fov,asp,.08,780)
      c.position.set(r.center(s)+b.x,real[1]+b.y,-s+b.z)
      c.lookAt(real[0]+b.aim,real[1]+b.look,-s-.54);c.updateMatrixWorld()
      proj.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
      let bounds=limits[i]
      root.traverse(o=>{
        if(!o.isMesh||!o.frustumCulled)return
        const p=o.geometry.attributes.position
        model.multiplyMatrices(proj,o.matrixWorld)
        for(let j=0;j<p.count;j+=5){
          pt.fromBufferAttribute(p,j).applyMatrix4(model)
          bounds[0]=Math.min(pt.x,bounds[0]);bounds[1]=Math.max(pt.x,bounds[1])
          bounds[2]=Math.min(pt.y,bounds[2]);bounds[3]=Math.max(pt.y,bounds[3])
        }
      })
     }
   }
  }
  for(let i=0;i<widths.length;i++){
    const [left,right,bottom,top]=limits[i],portrait=widths[i]<=.88
    assert.ok(left>=(portrait?-.937:.003)&&right<.93,'sides '+widths[i]+' '+[left,right])
    assert.ok(bottom>(portrait?-.44:-.84)&&top<(portrait?.337:.601),'ends '+widths[i]+' '+[bottom,top])
  }
})
test('the metal shoe has a long contact patch and outward normals along the centre',()=>{
  for(const side of [-1,1]){
    const frame=new Group(),rail=bentRail(frame,.359*side)
    const {normal:n,position:p}=rail.attributes
    let low=0,first=Infinity,last=-Infinity
    for(let j=0;j<p.count;j++){
      const y=p.getY(j)
      low=Math.min(low,y)
      if(y>-.028)continue
      first=Math.min(first,p.getZ(j));last=Math.max(last,p.getZ(j))
      assert.ok(n.getY(j)<-.44)
      assert.ok(Math.abs(p.getX(j)-.359*side)<.032)
    }
    assert.ok(Math.abs(low+.029)<.001)
    assert.ok(last-first>.89)
  }
})
test('the brass and ash remain separate from fabric through every uniform change',()=>{
  const pilot=new Carrier(),rail=pilot.sled.children.find(m=>m.material.isMeshLambertMaterial)
  const mark=rail.geometry.attributes.finishMark
  const before=mark.array.slice()
  for(let lane=0;lane<3;lane++)assert.ok(before.some((v,i)=>i%4===lane&&v>0))
  for(let i=0;i<before.length;i+=4)assert.ok(before[i]+before[i+1]+before[i+2]<=255)
  for(const id of [3,1,2,0]){pilot.wear(id);assert.deepEqual(mark.array,before)}
})
