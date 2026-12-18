// A low ollie redirects part of the sled's speed up the normal. This file
// owns the input edges and timing in simulation seconds, in both modes.
// A held brace must never re-arm a second jump on the first grounded tick.
import {clamp,ramp} from './route.mjs'
export const windup=.45
export const windowSeconds=.34
export const minRoll=5
export function resetPress(a){
  Object.assign(a,{pressDown:false,queued:false,windup:0,coil:0,extension:0,caught:0,catchTime:0,
    touchAge:0,pressedInAir:false,lock:0,manualFlight:false,launchSpeed:0,arrival:'',finishPulse:0})
}
export function cancelPress(a){
  if(!a)return
  a.pressDown=false;a.queued=false;a.windup=0;a.pressedInAir=false;a.catchTime=0
}
export function press(a,dt,down,braking){
  const ground=a.jump<=0
  const started=down&&!a.pressDown,up=!down&&a.pressDown
  a.pressDown=down
  a.extension*=Math.exp(-9.5*dt)
  a.lock=Math.max(0,a.lock-dt)
  a.caught=Math.max(0,a.caught-dt*1.73)
  a.finishPulse=Math.max(0,a.finishPulse-dt)
  let pop=0
  if(ground){
    // A rider may hold both buttons at the start. The load only begins
    // once rolling. The landing button must still be released to re-arm.
    if(started&&!braking&&!a.lock)a.queued=true
    if(braking||a.lock||!down)a.queued=false
    if(!braking&&!a.lock&&a.speed>=minRoll){
      if(down&&(a.queued||a.windup>0))a.windup=Math.min(windup,a.windup+dt)
      if(up&&a.windup>0)pop=.19+.81*ramp(a.windup,.03,windup)
    }else a.windup=0
    if(!down)a.windup=0
    a.pressedInAir=false
    a.catchTime=0
  }else{
    a.windup=0;a.queued=false
    if(started){a.pressedInAir=true;a.touchAge=0}
    if(a.pressedInAir){
      if(!started)a.touchAge+=dt
      // Releasing a little early is OK. Repeated taps renew the same load
      // only after the previous one has finished, never stack impulses.
      if(down)a.catchTime=.085
      else{
        a.catchTime=Math.max(0,a.catchTime-dt)
        if(!a.catchTime)a.pressedInAir=false
      }
    }
  }
  const goal=a.windup>0?.21+.79*a.windup/windup:a.pressedInAir?.76:0
  a.coil+=(goal-a.coil)*(1-Math.exp(-(pop||goal<a.coil?31:21)*dt))
  return pop
}
export function springOff(a,strength,g){
  const bite=a.terrain==='powder'?.87:a.terrain==='ice'?.95:1
  const preload=clamp(1+.099*(a.support-1),.93,1.09)
  const height=(.144+1.29*strength)*(.41+.59*ramp(a.speed,5,15))*bite*preload
  const v=Math.min(a.speed*.53,Math.sqrt(2*g*height))
  a.manualFlight=true;a.pressedInAir=false;a.catchTime=0
  a.speed=Math.sqrt(Math.max(0,a.speed*a.speed-v*v))
  a.launchSpeed=v
  a.extension=.47+.53*strength
  a.bumpSpeed-=.71*strength
  a.headSpeed+=.44*strength
  a.coil*=.47
  return v
}

// The approach cue uses the actual relative sink rate. A descending rider
// over falling terrain sees a later cue than one facing an uphill bank.
export function landingWindow(a,relative,g=9.81){
  if(a.jump<=.001||relative<.15||a.hang<.13)return 0
  const eta=2*a.jump/(Math.sqrt(relative*relative+2*g*a.jump)+relative)
  return clamp(1-eta/.33,0,1)
}
// Shared by the green ring and its audible cue. Contrasts with the
// downhill trials where jump is already measured in the local track frame.
export function approach(a,open){
  if(!a.jump)return 0
  const relative=open?a.speed*Math.tan(a.trackPitch)+a.side*Math.tan(a.trackRoll)-a.vy:-a.vy
  return landingWindow(a,relative,open?9.81:a.fallRate??12.8)
}
export function rollOut(a,sink,slide,topSpeed){
  const user=a.manualFlight
  const firm=a.pressedInAir&&a.catchTime>0
  const centered=Math.abs(slide)<Math.max(2.65,.29*a.speed)
  const timed=firm&&a.touchAge<=windowSeconds&&a.hang>=.36&&centered&&sink>1
  const damper=timed?.54:firm?.79:1
  // A clean catch recovers a *fraction* of energy that was spent on
  // takeoff. Descents off a natural lip can charge a faster run-out.
  const budget=user?Math.min(sink,a.launchSpeed):Math.min(sink,8)
  if(timed){
    a.speed=Math.min(topSpeed,Math.hypot(a.speed,budget*Math.sqrt(.79)))
    a.caught=1
  }
  a.lock=.48
  a.manualFlight=false;a.launchSpeed=0;a.queued=false;a.pressedInAir=false;a.catchTime=0
  a.windup=0
  a.arrival=timed?'clean':firm?'braced':sink>8?'hard':'normal'
  a.finishPulse=timed||firm?1.12:.6
  return {manual:user,timed,firm,damper,arrival:a.arrival}
}
