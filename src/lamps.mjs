import {angle,crossTrack,gap,ground,stops,wrap} from './valley.mjs'
import {assist,courses,gatePass,nearSide,plough} from './circuit.mjs'
import {clamp} from './route.mjs'
import {Roam} from './weave.mjs'
import {resetRig} from './runners.mjs'

export class LanternRun{
  constructor(which,guide=false,book){
    this.course=courses[which]
    this.guide=guide
    const a=this.sled=new Roam(null,false,book||plough(this.course))
    a.course=this.course
    a.active=new Set(stops.map(b=>b.id))
    a.goal=null;a.path=[];a.airClock=0
    this.seconds=0;this.penalty=0;this.misses=0;this.manual=0
    this.lit=0;this.stars=0;this.high=0;this.clean=0
    this.splits=[];this.bonus=[];this.fuel=.56
    this.state='ready';this.delay=0;this.off=0
    this.back(false)
  }
  get target(){return this.course.line[this.lit+1]}
  get time(){return Math.round(this.seconds*1000)*.001+this.penalty}
  get left(){return this.target?gap(this.target,this.sled):0}
  get bearing(){return this.target?wrap(angle(this.sled,this.target)-this.sled.yaw):0}
  get cue(){
    const a=this.sled,p=this.target
    if(this.state!=='running'||!p?.high||a.jump>0||a.lock>0)return ''
    const time=Math.max(0,-nearSide(p,a))/Math.max(a.speed,8)
    if(time>1.68)return ''
    return time<.773&&time>.12?'release':time>.12?'hold':''
  }
  get mode(){return this.guide?'guided':'standard'}
  get finished(){return this.state==='done'||this.state==='coast'}
  start(){
    if(this.state!=='ready')return
    this.state='running';this.sled.speed=10.5;this.sled.railClock=0
    this.sled.emit('go')
  }
  back(signal=true){
    const a=this.sled,point=this.course.line[this.lit]
    const heading=point.out
    // Restart just beyond the last successful lantern. A miss cannot give
    // credit for an extra arch, airborne star or clean landing.
    const d=this.lit?1.15:0
    const x=point.x+d*Math.sin(heading),z=point.z-d*Math.cos(heading)
    resetRig(a)
    Object.assign(a,{x,z,y:ground(x,z),yaw:heading,side:0,speed:signal?11:0,
      vy:0,jump:0,hang:0,flight:0,flightLength:0,glider:0,fold:0,spin:0,
      power:false,moving:false,onBoard:null,shortFlight:false,tripLength:0,
      ramp:0,rest:0,cooldown:0,knock:0,boost:0,tuck:0,skid:0,lean:0,rewind:0,
      ink:[{x,z}],wave:0,wiggle:0})
    a.rebuild()
    this.off=0;this.manual=0
    if(signal)a.emit('return')
  }
  fail(reason){
    if(this.state!=='running')return
    this.state='rewind';this.delay=.58;this.misses++
    this.penalty+=2
    this.sled.emit('miss',{reason})
  }
  cross(result){
    const a=this.sled,target=this.target
    this.lit++
    if(result.high)this.high++
    this.bonus.push(result.high)
    this.splits.push(this.time)
    const centre=Math.abs(result.offset)<target.w*.36
    this.fuel=Math.min(1,this.fuel+(result.high?.34:centre?.19:.114))
    a.emit('light',{i:this.lit,centre,high:result.high,missedAir:target.high&&!result.high})
    if(this.lit!==this.course.lights)return
    this.stars=1+Number(this.time<=this.course.par)+Number(this.high===this.course.air.length&&this.clean>=1)
    this.state='coast';this.delay=1.43
    a.emit('glory',{stars:this.stars})
  }
  aim(input,dt){
    const a=this.sled
    const steer=clamp(input.steer||0,-1,1)
    const pushing=!!input.tuck&&!input.brake&&this.fuel>0
    if(pushing)this.fuel=Math.max(0,this.fuel-dt*.139)
    if(Math.abs(steer)>.11)this.manual=.32
    else this.manual=Math.max(0,this.manual-dt)
    let line
    const brake=!!input.brake
    if(this.guide&&!this.manual&&!brake){
      line=assist(this.course,this.target,a)
      if(!pushing)line.limit=Math.min(17.6,line.limit)
    }
    return {steer,tuck:!brake&&(pushing||a.speed<17.6),fast:pushing,brake,line,pump:!!input.pump}
  }
  step(dt,input={}){
    const a=this.sled
    if(this.state==='ready'||this.state==='done')return
    this.sled.railClock+=dt
    if(this.state==='coast'){
      this.delay-=dt
      a.step(dt,{brake:true})
      a.wave=clamp((1.21-this.delay)*2,0,1);a.wiggle=Math.sin(a.at*9.1)
      if(this.delay<=0){this.state='done';a.speed=0;a.side=0}
      return
    }
    if(this.state==='rewind'){
      this.delay-=dt
      if(this.delay<=0){this.back();this.state='running'}
      return
    }
    this.seconds+=dt
    const before={x:a.x,y:a.y,z:a.z}
    const index=a.events.length
    a.step(dt,this.aim(input,dt))
    for(let i=index;i<a.events.length;i++){
      const e=a.events[i]
      if(e.kind==='land'&&e.timed&&e.manual){
        this.clean++;this.fuel=Math.min(1,this.fuel+.146)
      }
      if(e.kind==='impact'&&e.force>.37||e.kind==='edge'){this.fail('hit');return}
    }
    const p=this.target,hit=gatePass(p,before,a)
    if(hit){
      if(hit.clear)this.cross(hit)
      else this.fail('gate')
      return
    }
    // A broad valley allows wide lines. Going back up the course or far
    // off the lane eventually returns the rider to a known clear mark.
    const deviation=crossTrack(this.course.paths[this.lit],a.x,a.z)
    const away=deviation>21||Math.abs(this.bearing)>2.21&&a.speed>2||nearSide(p,a)>0
    this.off=away?this.off+dt:0
    if(this.off>.84||deviation>38)this.fail('lost')
  }
}