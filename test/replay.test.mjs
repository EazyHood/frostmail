import test from 'node:test'
import assert from 'node:assert/strict'
import {LanternRun} from '../src/lamps.mjs'
import {Logbook} from '../src/logbook.mjs'
import {RunTape,Playback,hz} from '../src/replay.mjs'
import {nextStar,controls} from '../src/screening.mjs'
import {cancelPress} from '../src/press.mjs'
import {resetCut} from '../src/carving.mjs'
import {approach} from '../src/press.mjs'
import {receipt} from '../src/nightshift.mjs'
import {copy} from '../src/ui.mjs'

function read(r){
  const {world,course,events,trails,...body}=r.sled
  const {sled,course:omit,...race}=r
  return structuredClone({race,body})
}
function record(i,interrupt=false){
  const r=new LanternRun(i,true),a=r.sled
  const disk=new Map()
  const b=new Logbook({setItem:(k,v)=>disk.set(k,v),getItem:k=>disk.get(k)})
  b.begin(r);r.start()
  const tape=new RunTape(r)
  const frames=new Map([[0,read(r)]])
  for(let k=0;k<75*hz&&!tape.done;k++){
    const u={tuck:true,steer:k%255<16?.010337:0,pump:r.cue==='hold'||approach(a,true)>.17}
    if(interrupt&&(k===134||k===807||k===1192)){
      if(k===807)r.fail('reset')
      tape.interrupt(k===807)
      cancelPress(a)
      if(a.plant)resetCut(a)
    }
    tape.sample(u)
    const sample=!r.finished
    r.step(1/hz,u)
    if(sample)b.sample(r)
    for(let e of a.events.splice(0)){
      if(e.kind==='glory'){
        b.commit(r);tape.interrupt()
        cancelPress(a)
        if(a.plant)resetCut(a)
      }
    }
    tape.after(r)
    if((k+1)%73===0||tape.done||[806,807,850,1193].includes(k))frames.set(k+1,read(r))
  }
  assert.ok(tape.done)
  assert.equal(tape.markers.length,r.course.lights)
  assert.equal(tape.markers.filter(o=>o.high).length,r.course.air.length)
  return {r,tape,frames,b,disk}
}
for(let i=0;i<3;i++){
  test('replay on course '+i+' keeps the original physics, ink, missed gates and finish intact',()=>{
    const {r,tape,frames,disk}=record(i,i===1)
    const original=read(r),saves=[...disk]
    const p=new Playback(tape)
    assert.equal(p.race.sled.world,r.sled.world)
    assert.notEqual(p.race.sled,r.sled)
    assert.equal(p.frame,0)
    for(const [tick,expected] of [...frames].reverse()){
      p.seek(tick)
      assert.deepEqual(read(p.race),expected)
    }
    assert.deepEqual(read(r),original)
    assert.deepEqual([...disk],saves)
    if(i===1)assert.ok(p.tape.frames>r.seconds*hz+hz*1.7)
    assert.equal(p.seek(-320),0)
    assert.equal(p.seek(1e9),tape.frames)
    assert.equal(p.playing,false)
    assert.equal(nextStar(p),tape.markers.find(o=>o.high).frame)
  })
}

test('mid-air freeze and slow, fast and regular playback have identical gate times',()=>{
  const {r,tape}=record(0)
  const film=new Playback(tape),expected=read(r)
  for(let rate of [.25,.5,1,2]){
    film.seek(0)
    film.speed=rate;film.playing=true
    const lights=[]
    while(film.playing)film.update(1/60,(e,t)=>{if(e.kind==='light')lights.push(t)})
    assert.deepEqual(lights,tape.markers.map(o=>o.frame/hz))
    assert.deepEqual(read(film.race),expected)
    const at=nextStar(film)
    film.seek(at);film.update(.3)
    assert.equal(film.frame,at)
  }
})

test('a finished run offers one replay and exactly one exit to the lantern map in both languages',()=>{
  const {r,b,tape}=record(2)
  for(let lang of ['es','en']){
    const c=copy(lang),p={lang},f=new Playback(tape)
    const body=receipt(c,p,r,b)
    assert.equal(body.split('data-act="lightMap"').length,2)
    assert.equal(body.split('data-act="watch"').length,2)
    const panel=controls(c,p,f)
    assert.equal(panel.split('class="leap"').length,4)
    assert.ok(!panel.includes('undefined'))
  }
  assert.throws(()=>new Playback(new RunTape(r)))
})

test('finish time in the player stays on the score, excluding the exit coast and adding penalties',async()=>{
  const {r,tape}=record(1,true)
  const {readout}=await import('../src/screening.mjs')
  const {timecode}=await import('../src/route.mjs')
  const p=new Playback(tape)
  const elements={}
  const doc={querySelector:key=>elements[key]??={setAttribute(){},style:{}}}
  const line=(frame,lang)=>{
    p.seek(frame)
    readout(doc,p,{lang})
    return elements['#arcs'].textContent
  }
  const mark=tape.markers.at(-1)
  assert.match(line(mark.frame-1,'es'),/^Arcos · 11\/12/)
  assert.equal(line(mark.frame,'en'),'Finish · '+timecode(r.time))
  assert.equal(line(tape.frames,'es'),'Meta · '+timecode(r.time))
  assert.notEqual(elements['#moment'].textContent,timecode(r.time))
})

test('A canceled jump stays canceled in continuous playback and after a seek',()=>{
  for(let i=0;i<3;i++){
    const r=new LanternRun(i,true),tape=new RunTape(r)
    r.start()
    let canceled=false
    for(let k=0;k<hz*70&&!tape.done;k++){
      if(!canceled&&r.cue==='release'){
        assert.ok(r.sled.windup>0)
        cancelPress(r.sled)
        tape.cancelJump()
        canceled=true
      }
      const u={tuck:true,pump:!canceled&&r.cue==='hold'}
      tape.sample(u);r.step(1/hz,u);r.sled.events.length=0;tape.after(r)
    }
    assert.ok(canceled&&tape.done)
    assert.equal(r.high,0)
    const p=new Playback(tape)
    p.advance(p.total)
    assert.deepEqual(read(p.race),read(r))
    p.seek(0);p.seek(p.total)
    assert.deepEqual(read(p.race),read(r))
  }
})
