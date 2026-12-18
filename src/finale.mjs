import {trackAt,runAt} from './locomotive.mjs'
import {C} from './craft.mjs'
import {ground,stops,station} from './valley.mjs'
import {ramp,curve,clamp,lerp} from './route.mjs'

export const curtain=9.21
const colours=[0xffb24f,0x55f6ce,0xff7c58,0xffdb7d,0x9dccff].map(k=>C(k).multiplyScalar(1.58))
const core=C(0xfff1c1).multiplyScalar(1.82)

function clearView(a,dir,distance){
  const dx=Math.sin(dir),dz=-Math.cos(dir)
  let d=distance
  for(const o of a.world.local(a.x,a.z,distance+7)){
    const x=o.x-a.x,z=o.z-a.z
    const side=x*dz-z*dx,along=x*dx+z*dz
    const w=o.r+(o.kind==='pine'?1.41:1.7)
    if(along>0&&side*side<w*w)d=Math.min(d,along-Math.sqrt(w*w-side*side))
  }
  // Keep the letter box, pennant poles and the station hare out of the lens.
  const p=stops[station]
  for(const k of [0,2.15,-8.3,8.3]){
    const x=p.x+k-a.x,z=p.z-a.z,side=x*dz-z*dx,along=x*dx+z*dz
    if(along>0&&Math.abs(side)<1)d=Math.min(d,along-1)
  }
  return d
}

function findMark(a,reach){
  let best=-Infinity,theta=0
  for(let offset of [.465,-.54,.13,-.93,.98,1.21,-1.31]){
    const angle=a.yaw+offset
    const quality=Math.min(clearView(a,angle-.16,reach),clearView(a,angle+.16,reach))-.19*Math.abs(offset-.465)
    if(quality>best){best=quality;theta=angle}
  }
  return theta
}

// Keep the first beat in the riding camera so the last letter still goes
// through the slot. The cut to the locomotive follows the second whistle.
export function frameFinale(a,lens,eye,look,reduce){
  const t=a.ending,phone=lens.aspect<.94
  if(reduce){
    eye.set(4.3,46.25,219.92)
    look.set(.02,58.15,282.4)
    return phone?63:57
  }
  if(t<.82)return 0
  if(t<2.82){
    const u=(t-.82)/2
    const narrow=ramp(.68-lens.aspect,0,.28)
    const reach=phone?5.81+1.32*narrow:4.85
    const range=reach-.41*u
    const dir=findMark(a,reach)+.26*(u-.5)
    const x=a.x+Math.sin(dir)*range,z=a.z-Math.cos(dir)*range
    eye.set(x,Math.max(ground(x,z)+.65,a.y+1.13+.48*u),z)
    const c=Math.cos(a.yaw),s=Math.sin(a.yaw)
    look.set(a.x+.068*c+.18*s,a.y+.988,a.z+.068*s-.18*c)
    // Maintain room for the front bow in split-screen and narrow displays.
    const half=1.54/(range*lens.aspect)
    return Math.max(phone?49:39.6,360/Math.PI*Math.atan(half))
  }
  if(t<5.86){
    const u=(t-2.82)/3.04
    const run=runAt(t)
    const gap=ramp(1.78-lens.aspect,0,1.09)
    const car=trackAt(run),h=trackAt(run-lerp(1.54+1.32*u,-.24,gap))
    const x=12.46-12.33*u,z=-12.54-11.99*gap-6.42*u
    const c=Math.cos(car.yaw),s=Math.sin(car.yaw)
    eye.set(car.x+x*c+z*s,car.y+2.99+4.29*u,car.z-x*s+z*c)
    look.set(h.x,h.y+3.02+1.05*u,h.z)
    return Math.max(42+22*gap,360/Math.PI*Math.atan(.255/lens.aspect))
  }
  const u=clamp((t-5.86)/(curtain-5.86),0,1),arc=curve(u)
  eye.set(5.34+(phone?51.7:32.2)*u,47.98+11.8*arc,(phone?194:206)-9.5*arc)
  look.set(21+(phone?72.12:42.32)*u,51.2+4.61*arc,274-6.47*arc)
  return phone?64:51
}

