import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Roam} from '../src/weave.mjs'
import {Ride} from '../src/ride.mjs'
import {frame,hinges} from '../src/airfoil.mjs'
import {Ruts} from '../src/spindrift.mjs'
import {Rime} from '../src/spray.mjs'
import {Score} from '../src/sound.mjs'
import {profile} from '../src/profile.mjs'
import {approach} from '../src/press.mjs'
import {Boom,frameRider} from '../src/lens.mjs'

test('paper spars retain span across the fold, bank and air brake',()=>{
  const r=new Roam(null,false),joints=frame()
  const lengths=[.46,.46,.57,.57,.64,.64]
  Object.assign(r,{crosswind:9,side:-3,pressure:24,vy:4,wingBank:.135})
  for(let n=0;n<=120;n++){
    r.fold=n/120
    for(const side of [-1,1]){
      const tip=hinges(joints,r,n/120,side,false)
      assert.ok(side*tip.x>0)
      for(let j=0;j<6;j++)assert.ok(Math.abs(joints[j].distanceTo(joints[j+1])-lengths[j])<1e-8)
      if(n===0)assert.ok(Math.abs(tip.x)<.35)
      if(n===120)assert.ok(Math.abs(tip.x)>2.59)
    }
  }
  const A=hinges(joints,r,1,1,false).y,B=hinges(joints,r,1,-1,false).y
  assert.ok(A>B)
  r.braking=1
  assert.ok(hinges(joints,r,1,1,false).y<A)
  assert.equal(hinges(joints,r,1,1,true).y,hinges(joints,r,44,-1,true).y)
})

test('ruts do not bridge a jump or a reset, and grow with edge pressure',()=>{
  for(const open of [true,false]){
    const a=open?new Roam(null,false):new Ride(1)
    if(!open)a.start()
    const cut=new Ruts(open?null:a.route)
    const advance=()=>{if(open)a.z-=.48;else a.s+=.48}
    cut.cut(a,0)
    const q=cut.cuts.at(-1)
    const width=k=>Math.hypot(k.lanes[0].dx,k.lanes[0].dz)
    advance();a.coil=.84;a.skid=.87;cut.cut(a,.02)
    assert.ok(width(cut.cuts.at(-1))>width(q))
    a.jump=.2;advance();cut.cut(a,.04)
    assert.equal(cut.cuts.length,2)
    a.jump=0;advance();cut.cut(a,.06)
    assert.notEqual(q.id,cut.cuts.at(-1).id)
    for(let i=0;i<400;i++){advance();cut.cut(a,.08+i*.02)}
    assert.ok(cut.cuts.length<=182)
    cut.clear()
    assert.equal(cut.cuts.length,0)
  }
})

test('snow pulse, dust fall and braking particles are bounded and deterministic',()=>{
  const trace=(reduce,hz)=>{
    const a=new Roam(null,false)
    Object.assign(a,{speed:19,skid:.89,terrain:'powder',side:4.3,sideLoad:12})
    const rime=new Rime(),paint={put(x,y,z,w,dye,alpha){
      assert.ok(Number.isFinite(x+y+z+w+alpha))
      assert.ok(w>0&&alpha>=0&&alpha<=1)
    }}
    rime.hit({kind:'land',timed:true,load:1},a,reduce)
    const burst=rime.particles.length
    const first=rime.particles[0]
    for(let n=0;n<hz*2;n++)rime.render(paint,a,1/hz,reduce,true)
    for(let n=0;n<hz*2;n++)rime.render(paint,a,1/hz,reduce,false)
    assert.equal(rime.particles.length,0)
    rime.hit({kind:'impact'},a,reduce)
    rime.hit({kind:'return'},a,reduce)
    assert.equal(rime.particles.length,0)
    return [burst,first.vx,first.lift]
  }
  const full=trace(false,60),low=trace(true,60)
  assert.ok(low[0]<full[0]*.3)
  assert.deepEqual(full,trace(false,30))
})

test('camera follows load without jolts when reduced motion is on',()=>{
  const boom=new Boom(),a=new Roam(null,false)
  Object.assign(a,{coil:1,speed:21,lean:1})
  for(let i=0;i<100;i++)boom.move(a,1/60,false)
  assert.ok(boom.dip>.25&&boom.kick<0&&boom.bank>0)
  boom.move(a,1/60,true)
  assert.deepEqual(boom,new Boom())
  for(const portrait of [false,true]){
    const lens=new T.PerspectiveCamera(61,portrait?.46:1.78,.07,800)
    const frame=new T.Group()
    for(let slope=-.59;slope<=.59;slope+=.03){
      lens.position.set(0,3,6)
      lens.lookAt(0,1+slope*10,-10)
      frame.rotation.x=slope
      frameRider(lens,frame,0,portrait)
      lens.updateMatrixWorld(true)
      const v=frame.localToWorld(new T.Vector3(.365,0,1.14)).project(lens)
      assert.ok(v.y>(portrait?-.541:-.685))
    }
  }
})

