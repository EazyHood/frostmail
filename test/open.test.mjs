import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Roam,Thread,bag,TOTAL} from '../src/weave.mjs'
import {Valley,stops,gap,angle,START,LIMIT,lake,ground,boots,radius,point} from '../src/valley.mjs'
const book=new Valley()
const dt=1/120
function rideTo(a,id,max=73){
  a.select(id)
  assert.equal(a.goal,id)
  let turns=0
  for(let i=0;i<max*120;i++){
    a.step(dt,{tuck:true})
    if(i%120===0){
      assert.ok(Number.isFinite(a.x)&&Number.isFinite(a.y)&&Number.isFinite(a.z))
      assert.ok(radius(a.x,a.z)<LIMIT+.05)
    }
    if(a.offering===id&&gap(a,stops[id])<14)return a
    if(a.events.some(e=>e.kind==='impact'))turns++
    a.events.length=0
  }
  assert.fail('No arrival from '+a.last+' to '+id+' despite '+turns+' collision responses')
}
test('The sky is open in all 42 directions between the seven villages',()=>{
  for(const from of stops)for(const target of stops){
    if(from.id===target.id)continue
    const a=new Roam(null,true,book)
    a.x=from.x;a.z=from.z;a.yaw=angle(from,target);a.ink=[point(a.x,a.z)]
    if(target.id===6){
      a.legs=stops.slice(0,6).map(b=>({id:b.id,path:[],time:0}));a.active=new Set(a.legs.map(g=>g.id))
    }
    rideTo(a,target.id)
    assert.ok(a.distance<14)
  }
})
test('The field, piers and collision model are finite and share coordinates',()=>{
  assert.equal(boots.length,9)
  assert.ok(lake(-48,-35)<.1)
  assert.equal(ground(-48,-35),0)
  for(const p of [...stops,...boots,START])assert.ok(book.clear(p.x,p.z,1.4))
  for(let x=-366;x<366;x+=9)for(let z=-366;z<366;z+=9){
    if(radius(x,z)<LIMIT)assert.ok(Number.isFinite(ground(x,z)))
  }
})
test('Idle, wrong stop and cruise cannot bypass the post action',()=>{
  const a=new Roam(null,true,book)
  for(let i=0;i<120*10;i++)a.step(dt,{})
  assert.equal(a.s,0);assert.equal(a.clock,0)
  assert.equal(a.offering,null)
  assert.ok(!a.deliver())
  a.select(6);assert.equal(a.goal,0)
  a.power=true
  let fly=0
  for(let i=0;i<120*28;i++){
    a.step(dt,{})
    fly=Math.max(fly,a.jump)
  }
  assert.ok(fly>2)
  assert.ok(a.distance<11)
  assert.equal(a.next,0);assert.equal(a.offering,0)
  assert.equal(a.speed<.1,true)
  assert.ok(a.deliver());assert.ok(!a.deliver())
  assert.equal(a.active.size,1)
})
test('Crisscrossing a red road creates lift, travelling on one gives speed',()=>{
  const d=new Thread()
  d.insert({x:-10,z:0},{x:10,z:0},0)
  assert.deepEqual(d.probe({x:0,z:1},{x:0,z:-1},1),{slip:true,knot:true})
  assert.deepEqual(d.probe({x:1,z:0},{x:0,z:0},1),{slip:true,knot:false})
  assert.deepEqual(d.probe({x:0,z:1},{x:0,z:-1},0),{slip:false,knot:false})
  const a=new Roam(null,false,book)
  a.x=-49;a.z=-28;a.y=0;a.ink=[point(a.x,a.z)]
  a.yaw=0;a.speed=15
  a.trails.insert({x:-64,z:-34},{x:-33,z:-34},-1)
  for(let i=0;i<120;i++)a.step(dt,{tuck:true})
  assert.equal(a.knots,1);assert.ok(a.jump>2);assert.equal(a.glider,1)
  for(let j=0;j<120*14;j++)a.step(dt,{brake:true})
  assert.equal(a.jump,0);assert.equal(a.glider,0);assert.ok(a.bestGlide>0)
})
test('Returning to the last stop discards only the unfinished ink',()=>{
  const a=rideTo(new Roam(null,true,book),1)
  a.deliver()
  const len=a.legs[0].path.length
  for(let k=0;k<860;k++)a.step(dt,{tuck:true})
  assert.ok(a.ink.length>4)
  a.reset()
  assert.equal(a.ink.length,1)
  assert.equal(a.legs[0].path.length,len)
  assert.ok(gap(a,stops[1])<=26)
  assert.equal(a.next,1);assert.ok(!a.deliver())
})
for(const order of [[0,1,2,3,4,5,6],[3,5,2,1,4,0,6],[1,4,2,5,0,3,6]]){
  test('Last train, saves at each post, new round · '+order.join(' '),()=>{
    let a=new Roam(null,true,book)
    for(const [i,id] of order.entries()){
      rideTo(a,id)
      assert.ok(a.deliver())
      assert.equal(a.next,i+1);assert.ok(!a.deliver())
      if(i===6)break
      const copy=JSON.parse(JSON.stringify(a.snapshot()))
      a=new Roam(copy,true,book)
      assert.equal(a.next,i+1)
      assert.equal(a.last,id)
      assert.ok(a.active.has(id))
    }
    assert.equal(a.phase,'festival')
    assert.ok(a.completed)
    const time=a.clock
    for(let j=0;j<981;j++)a.step(dt,{tuck:true,post:true})
    assert.equal(a.clock,time)
    assert.ok(a.ending>7.5)
    const loaded=new Roam(a.snapshot(),true,book)
    assert.ok(loaded.completed);assert.equal(loaded.goal,null)
    assert.equal(loaded.stats.guidedBest,time)
    assert.equal(loaded.stats.best,null)
    loaded.found.add(4)
    const fresh=loaded.replay()
    assert.equal(fresh.next,0);assert.equal(fresh.ink.length,1)
    assert.equal(fresh.stats.guidedBest,time);assert.deepEqual([...fresh.found],[...loaded.found])
  })
}
test('Torn or implausible saves never award a letter or inject coordinates',()=>{
  const a=rideTo(new Roam(null,true,book),0)
  a.deliver()
  const s=a.snapshot()
  s.legs.push(s.legs[0])
  assert.equal(bag(s).legs.length,1)
  s.legs[0].path[0]=[Infinity,'bad']
  assert.equal(bag(s).legs.length,0)
  s.best=-3;s.loc=[1e6,24]
  const b=new Roam(s,false,book)
  assert.equal(b.stats.best,null);assert.equal(b.next,0)
  assert.equal(b.x,START.x)
})
test('All nine gold letters survive a fall and a reload',()=>{
  const a=new Roam(null,false,book)
  for(const pos of boots){
    a.x=pos.x;a.z=pos.z;a.y=ground(a.x,a.z);a.step(dt,{})
  }
  assert.equal(a.found.size,9)
  a.reset()
  const b=new Roam(a.snapshot(),false,book)
  assert.equal(b.found.size,9);assert.equal(b.completed,false)
})
