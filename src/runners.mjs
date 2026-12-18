// The fall line uses metres, seconds and a right-handed local frame:
// forward = (sin yaw, -cos yaw), right = (cos yaw, sin yaw).
// Read forces at the fixed tick. Rendering consumes this state without
// feeding camera motion or frame time back into the sled.
import {clamp,lerp,ramp} from './route.mjs'
import {edging,straighten,resetCut} from './carving.mjs'
import {resetPress} from './press.mjs'

export const gravity=9.81
export const material={
  ice:    {rolling:.024,drag:.0030,brake:4.84,edge:3.22,cut:1.35,turn:1.34,power:24.4},
  pack:   {rolling:.075,drag:.0042,brake:7.68,edge:8.1,cut:2.91,turn:1.74,power:23.0},
  powder: {rolling:.180,drag:.0086,brake:9.08,edge:10.8,cut:3.42,turn:1.63,power:19.6},
  slush:  {rolling:.115,drag:.0065,brake:8.27,edge:7.4,cut:2.38,turn:1.61,power:21.5}
}
const follow=(x,target,hz,dt)=>lerp(x,target,1-Math.exp(-hz*dt))
const signedLimit=(n,max)=>clamp(n,-max,max)
const sq=n=>n*Math.abs(n)

// Slowly veering flow, narrow cross-valley gusts and a lighter eddy.
// All visible snow and fabric sample the same continuous field as the wing.
export function windAt(x,z,t,height=0,out={}){
  const phase=.016*x-.006*z-.46*t
  const ridge=.024*z+.009*x
  const wave=.47+.29*Math.sin(phase)+.15*Math.cos(ridge+t*.75)+.09*Math.sin(phase*3.14+ridge*.5)
  const surge=ramp(wave,.41,.94)
  const eddy=.86*Math.sin(phase*4.73)+.28*Math.sin(ridge*2.19-t*3.96)
  const speed=(2.25+4.77*surge+.57*eddy)*(.72+.28*ramp(height,0,6))
  const direction=.48*Math.sin(.2*t+.003*z)+.92*Math.sin(.006*x+.16*t)+.38*wave
  out.x=speed*Math.cos(direction)
  out.z=speed*Math.sin(direction)
  out.up=.33*eddy+surge*.79
  out.surge=surge
  return out
}

export function resetRig(a){
  resetPress(a);resetCut(a)
  a.breeze=windAt(0,0,0)
  Object.assign(a,{steering:0,turnRate:0,bodySpin:0,braking:0,axial:0,sideLoad:0,
    crosswind:0,tailwind:0,pressure:0,windUp:0,gust:0,drift:0,idleWind:0,
    support:1,pitch:0,edgeAngle:0,compression:0,bumpSpeed:0,headLag:0,headSpeed:0,
    seatRoll:0,seatRate:0,wingBank:0,wingRate:0,impact:0,contact:0,trim:0,
    lastSlope:null,trackPitch:0,trackRoll:0,loading:0,snowDrag:0,steerAxis:0})
}
export function atmosphere(a,t,x,z,heading,thermal=0){
  const w=windAt(x,z,t,a.jump,a.breeze)
  const s=Math.sin(heading),c=Math.cos(heading)
  a.crosswind=w.x*c+w.z*s
  a.tailwind=w.x*s-w.z*c
  a.windUp=w.up+thermal
  a.gust=w.surge
  a.pressure=Math.hypot(a.speed-a.tailwind,(a.side??a.dx??0)-a.crosswind)
}

