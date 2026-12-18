// A shared drive for the gristmill. The ridge route and first post
// pass outside the tips. A pilot cutting close can slip between sails.
import {clamp,lerp} from './route.mjs'
import {ground,axle} from './valley.mjs'
export {axle}
const sin=Math.sin(axle.yaw),cos=Math.cos(axle.yaw),TAU=Math.PI*2
export function rollMill(a,dt){
  const on=a.active.has(0),t=a.airClock
  const target=on?.762+.103*Math.sin(t*.97)+.052*Math.sin(t*.31):.025*Math.cos(t*.77)
  a.wheelRate=lerp(a.wheelRate,target,1-Math.exp(-dt*(on?1.62:3.3)))
  a.wheel=(a.wheel+a.wheelRate*dt)%TAU
}

// Hub, spar and twisted sail, in the plane of a rotor. At 120 Hz the
// blades advance at most 7 cm per step, below the smallest probe radius.
export function insideSail(x,y,angle,pad=.67){
  const d=x*x+y*y
  if(d>(9.56+pad)**2)return false
  if(d<(.93+pad)**2)return true
  const u=Math.cos(angle),v=Math.sin(angle)
  let along=-v*x+u*y,cross=u*x+v*y
  for(let j=0;j<4;j++){
    if(along>0&&along<9.27+pad){
      const t=clamp((along-2.26)/6.91,0,1)
      const edge=.026-.35*t
      if(Math.abs(cross-edge)<.15+pad||
        along>2.26-pad&&cross>edge-pad&&cross<edge+1.529+.73*t+pad)return true
    }
    const z=along;along=-cross;cross=z
  }
  return false
}

export function brushSail(a,previous){
  const mill=a.world.towns[0],dx=a.x-mill.x,dz=a.z-mill.z
  if(dx*dx+dz*dz>15**2)return
  const depth=dx*sin+dz*cos-axle.z
  if(Math.abs(depth)>1.03)return
  const x=dx*cos-dz*sin
  const y=a.y+1.03-ground(mill.x,mill.z)+.12-axle.h
  if(!insideSail(x,y,a.wheel))return
  const sign=(previous.x-mill.x)*sin+(previous.z-mill.z)*cos>axle.z?1:-1
  const shift=sign*1.044-depth
  a.x+=sin*shift;a.z+=cos*shift
  // Resolve the velocity against the mill face. Transfer only a
  // fraction of the motion of the fabric, and let the sled slide out.
  const fw=Math.sin(a.yaw),rt=Math.cos(a.yaw)
  const vx=fw*a.speed+rt*a.side,vz=-rt*a.speed+fw*a.side
  const closing=Math.max(0,-sign*(vx*sin+vz*cos))
  const push=sign*(1.09*closing+.48)
  const fabric=clamp(-a.wheelRate*y*.147,-1.1,1.1)
  const wx=vx+push*sin+fabric*cos,wz=vz+push*cos-fabric*sin
  a.speed=clamp(fw*wx-rt*wz,0,a.speed+.33)
  a.side=clamp(rt*wx+fw*wz,-9,9)
  if(a.knock)return
  const force=clamp((closing+Math.abs(a.wheelRate*x)*.61)/17,.15,1)
  a.vy=clamp(.67*a.vy+a.wheelRate*x*.163,-13,9)
  a.headSpeed-=2.8*force;a.bodySpin+=clamp(fabric,-.71,.71)
  a.knock=.37;a.routeTime=0
  a.emit('impact',{material:'mill',force})
}
