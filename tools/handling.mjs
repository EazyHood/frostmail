import {Roam} from '../src/weave.mjs'
import {atmosphere,carve,resetRig,suspend,windAt,wingStep} from '../src/runners.mjs'
import {Valley,ground,angle,stops,gap,wrap} from '../src/valley.mjs'
import {clamp} from '../src/route.mjs'
export const step=1/120

export function brakeTest(terrain,velocity=20,dt=step,delay=0){
  const body={speed:velocity,side:0,jump:0,lean:0,tuck:0,skid:0,s:0,terrain}
  resetRig(body)
  let time=0,last=velocity,peak=0
  while(body.speed>0&&time<60){
    carve(body,dt,{thrust:false,steer:0,brake:time>=delay},false,0,0,false)
    body.s+=.5*(last+body.speed)*dt
    peak=Math.max(peak,(last-body.speed)/dt)
    last=body.speed
    time+=dt
  }
  return {distance:body.s,time,peak}
}

export function yawTest(terrain,dt=step){
  const body={speed:18,side:0,jump:0,lean:0,tuck:0,skid:0,s:0,terrain}
  resetRig(body)
  let maxSlide=0,maxRate=0,after=0,angle=0
  for(let t=0;t<Math.round(2/dt);t++){
    const dtYaw=carve(body,dt,{thrust:true,steer:t<Math.round(.7/dt)?1:0,brake:false},false,0,0,false)
    angle+=dtYaw
    body.s+=body.speed*dt
    maxSlide=Math.max(maxSlide,-body.side)
    maxRate=Math.max(maxRate,body.turnRate)
    if(t*dt>=1.15&&t*dt<1.15+dt)after=Math.abs(body.side)
  }
  return {maxSlide,maxRate,after,angle}
}
export function glideTest(breeze=0,brake=false,dt=step,wing=1,headwind=0){
  const a={terrain:'pack',jump:.65,speed:23,side:0,lean:0,skid:0,tuck:0,s:0,vy:8,hang:0,glider:wing}
  resetRig(a)
  let peak=0,drift=0
  a.crosswind=breeze;a.tailwind=-headwind
  for(let t=0;t<dt**-1*12&&a.jump>0;t++){
    const stop=brake&&a.hang>.22
    carve(a,dt,{thrust:false,steer:0,brake:stop},false,0,0,false)
    a.hang+=dt;a.jump+=wingStep(a,dt,stop)
    a.s+=dt*a.speed;drift+=dt*a.side
    peak=Math.max(peak,a.jump)
    suspend(a,dt,0,0,a.loading,a.steerAxis)
  }
  return {hang:a.hang,metres:a.s,peak,drift,sink:-a.vy}
}
// Tap the left and right arrows at a human input rate, with no steering
// assist. A test driver can see only the next compass bearing and speed.
export function lap(mode=0,book=new Valley(),rate=6,order=null){
  const r=new Roam(null,!!mode,book)
  let command={},hits=0,maxAir=0,maxSkid=0,fast=0,posted=0
  const landings=[],legTimes=[]
  if(order)r.select(order[0])
  for(let t=0;t<300*120&&!r.completed;t++){
    if(t%Math.round(120/rate)===0){
      const stop=stops[r.goal]
      const diff=wrap(angle(r,stop)-r.yaw)
      const lead=diff-r.turnRate*.112-r.drift*.33
      const steer=mode||Math.abs(lead)<.13?0:Math.sign(lead)
      command={tuck:mode||Math.abs(diff)<1.09||r.speed<4,brake:!mode&&Math.abs(diff)>1.62&&r.speed>5,steer,post:r.offering!==null&&gap(r,stops[r.offering])<18}
    }
    r.step(step,command);command.post=false
    maxAir=Math.max(maxAir,r.jump)
    maxSkid=Math.max(maxSkid,Math.abs(r.side))
    fast=Math.max(fast,r.speed*3.6)
    for(let e of r.events.splice(0)){
      if(e.kind==='land')landings.push([e.metres,e.sink,e.load])
      if(e.kind==='impact')hits++
      if(e.kind==='deliver'){
        posted++
        legTimes.push([e.place,r.clock])
        if(order&&posted<order.length)r.select(order[posted])
      }
    }
  }
  return {delivered:r.next,seconds:r.clock,metres:r.s,hits,fast,maxSkid,maxAir,knots:r.knots,legTimes,landings}
}
if(process.argv[1]?.endsWith('handling.mjs')){
 const report=(k,t)=>console.log(k,JSON.stringify(t,(key,v)=>typeof v==='number'?+v.toFixed(3):v))
 for(let surface of ['ice','pack','powder']){
   report(surface,{braking:brakeTest(surface),turn:yawTest(surface)})
 }
 for(let args of [[0],[5],[-5],[0,true],[0,false,step,0],[0,false,step,1,4]])report('Glide '+args,glideTest(...args))
 for(let mode of [1,0])report(mode?'Guided':'Free',lap(mode))
}
