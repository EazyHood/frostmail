import {ramp,lerp} from './route.mjs'

export const berth=650.334,mid=22.7
const sin=Math.sin,cos=Math.cos
export const iceHeight=(r,s,x)=>r.height(s,x)+.062

export function yachtRun(index,t){
  // Exponential approach to a terminal speed in a steady breeze.
  // The drag brake at the quay has a matched first derivative.
  t=Math.max(0,t)
  const v=index?13.96:12.49,tau=index?1.79:1.27,start=index?553.45:520.45
  const coast=start+v*(t-tau*(1-Math.exp(-t/tau)))
  const slip=Math.max(0,coast-(berth-26))/26
  const remaining=Math.max(0,1-.5*slip)
  const s=slip?berth-26*remaining*remaining:coast
  const speed=v*(1-Math.exp(-t/tau))*remaining
  const wave=(s-start)*.053+index*.91
  const x=mid+(index?4.91:-4.39)+1.436*sin(wave)*ramp(s,634,589)
  return {s,x,speed}
}

export const blade=[[-2.46,0],[1.661,-2.137],[1.661,2.137]]
// Fit a plane to the steering edge and the two leeward contacts.
// In local coordinates +z points astern and +x to starboard.
export function onCourse(r,i,t){
  const {s,x,speed}=yachtRun(i,t)
  const neighbour=yachtRun(i,t+.0247),ds=neighbour.s-s
  const turn=(r.center(s+.6)-r.center(s-.6))/1.2
  const yaw=-Math.atan(turn+(ds>.00001?(neighbour.x-x)/ds:0))
  const east=r.center(s)+x
  const [fore,port,star]=blade.map(([z,u])=>{
    const d=s-z*cos(yaw)+u*sin(yaw)
    return iceHeight(r,d,east+z*sin(yaw)+u*cos(yaw)-r.center(d))
  })
  const aft=(port+star)/2
  const pitch=Math.atan((fore-aft)/4.121)
  const roll=Math.atan((star-port)/4.274)
  const y=lerp(fore,aft,2.46/4.121)-.015
  return {s,x,east,y,yaw,pitch,roll,speed}
}

// The helmsmen point the booms aft when they reach the dock.
export const sheeting=(wind,speed,moor)=>lerp(.246+.137*wind+.003*speed,1.411,moor)
