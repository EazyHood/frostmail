import {atmosphere,resetRig,suspend,touchDown} from './runners.mjs'
import {clamp,lerp,ramp,curve,makeRoute,SURFACES,badge} from './route.mjs'

export const REACH=68
export class Ride {
  constructor(level=0,mode='standard') {
    this.route=makeRoute(level)
    this.mode=mode
    this.events=[]
    this.elapsed=0
    this.seconds=0
    this.penalty=0
    this.next=0
    this.chain=0
    this.combo=0
    this.longest=0
    this.charge=0
    this.picked=new Set()
    this.faults=0
    this.tries=0
    this.landings=0
    this.perfect=0
    this.sealed=0;this.held=false;this.prepared=0;this.readySound=false;this.waiting=false
    this.phase='ready'
    this.place(0)
    this.memory=[]
    this.save()
  }
  emit(kind,fields={}){this.events.push({kind,...fields})}
  place(s,x=0){
    resetRig(this)
    Object.assign(this,{s,x,speed:s?11.5:0,dx:0,jump:0,vy:0,hang:0,flair:0,lean:0,
      flight:0,spin:0,tuck:0,skid:0,rest:0,grace:s?1.95:0,boost:0,wind:0,steer:0,terrain:this.route.surface(s,x)})
  }
  snapshot(){
    return {picks:new Set(this.picked),landings:this.landings,perfect:this.perfect,
      charge:this.charge,longest:this.longest,s:this.s,combo:this.combo}
  }
  save(){this.memory=[];this.checkpoint=this.snapshot()}
  start(){
    if(this.phase==='ready'){
      this.phase='go';this.speed=this.s?11.5:8;this.emit('go')
    }
  }
  fail(reason,marker) {
    if(this.phase!=='go')return
    this.faults++;this.tries++
    this.prepared=0;this.readySound=false;this.waiting=false
    this.phase='recover'
    this.recovery=1.25
    this.penalty+=reason==='hit'?1.8:2.8
    this.reason=reason
    // Restore only the traversed part of the route. Delivered mail is
    // committed immediately. Pickups behind the restart remain collected.
    const q=this.checkpoint
    this.restartAt=Math.max(q.s===0?0:q.s+3,marker-67)
    this.returnX=clamp(this.route.hint(this.restartAt)*.72,-3.9,3.9)
    this.emit('impact',{reason,marker})
  }
  respawn(){
    let {restartAt:s,returnX:x}=this
    this.place(s,x)
    const q=this.memory.findLast(q=>q.s<=s)||this.checkpoint
    this.memory=this.memory.filter(item=>item.s<=q.s)
    this.charge=q.charge
    this.longest=q.longest
    this.perfect=q.perfect
    this.landings=q.landings
    this.chain=0;this.combo=q.combo
    this.picked=new Set(q.picks)
    this.phase='go'
    this.speed=s?11.5:8
    this.grace=2.25
    this.emit('reset',{s})
  }
  get time(){return this.seconds+this.penalty}
  get gate(){return this.route.letters[this.next]}
  get distance(){return this.gate?this.gate.s-this.s:Infinity}
  get inReach(){return this.distance<=REACH&&this.phase==='go'}
  get sweetSpot(){return this.inReach&&this.distance>=15&&this.distance<=32}
  get assistance(){return this.mode==='guided'||this.tries>=3}
  get stars(){return badge(this.route,this.time)}
  get points(){return Math.max(0,Math.round(this.next*500+this.picked.size*40+this.combo*12+this.perfect*120+this.sealed*180+this.landings*90+Math.max(0,this.route.medals[2]-this.time)*12))}
  get mu(){return SURFACES[this.terrain].mu}
  step(dt,input={}){
    if(this.phase==='done'||this.phase==='ready')return
    const press=!!input.post&&!this.held
    this.held=!!input.post
    this.elapsed+=dt
    if(this.phase==='recover'){
      this.recovery-=dt
      if(this.recovery<=0)this.respawn()
      return
    }
    if(this.inReach&&!this.readySound){this.readySound=true;this.emit('available')}
    if(press&&!this.prepared&&this.gate){
      if(this.inReach){this.prepared=this.sweetSpot?2:1;this.emit('seal',{exact:this.prepared===2})}
      else this.emit('early')
    }
    // A guide can hold the line and wait for a tap, but it never posts mail.
    const newWait=this.assistance&&!this.prepared&&this.distance<13.5
    if(newWait){
      this.seconds+=dt
      if(!this.waiting)this.emit('waiting')
      this.waiting=true
      return
    }
    this.waiting=false
    const r=this.route
    const before=this.s
    const x0=this.x
    const speed0=this.speed
    const surface=r.surface(this.s,this.x)
    if(this.terrain!==surface)this.emit('surface',{surface})
    this.terrain=surface
    if(this.s-(this.memory.at(-1)?.s??this.checkpoint.s)>=2.)this.memory.push(this.snapshot())
    this.seconds+=dt
    const mat=SURFACES[surface]
    const air=this.jump>0
    const brake=!!input.brake&&!air
    atmosphere(this,this.seconds,this.x+this.route.center(this.s),-this.s,0)
    this.braking=lerp(this.braking,brake?1:0,1-Math.exp(-dt*12))
    let target=clamp(input.steer||0,-1,1)
    const gate=this.gate
    const near=gate&&gate.s-this.s<92
    if(this.assistance){
      const look=Math.min(25,this.speed*.7+6)
      const at=near&&gate.s-this.s<70?gate.x:r.hint(this.s+look)
      const guide=clamp(.48*(at-this.x)-this.dx*(surface==='ice'?.27:.17),-1,1)
      const amount=this.tries>=3?.89:(near?.8:.53)
      target=lerp(target,guide,amount*(1-.31*Math.abs(target)))
    }
    this.steer=lerp(this.steer,target,1-Math.exp(-dt*13))
    const boosting=!brake&&input.tuck&&this.charge>0
    this.boost=lerp(this.boost,boosting?1:0,1-Math.exp(-dt*6))
    this.tuck=lerp(this.tuck,input.tuck&&!brake?1:0,1-Math.exp(-dt*5))
    if(boosting)this.charge=Math.max(0,this.charge-dt*.193)
    this.grace=Math.max(0,this.grace-dt)
    const speed=this.speed
    const m=surface==='ice'?1.2:1.
    let aimSpeed=(11.8+.09*speed)*this.steer
    const grip=mat.slide*(brake?1.95:1)
    const toward=clamp((aimSpeed-this.dx)*grip,-28*mat.grip,28*mat.grip)
    const radius=Math.abs(this.x)
    const boundary=radius>r.width+.12?-Math.sign(this.x)*(radius-r.width)*23:0
    const curveForce=-speed*speed*(r.center(before-1)+r.center(before+1)-2*r.center(before))
    const pastSlide=this.dx
    this.dx+=dt*(air?(aimSpeed-this.dx)*.65+.21*this.crosswind:toward-r.bank(before)*7+curveForce*.66+boundary+.027*this.crosswind)
    this.dx=clamp(this.dx,-14,14)
    this.x+=this.dx*dt
    if(Math.abs(this.x)>r.width+1.06){
      this.x=Math.sign(this.x)*(r.width+1.06);this.dx*=-.16
    }
    const angle=Math.atan(r.slopeAt(before,this.x))
    const downhill=(Math.sin(angle)-mat.mu*Math.cos(angle))*9.81
    const pace=7.9+.85*r.pace
    const drag=.0255*speed*speed*(1-.15*this.tuck)+Math.abs(this.dx)*.135*m
    const net=(air?.22:pace+downhill-drag-(brake?mat.brake:0)+this.boost*7.4)+.046*this.tailwind
    this.speed=clamp(speed+dt*net,7.25,32.4)
    this.s=Math.min(r.length,this.s+(this.speed+speed0)*.5*dt)
    this.drift=Math.atan2(this.dx-this.steer*8,Math.max(this.speed,7))
    this.steering=this.steer
    suspend(this,dt,-angle,r.bank(before),net,(this.dx-pastSlide)/dt)
    const desired=clamp(.61*this.steer+.59*this.dx/12,-1,1)
    this.lean=lerp(this.lean,desired,1-Math.exp(-dt*8))
    this.skid=lerp(this.skid,air?0:clamp(Math.abs(this.steer-this.dx*.09)*mat.grip+.85*(+brake)+(surface==='powder'?.55:.14),0,1.2),1-Math.exp(-dt*8))
    if(air){
      this.jump+=this.vy*dt-6.4*dt*dt
      this.vy-=12.8*dt;this.hang+=dt
      this.flight=clamp(this.hang/this.airtime,0,1)
      this.spin=lerp(this.spin,this.steer,1-Math.exp(-dt*4.25))
      this.flair=Math.max(this.flair,Math.abs(this.spin))
      if(this.jump<=0){
        const load=touchDown(this,-this.vy,this.dx)
        this.jump=0;this.vy=0;this.landings++
        this.charge=Math.min(1,this.charge+.13+.07*this.flair)
        this.rest=.25;this.emit('land',{hang:this.hang,flair:this.flair,surface,load})
        this.flight=0;this.hang=0;this.spin=0;this.flair=0
      }
    }else{
      this.rest=Math.max(0,this.rest-dt)
      for(const k of r.kickers){
        if(before<k.s&&this.s>=k.s&&Math.abs(k.x-this.x)<k.w){
          this.jump=r.rise(k.s,this.x,k)
          this.vy=4.45+this.speed*.096
          this.airtime=(this.vy+Math.sqrt(this.vy**2+25.6*this.jump))/12.8
          this.hang=0;this.flight=0
          this.emit('lift',{id:k.id});break
        }
      }
    }
    const crossingX=o=>lerp(x0,this.x,clamp((o.s-before)/Math.max(1e-6,this.s-before),0,1))
    for(const o of r.rocks){
      if(o.s>before&&o.s<=this.s&&Math.abs(crossingX(o)-o.x)<o.radius&&this.grace<=0){
        if(this.jump>1.02&&o.type==='rock')continue
        if(this.assistance){
          this.speed=Math.max(8,this.speed*.69);this.dx+=(this.x>=o.x?1:-1)*5
          this.penalty+=.8;this.grace=1.3;this.emit('graze');continue
        }
        this.fail('hit',o.s);return
      }
    }
    for(const p of r.stamps){
      if(p.s<=before||p.s>this.s||this.picked.has(p.id))continue
      if(Math.abs(crossingX(p)-p.x)<1.82&&Math.abs(p.h-this.jump)<2.3){
        this.picked.add(p.id);this.chain++
        this.longest=Math.max(this.longest,this.chain)
        this.combo+=Math.min(8,this.chain)
        this.charge=Math.min(1,this.charge+.115)
        this.emit('stamp',{id:p.id,chain:this.chain,x:p.x,s:p.s})
      }else this.chain=0
    }
    if(gate&&before<gate.s&&this.s>=gate.s){
      const miss=Math.abs(crossingX(gate)-gate.x)
      if(miss>gate.w){this.fail('skip',gate.s);return}
      if(!this.prepared){this.fail('late',gate.s);return}
      const exact=this.prepared===2
      this.sealed+=+exact
      this.prepared=0;this.readySound=false
      const bullseye=miss<.87
      this.next++;this.tries=0;this.perfect+=+bullseye
      this.charge=Math.min(1,this.charge+(bullseye?.35:.2)+(exact?.12:0))
      this.save()
      this.emit('post',{gate,bullseye,exact})
    }
    if(this.s>=r.length){
      if(this.gate)throw Error('Unserved checkpoint')
      this.phase='done';this.emit('finish',{time:this.time,score:this.points})
    }
  }
}
