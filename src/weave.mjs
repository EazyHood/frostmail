// Snow keeps the path you drove. Each sealed letter turns its leg into
// a fast red trail. Crossing a line at an angle unfolds the paper wing.
import {curve,clamp,lerp} from './route.mjs'
import {stops,station,LIMIT,START,radius,gap,angle,wrap,boots,lake,ground,incline,boardAt,vents,Valley,trackDistance} from './valley.mjs'

export const SAVE_WORLD='valleypost.ink.v1'
export const TOTAL=station+1
export const REACH=26
const good=(n,m)=>Number.isFinite(n)&&n>=0&&n<=m
const location=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&radius(p.x,p.z)<LIMIT+1
const valid=i=>Number.isInteger(i)&&i>=0&&i<station
const fmt=p=>[Math.round(p.x*20),Math.round(p.z*20)]
const decode=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isSafeInteger)?{x:a[0]/20,z:a[1]/20}:null
const centre=a=>({x:a.x,z:a.z})
const cross=(u,v)=>u.x*v.z-u.z*v.x
const dot=(u,v)=>u.x*v.x+u.z*v.z
function split(a,b){
  return {x:b.x-a.x,z:b.z-a.z}
}
function simple(points){
  // Preserve the endpoints forever. Older, lower detail bends may be
  // decimated, never the recent section used by the crossing test.
  if(points.length<640)return points
  return points.filter((p,i)=>i%2===0||i>points.length-160)
}
function recent(arr,loc){
  if(!arr.length||gap(arr.at(-1),loc)>=2.22)arr.push(centre(loc))
  return simple(arr)
}
function checkpoint(s){
  if(!s||s.v!==1||!Array.isArray(s.legs)||s.legs.length>TOTAL)return []
  let prev=stops[station],seen=new Set(),out=[]
  for(let i=0;i<s.legs.length;i++){
    const d=s.legs[i]
    if(!d||seen.has(d.id)||!(i===station?d.id===station:valid(d.id))||!good(d.time,1e7)
       ||d.time<(out.at(-1)?.time||0)||!Array.isArray(d.path)||d.path.length<2||d.path.length>655)break
    const path=d.path.map(decode)
    if(!path.every(location)||gap(path[0],prev)>REACH+4||gap(path.at(-1),stops[d.id])>REACH+4)break
    seen.add(d.id);prev=stops[d.id]
    out.push({id:d.id,path,time:d.time})
  }
  return out
}
export function bag(data){
  const legs=checkpoint(data)
  const best=key=>good(data?.[key],1e7)&&data[key]>0?data[key]:null
  const stats={best:best('best'),guidedBest:best('guidedBest')}
  return {legs,stats}
}
export class Thread{
  constructor(){
    this.grid=new Map()
    this.index=0
  }
  insert(from,to,id=0){
    const vec=split(from,to),n=dot(vec,vec)
    if(n<.001)return
    const seq=this.index++
    const record={from,to,vec,n,id,seq}
    const x0=Math.floor((Math.min(from.x,to.x)-4.5)/16),x1=Math.floor((Math.max(from.x,to.x)+4.5)/16)
    const z0=Math.floor((Math.min(from.z,to.z)-4.5)/16),z1=Math.floor((Math.max(from.z,to.z)+4.5)/16)
    for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
      const key=i*100+j
      if(!this.grid.has(key))this.grid.set(key,[])
      this.grid.get(key).push(record)
    }
  }
  probe(p,before,ignore){
    const v=split(before,p),l2=dot(v,v)
    let slip=false,knot=false
    const bin=this.grid.get(Math.floor(p.x/16)*100+Math.floor(p.z/16))
    if(bin)for(const {seq,vec,n,from,id} of bin){
      if(seq>this.index-15&&id===ignore)continue
      const d=split(from,p),m=clamp(dot(d,vec)/n,0,1)
      if((d.x-vec.x*m)**2+(d.z-vec.z*m)**2<16)slip=true
      const w=cross(v,vec)
      if(l2<1e-10||w*w<l2*n*.22)continue
      const t=cross(split(before,from),vec)/w,h=cross(split(before,from),v)/w
      if(t>0&&t<=1&&h>=0&&h<=1)knot=true
    }
    return {slip,knot}
  }
}

