import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Valley,ground,gap,houseSite} from '../src/valley.mjs'
import {plots,roofline} from '../src/lots.mjs'
import {courses,plough} from '../src/circuit.mjs'
import {trolley,carrier,passage,tramSites} from '../src/tramway.mjs'
import {gondola} from '../src/landmarks.mjs'
import {cabin} from '../src/lofts.mjs'
import {blades} from '../src/mill.mjs'
import {axle,insideSail,brushSail,rollMill} from '../src/rotor.mjs'
import {rowan} from '../src/rowan.mjs'
import {ridgeTown,remoteVillage} from '../src/parish.mjs'
import {shadowRig} from '../src/sky.mjs'
import {concourse} from '../src/concourse.mjs'
import {Roam} from '../src/weave.mjs'
const delta=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' != '+b)
const valley=new Valley()

test('each new lot has one body, no overlapping planting and no missing roofs after ploughing',()=>{
  assert.equal(plots.length,57)
  for(const world of [valley,...courses.map(plough)]){
    for(const lot of world.plots){
      const overlaps=world.obstacles.filter(o=>gap(o,lot)<lot.r+o.r)
      assert.equal(overlaps.length,1)
      assert.equal(overlaps[0].kind,'house')
      assert.equal(overlaps[0].height,roofline[lot.style]+houseSite(lot).rise)
      assert.equal(world.clear(lot.x,lot.z),false)
    }
    for(const t of tramSites(world)){
      assert.ok(t&&t.top>t.y)
      const body=world.obstacles.find(o=>gap(o,t)<.01)
      assert.ok(body&&body.height>=t.top-t.y+6.5)
    }
  }
})

test('corner footings penetrate the snow and each collision envelope covers the chimney',()=>{
  const boxes=Array.from({length:8},(_,i)=>new T.Box3().setFromObject(cabin(i%4,i>=4).shell))
  for(const h of [...plots,...valley.cabins]){
    if(h.style>=4)continue
    const shell=boxes[h.style+(h.big?4:0)]
    const body=valley.obstacles.find(o=>gap(o,h)<.01)
    const w=h.big?4.4675:3.2175,d=h.big?3.54:2.82
    const f=.2-houseSite(h).rise
    assert.ok(body.height>=shell.max.y-f)
    for(const u of [-w,w])for(const v of [-d,d]){
      const x=h.x+u*Math.cos(h.d)+v*Math.sin(h.d)
      const z=h.z-u*Math.sin(h.d)+v*Math.cos(h.d)
      assert.ok(ground(x,z)>ground(h.x,h.z)+shell.min.y-f+.2,'unsupported corner at '+[x,z])
    }
  }
})

test('cable cabins dwell apart even at simultaneous arrivals, follow the tangent and clear every roof',()=>{
  const sites=tramSites(valley)
  const box=new T.Box3().setFromObject(gondola()),r=Math.hypot(box.max.x,box.max.z)
  for(const u of [0,.02,.47,.5,.53,.982,1])delta(passage(u),u>.4&&u<.6?1:0)
  for(let i=0;i<200;i++){
    const t=i/400
    assert.ok(passage(t)<=passage(t+.0025)+1e-8)
    delta(passage(t),passage(1-t));delta(passage(t+1),passage(t))
  }
  for(let i=0;i<sites.length-1;i++){
    const a=sites[i],b=sites[i+1]
    for(let side of [-1,1]){
      if(i)for(const other of [-1,1])for(let j=0;j<=12;j++)for(let k=0;k<=12;k++){
        const left=trolley(sites[i-1],a,1-j*.007,other)
        const right=trolley(a,b,k*.007,side)
        assert.ok(gap(left,right)>2*r+.5)
      }
      for(let j=0;j<=256;j++){
        const u=j/256,c=trolley(a,b,u,side)
        assert.ok(gap(c,trolley(a,b,u,-side))>2*r+.5)
        const floor=c.y+box.min.y-.34
        assert.ok(floor>ground(c.x,c.z)+10)
        const p=carrier(a,b,u-.00001,side),q=carrier(a,b,u+.00001,side)
        delta(carrier(a,b,u,side).pitch,Math.atan2(q.y-p.y,gap(p,q)))
        for(const o of valley.local(c.x,c.z,11)){
          if(gap(o,c)>o.r+r||sites.some(k=>gap(k,o)<.01))continue
          const height=o.height||(o.kind==='pine'?6.62*(o.r-.94)/.42:2)
          assert.ok(floor>ground(o.x,o.z)+height+.41,'obstruction at '+[o.x,o.z])
        }
      }
    }
  }
})

