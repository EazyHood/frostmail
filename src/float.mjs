// Profile of the aerostat at Cloud Camp, from the burner skirt to its cap.
// Its contour, basket clearance and pose use the same saved valley time.
import {clamp,lerp,ramp} from './route.mjs'
export const gores=[[2.41,6.66],[2.55,7],[3.9,8],[6.3,10.5],[7.6,13.2],[8,16],[7.69,18.78],[6.77,21.0],[5.35,22.85],[3.54,24.16],[1.86,24.85],[.02,25.22]]
export const mooring=.79
export function ascent(a){
  if(!a.active?.has(5))return -1
  if(a.course)return 14+a.airClock
  const leg=a.legs?.find(q=>q.id===5)
  return leg?Math.max(0,a.airClock-leg.time):14+a.airClock
}
export function liftHeight(a){
  const age=ascent(a),t=a.airClock
  // The heater lights before the basket clears its skids. Momentum
  // carries it through equilibrium once, before it catches the breeze.
  const rise=ramp(age,.38,6.73)
  const draft=ramp(age,3.74,7.04)
  const kick=1.43*Math.exp(-Math.max(0,age-6)*.51)*Math.cos((age-6.32)*1.13)
  return mooring+.077*Math.sin(t*1.39)*(1-rise)+15.7*rise+
    draft*(kick+1.34*Math.sin(t*.374)+.52*Math.sin(t*.69))
}
// Height relative to the basket. Include the harness and a small margin
// at the two ends, so a descending sled can slide off the rounded crown.
export function bodyRadius(y){
  if(y<-.28||y>25.82)return 0
  if(y<6.66)return y<3.3?2.23:lerp(2.23,3,(y-3.3)/3.36)
  for(let i=1;i<gores.length;i++){
    const [r,h]=gores[i]
    if(y>h)continue
    const [prev,base]=gores[i-1]
    return Math.max(1.57,1.046*lerp(prev,r,(y-base)/(h-base)))
  }
  return 1.57
}
export function hull(a,floor,lo=a.y,hi=a.y+1.87){
  const bottom=floor+liftHeight(a)
  const r=bodyRadius(clamp(16,lo-bottom,hi-bottom))
  return r>0?r+(r<2.3?.96:.69):0
}
