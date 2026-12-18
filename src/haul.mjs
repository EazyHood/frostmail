// Shared centreline for the two high passes and the open valley.
import {clamp,lerp} from './route.mjs'
export function carrier(a,b,u,side){
  const dx=b.x-a.x,dz=b.z-a.z
  const len=Math.hypot(dx,dz),sag=len*.046
  const q=(2*u-1),dy=b.top-a.top+q*4*sag
  const yaw=Math.atan2(-dz,dx)
  return {
    x:lerp(a.x,b.x,u)-dz*2.96*side/len,
    z:lerp(a.z,b.z,u)+dx*2.96*side/len,
    y:lerp(a.top,b.top,u)-sag*(1-q*q),
    pitch:Math.atan2(dy,len),yaw,
  }
}
export function passage(x){
  const t=x-Math.floor(x)
  const u=clamp((t<.5?t:1-t)*2.35-.082,0,1)
  // A wide linear-speed section flanked by eased deceleration.
  const d=.16,m=1/(1-d)
  const a=Math.min(u,1-u)
  const b=a<d?m*a*a/(2*d):m*(a-d*.5)
  return u<.5?b:1-b
}
// Each approach has its own pair of boarding doors. At a bend the
// two lines meet at different angles and with independent cycle times.
// A stop 5 m short of the tower keeps both carriages outside the joint.
export const setback=5.02
export function trolley(a,b,u,side){
  const end=setback/Math.hypot(a.x-b.x,a.z-b.z)
  return carrier(a,b,lerp(end,1-end,u),side)
}