test('the mill shares its axle with the rotor model, passes between sails and transfers motion on contact',()=>{
  const root=new T.Group(),rotor=blades(root)
  delta(rotor.position.y,axle.h);delta(rotor.position.z,axle.z)
  for(let angle of [0,.89,2.3,3.67,4.46]){
    const c=Math.cos(angle),s=Math.sin(angle)
    assert.ok(insideSail(c-7*s,s+7*c,angle))
    assert.ok(!insideSail(5*c-5*s,5*s+5*c,angle))
    assert.ok(!insideSail(-11*s,11*c,angle))
  }
  const a=new Roam(null,false,valley)
  a.active.add(0)
  for(let i=0;i<300;i++)rollMill(a,1/120)
  assert.ok(a.wheelRate>.66&&a.wheelRate<.94)
  const m=valley.towns[0],s=Math.sin(axle.yaw),c=Math.cos(axle.yaw)
  const point=(x,z)=>({x:m.x+c*x+s*z,z:m.z-s*x+c*z})
  Object.assign(a,point(1,axle.z+.89),{wheel:0,speed:17,yaw:-axle.yaw,knock:0})
  a.y=ground(m.x,m.z)+axle.h+5.85
  brushSail(a,point(1,axle.z+1.11))
  assert.equal(a.events.at(-1)?.material,'mill')
  assert.ok(a.speed<2&&Math.abs(a.side)>0&&a.knock>0)
  assert.ok(gap(a,point(1,axle.z))>1.03)
  const n=a.events.length
  Object.assign(a,point(5,axle.z+.1),{knock:0})
  brushSail(a,point(5,axle.z+.3))
  assert.equal(a.events.length,n)
})

test('the light follows the sled in exact shadow texels and preserves its direction',()=>{
  const light=new T.DirectionalLight(),v=new T.Vector3(25,38,-49)
  const shadow=light.shadow
  shadow.mapSize.set(1536,1536)
  Object.assign(shadow.camera,{left:-30,right:30,bottom:-29,top:29})
  const x=new T.Vector3(0,1,0).cross(v).normalize(),y=v.clone().cross(x).normalize()
  const tick=shadowRig(light,v)
  for(let i=-100;i<=100;i++){
    const p=new T.Vector3(.081*i,11-i*.006,56+i*1.16)
    tick(p)
    const a=light.target.position
    delta(a.dot(x)*1536/60,Math.round(a.dot(x)*1536/60))
    delta(a.dot(y)*1536/58,Math.round(a.dot(y)*1536/58))
    assert.ok(light.position.clone().sub(a).distanceTo(v)<1e-7)
    assert.ok(a.distanceTo(p)<.028)
  }
})

test('the skyline, station and snow-laden branches have finite geometry and valid indices',()=>{
  const world=new T.Scene()
  ridgeTown(world);concourse(world);remoteVillage(world,plots)
  for(const b of [true,false])for(const close of [true,false])world.add(rowan(b,close))
  let count=0
  const checked=new Set()
  world.traverse(o=>{
    if(!o.geometry||checked.has(o.geometry))return
    checked.add(o.geometry)
    const g=o.geometry
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
    assert.ok(g.index.array.every(i=>i>=0&&i<g.attributes.position.count))
    assert.ok(g.index.count%3===0)
    count+=g.index.count/3
  })
  assert.ok(count>100000&&count<550000)
})

test('all seven villages can be constructed and animated with the player at every stop',async t=>{
  const {neighbourhoods}=await import('../src/hamlets.mjs')
  const {stops}=await import('../src/valley.mjs')
  // Only the sprite mask is platform dependent. Geometry, prop updates,
  // bounding volumes, matrix transforms and delivery state are real.
  const before=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  t.after(()=>{if(before)globalThis.document=before;else delete globalThis.document})
  const stage=new T.Scene(),a=new Roam(null,false,valley)
  let sprites=0
  const draw=neighbourhoods(stage,valley)
  for(const s of stops){
    a.x=s.x;a.z=s.z
    for(const reduce of [true,false]){
      draw(a,s.id,reduce,{put(x,y,z){
        assert.ok([x,y,z].every(Number.isFinite))
        sprites++
      }})
      a.active.add(s.id)
    }
  }
  stage.updateMatrixWorld(true)
  stage.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  assert.ok(sprites>50)
})

