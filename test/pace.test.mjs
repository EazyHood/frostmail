import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Ride} from '../src/ride.mjs'
import {profile,record} from '../src/profile.mjs'
import {Pace,parseRun} from '../src/pace.mjs'
const simulate=(level,mode,boost,db)=>{
 const a=new Ride(level,mode)
 const run=new Pace(a,db)
 a.start()
 let marks=[]
 for(let i=0;i<20000&&a.phase!=='done';i++){
   a.step(1/120,{post:a.distance<23,steer:.42*(a.route.hint(a.s+13)-a.x)-a.dx*.14,tuck:boost})
   run.sample(a)
   const p=run.compare(a)
   if(p)marks.push(p)
 }
 assert.equal(a.phase,'done');assert.equal(a.faults,0)
 return {a,run,marks}
}
const memory=()=>{const db=new Map();return {getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}}
for(let i=0;i<3;i++)test('Pace · clean ghost on route '+i,()=>{
 const db=memory()
 let first=simulate(i,'standard',true,db)
 assert.ok(first.run.commit(first.a))
 const same=simulate(i,'standard',true,db)
 assert.equal(same.run.commit(same.a),false)
 assert.ok(same.marks.length>3100)
 for(let j=1;j<same.marks.length;j++){
   assert.ok(same.marks[j].s>=same.marks[j-1].s)
   assert.ok(same.marks[j].s<=same.a.route.length)
 }
 assert.ok(Math.abs(same.run.delta)<.001)
 const slower=simulate(i,'standard',false,db)
 assert.ok(slower.run.delta>2);assert.equal(slower.run.commit(slower.a),false)
 assert.equal(new Pace(new Ride(i,'guided'),db).best,null)
 assert.equal(parseRun('bad JSON',same.a.route,'standard'),null)
 const data=JSON.parse(db.getItem(same.run.key))
 data.f[4][0]=-1
 assert.equal(parseRun(JSON.stringify(data),same.a.route,'standard'),null)
})
test('Pace · no rewind, assistance or write error can create a manual opponent',()=>{
 const db=memory(),a=new Ride(0)
 const pace=new Pace(a,db);a.start();a.faults=1
 pace.sample(a);assert.equal(pace.record,null)
 const attempt=new Ride(1),other=new Pace(attempt,db)
 attempt.start();attempt.usedGuide=true;other.sample(attempt)
 assert.equal(other.record,null)
 const clipped=new Ride(0,'guided'),miss=new Pace(clipped,db)
 clipped.start();clipped.penalty=.8;miss.sample(clipped)
 assert.equal(miss.record,null)
 const full=simulate(0,'standard',true,{getItem:()=>null,setItem:()=>{throw new Error('Full')}})
 assert.equal(full.run.commit(full.a),false)
})
test('Profile · reject invalid keys and separate manual and guided records',()=>{
 const p=profile({lang:'no',music:-1,level:9,times:{standard:[0,-23,'100']}})
 assert.deepEqual(p.times.standard,[null,null,null])
 assert.equal(p.level,0);assert.equal(p.music,63)
 assert.throws(()=>record(p,new Ride(0)))
 for(const i of [1,0,2]){
   let a=simulate(i,'standard',true,memory()).a
   const result=record(p,a)
   assert.equal(result.all,i===2)
   assert.equal(p.times.guided[i],null)
   assert.equal(record(p,a).faster,false)
 }
 assert.deepEqual(profile(JSON.parse(JSON.stringify(p))),p)
})