function mockMix(){
  const score=new Score(profile())
  const events=[]
  score.live=true;score.due=100;score.scene='ride';score.tracks=[]
  score.tone=(...args)=>events.push(['note',...args])
  score.breath=(...args)=>events.push(['noise',...args])
  return {score,events}
}
test('the audible landing cue fires once with the green ring on the actual approach',()=>{
  const {score,events}=mockMix()
  const a=new Roam(null,false)
  let approachAt=0
  a.speed=19
  for(let i=0;i<119;i++){
    const t=i/60
    for(let j=0;j<2;j++)a.step(1/120,{tuck:true,pump:t<.46||t>=1.633&&t<=1.94})
    if(!approachAt&&approach(a,true)>.17)approachAt=t
    for(const e of a.events.splice(0))score.hit(e.kind,e,t+.003)
    score.mixAt(a,t)
  }
  const hits=events.filter(e=>e[0]==='note'&&e[1]===72)
  assert.equal(hits.length,1);assert.ok(Math.abs(hits[0][2]-approachAt)<.01)
  assert.equal(a.arrival,'clean')
  assert.ok(events.some(e=>e[0]==='note'&&e[1]===88))
})

test('railway audio follows the train and no fireworks play in the reduced ending',()=>{
  for(const reduce of [true,false]){
    const {score,events}=mockMix()
    score.pref.reduce=reduce
    const a={phase:'festival',ending:0}
    for(let i=0;i<545;i++){
      a.ending=i/60;score.mixAt(a,i/60)
    }
    const hits=events.filter(e=>e[0]==='note'&&e[1]===36)
    if(reduce)assert.equal(hits.length,0)
    else assert.ok(hits.length>9)
    const train=events.filter(e=>e[0]==='note'&&e[1]===51.41)
    assert.ok(train.at(-1)[6]<0&&train[0][6]>0)
    const before=events.length
    score.pref.mute=true
    a.ending=5;score.mixAt(a,20)
    assert.equal(before,events.length)
  }
})

test('Spatial sounds follow the mill, both cable crossings and the turning props',()=>{
  for(const [level,at,panDir] of [[0,279,-1],[1,328,1],[1,837,-1],[2,1171,-1]]){
    const {score,events}=mockMix()
    const a={phase:'go',route:{level},s:0,x:0,speed:25,terrain:'pack'}
    score.mixAt(a,0)
    assert.equal(events.length,0)
    for(let i=1;i<=180;i++){
      a.s=at-33+66*i/180
      score.mixAt(a,i/60)
    }
    const notes=events.filter(e=>e[0]==='note')
    assert.ok(notes.length>=4)
    assert.ok(Math.sign(notes[0][6])===panDir)
    const pulses=notes.filter(e=>e[1]<59&&(level!==2||e[1]<45))
    assert.ok(pulses.at(-1)[1]<pulses[0][1])
    const n=events.length
    a.waiting=true
    score.mixAt(a,5.5)
    score.pref.mute=true;a.waiting=false
    score.mixAt(a,7.12)
    assert.equal(events.length,n)
  }
})

test('hoof impacts follow the animation clock, never a pause, rewind or mute',()=>{
  const {score,events}=mockMix()
  const a={phase:'go',route:{level:2},s:582,x:0,speed:22,elapsed:21.86,terrain:'ice'}
  score.mixAt(a,0)
  for(let i=1;i<=60;i++)score.mixAt(a,i/60)
  assert.equal(events.length,0)
  for(let i=1;i<=135;i++){
    a.elapsed+=1/60
    score.mixAt(a,i/60+1)
  }
  const bell=events.filter(e=>e[0]==='note'&&e[1]>86)
  assert.ok(bell.length>3&&bell.length<42)
  const hoof=events.filter(e=>e[0]==='note'&&e[1]<66)
  assert.ok(hoof.some(e=>e[6]<-.119)&&hoof.some(e=>e[6]>.119))
  const n=events.length
  a.elapsed-=5;score.mixAt(a,4.3)
  a.elapsed+=8;score.mixAt(a,5.7)
  assert.equal(events.length,n)
  score.pref.reduce=true
  for(let i=0;i<120;i++){a.elapsed+=1/60;score.mixAt(a,6+i/60)}
  assert.equal(events.length,n)
})
