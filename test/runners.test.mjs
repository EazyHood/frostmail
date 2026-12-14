import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lap,glideTest,brakeTest,yawTest,step} from '../tools/handling.mjs'
import {resetRig,carve,touchDown,suspend,windAt} from '../src/runners.mjs'
import {Roam} from '../src/weave.mjs'
import {Valley,START} from '../src/valley.mjs'
const near=(u,v,eps)=>assert.ok(Math.abs(u-v)<eps,[u,v])
test('Level braking from 72 km/h respects snow depth and has no last-frame hard stop',()=>{
  const [ice,snow,soft]=['ice','pack','powder'].map(k=>brakeTest(k))
  assert.ok(ice.distance>snow.distance*1.4&&soft.distance<snow.distance*.83)
  assert.ok(soft.distance>14&&ice.distance<39)
  assert.ok(soft.peak<15&&ice.peak<8)
  for(const t of ['ice','pack','powder'])near(brakeTest(t).distance,brakeTest(t,20,step/2).distance,.076)
})
test('Runner angle and direction of travel diverge more on the frozen lake',()=>{
  const ice=yawTest('ice'),snow=yawTest('pack'),soft=yawTest('powder')
  assert.ok(ice.maxSlide>snow.maxSlide*1.7&&soft.maxSlide<snow.maxSlide)
  assert.ok(ice.after>1&&soft.after<.19)
  assert.ok(ice.angle<soft.angle)
})
test('Yaw alone cannot generate horizontal energy while coasting on flat ground',()=>{
  for(const terrain of ['pack','ice','powder']){
    const r={side:0,speed:22,s:0,jump:0,lean:0,tuck:0,skid:0,terrain}
    resetRig(r)
    for(let k=0;k<725;k++){
      const before=Math.hypot(r.side,r.speed)
      carve(r,step,{thrust:false,brake:false,steer:Math.sin(k*.013)},false,0,0,false)
      assert.ok(Math.hypot(r.side,r.speed)<=before+.00001)
    }
  }
})
test('Wind changes drift and airspeed, and braking loses lift',()=>{
  const straight=glideTest(),east=glideTest(5),west=glideTest(-5)
  const drop=glideTest(0,true),stow=glideTest(0,false,step,0)
  near(straight.drift,0,1e-9)
  near(east.drift,-west.drift,1e-9)
  assert.ok(east.drift>8&&east.drift<19)
  assert.ok(drop.hang<straight.hang*.54&&drop.sink>straight.sink)
  assert.ok(stow.metres<straight.metres*.65)
  assert.ok(glideTest(0,false,step,1,3).metres>straight.metres)
  near(glideTest(5,false,step/2).metres,east.metres,.41)
})
test('Hard arrivals compress the saddle once, recover and leave the runners grounded',()=>{
  const peak=vn=>{
    const a={s:0,speed:0,side:0,jump:0,terrain:'pack',lean:0}
    resetRig(a)
    touchDown(a,vn)
    let big=0
    for(let i=0;i<200;i++){
      suspend(a,step,0,0,0,0)
      big=Math.max(big,a.compression)
    }
    near(a.compression,0,1e-5)
    near(a.headLag,0,1e-5)
    assert.equal(a.jump,0)
    return big
  }
  assert.ok(peak(10)>peak(4)*2&&peak(15)<.15)
})
test('The idle interval before the start cannot be used to reroll the wind',()=>{
  const book=new Valley()
  const a=new Roam(null,false,book),b=new Roam(null,false,book)
  for(let t=0;t<1200;t++)a.step(step,{})
  for(let t=0;t<600;t++)for(let r of [a,b])r.step(step,{tuck:true})
  near(a.x,b.x,.03);near(a.z,b.z,.03)
  assert.deepEqual(windAt(10,20,15,3),windAt(10,20,15,3))
})
test('Full run with unassisted six-Hz digital controls, using only the bearing and speed',()=>{
  const manual=lap(0),auto=lap(1)
  for(let r of [manual,auto]){
    assert.equal(r.delivered,7)
    assert.ok(r.metres>1200&&r.seconds<265&&r.fast>60)
    assert.ok(r.maxAir>2&&r.maxAir<27)
    assert.ok(r.landings.length>=1)
  }
})