export class Roam{
  constructor(data=null,guide=false,book=new Valley()){
    this.world=book
    const {legs,stats}=bag(data)
    this.legs=legs;this.stats=stats;this.last=legs.at(-1)?.id??station
    this.guide=guide;this.guided=guide||!!data?.guided
    this.active=new Set(legs.map(a=>a.id))
    this.found=new Set(data?.v===1&&Array.isArray(data.found)?data.found.filter(i=>Number.isInteger(i)&&i>=0&&i<boots.length):[])
    this.star=null
    this.s=good(data?.distance,1e8)?data.distance:0
    this.clock=good(data?.clock,1e7)?Math.max(data.clock,legs.at(-1)?.time||0):legs.at(-1)?.time||0
    this.knots=good(data?.knots,1e6)?Math.floor(data.knots):0
    this.bestGlide=good(data?.bestGlide,1e5)?data.bestGlide:0
    this.at=0;this.events=[]
    this.phase='go';this.ending=0;this.charge=1;this.lean=0;this.tuck=0
    this.boost=0;this.rest=0;this.flight=0;this.spin=0;this.skid=0;this.knock=0
    this.rewind=0;this.postWait=0;this.cooldown=0;this.actionWait=0
    this.goal=null;this.manualT=0;this.wrong=0
    this.route={title:['The Red Line','El hilo rojo'],length:0}
    this.vibe=0;this.moving=false;this.activeGoal=-1
    this.started=legs.length>0
    this.reset(true)
    if(data?.v===1&&Array.isArray(data.loc)&&data.legs?.length===legs.length&&
       location(decode(data.loc))&&Number.isFinite(data.yaw)&&book.clear(decode(data.loc).x,decode(data.loc).z,.08)&&
       Array.isArray(data.ink)&&data.ink.length<=650){
      const path=data.ink.map(decode)
      if(path.length&&path.every(location)&&gap(path[0],stops[this.last])<REACH+4&&gap(path.at(-1),decode(data.loc))<4){
        Object.assign(this,decode(data.loc));this.ink=path;this.yaw=wrap(data.yaw)
        this.y=ground(this.x,this.z)
        if(this.clock>0)this.started=true
      }
    }
    this.rebuild()
    this.select(this.available(data?.goal)?data.goal:this.nearest())
    if(this.completed)this.seek(data?.star)
    if(this.completed&&data?.curtain===true){this.phase='festival';this.record=!!data?.record}
  }
  get completed(){return this.active.size===TOTAL}
  get gilded(){return this.found.size===boots.length}
  get skyride(){return this.gilded&&this.completed&&this.phase==='go'}
  get destination(){return this.completed?boots[this.star]||null:stops[this.goal]||null}
  get canReach(){
    return this.completed&&!this.gilded&&this.destination&&this.distance<=19&&this.jump<12
  }
  get takeoff(){return this.skyride&&this.speed>=5.5&&this.jump<.01&&this.cooldown<=.01}
  seek(id){
    if(!this.completed)return false
    const list=boots.filter(b=>!this.found.has(b.id))
    const next=list.find(b=>b.id===id)??list.sort((p,q)=>gap(this,p)-gap(this,q))[0]
    this.star=next?.id??null
    this.path=next?this.world.path(this,next):[]
    this.routeTime=1.5;this.manualT=0
    return !!next
  }
  claim(id){
    if(this.found.has(id))return
    this.found.add(id)
    if(this.completed){
      if(this.guide){this.speed*=.46;this.power=false}
      this.seek()
    }
    this.emit('find',{id,crown:this.gilded})
  }
  get next(){return this.legs.length}
  get night(){return Math.min(1,(Math.min(station,this.next)+this.vibe)/station)}
  get waiting(){return this.speed<.41||this.phase!=='go'}
  get distance(){return this.destination?gap(this,this.destination):0}
  available(id){
    return this.next===station?id===station:valid(id)&&!this.active.has(id)
  }
  nearest(){
    const choices=stops.filter(h=>this.available(h.id))
    return choices.sort((a,b)=>gap(this,a)-gap(this,b))[0]?.id??null
  }
  get offering(){
    if(this.completed)return null
    const n=this.nearest()
    return n!=null&&gap(this,stops[n])<=REACH?n:null
  }
  reset(first=false){
    const p=this.legs.at(-1)?.path.at(-1)??START
    const forward=first?0:this.yaw
    const home=stops[this.last]
    this.x=p.x;this.z=p.z
    if(!this.world.clear(this.x,this.z,.25)){this.x=home.x;this.z=home.z+4.5}
    this.y=ground(this.x,this.z);this.yaw=forward;this.speed=this.side=this.vy=this.jump=0
    this.glider=0;this.hang=0;this.flight=0;this.flightLength=0;this.fold=0;this.brakeHold=0
    this.ink=[centre(this)];this.rewind=first?0:.7
    this.power=false;this.moving=false;this.path=[];this.routeTime=0;this.manualT=0
    this.onBoard=null;this.lastHit=0;this.ramp=0;this.markers=[]
    this.rebuild()
    if(!first){
      this.events.length=0;this.emit('return')
      if(this.destination)this.yaw=angle(this,this.destination)
    }
  }
  replay(){
    return new Roam({v:1,...this.stats,legs:[],found:[...this.found]},this.guide,this.world)
  }
  rebuild(){
    const trails=this.trails=new Thread()
    for(const [j,a] of [...this.legs.map(d=>d.path),this.ink].entries())
      for(let i=1;i<a.length;i++)trails.insert(a[i-1],a[i],j)
    this.revision=(this.revision||0)+1
  }
  snapshot(){
    return {v:1,...this.stats,curtain:this.phase==='festival',record:this.record===true,guided:this.guided,goal:this.goal,star:this.star,found:[...this.found],
      knots:this.knots,bestGlide:this.bestGlide,clock:this.clock,distance:this.s,
      loc:fmt(this),yaw:this.yaw,ink:this.ink.map(fmt),legs:this.legs.map(a=>({...a,path:a.path.map(fmt)}))}
  }
  emit(kind,values={}){this.events.push({kind,...values})}
  select(id){
    if(this.completed){this.goal=null;this.path=[];return}
    if(!this.available(id))return
    this.goal=id;this.path=[];this.routeTime=0;this.manualT=0;this.wrong=0
    this.path=this.world.path(this,stops[id]);this.routeTime=1.82
  }
  deliver(){
    const id=this.offering
    if(id===null||this.postWait>0)return false
    const dest=stops[id],frame=gap(this,dest)
    this.postWait=.86
    const path=this.ink.slice()
    path.push(centre(this))
    this.legs.push({id,path,time:this.clock})
    this.active.add(id);this.last=id;this.vibe=-1
    this.ink=[centre(this)]
    this.rebuild()
    this.speed*=.74
    this.emit('deliver',{place:id,perfect:frame<=10,air:this.jump>1.5,position:centre(this)})
    this.select(this.nearest())
    if(this.completed){
      const k=this.guided?'guidedBest':'best'
      this.record=!this.stats[k]||this.clock<this.stats[k]
      if(this.record)this.stats[k]=this.clock
      this.phase='festival';this.ending=0;this.speed=0;this.side=0;this.goal=null
      this.vy=this.jump=this.glider=this.flight=0;this.y=ground(this.x,this.z)
      this.seek()
      this.emit('finish',{record:this.record})
    }else this.charge=1
    return true
  }
  // Steering assist follows a collision-checked corridor, with full manual
  // override and a final braking zone. It will never sign a letter for you.
  pilot(dt){
    const dest=this.destination
    this.routeTime-=dt
    if((this.routeTime<=0||!this.path.length)&&gap(dest,this)>12){
      this.path=this.world.path(this,dest);this.routeTime=1.8
    }
    while(this.path.length>1&&gap(this,this.path[0])<Math.max(3.9,this.speed*.43))this.path.shift()
    const first=this.path[0]||dest
    let turn=wrap(angle(this,first)-this.yaw)
    const dog=this.path.length>1?Math.abs(wrap(angle(first,this.path[1])-angle(this,first))):0
    const near=gap(this,first),remaining=gap(this,dest)
    const corner=dog>.29&&near<27?clamp(7+near*.37,7,16):25
    const goal=clamp((remaining-9.2)*.99,0,22)
    const limit=Math.min(goal,corner,Math.max(0,24-Math.abs(turn)*17))
    const steer=clamp(turn*3.25-this.side*.028,-1,1)
    return {steer,limit}
  }
  lift(glide,kind){
    if(this.jump>.04||this.cooldown>.01||this.speed<3)return
    this.flightLength=glide?3.65:1.15
    this.glider=glide?1:0
    this.shortFlight=kind==='jump'&&this.z>155&&Math.abs(this.x)<7
    this.vy=(glide?11.1:5.27)+Math.min(2.65,this.speed*.087)
    if(this.shortFlight){this.vy*=.65;this.flightLength=2.4}
    this.jump=kind==='jump'&&this.ramp>.3?this.ramp:.115;this.y=ground(this.x,this.z)+this.jump;this.hang=0
    this.spin=this.lean*.88
    this.speed=Math.max(glide?21:10,this.speed+2.55)
    this.tripLength=0;this.cooldown=glide?3.95:.94
    this.emit(kind)
  }
  step(dt,u={}){
    if(this.phase==='festival'){
      this.ending+=dt;this.at+=dt;this.vibe=Math.min(0,this.vibe+dt*.53)
      this.wave=curve(this.ending*.85);this.wiggle=Math.sin(this.ending*8.8)
      return
    }
    this.at+=dt
    this.wave=0;this.wiggle=0
    if(!this.started&&(u.tuck||u.brake||u.steer||u.post||this.power))this.started=true
    if(this.started&&!this.completed)this.clock+=dt
    this.vibe=Math.min(0,this.vibe+dt*.46)
    for(const key of ['rewind','lastHit','knock','postWait','cooldown','rest','actionWait'])this[key]=Math.max(0,this[key]-dt)
    if(u.post&&this.actionWait<=0){
      if(this.canReach){this.claim(this.star);return}
      if(this.takeoff){this.lift(true,'soar');return}
      if(this.deliver())return
      this.emit('closer');this.actionWait=.68
    }
    const last=centre(this)
    let steer=clamp(u.steer||0,-1,1)
    this.manualT=steer?1.33:Math.max(0,this.manualT-dt)
    const assisted=this.guide&&!this.manualT&&this.destination!=null
    const thrust=!!(u.tuck||this.power)&&!u.brake
    const ice=lake(this.x,this.z)<1
    this.terrain=ice?'ice':trackDistance(this.x,this.z)<6?'pack':'powder'
    const onSnow=this.jump<.01
    const auto=assisted&&thrust&&(onSnow||this.distance<52)?this.pilot(dt):null
    if(auto){steer=auto.steer;if(!this.completed)this.guided=true}
    this.lean=lerp(this.lean,steer,1-Math.exp(-dt*8))
    this.tuck=lerp(this.tuck,thrust?1:0,dt*6)
    const edge=auto?2.1:ice?1.22:1.72
    const ang=steer*(this.speed<3?2.6:onSnow?edge*(1-.26*clamp(this.speed/29,0,1)):1.03)
    this.yaw=wrap(this.yaw+ang*dt)
    const forward=Math.sin(this.yaw),north=-Math.cos(this.yaw)
    const [gx,gz]=incline(this.x,this.z,.88)
    const slope=gx*forward+gz*north
    const speed=this.speed
    const vent=vents.some(d=>(d.by<0||this.active.has(d.by))&&gap(this,d)<7)
    const chargeIce=ice&&this.active.has(2)
    const gust=(this.active.has(0)&&gap(this,stops[0])<94)||(this.active.has(1)&&gap(this,stops[1])<54)
    const fast=this.slip||chargeIce||gust||this.glider
    const terminal=fast?33.6:this.terrain==='powder'?18.8:ice?25.5:23.5
    this.boost=lerp(this.boost,fast&&thrust?1:0,1-Math.exp(-dt*6))
    let axis=thrust?Math.max(0,1-(speed/terminal)**2)*(fast?13.6:10.8):0
    axis-=onSnow?9.2*slope+(ice?.37:this.terrain==='powder'?3.54:1.72)+.0045*speed*speed:1.2
    if(u.brake)axis-=onSnow?22:7
    if(auto)axis=clamp((auto.limit-speed)*4,-24,Math.max(5,axis))
    if(this.speed>.01||thrust)this.speed=clamp(speed+axis*dt,0,terminal+1.45)
    if(this.speed<.3&&!thrust)this.speed=0
    this.side=lerp(this.side,auto?0:-steer*this.speed*(ice?.39:.125),1-Math.exp(-dt*(ice?3.3:9.4)))
    this.skid=Math.min(1,Math.abs(this.side)*.15)
    this.x+=(forward*this.speed-north*this.side)*dt
    this.z+=(north*this.speed+forward*this.side)*dt
    const distance=radius(this.x,this.z)
    if(distance>LIMIT){
      this.x*=LIMIT/distance;this.z*=LIMIT/distance
      const toward=angle(this,{x:0,z:0})
      this.yaw=wrap(this.yaw+clamp(wrap(toward-this.yaw),-.089,.089))
      this.speed*=.98
      if(!this.knock){this.emit('edge');this.knock=.9}
    }
    for(const b of this.world.local(this.x,this.z)){
      const gapX=this.x-b.x,gapZ=this.z-b.z,d2=gapX*gapX+gapZ*gapZ
      if(d2>=b.r*b.r||this.jump>(b.kind==='rock'?1.42:b.kind==='pine'?10:17))continue
      const d=Math.sqrt(d2)||.001
      const vx=gapX/d,vz=gapZ/d
      this.x=b.x+vx*(b.r+.06);this.z=b.z+vz*(b.r+.06)
      const tangent=vx*north-vz*forward
      const into=forward*vx+north*vz
      if(into<0){
        if(!this.knock&&this.speed>4){this.emit('impact');this.knock=.46}
        this.speed*=auto?.64:clamp(1+into*.48,.45,.97)
        this.side=0
        this.yaw=wrap(this.yaw+(tangent>0?-1:1)*(.29-.67*into))
        this.routeTime=0
      }
    }
    const travel=gap(last,this)
    this.s+=travel
    const match=this.trails.probe(this,last,this.legs.length)
    this.slip=match.slip
    if(this.ink.length&&gap(this.ink.at(-1),this)>=2.22){
      this.trails.insert(this.ink.at(-1),this,this.legs.length)
      this.ink.push(centre(this))
      if(this.ink.length>=640){this.ink=simple(this.ink);this.rebuild()}
    }
    const under=ground(this.x,this.z)
    const board=boardAt(this.x,this.z)
    this.ramp=board?clamp((board.u+9)/9,0,1)*.98:0
    if(this.jump<.01&&!this.cooldown){
      if(auto&&this.completed&&this.distance<57){/* keep the retrieval zone clear */}
      else if(match.knot&&this.speed>5.5){
        this.knots++
        this.lift(true,'knot')
      }else if(vent&&this.speed>=5.5)this.lift(true,'vent')
      else if((!auto||this.distance>62)&&this.onBoard&&(!board||board.u>0)&&this.speed>6){
        this.lift(this.speed>14,'jump')
      }else if(u.hop&&this.speed>4.5)this.lift(false,'jump')
    }
    this.onBoard=board&&Math.abs(wrap(this.yaw-board.dir))<1.22&&board.u>-1.62
    if(this.jump>.01){
      this.tripLength+=travel
      this.hang+=dt
      this.vy-=(this.glider?(this.hang<1.23?10.7:3.25):11.25)*dt
      if(this.glider&&this.hang<3.25&&!this.shortFlight)this.vy=Math.max(this.vy,-3.8)
      if(this.shortFlight&&this.hang>1.15)this.vy-=8.7*dt
      if(u.brake)this.vy-=15*dt
      this.y+=this.vy*dt
      this.jump=this.y-under
      this.flight=clamp(this.hang/this.flightLength,0,1)
      if(this.jump<=.01){
        this.bestGlide=Math.max(this.bestGlide,this.tripLength)
        this.emit('land',{metres:this.tripLength,wing:this.glider})
        this.jump=0;this.flight=0;this.y=under;this.glider=0;this.rest=.25
      }
    }else this.y=under
    this.fold=lerp(this.fold,this.glider,1-Math.exp(-dt*8))
    for(const s of boots)if(!this.found.has(s.id)&&gap(this,s)<5.65&&this.jump<12){
      this.claim(s.id)
    }
    this.moving=this.speed>.7
  }
}