// Store the previous compression velocity. A hard landing excites a
// critically bounded second-order response, it never teleports the camera.
function spring(a,key,rate,target,w,damp,limit,dt){
  const v=(a[rate]+dt*w*w*(target-a[key]))/(1+dt*(2*damp*w+dt*w*w))
  const x=a[key]+v*dt
  a[key]=signedLimit(x,limit)
  a[rate]=Math.abs(x)>limit&&x*v>0?0:v
}
export function touchDown(a,sink,slip=0){
  const pressure=clamp(Math.hypot(Math.max(0,sink),.31*slip)/12,0,1.4)
  const absorb=a.terrain==='powder'?.78:a.terrain==='ice'?1.08:.96
  a.impact=pressure
  a.contact=1
  a.bumpSpeed+=pressure*absorb*4.85
  a.headSpeed-=pressure*absorb*3.15
  a.seatRate+=signedLimit(slip*.064,1.8)
  return pressure
}
export function suspend(a,dt,tangent,bank,accel,sideLoad){
  const grounded=a.jump<=.01
  const moving=ramp(a.speed,0,9)
  const previous=a.lastSlope??tangent
  const curvature=grounded?signedLimit((tangent-previous)*a.speed/dt,16):0
  a.lastSlope=grounded?tangent:null
  a.axial=follow(a.axial,clamp(accel,-28,18),8.3,dt)
  a.sideLoad=follow(a.sideLoad,clamp(sideLoad,-28,28),10,dt)
  const n=grounded?clamp(Math.cos(tangent)+curvature/gravity,.07,2.78):0
  a.support=follow(a.support,n,18,dt)
  const rough=a.terrain==='powder'?1:a.terrain==='ice'?.14:.48
  const rumble=grounded?moving*rough*(.018*Math.sin(a.s*1.5)+.027*Math.sin(a.s*.54)+.008*Math.cos(a.s*3.4)):0
  const force=clamp((a.support-1)*.049,-.046,.104)+rumble
  spring(a,'compression','bumpSpeed',force,18.7,.54,.148,dt)
  spring(a,'headLag','headSpeed',a.axial*.003-.59*a.compression,14.3,.67,.165,dt)
  spring(a,'seatRoll','seatRate',-.0048*a.sideLoad+bank*.058,15.4,.68,.172,dt)
  const aim=clamp(-.41*a.lean+.021*a.crosswind-.016*(a.side||0),-.58,.58)
  spring(a,'wingBank','wingRate',aim,8.6,.71,.69,dt)
  a.trackPitch=follow(a.trackPitch,tangent,24,dt)
  a.trackRoll=follow(a.trackRoll,bank,20,dt)
  a.contact=Math.max(0,a.contact-dt*2.9)
  a.impact*=Math.exp(-7.1*dt)
  a.trim=follow(a.trim,grounded?0:clamp(Math.atan2(a.vy,Math.max(9,a.speed))*.6+.108-.24*a.braking,-.39,.42),8,dt)
}

