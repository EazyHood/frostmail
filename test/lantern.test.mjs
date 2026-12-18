import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {LanternRun} from '../src/lamps.mjs'
import {courses,plough,gatePass} from '../src/circuit.mjs'
import {Logbook,parseGhost} from '../src/logbook.mjs'
import {Roam,SAVE_WORLD} from '../src/weave.mjs'
import {stops,ground,gap} from '../src/valley.mjs'
import {approach} from '../src/press.mjs'
import {timecode} from '../src/route.mjs'
import {Phantom} from '../src/phantom.mjs'
import {Carrier} from '../src/courier.mjs'

const dt=1/120
const books=courses.map(plough)
const key='valleypost.lights.v1'
const store=()=>{
  const m=new Map()
  return {getItem:n=>m.get(n),setItem:(n,s)=>m.set(n,s)}
}
// A keyboard pilot can change direction every 175 ms. Unlike steering
// assist it has no authority over traction, damping, speed or the sled.
function manual(g,a,step,lead=12,weight=2.4,slice=9){
 if(!g.target)return 0
 if(step%slice)return g.stick||0
 const p=g.target
 const look=Math.max(0,lead-g.left)
 const head=Math.atan2(p.x-a.x+look*Math.sin(p.out),a.z-p.z+look*Math.cos(p.out))-a.yaw
 const off=Math.atan2(Math.sin(head),Math.cos(head))
 const slide=Math.atan2(a.side,Math.max(5,a.speed))
 const turn=weight*off-1.74*slide-.23*a.turnRate
 let scaled=Math.min(1,Math.abs(turn))*(a.manualFlight?.12:1)
 const q=(g.magnitude||0)+scaled
 g.magnitude=q%1
 return g.stick=q>=1?Math.sign(turn):0
}
const lines=[[16,3.2,21],[24,2.8,21],[24,3.6,21]]
function navigate(i,g,book,tuck=true,delay=0){
  const r=new LanternRun(i,g,books[i]),a=r.sled
  let load=0,loose=0,brace=0
  r.start()
  book?.begin(r)
  for(let step=1;step<60/dt&&r.state!=='done';step++){
    if(r.cue==='hold'&&!load)load=step+delay
    if(r.cue==='release'&&!loose)loose=step+delay
    if(!r.target?.high||a.jump>0){load=0;loose=0}
    if(approach(a,true)>.17&&!brace)brace=step+14
    if(!a.jump)brace=0
    const pump=!!(load&&step>=load&&(!loose||step<loose)||brace&&step>=brace)
    const before=r.finished
    r.step(dt,{steer:g?0:manual(r,a,step,...lines[i]),tuck,pump})
    if(!before)book?.sample(r)
    if(!before&&r.finished)book?.commit(r)
    a.events.length=0
  }
  assert.equal(r.state,'done')
  assert.equal(r.lit,r.course.lights)
  assert.equal(r.misses,0)
  assert.equal(a.speed,0)
  return r
}
for(const q of courses){
  const i=q.number
  test(q.id+' · win all three stars with only discrete controls',()=>{
    const r=navigate(i,false)
    assert.equal(r.mode,'standard')
    assert.equal(r.high,q.air.length)
    assert.ok(r.clean>0)
    assert.ok(r.time<=q.par)
    assert.equal(r.stars,3)
  })
  test(q.id+' · visual jump cues allow delayed input at cruise and boost speeds',()=>{
    for(const boost of [true,false])for(const delay of [18,35]){
      const r=navigate(i,true,null,boost,delay)
      assert.equal(r.high,q.air.length)
      assert.ok(r.clean>0)
      if(boost)assert.equal(r.stars,3)
    }
  })
  test(q.id+' · every lantern is a drivable restart at cruise and full speed',()=>{
    for(let n=0;n<q.lights;n++)for(let boost of [false,true]){
      const r=new LanternRun(i,true,books[i]),a=r.sled
      r.start();r.lit=n;r.seconds=17
      Object.assign(a,{airClock:255,fold:1,glider:1,jump:4.2,windup:.41,vy:-3,braking:.5})
      r.fail('gate');r.fail('gate')
      while(r.state==='rewind')r.step(dt)
      assert.equal(r.time,19)
      assert.equal(r.lit,n)
      assert.equal(r.misses,1)
      for(const v of [a.jump,a.vy,a.fold,a.glider,a.windup,a.braking,a.turnRate])assert.equal(v,0)
      assert.ok(gap(a,q.line[n])<1.2)
      for(let j=0;j<49/dt&&!r.finished;j++)r.step(dt,{tuck:boost})
      assert.ok(r.finished)
      assert.equal(r.misses,1)
      assert.equal(r.lit,q.lights)
      assert.equal(r.high,0)
      assert.equal(r.clean,0)
      assert.ok(r.stars<3)
    }
  })
}
test('Gate planes are directional, height is relative to the snow and outside edges never count',()=>{
  const p=courses[0].line[2]
  const pos=(u,x,h)=>{
    const a=p.x+p.nx*u-p.nz*x,b=p.z+p.nz*u+p.nx*x
    return {x:a,y:ground(a,b)+h,z:b}
  }
  const hit=(d,h)=>gatePass(p,pos(-.2,d,h),pos(.1,d,h))
  assert.ok(!gatePass(p,pos(.21,0,1),pos(-.12,0,1)))
  assert.ok(!hit(0,.38).high)
  assert.ok(hit(0,.5).high)
  assert.ok(hit(p.w-.01,1).clear)
  assert.ok(!hit(-p.w-.01,1).clear)
})
test('No penalty-free record or uniform on an unfinished run',()=>{
  const s=store(),b=new Logbook(s)
  const r=new LanternRun(1,true,books[1])
  b.begin(r);b.wear(2)
  assert.equal(b.commit(r),false)
  assert.equal(b.colour,0)
  r.start()
  r.fail('lost')
  for(let j=0;j<50/dt&&!r.finished;j++){
    r.step(dt,{tuck:true});b.sample(r)
  }
  assert.ok(r.finished)
  assert.equal(b.commit(r),false)
  assert.ok(b.unlocked(2))
  assert.ok(!b.unlocked(3))
  b.begin(r)
  assert.equal(b.follow(.8),null)
})
test('Bad saves, impossible jumps, empty storage and a private browser all have safe defaults',()=>{
  const bad={getItem:()=>'{',setItem:()=>{throw Error('quota')}}
  const b=new Logbook(bad)
  assert.equal(b.total,0)
  navigate(0,true,b)
  assert.equal(b.saved,false)
  b.wear(1)
  assert.equal(b.colour,1)
  b.begin(new LanternRun(0,true,books[0]))
  const data=b.best
  assert.ok(data)
  assert.ok(!parseGhost(JSON.stringify(data),0,false))
  assert.ok(!parseGhost(JSON.stringify({...data,frames:[]}),0,true))
  data.frames[15][0]+=846
  assert.ok(!parseGhost(JSON.stringify(data),0,true))
  assert.ok(!parseGhost('[',0,true))
  assert.ok(!parseGhost(' '.repeat(160000),0,true))
})
test('Uniform, mode splits and all nine stars persist without touching the story',()=>{
  const s=store(),a=new Roam()
  s.setItem(SAVE_WORLD,JSON.stringify(a.snapshot()))
  const intact=s.getItem(SAVE_WORLD),b=new Logbook(s)
  for(const q of courses){
    const r=navigate(q.number,true,b)
    assert.equal(b.entries[q.number][1].ms,Math.round(r.time*1000))
    b.wear(q.number+1)
    assert.equal(b.colour,q.number+1)
  }
  const repeat=new Logbook(s)
  assert.equal(repeat.total,9)
  assert.equal(repeat.colour,3)
  for(const e of repeat.entries)assert.equal(e[0].stars,0)
  const other=new LanternRun(0,false,books[0])
  repeat.begin(other)
  assert.equal(repeat.follow(2),null)
  assert.equal(s.getItem(SAVE_WORLD),intact)
  assert.equal(timecode(25.07499999999998),timecode(25075/1000))
  const raw=JSON.parse(s.getItem(key))
  raw.runs[2][1].ms=-4
  s.setItem(key,JSON.stringify(raw))
  assert.equal(new Logbook(s).colour,0)
})
test('The shadow casts no physical obstacles and has finite bones throughout a recorded run',()=>{
  const b=new Logbook(store()),scene=new Group()
  const r=navigate(1,true,b)
  b.begin(new LanternRun(1,true,books[1]))
  const ghost=new Phantom(scene)
  let sails=false
  for(let t=0;t<r.time-.05;t+=.114){
    const q=b.follow(t)
    assert.ok(q)
    ghost.ride({x:q.x-9*Math.sin(q.yaw),z:q.z+9*Math.cos(q.yaw),yaw:q.yaw},q,t,false)
    assert.ok(ghost.rider.root.visible)
    sails||=ghost.sails[0].root.visible
    scene.updateMatrixWorld(true)
    scene.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
  assert.ok(sails)
  assert.equal(b.follow(r.time+.001),null)
})
test('A new kit changes just its owner, and restoring red restores the exact original cloth',()=>{
  const scene=new Group(),a=new Carrier(scene),b=new Carrier(scene)
  const colour=q=>q.head.children.find(o=>o.userData.finish==='helmet').geometry.attributes.color.array
  const old=colour(a).slice()
  for(const n of [1,2,3]){
    a.wear(n)
    assert.ok(!colour(a).every((v,i)=>v===old[i]))
    assert.deepEqual(colour(b),old)
  }
  a.wear(0)
  assert.deepEqual(colour(a),old)
})
test('Throw assist buffers only a short approach, never rubber-stamps the next letter',()=>{
  function from(d,angle){
    const a=new Roam(null,false,books[1])
    a.x=stops[0].x;a.z=stops[0].z+d;a.y=ground(a.x,a.z)
    a.yaw=angle;a.speed=18
    a.step(dt,{post:true})
    return a
  }
  const early=from(27.56,0)
  assert.ok(early.intent)
  assert.equal(early.next,0)
  for(let j=0;j<54;j++)early.step(dt)
  assert.equal(early.next,1)
  assert.equal(early.intent,null)
  const away=from(27,Math.PI)
  for(let j=0;j<90;j++)away.step(dt)
  assert.equal(away.next,0)
  const far=from(31.7,0)
  assert.ok(!far.intent)
  for(let j=0;j<53;j++)far.step(dt)
  assert.equal(far.next,0)
  far.step(dt,{post:true})
  assert.equal(far.next,1)
})

test('fastest ghost, air stars and coat survive separate runs in either order',()=>{
  for(const slowFirst of [false,true]){
    const storage=store(),b=new Logbook(storage)
    const quick=()=>{
      const r=new LanternRun(0,true,books[0])
      b.begin(r);r.start()
      for(let i=0;i<40/dt&&!r.finished;i++){
        r.step(dt,{tuck:true});b.sample(r);r.sled.events.length=0
      }
      assert.ok(r.finished);assert.equal(r.stars,2)
      b.commit(r)
      return r
    }
    const jump=()=>navigate(0,true,b,true,21)
    const [a,c]=slowFirst?[jump(),quick()]:[quick(),jump()]
    const fast=slowFirst?c:a,air=slowFirst?a:c
    assert.equal(air.stars,3)
    b.wear(1)
    const saved=new Logbook(storage)
    saved.begin(new LanternRun(0,true,books[0]))
    const result=saved.entries[0][1]
    assert.equal(result.stars,3)
    assert.equal(result.ms,Math.round(1000*Math.min(fast.time,air.time)))
    assert.equal(saved.best.ms,result.ms)
    assert.equal(result.air,2)
    assert.equal(saved.colour,1)
    assert.equal(saved.total,3)
    assert.equal(saved.entries[0][0].ms,0)
  }
})

test('The ghost follows the race clock after returning to the last lantern',()=>{
  const b=new Logbook(store())
  const clean=navigate(0,true,b)
  const r=new LanternRun(0,true,books[0])
  b.begin(r);r.start();r.fail('reset')
  assert.equal(b.opponent(r),null)
  for(let step=0;step<12/dt&&!r.lit;step++){
    r.step(dt,{tuck:true});b.sample(r)
  }
  assert.equal(r.lit,1)
  assert.ok(b.delta>1.8&&b.delta<2.3)
  const ghost=b.opponent(r)
  assert.ok(ghost&&gap(ghost,b.follow(r.time))<.03)
  assert.ok(gap(ghost,r.sled)>28)
  r.seconds=clean.time-1
  assert.equal(b.opponent(r),null)
})
