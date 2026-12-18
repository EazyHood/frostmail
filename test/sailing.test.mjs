import * as T from 'three'
import assert from 'node:assert/strict'
import test from 'node:test'
import {makeRoute,ramp} from '../src/route.mjs'
import {Ride} from '../src/ride.mjs'
import {Foley} from '../src/foley.mjs'
import {onCourse,blade,berth,yachtRun,sheeting,mid,iceHeight} from '../src/sailing.mjs'
import {slipway} from '../src/yachts.mjs'

test('The two yachts coast into their own slips without running backwards or overshooting',()=>{
  const end=24,dt=1/120
  for(let i=0;i<2;i++){
    const pose=yachtRun(i,-3)
    assert.deepEqual(pose,yachtRun(i,0))
    assert.equal(pose.speed,0)
    let last=pose
    for(let n=1;n<=end*120;n++){
      const next=yachtRun(i,n*dt)
      assert.ok(next.s<=berth&&next.s>=last.s)
      assert.ok(next.speed>=0&&next.speed<14)
      assert.ok(Math.abs((next.s-last.s)/dt-(last.speed+next.speed)/2)<.01)
      assert.ok((next.x-mid)*(i?1:-1)>2.89)
      last=next
    }
    assert.equal(last.s,berth)
    assert.equal(last.speed,0)
  }
})
test('Each of the six skate edges holds the channel and both sails clear the shoulder',()=>{
  const r=makeRoute(0),rig=new T.Object3D(),sail=new T.Object3D()
  const up=new T.Vector3(0,1,0)
  rig.add(sail)
  sail.position.set(0,1.346,-.986)
  for(let i=0;i<2;i++)for(let step=0;step<=3600;step++){
    const h=onCourse(r,i,step/120)
    rig.position.set(h.east,h.y,-h.s)
    rig.rotation.set(h.pitch,h.yaw,h.roll,'YXZ')
    for(const [z,x] of blade){
      const point=rig.localToWorld(new T.Vector3(x,.017,z))
      const s=-point.z,u=point.x-r.center(s)
      assert.ok(Math.abs(point.y-iceHeight(r,s,u))<.005)
      assert.ok(Math.abs(u-mid)<9.31+.31*Math.sin(s*.671)+.53*Math.sin(s*.189)-.081)
    }
    for(const gust of [-.89,.89]){
      const angle=sheeting(gust,h.speed,ramp(h.s,604,634))
      sail.rotation.z=(.068+.078*gust+.002*h.speed)*ramp(h.s,648,622)
      const tip=sail.localToWorld(new T.Vector3(-6.29,1.42,0).applyAxisAngle(up,angle))
      const s=-tip.z,x=tip.x-r.center(s)
      assert.ok(x>r.width+1.55&&tip.y>r.height(s,x)+1)
      if(s>637)assert.ok(x>14.5)
      const vane=sail.localToWorld(new T.Vector3(0,11.32,0))
      if(-vane.z>636)assert.ok(vane.y<r.spine(berth+.363)+.811+1.114+13.66)
    }
  }
})
test('The second sheet shares the reflection without affecting the playable lane',()=>{
  const r=makeRoute(0),data={xyz:[],ids:[],colors:[]}
  slipway(r,data)
  assert.equal(data.colors.length,data.xyz.length)
  assert.ok(data.ids.every(j=>j>=0&&3*j<data.xyz.length))
  for(let j=0;j<data.xyz.length;j+=3){
    const [x,y,z]=data.xyz.slice(j,j+3)
    assert.ok(x-r.center(-z)>11.68)
    assert.ok(Math.abs(iceHeight(r,-z,x-r.center(-z))-y)<.00001)
  }
})
test('The first recovery can release the fleet again and a later one still has moving boats',()=>{
  const a=new Ride(0,'guided')
  a.start()
  const reach=s=>{for(let i=0;i<12000&&a.s<s;i++)a.step(1/120,{post:a.distance<22})}
  reach(487)
  assert.ok(a.sailing>0)
  a.fail('hit',487);a.respawn()
  assert.equal(a.sailing,0)
  reach(577)
  a.fail('hit',577);a.respawn()
  assert.ok(a.sailing>1&&a.sailing<5)
  reach(a.route.length)
  assert.equal(a.next,3)
  assert.equal(a.phase,'done')
})
test('Canvas, blocks and pulleys are panned toward the passing vessels',()=>{
  const hits=[],mix={pref:{reduce:false},tone:(...args)=>hits.push(args[5]),
    breath:(...args)=>hits.push(args[9])}
  const f=new Foley(mix)
  function walk(){
    for(let j=0;j<510;j++){
      const t=j/60
      f.passBy({s:470+19*t,speed:19,sailing:t,route:{level:0},x:2},t)
    }
  }
  walk()
  assert.ok(hits.length>10)
  assert.ok(hits.every(side=>side>0&&side<=.87))
  hits.length=0;mix.pref.reduce=true;walk()
  assert.equal(hits.length,0)
})