// Resolve normal and tangential motion separately on each material.
// v and lateral are expressed in the new heading after rotating the basis.
// No energy is gained by turning an unpowered sled.
export function carve(a,dt,input,auto,slope,camber,fast){
  const {thrust,steer,brake}=input
  const snow=material[a.terrain],air=a.jump>.01
  const v=a.speed,slide=a.side
  edging(a,dt,steer,brake)
  a.steering=follow(a.steering,steer,auto?25:Math.abs(steer)>Math.abs(a.steering)?12:17,dt)
  a.braking=follow(a.braking,brake?1:0,brake?14:10,dt)
  const edge=1+.16*a.coil+.225*a.caught+.18*a.bite+.25*a.carved
  const bite=clamp(a.support,.62,1.15)
  const movingRate=auto?2.15:air?(a.glider?1.13:.72):snow.turn*(1+.17*a.braking)*bite
  const rate=lerp(2.73,movingRate*(1-.26*ramp(v,6,32)),ramp(v,2,6))
  a.turnRate=follow(a.turnRate,a.steering*rate,auto?29:air?8:15.6,dt)
  const dyaw=(a.turnRate+a.bodySpin)*dt,cs=Math.cos(dyaw),sn=Math.sin(dyaw)
  a.bodySpin*=Math.exp(-8.5*dt)
  let forward=v*cs+slide*sn
  let lateral=slide*cs-v*sn
  const normal=gravity/Math.sqrt(1+slope*slope+camber*camber)
  const airspeed=forward-a.tailwind
  const grip=auto?23:snow.edge*(1+.28*a.braking)*bite*edge
  const guiding=auto&&!a.course&&air
  const sideForce=air?(a.crosswind-lateral)*(a.glider?.62:.13)+a.turnRate*v*(a.glider?.76:.32)
      +(guiding?signedLimit(-lateral*3.8,13):0)
    :signedLimit(-lateral*grip,normal*(auto?4.3:snow.cut*edge)*bite)-normal*camber+.023*a.crosswind
  const push=fast?14.1:10.77
  const cruise=fast?35.4:snow.power
  let drive=thrust?push*Math.max(0,1-(v/cruise)**2):0
  if(air){
    drive=-(.0017+.0064*a.braking)*sq(airspeed)+.14*Math.max(0,-a.vy)
    if(a.glider)drive+=.22*Math.max(-4,-a.vy)-.51*Math.abs(a.wingBank)
  }else{
    const resist=snow.rolling*normal+snow.drag*forward*forward
    const aero=.00215*sq(airspeed)*(1-.3*a.tuck)
    drive-=normal*slope+resist+aero+snow.brake*a.braking*(1-.19*a.bite-.72*a.carved)+.85*a.coil
    // More snow piles against the outside blade as the slip angle grows.
    drive-=Math.abs(lateral)*(a.terrain==='powder'?.38:.085)
  }
  if(auto)drive=clamp((auto.limit-v)*4.1,-24,Math.max(5,drive))
  if(v<.01&&!thrust){forward=0;drive=0}
  forward=Math.max(0,forward+drive*dt)
  lateral+=sideForce*dt
  if(!air&&v<3)lateral*=Math.exp(-12*dt)
  if(a.carved>0)[forward,lateral]=straighten(forward,lateral,a.carved,dt)
  const slipLimit=(air?.62:.66)*forward
  a.side=signedLimit(lateral,slipLimit)
  a.speed=clamp(forward,0,40)
  if(a.speed<.03&&!thrust){a.speed=0;a.side=0}
  a.steerAxis=sideForce
  const slipAngle=Math.atan2(a.side,Math.max(3,a.speed))
  a.drift=follow(a.drift,slipAngle,14.8,dt)
  a.skid=follow(a.skid,air?0:clamp(Math.abs(slipAngle)*1.85+.83*a.braking,0,1.28)*ramp(v,.7,8),12,dt)
  const lean=auto?a.steering*.78:a.steering*.63+.37*signedLimit(sideForce/19,1)
  a.lean=follow(a.lean,lean,9.4,dt)
  a.loading=(a.speed-v)/dt
  return dyaw
}

// A folded sheet initially follows a ballistic arc. Airspeed, deployment,
// bank, brake input and local lift then determine the glide and sink rate.
export function wingStep(a,dt,brake){
  const w=a.glider?ramp(a.hang,.03,.54):0
  const trim=ramp(a.vy,6,-3)
  const headwind=clamp(a.speed-a.tailwind,0,34)
  const bank=Math.cos(a.wingBank)
  const loading=w*bank*(.27+.73*trim)*(1-.82*a.braking)
  const lift=Math.min(10.5,headwind*headwind*.0218)*loading
  const relative=a.vy-a.windUp
  const drag=(.006+.029*w)*sq(relative)
  const sink=(a.shortFlight?5.4:2.9)*ramp(a.hang,a.shortFlight?.64:2.52,a.shortFlight?1.52:4.91)
  const normal=lift+(.14+.87*loading)*a.windUp-drag-gravity-sink-(brake?4.26:0)
  const h=a.vy*dt+normal*(.5*dt*dt)
  a.vy=clamp(a.vy+normal*dt,-42,19)
  return h
}
