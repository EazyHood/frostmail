import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Ride} from '../src/ride.mjs'
import {edging,straighten} from '../src/carving.mjs'
import {makeRoute} from '../src/route.mjs'
import {footing} from '../src/footing.mjs'
import {Vector3,Euler} from 'three'
function check(n,s,x,yaw){
 const r=makeRoute(n)
 const h=r.height(s,x)
 const q=footing(r,s,x,yaw,h)
 const e=new Euler(q.pitch,yaw,q.roll,'YXZ')
 const measure=(rx,z,bot)=>{
  const p=new Vector3(rx,bot,z).applyEuler(e)
  const u=s-p.z,xx=r.center(s)+x+p.x-r.center(u)
  return 1000*(q.y+.034+p.y-r.height(u,xx))
 }
 let v=[]
 for(const f of [-.359,.359])for(const [z,b] of [[-.72,-.019],[-.3,-.029],[0,-.027],[.5,-.017],[.78,-.006]])v.push(measure(f,z,b))
 return v
}
import {resetRig,carve,suspend} from '../src/runners.mjs'
function bend(terrain,time=.4,thrust=false,t0=22,dt=1/120){
 let a={side:0,speed:t0,s:0,jump:0,lean:0,tuck:0,skid:0,terrain}; resetRig(a)
 let heading=0,slip=0,launch=0
 let marks=[]
 a.emit=(k,o)=>{marks.push(k);launch=o}
 for(let t=0;t<time+.45-1e-8;t+=dt){
   const brake=t<time-1e-8
   const steer=brake?1:0
   const v=a.speed
   heading+=carve(a,dt,{brake,steer,thrust:thrust&&!brake},false,0,0,false)
   suspend(a,dt,0,0,(a.speed-v)/dt,a.steerAxis)
   if(brake)slip=a.side
 }
 return [terrain,time,+a.speed.toFixed(2),Math.round(heading*180/Math.PI),+slip.toFixed(2),+a.side.toFixed(2),marks,launch]
}

test('Blades follow the camber throughout the introduction, including the reversed pose',()=>{
  for(let n=0;n<3;n++){
    const r=makeRoute(n)
    const yaw=-Math.atan((r.center(1)-r.center(-1))*.5)
    for(let i=0;i<=15;i++){
      const y=check(n,0,0,yaw+i*.162)
      assert.ok(Math.min(...y)>=-2&&Math.max(...y)<42)
      for(let j of [0,5])assert.ok(Math.min(...y.slice(j,j+5))<14)
    }
  }
})
test('An edge cannot create kinetic energy on releasing a brake',()=>{
  for(let w of [0,.35,1])for(let d=-14;d<=14;d++)for(let u of [0,8,17,29,40]){
    const [v,s]=straighten(u,d,w,1/120)
    assert.ok(v*v+s*s<=u*u+d*d+1e-9)
    assert.ok(Math.abs(s-d)<29/120+.0001)
    assert.ok(s*d>=0)
  }
})
test('A carve is deliberate and is cancelled if you turn back, take off, pause or stop',()=>{
  for(let [steer,brake,jump,hold,speed] of [[-1,false,0,false,17],[1,false,.2,false,20],[1,false,0,true,21],[1,false,0,false,5]]){
    const a={speed:24,side:0,jump:0,terrain:'ice',emit:()=>assert.fail('false signal')}
    resetRig(a)
    for(let i=0;i<53;i++)edging(a,1/120,1,true)
    assert.ok(a.edgeReady)
    a.jump=jump;a.speed=speed
    edging(a,1/120,steer,brake,hold)
    assert.ok(!a.edgeReady&&a.carved===0)
  }
})
test('A half-second turn sheds lateral speed on ice, hardpack and powder',()=>{
  for(const t of ['ice','pack','powder']){
    const slow=bend(t,.49),half=bend(t,.49,false,22,1/240)
    assert.equal(slow[6].length,1)
    assert.equal(slow[6][0],'carve')
    assert.ok(Math.abs(slow[4])>1&&Math.abs(slow[5])<.17)
    assert.ok(Math.abs(slow[2]-half[2])<.15)
    assert.ok(Math.abs(slow[3]-half[3])<2)
    assert.equal(bend(t,.19)[6].length,0)
    assert.equal(bend(t,1.25)[6].length,0)
  }
})
test('Trial edge release can be felt without minting any extra stamps or boost',()=>{
  const a=new Ride(0)
  a.start();a.speed=26
  for(let i=0;i<49;i++)a.step(1/120,{steer:-.82,brake:true})
  const before=Math.abs(a.dx),fuel=a.charge,pts=a.points
  for(let i=0;i<25;i++)a.step(1/120,{})
  assert.ok(a.carved>0)
  assert.ok(before>Math.abs(a.dx))
  assert.equal(a.charge,fuel)
  assert.ok(a.points<=pts)
})