test('each front step gets a clear snowy footpath to the post road',async()=>{
  const {lanes,tread,tracks}=await import('../src/footpaths.mjs')
  const {lake,trackDistance}=await import('../src/valley.mjs')
  const paths=lanes(valley)
  assert.equal(paths.length,valley.cabins.length+valley.plots.length)
  for(const {points} of paths){
    assert.ok(points.length>1)
    const {x,z}=points.at(-1)
    assert.ok(trackDistance(x,z)<=2.801)
    for(let i=1;i<points.length;i++){
      const a=points[i],b=points[i-1]
      assert.ok(lake(a.x,a.z)>1)
      assert.ok(gap(a,b)<4.7)
      for(let ob of valley.local(a.x,a.z)){
        assert.ok(gap(ob,a)>=ob.r-(ob.kind==='house'?1:.68))
      }
    }
    const u=2*Math.floor(x/2),v=2*Math.floor(z/2)
    delta(tread(u+1.25,v+.5),.375*ground(u,v)+.375*ground(u+2,v)+.25*ground(u+2,v+2))
    delta(tread(u+.5,v+1.25),.375*ground(u,v)+.375*ground(u,v+2)+.25*ground(u+2,v+2))
  }
  const mesh=tracks(new T.Scene(),paths)
  const geo=mesh.geometry
  assert.ok(geo.index.count<40000)
  assert.ok(geo.attributes.position.array.every(Number.isFinite))
  assert.equal(geo.attributes.position.count,geo.attributes.indent.count)
  assert.ok(geo.index.array.every((i)=>i<geo.attributes.position.count))
})

test('oven shelves and lighthouse steps have low, flyable collision bodies',()=>{
  for(let [id,len,width] of [[1,4.07,1.62],[3,5.08,1.26]]){
    const {x,z,d}=valley.towns[id]
    for(let sign of [-1,1]){
      const p={x:x+len*Math.sin(d)+width*sign*Math.cos(d),z:z+len*Math.cos(d)-width*sign*Math.sin(d)}
      assert.ok(valley.local(p.x,p.z).some(o=>o.kind==='tower'&&o.height>1&&o.height<3&&gap(o,p)<o.r))
    }
  }
})

test('bullfinches scatter, bank and land without turning through π or clipping a house',async()=>{
  const {flocks,arc,birds}=await import('../src/bullfinches.mjs')
  const {wrap}=await import('../src/valley.mjs')
  const homes=flocks(valley)
  assert.ok(homes.length>=12)
  for(const f of homes)for(const h of f.birds){
    const atRest=arc(h,-1),last=arc(h,5.8)
    delta(last.x,h.x);delta(last.y,h.y);delta(last.z,h.z)
    delta(wrap(last.yaw-h.yaw),0)
    let prev=atRest
    for(let k=0;k<=348;k++){
      const point=arc(h,k/60)
      assert.ok(Math.abs(wrap(point.yaw-prev.yaw))<.35)
      assert.ok(gap(point,prev)<.27)
      for(const b of valley.local(point.x,point.z,7)){
        if(ground(b.x,b.z)+(b.height||10)>point.y)
          assert.ok(gap(b,point)>b.r+.38)
      }
      prev=point
    }
  }
  const scene=new T.Scene(),step=birds(scene,valley)
  const rider={x:0,z:204,speed:17}
  const read=()=>scene.children.map(m=>m.instanceMatrix.array.slice(0,16))
  step(rider,0,true);const still=read()
  step(rider,3,true);assert.deepEqual(read(),still)
  step(rider,4,false);let n=0
  step(rider,4.27,false,{put(){n++}})
  assert.ok(n>1)
  assert.notDeepEqual(read(),still)
  step(rider,4.27,true);assert.deepEqual(read(),still)
})

test('a sharp course change past the mill and an oven exit remain rideable',async()=>{
  const {random}=await import('../src/route.mjs')
  for(const key of ['024153','130245','503142','015234','103452']){
    const rng=random(1+Number(key)),a=new Roam(null,true,valley)
    for(const ch of key+'6'){
      const i=Number(ch),d=9.72+rng()*16
      const next=a.next
      a.select(i)
      for(let tick=0;tick<120*52&&a.next===next;tick++){
        a.step(1/120,{tuck:true,post:a.distance<d})
        if(a.events.length){
          for(let ev of a.events)assert.notEqual(ev.kind,'impact',key+' collided at '+a.x+','+a.z)
          a.events.length=0
        }
      }
      assert.equal(a.last,i)
      assert.equal(a.next,next+1)
    }
    assert.ok(a.completed)
  }
})
