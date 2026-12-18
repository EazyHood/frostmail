// Last-run playback. Record changes to the controls on the simulation
// clock, never a screen capture. Nothing goes into the player's save or
// fastest-ghost slot. A missed gate takes real time to wind back but its
// two-second penalty must not create two seconds of film.
import {LanternRun} from './lamps.mjs'
import {clamp} from './route.mjs'
import {cancelPress} from './press.mjs'
import {resetCut} from './carving.mjs'

export const hz=120
const brake=1,pump=2,tuck=4,release=8,reset=16,dropJump=32
const pack=u=>(u.brake?brake:0)|(u.pump?pump:0)|(u.tuck?tuck:0)

// The grid, course splines and inventory data structures aren't part of
// the rewind buffer. The red trail is rebuilt from its exact vertices.
function checkpoint(r,index){
  const {course,sled,...state}=r
  const {course:road,world,trails,events,...body}=sled
  const data=structuredClone({state,body})
  return {index,data}
}
function restore(r,frame){
  const {body,state}=structuredClone(frame.data)
  Object.assign(r,state)
  for(const field of Object.keys(r.sled)){
    if(!Object.hasOwn(body,field)&&!['world','course','trails','events'].includes(field))delete r.sled[field]
  }
  Object.assign(r.sled,body)
  r.sled.events.length=0
  r.sled.rebuild()
  r.sled.revision=body.revision
}

export class RunTape{
  constructor(r){
    this.which=r.course.number
    this.guide=r.guide
    this.book=r.sled.world
    this.cuts=[];this.markers=[];this.keys=[]
    this.frames=0;this.pending=0;this.stride=hz*3
    this.done=false
  }
  interrupt(back=false){
    if(!this.done&&this.frames)this.pending|=release|(back?reset:0)
  }
  // The OS can cancel one finger while the other is still carving.
  // A canceled hold neither launches the sled nor releases the outside edge.
  cancelJump(){
    if(!this.done&&this.frames)this.pending|=dropJump
  }
  sample(u){
    if(this.done)return
    const stick=u.steer||0,buttons=pack(u),last=this.cuts.at(-1)
    if(!last||this.pending||buttons!==last.buttons||stick!==last.stick){
      this.cuts.push({frame:this.frames,buttons,stick,change:this.pending})
    }
    this.pending=0;this.frames++
  }
  after(r){
    if(this.done)return
    if(this.frames%this.stride===0){
      this.keys.push(checkpoint(r,this.frames))
      if(this.keys.length>=64){
        this.stride*=2
        this.keys=this.keys.filter(k=>k.index%this.stride===0)
      }
    }
    if(r.lit>this.markers.length){
      const gate=r.course.line[r.lit]
      this.markers.push({frame:this.frames,high:gate.high,number:r.lit})
    }
    this.done=r.state==='done'&&r.lit===r.course.lights
  }
}

export class Playback{
  constructor(tape){
    if(!tape?.done)throw Error('Finish the run first')
    this.tape=tape
    this.race=new LanternRun(tape.which,tape.guide,tape.book)
    this.race.start()
    this.race.sled.events.length=0
    this.origin=checkpoint(this.race,0)
    this.frame=0;this.cursor=0;this.balance=0
    this.input={};this.speed=1;this.playing=true;this.view=0
    this.total=tape.frames
  }
  get time(){return this.frame/hz}
  get duration(){return this.total/hz}
  advance(to,emit){
    const {race:r,input:u,tape:t}=this
    while(this.frame<to){
      while(this.cursor+1<t.cuts.length&&t.cuts[this.cursor+1].frame<=this.frame)this.cursor++
      const cut=t.cuts[this.cursor]
      if(cut.frame===this.frame&&cut.change){
        if(cut.change&reset)r.fail('reset')
        if(cut.change&(release|dropJump))cancelPress(r.sled)
        if((cut.change&release)&&r.sled.plant)resetCut(r.sled)
      }
      u.steer=cut.stick
      u.brake=!!(cut.buttons&brake);u.pump=!!(cut.buttons&pump);u.tuck=!!(cut.buttons&tuck)
      r.step(1/hz,u)
      this.frame++
      if(emit)for(let e of r.sled.events)emit(e,this.time,r.sled)
      r.sled.events.length=0
    }
    if(this.frame===this.total)this.playing=false
  }
  seek(tick,emit){
    const target=clamp(Math.round(tick)||0,0,this.total)
    const from=Math.max(0,target-hz)
    let nearest=this.origin
    for(const k of this.tape.keys)if(k.index<=from)nearest=k
    this.balance=0;this.frame=nearest.index
    restore(this.race,nearest)
    let lo=0,hi=this.tape.cuts.length
    while(lo+1<hi){
      const i=(lo+hi)>>1
      if(this.tape.cuts[i].frame<=this.frame)lo=i
      else hi=i
    }
    this.cursor=lo
    this.advance(from)
    this.advance(target,emit)
    return this.frame
  }
  update(dt,emit){
    if(!this.playing||!Number.isFinite(dt)||dt<=0)return 0
    this.balance+=dt*hz*this.speed
    const k=Math.floor(this.balance+1e-9)
    this.balance-=k
    const start=this.frame
    this.advance(Math.min(this.total,start+k),emit)
    return (this.frame-start)/hz
  }
}