// The last large shell breaks into a letter. The sparks drift together,
// but each has its own launch velocity and a short-lived hot core.
const paper=[
  [-1,.56,1,.56,42],[-1,-.56,1,-.56,42],[-1,-.56,-1,.56,23],[1,-.56,1,.56,23],
  [-1,.56,0,-.118,24],[1,.56,0,-.118,24],[-1,-.56,-.39,.093,17],[1,-.56,.39,.093,17]
]
const seal=C(0xff3214).multiplyScalar(2.4)
function postmark(paint,x,y,z,t,breeze){
  const spread=17.41*(1-Math.exp(-6.17*t))
  const fade=ramp(t,0,.11)*(1-ramp(t,1.027,1.83))
  const dx=x+.41*breeze.x*t*t
  const dy=y+4.72*t-3.82*t*t
  const dz=z+.41*breeze.z*t*t
  let i=0
  const spark=(u,w,red)=>{
    const flicker=.88+.12*Math.cos(t*10+i*13.915)
    const fall=Math.max(0,t-.72)**2
    const vx=u*spread+.22*Math.sin(i*2.56)*t
    const vy=w*spread+Math.sin(i*3.17+1.2)*(.129*t+fall*3.1)
    const vz=(Math.cos(i*6.42)*.44+2.32*u)*t
    paint.put(dx+vx,dy+vy,dz+vz,(red?2.57:1.45)*flicker,red?seal:i%6?colours[0]:core,fade*flicker,1)
    if(i++%2===0)paint.put(dx+vx*.94,dy+vy*.94-.49,dz+vz,.86,colours[0],fade*.34,0)
  }
  for(let [ax,ay,bx,by,n] of paper)for(let k=0;k<n;k++)spark(lerp(ax,bx,k/n),lerp(ay,by,k/n),false)
  for(let j=0;j<21;j++)spark(.09*Math.cos(j*2.4),-.134+.09*Math.sin(j*2.4),true)
}
// Cascading willow shells. Each streak is sampled at older ballistic
// positions, including air drag and the same wind as the loose snow.
export function salute(paint,t,breeze,ending=false){
  const beat=ending?1.34:.59
  const num=Math.floor(t*beat)
  for(let j=Math.max(0,num-3);j<=num;j++){
    const age=t-j/beat
    if(age>2.33)continue
    const c=colours[j%colours.length],h=j*1.893
    const stamp=ending&&j===9
    const x=stamp?74:ending&&j===7?34:ending&&j===10?117:51+56*Math.sin(h-.21)
    const y=stamp?87.42:ending&&j===7?88:80+8*Math.sin(j*.79)
    const z=stamp?309:312+13*Math.cos(j*2.78)
    if(age<.59){
      const w=age/.59
      for(let k=0;k<11;k++){
        const u=Math.max(0,w-k*.024)
        paint.put(x+.84*Math.sin(u*5),lerp(41,y,u*(1.37-.37*u)),z,1.04-k*.054,k===0?core:c,1-k*.09,1)
      }
      continue
    }
    const phase=age-.59
    if(stamp){postmark(paint,x,y,z,phase,breeze);continue}
    const spin=(j%3===2)
    for(let i=0;i<47;i++){
      const pitch=spin?.29*Math.cos(6.28*i/47):i/23-1
      const r=Math.sqrt(1-pitch*pitch),theta=i*2.4+1.69*h
      const speed=(15.7+3.67*Math.cos(i*13.39))*(spin?1.34:1.)
      const power=(.76+.24*Math.sin(theta*8.6+phase*6.51))*(1-ramp(phase,.58,1.67))
      for(let k=0;k<5;k++){
        const v=phase-k*.039
        if(v<=0)continue
        const d=1.48*speed*(1-Math.exp(-.692*v))
        const X=x+Math.cos(theta)*d*r+.13*breeze.x*v*v
        const Z=z+Math.sin(theta)*d*r+.13*breeze.z*v*v
        const Y=y+d*pitch-4.905*v*v+(spin?Math.sin(theta)*d*.84:0)
        const size=(k===0?1.81:1.13-k*.081)*(.54+.52*power)
        paint.put(X,Y,Z,size,k===0&&i%5===0?core:c,power*(1-.175*k),k?0:1)
      }
    }
  }
}
