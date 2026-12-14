// Only the skids beyond the line are cinematic. The race result, collected
// stamps, ghost, score and clock all stop at the actual crossing.
import {clamp,curve} from './route.mjs'
export const victoryTime=reduce=>reduce?1.35:2.65
export function coast(a,t,reduce=false){
  if(a.phase!=='done')return a
  const b=Object.create(a)
  const limit=1.26
  const u=clamp(t/limit,0,1),v=1-u
  const travel=a.speed*limit*(1-v*v*v)/3
  b.s=a.route.length+travel
  b.x=a.x+clamp(a.dx*.197,-.85,.85)*curve(u)
  b.dx=a.dx*v*v;b.speed=a.speed*v*v
  b.tuck=a.tuck*(1-curve(2*u));b.boost=a.boost*v*v
  b.lean=a.lean*v
  b.skid=Math.sin(Math.PI*u)
  b.celebrate=reduce?0:curve((t-.33)/1.42)
  b.wave=curve((t-.69)/.44)
  b.wiggle=reduce?0:Math.sin((t-.98)*8.3)
  b.reduced=reduce
  return b
}
