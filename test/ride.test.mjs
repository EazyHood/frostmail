import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Ride} from '../src/ride.mjs'
import {makeRoute,COUNT,timecode,SURFACES} from '../src/route.mjs'
const step=1/120
const aim=a=>({post:a.distance<26,steer:.42*(a.route.hint(a.s+13)-a.x)-a.dx*.14})
function drive(a,fn,done=()=>a.phase==='done',dt=step){
  for(let i=0;i<250/dt&&!done();i++){
    a.step(dt,fn(a))
    for(const v of [a.x,a.s,a.speed,a.time,a.dx,a.jump,a.charge,a.points])assert.ok(Number.isFinite(v))
    assert.ok(a.charge>=0&&a.charge<=1)
    assert.ok(a.s>=0&&a.s<=a.route.length)
    assert.ok(Math.abs(a.x)<=a.route.width+1.061)
  }
  assert.ok(done(),a.phase+' '+a.s)
  return a
}
for(let i=0;i<COUNT;i++){
  test('Leg '+i+' · a legal, unassisted player can get gold at 60 and 120 Hz',()=>{
    for(const dt of [1/60,1/120]){
      const a=new Ride(i)
      a.start()
      drive(a,q=>({...aim(q),tuck:true}),undefined,dt)
      assert.equal(a.faults,0);assert.equal(a.stars,3)
      assert.equal(a.next,a.route.letters.length)
      assert.equal(a.landings,a.route.kickers.length)
      assert.equal(a.events.filter(e=>e.kind==='finish').length,1)
      assert.ok(a.picked.size>a.route.stamps.length*.8)
      const before=JSON.stringify(a);a.step(.5,{steer:1})
      assert.equal(before,JSON.stringify(a))
    }
  })
  test('Leg '+i+' · guided run and all surface transitions',()=>{
    const a=new Ride(i,'guided');a.start();drive(a,q=>({post:q.distance<27}))
    assert.equal(a.faults,0);assert.equal(a.stars,2)
    assert.equal(a.next,a.route.letters.length)
    assert.ok(a.events.some(e=>e.kind==='surface'&&e.surface==='ice'))
  })
  test('Leg '+i+' · recovery keeps posted letters and never awards a stamp twice',()=>{
    const a=new Ride(i);a.start()
    drive(a,aim,()=>a.next===1)
    const first=a.route.letters[0],next=a.gate
    drive(a,aim,()=>a.s>=next.s-4)
    const paid=a.picked.size
    a.x=-next.x;a.dx=0
    drive(a,()=>({}),()=>a.phase==='recover')
    assert.equal(a.reason,'skip')
    drive(a,()=>({}),()=>a.phase==='go')
    assert.equal(a.next,1);assert.ok(a.s>first.s&&a.s<next.s-42)
    assert.ok(a.grace>1.9)
    assert.ok(a.picked.size<=paid)
    const retained=[...a.picked]
    assert.ok(retained.every(id=>a.route.stamps[id].s<=a.s))
    assert.ok(a.route.stamps.filter(s=>s.s<a.s-3&&s.s>first.s).every(s=>a.picked.has(s.id)))
    drive(a,aim)
    assert.equal(a.faults,1);assert.equal(a.next,a.route.letters.length)
    assert.equal(a.events.filter(e=>e.kind==='post').length,a.route.letters.length)
    assert.ok(a.combo<=a.picked.size*8)
    assert.ok(a.perfect<=a.next)
  })
  test('Leg '+i+' · obstacle and fresh start',()=>{
    const a=new Ride(i);a.start()
    const o=a.route.rocks.find(x=>x.type==='pine')
    drive(a,aim,()=>a.s>=o.s-1)
    a.x=o.x;a.dx=0;a.jump=0;a.grace=0
    drive(a,()=>({}),()=>a.phase==='recover')
    assert.equal(a.reason,'hit')
    drive(a,()=>({}),()=>a.phase==='go')
    assert.ok(a.s<o.s)
    drive(a,aim)
    assert.equal(a.faults,1)
    const fresh=new Ride(i)
    assert.equal(fresh.time,0);assert.equal(fresh.next,0);assert.equal(fresh.picked.size,0)
    fresh.step(1,{});assert.equal(fresh.s,0)
  })
}
test('Friction changes stopping and lateral response',()=>{
  const runs=['pack','ice','powder'].map(surface=>{
    const a=new Ride(0);a.start();a.speed=19;a.dx=9;a.route.surface=()=>surface
    for(let i=0;i<60;i++)a.step(step,{brake:true})
    return a
  })
  assert.ok(runs[1].speed>runs[0].speed&&runs[2].speed<runs[0].speed)
  assert.ok(runs[1].x>runs[0].x)
  assert.equal(runs[2].mu,SURFACES.powder.mu)
})
test('Time display rounds correctly and levels have clear landing space',()=>{
  assert.equal(timecode(59.998),'01:00.00')
  assert.equal(timecode(68.342),'01:08.34')
  for(let i=0;i<COUNT;i++){
    let r=makeRoute(i)
    assert.ok(r.letters.every(g=>!r.rocks.some(k=>Math.abs(g.s-k.s)<25)))
    assert.ok(r.letters.at(-1).s<=r.length-60)
  }
})
