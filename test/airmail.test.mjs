import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Roam,AIRMAIL} from '../src/weave.mjs'
import {Valley} from '../src/valley.mjs'
const book=new Valley()
test('Fly three intersections and earn a permanent stamp at early, mid and late delivery distances',()=>{
  for(const d of [9.5,14,18,25.9]){
    const a=new Roam(null,true,book)
    a.suggest(true)
    let count=0
    for(let i=0;i<240*120&&!a.completed;i++){
      a.step(1/120,{tuck:true,post:a.distance<d})
      for(let e of a.events.splice(0))if(e.kind==='rosette')count++
    }
    assert.equal(a.completed,true)
    assert.deepEqual(a.legs.map(l=>l.id),AIRMAIL)
    assert.ok(a.knots>=3)
    assert.equal(count,1)
    const b=new Roam(a.snapshot(),false,book)
    assert.ok(b.stats.rosette&&b.replay().stats.rosette)
  }
})
test('Airmail is voluntary, round-trips through save and can be dropped partway',()=>{
  const a=new Roam(null,true,book)
  assert.equal(a.airmail,false)
  a.suggest(true)
  for(let i=0;i<45*120&&a.next<2;i++)a.step(1/120,{tuck:true,post:a.distance<15})
  assert.equal(a.goal,4)
  const b=new Roam(a.snapshot(),false,book)
  assert.equal(b.goal,4);assert.equal(b.airmail,true)
  b.suggest(false)
  assert.equal(b.goal,b.nearest());assert.equal(b.airmail,false)
  assert.equal(b.next,2);assert.equal(b.stats.rosette,false)
})

test('A former save under the new chalet keeps its free approach and can finish the route',()=>{
  // Positions from the previous valley at tick 3565 with cruise and
  // airmail. Omit the middle of each line, retaining exact endpoints.
  const save={v:1,goal:4,airmail:true,guided:true,clock:29.70833333333,
    yaw:.3759181,loc:[-2391,2351],
    legs:[{id:0,path:[[0,4420],[9,2515]],time:5.583},{id:1,path:[[9,2515],[-3720,3086]],time:22.683}],
    ink:[[-3720,3086],[-2577,2453],[-2533,2440],[-2490,2427],[-2448,2412],[-2411,2384]]}
  const recovered=new Roam(save,true,book)
  const next=recovered.snapshot()
  assert.deepEqual(next.legs,save.legs)
  assert.deepEqual(next.ink,save.ink.slice(0,-2))
  assert.deepEqual(next.loc,save.ink.at(-3))
  assert.equal(next.clock,save.clock)
  assert.equal(next.goal,4)
  assert.equal(save.ink.length,6)
  assert.ok(book.clear(recovered.x,recovered.z,1.6))
  const a=new Roam(JSON.parse(JSON.stringify(next)),true,book)
  assert.deepEqual(a.snapshot().loc,next.loc)
  for(let i=0;i<240*120&&!a.completed;i++)a.step(1/120,{tuck:true,post:a.distance<25.9})
  assert.deepEqual(a.legs.map(l=>l.id),AIRMAIL)
  // A malformed trail must never use the last-free-point fallback.
  const bad=new Roam({...save,ink:[...save.ink,[0,0]]},true,book)
  assert.equal(bad.ink.length,1)
})
