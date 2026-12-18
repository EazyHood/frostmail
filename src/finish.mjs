// Only the skids beyond the line are cinematic. The race result, collected
// stamps, ghost, score and clock all stop at the actual crossing.
import {clamp,curve} from './route.mjs'
export const victoryTime=reduce=>reduce?1.35:2.65
export function coast(a,t,reduce=false){
  if(a.phase!=='done')return a
  t=Math.max(0,t)
  const b=Object.create(a)
  // A player can release the jump right on the timing beam. Keep the
  // incoming trajectory and start the snow brake at the instant of contact.
  const sink=Math.sqrt(a.vy*a.vy+25.6*a.jump)
  const land=a.jump>0?(a.vy+sink)/12.8:0
  const age=Math.max(0,t-land)
  const limit=1.26-land*(reduce?.94:.51)
  const u=clamp(age/Math.max(.24,limit),0,1),v=1-u
  const travel=a.speed*(Math.min(land,t)+limit*(1-v*v*v)/3)
  b.s=a.route.length+travel
  b.speed=a.speed*v*v
  b.jump=Math.max(0,a.jump+a.vy*t-6.4*t*t)
  b.vy=t<land?a.vy-12.8*t:0
  b.flight=t<land?clamp((a.hang+t)/a.airtime,0,1):0
  const load=land?Math.min(.16,.021*sink)*Math.sin(19*age)*Math.exp(-9*age):0
  const decay=Math.exp(-7.2*t)
  b.compression=a.compression*decay+load
  b.headLag=a.headLag*decay-.65*load
  b.bumpSpeed=a.bumpSpeed*decay;b.seatRoll=a.seatRoll*decay
  b.impact=a.impact*decay+Math.max(0,5*load)
  b.contact=land?Math.exp(-9*age):a.contact*decay
  b.coil=a.coil*decay;b.extension=a.extension*decay
  b.bite=a.bite*decay;b.carved=a.carved*decay;b.edgeReady=false
  b.steering=a.steering*decay;b.drift=a.drift*decay
  b.braking=a.braking*decay
  // Integrate the same lateral speed used by the rig. Limit the slide
  // to 85 cm beyond the physical bounds, leaving room for both runners.
  const slide=Math.min(.64,2.55/Math.max(.001,Math.abs(a.dx)))
  const lateral=clamp(1-t/slide,0,1)
  b.x=a.x+a.dx*slide*(1-lateral**3)/3
  b.dx=a.dx*lateral*lateral
  b.tuck=a.tuck*(1-curve(2*t));b.boost=a.boost*v*v
  b.lean=a.lean*lateral
  b.pressure=Math.hypot(b.speed-a.tailwind,b.dx-a.crosswind)
  b.skid=Math.sin(Math.PI*u)
  b.victorySide=a.x>0?-1:1
  b.celebrate=reduce?0:curve((t-Math.max(.33,land-.095))/1.42)
  const salute=Math.max(.69,land+(reduce?.042:.128))
  b.wave=curve((t-salute)/(reduce?clamp(1.34-salute,.12,.44):.44))
  b.wiggle=reduce?0:Math.sin((t-.98)*8.3)
  b.reduced=reduce
  return b
}
