import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Ride} from '../src/ride.mjs'
import {coast,victoryTime} from '../src/finish.mjs'
for(let i=0;i<3;i++)test('Finale · route '+i+' locks the performance at the finish line',()=>{
  const a=new Ride(i,'guided')
  assert.equal(coast(a,1),a)
  a.start()
  for(let j=0;j<18000&&a.phase!=='done';j++)a.step(1/120,{tuck:true,post:a.distance<23})
  assert.equal(a.phase,'done')
  const s=a.s,p=a.points,t=a.time,x=a.x
  let prev=s,speed=a.speed
  for(let j=0;j<280;j++){
    const b=coast(a,j/100)
    assert.ok(b.s>=prev-1e-7&&b.s<=s+14)
    assert.ok(b.speed<=speed+1e-7&&b.speed>=0)
    assert.equal(b.points,p);assert.equal(b.time,t)
    assert.ok(Number.isFinite(b.route.height(b.s,b.x)))
    prev=b.s;speed=b.speed
  }
  assert.equal(speed,0);assert.equal(a.s,s);assert.equal(a.x,x)
  assert.equal(coast(a,victoryTime(true),true).celebrate,0)
  assert.equal(coast(a,victoryTime(false)).celebrate,1)
})
