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
