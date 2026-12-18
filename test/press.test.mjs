import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Roam} from '../src/weave.mjs'
import {Ride} from '../src/ride.mjs'
import {Valley} from '../src/valley.mjs'
import {press,rollOut,springOff,resetPress,cancelPress,landingWindow} from '../src/press.mjs'

const book=new Valley()
const tick=1/120
function hop(valley,seconds,style='',dt=tick){
  const a=valley?new Roam(null,false,book):new Ride(1)
  if(!valley)a.start()
  a.speed=19
  let peak=0,armed=false,cue=0
  for(let i=0;i<4/dt;i++){
    const relative=valley?a.speed*Math.tan(a.trackPitch)+a.side*Math.tan(a.trackRoll)-a.vy:-a.vy
    if(!cue&&landingWindow(a,relative,valley?9.81:12.8)>.17)cue=i*dt
    if(style==='cue'&&cue||style==='early'&&a.jump>.12)armed=true
    a.step(dt,{pump:i*dt<seconds||armed})
    peak=Math.max(a.jump,peak)
    if(a.events.at(-1)?.kind==='land')break
  }
  const land=a.events.find(e=>e.kind==='land')
  assert.ok(land?.manual)
  assert.ok(a.events.some(e=>e.kind==='pop'))
  assert.equal(a.jump,0)
  assert.equal(a.vy,0)
  return {a,peak,land}
}
for(const open of [true,false]){
  const name=open?'Valley':'Trial'
  test(name+' · a short squeeze makes a low jump and a full load clears a stone',()=>{
    const tap=hop(open,.07),full=hop(open,.51)
    assert.ok(tap.peak<.7&&tap.peak>.2)
    assert.ok(full.peak>1.18&&full.peak<2.12)
    assert.ok(full.a.speed<tap.a.speed)
    if(!open){
      assert.equal(full.a.landings,0)
      assert.equal(full.land.fuel,0)
    }
    const sub=hop(open,.51,'',1/240)
    assert.ok(Math.abs(sub.peak-full.peak)<.05)
    assert.ok(Math.abs(sub.a.speed-full.a.speed)<.17)
  })
  test(name+' · a late catch returns speed and an early brace only reduces load',()=>{
    for(const t of [.07,.51]){
      const free=hop(open,t),early=hop(open,t,'early'),late=hop(open,t,'cue')
      assert.equal(early.land.arrival,'braced')
      assert.equal(late.land.arrival,'clean')
      assert.ok(late.land.load<early.land.load&&early.land.load<free.land.load)
      assert.ok(late.a.speed>free.a.speed)
      for(let i=0;i<95;i++)late.a.step(tick,{pump:true})
      late.a.step(tick,{pump:false})
      assert.equal(late.a.events.filter(e=>e.kind==='pop').length,1)
    }
  })
}
test('a held jump never fires on pause, brake, collision recovery or return',()=>{
  for(const action of ['pause','return','brake','fall']){
    const a=action==='return'?new Roam(null,false,book):new Ride(0)
    if(action!=='return')a.start()
    a.speed=18
    for(let i=0;i<60;i++)a.step(tick,{pump:true})
    assert.ok(a.windup>.43)
    if(action==='pause')cancelPress(a)
    if(action==='return')a.reset()
    if(action==='brake')a.step(tick,{brake:true,pump:true})
    if(action==='fall'){a.fail('hit',a.s);a.respawn()}
    for(let i=0;i<18;i++)a.step(tick,{pump:false})
    assert.equal(a.windup,0)
    assert.equal(a.jump,0)
    assert.ok(!a.events.some(e=>e.kind==='pop'))
  }
})
test('weight shift alone cannot inject unlimited energy or jump at rest',()=>{
  const a={terrain:'pack',support:1,speed:0,jump:0}
  resetPress(a)
  for(let i=0;i<80;i++)assert.equal(press(a,tick,true,false),0)
  assert.equal(press(a,tick,false,false),0)
  a.speed=21;a.bumpSpeed=a.headSpeed=0
  for(let i=0;i<12;i++){
    const before=a.speed
    const v=springOff(a,1,9.81)
    assert.ok(Math.abs(a.speed**2+v**2-before**2)<1e-7)
    a.hang=1;a.catchTime=.08;a.touchAge=.09;a.pressedInAir=true
    const report=rollOut(a,v,0,40)
    assert.ok(report.timed&&a.speed<before)
  }
})
test('first run-out stays clear even if the rider misses the letter',()=>{
  for(const hold of [1.6,2.2,12]){
    const a=new Roam(null,false,book)
    for(let i=0;i<1200;i++)a.step(tick,{tuck:i*tick<hold})
    assert.ok(a.events.some(e=>e.kind==='jump'))
    assert.ok(a.events.some(e=>e.kind==='land'))
    assert.ok(!a.events.some(e=>e.kind==='impact'))
    assert.equal(a.next,0)
  }
})
test('assisted corners clear the forest on both routes with early and late letters',()=>{
  for(const air of [false,true])for(const d of [9.5,14,23,25.9]){
    const a=new Roam(null,true,book)
    a.suggest(air)
    for(let i=0;i<240*120&&!a.completed;i++)a.step(tick,{tuck:true,post:a.distance<d})
    assert.equal(a.next,7)
    assert.ok(!a.events.some(e=>e.kind==='impact'),[air,d])
    if(air)assert.ok(a.knots>=3)
  }
})

test('a first push from a standstill starts charging only at rolling speed',()=>{
  const a=new Roam(null,false,book)
  for(let i=0;i<111;i++){
    a.step(tick,{pump:true,tuck:true})
    if(a.speed<5)assert.equal(a.windup,0)
  }
  assert.ok(a.windup>.43)
  a.step(tick,{pump:false,tuck:true})
  assert.ok(a.jump>0)
  assert.equal(a.events.filter(e=>e.kind==='pop').length,1)
})

test('guidance brings an airborne rider to a full stop before each letter, then releases',()=>{
  let attempts=0,airborne=0
  for(let level=0;level<3;level++){
    const a=new Ride(level,'guided')
    a.start()
    let paused=0,sign=false,roll=0,highest=0
    for(let n=0;n<190/tick&&a.phase!=='done';n++){
      const pump=a.distance<33&&a.distance>22
      if(a.waiting){
        if(paused===0){
          attempts++;airborne+=+(a.jump>.1)
          roll=a.speed;highest=a.jump
        }
        paused++
        if(paused===360){
          assert.ok(roll>8&&a.distance>3&&a.distance<7)
          assert.equal(a.speed+a.jump+Math.abs(a.vy)+Math.abs(a.dx),0)
          if(highest>.1)assert.equal(a.hang,0)
          sign=true;paused=0
        }
      }
      a.step(tick,{tuck:true,pump,post:sign})
      if(sign)assert.ok(!a.waiting&&a.speed>0&&a.speed<1)
      sign=false
    }
    assert.equal(a.next,a.route.letters.length);assert.equal(a.phase,'done')
    assert.equal(a.events.filter(e=>e.kind==='waiting').length,a.next)
    assert.equal(a.faults,0)
  }
  assert.equal(attempts,12);assert.ok(airborne>=10)
})
