import {clamp,ramp} from './route.mjs'
const halfCycle=.584
export const strikes=[.5,1.5,2.5].map(x=>x*halfCycle)
export function toll(elapsed,reduced=false){
  if(reduced||elapsed<=0||elapsed>=8)return {yoke:0,clapper:0}
  // A pull, three alternating impacts, then the axle and the tongue
  // settle at different rates. At rest the clapper hangs under gravity.
  const beat=Math.PI*elapsed/halfCycle
  const pulse=ramp(elapsed,0,.31)*Math.exp(-1.042*Math.max(0,elapsed-1.48))*(1-ramp(elapsed,5.74,8))
  const yoke=.426*pulse*Math.sin(beat)
  const tongue=.158*pulse*Math.sin(beat-1.378)
  return {yoke,clapper:clamp(tongue-yoke,-.381,.381)}
}
