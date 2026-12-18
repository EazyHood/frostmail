import * as T from 'three'
import {v,TAU,group,box,bake,rod,patch,oval,light,hoop,pipe,palette as p} from './craft.mjs'
import {rail,railY} from './valley.mjs'
import {clamp,lerp} from './route.mjs'

// The track bends in plan. Measure couplers, cranks and steam along its
// centreline, rather than translating all six vehicles a fixed world X.
const interval=.5,extent=448,centre=extent/interval
const chainage=new Float64Array(2*centre+1)
for(let i=1;i<chainage.length;i++){
  const x=i*interval-extent
  chainage[i]=chainage[i-1]+Math.hypot(interval,rail(x)-rail(x-interval),railY(x)-railY(x-interval))
}
const zero=chainage[centre]
export function trackAt(s){
  const d=clamp(s+zero,0,chainage.at(-1))
  let lo=0,hi=chainage.length-1
  while(lo+1<hi){
    const m=(lo+hi)>>1
    if(chainage[m]<d)lo=m
    else hi=m
  }
  const x=lerp(lo,hi,(d-chainage[lo])/(chainage[hi]-chainage[lo]))*interval-extent
  const slope=(rail(x+3.9)-rail(x-3.9))/7.8
  return {x,y:railY(x)+.057,z:rail(x),yaw:-Math.atan(slope),pitch:Math.atan(.006/Math.hypot(1,slope))}
}
const reenter=metres=>((metres+433)%862+862)%862-433
export const runAt=seconds=>reenter(seconds*24.4-93)
// A downhill goods service runs alongside the riders on the third circuit.
// Keep wheel phase tied to chainage through rewinds and replay cuts.
export const goodsSpeed=19.08
export const goodsAt=seconds=>reenter(seconds*goodsSpeed-53)
// In the shorter, fixed-camera ending the locomotive must be in view before
// the last frame, even in portrait. Continue from the same point after it.
export const festivalTime=(ending,reduced)=>ending+(reduced?1.86:0)
export const wheelRadius=.956
export function driveAt(run,side){
  const turn=-(run/wheelRadius)%TAU+(side<0?Math.PI/2:0)
  const x=.402*Math.cos(turn),y=.402*Math.sin(turn)
  const span=Math.sqrt(2.1**2-y*y)
  return {turn,x,y,angle:Math.atan2(-y,span),slide:x+span}
}

const steel=0x263647,blue=0x174052,red=0xaa2427,brass=0xd2853c,coal=0x11202f,gold=0xffcf70
function runningGear(base,body){
  const drivers=[]
  for(let side of [-1,1]){
    const wheel=group()
    rod(wheel,coal,[0,0,-.125],[0,0,.125],wheelRadius,wheelRadius,28)
    rod(wheel,red,[0,0,.117*side],[0,0,.147*side],.817,.817,24)
    hoop(wheel,0x9ea5ad,0,0,.132*side,.878,.052)
    for(let j=0;j<6;j++){
      box(wheel,0xf25e34,0,0,.161*side,.073,1.53,.056).rotation.z=j*Math.PI/6
    }
    rod(wheel,brass,[0,0,.136*side],[0,0,.213*side],.209,.183,14)
    rod(wheel,steel,[0,0,.209*side],[0,0,.231*side],.12,.113,12)
    rod(wheel,gold,[.402,0,.14*side],[.402,0,.29*side],.145,.14,11)
    bake(wheel,false)
    const hubs=Array.from({length:3},(_,i)=>{
      const pivot=group(base,-2.82+i*2.11,wheelRadius,1.473*side)
      pivot.add(wheel.clone())
      return pivot
    })
    const tie=group(base)
    box(tie,0x7d959f,0,0,0,4.18,.147,.102)
    box(tie,p.milk,0,.067,0,4.11,.023,.11)
    for(const x of [-2.11,0,2.11]){
      rod(tie,brass,[x,0,-.055],[x,0,.055],.16,.16,10)
      rod(tie,gold,[x,0,-.075],[x,0,.075],.088,.088,10)
    }
    bake(tie,false)
    const piston=group(base)
    box(piston,0xc28c53,1.05,0,0,2.19,.17,.114)
    box(piston,0xf4be72,1.05,.056,0,2.09,.031,.12)
    rod(piston,0xb6c8da,[2.1,0,-.076],[2.1,0,.084],.158,.158,10)
    bake(piston,false)
    const slide=box(base,0x98b4ca,4,wheelRadius,1.89*side,1.4,.11,.17)
    rod(body,blue,[4.04,wheelRadius,1.796*side],[4.95,wheelRadius,1.796*side],.374,.374,13)
    for(const x of [4.03,4.82])rod(body,brass,[x,wheelRadius,1.796*side],[x+.1,wheelRadius,1.796*side],.382,.382,13)
    drivers.push(run=>{
      const k=driveAt(run,side)
      for(let o of hubs)o.rotation.z=k.turn
      tie.position.set(k.x-.71,wheelRadius+k.y,1.809*side)
      piston.position.set(k.x+1.4,wheelRadius+k.y,1.936*side)
      piston.rotation.z=k.angle
      slide.position.x=2.1+k.slide
    })
  }
  for(let x of [-4.59,3.14,4.49])for(let side of [-1,1]){
    rod(body,steel,[x,.54,.78*side],[x,.54,1.38*side],.548,.548,16)
    rod(body,brass,[x,.54,1.38*side],[x,.54,1.47*side],.284,.284,14)
  }
  return run=>{for(const turn of drivers)turn(run)}
}

function passenger(g,x,y,z,sign,kind=0){
  const c=kind?0x371c24:0x432c2c
  oval(g,c,x,y-.27,z,.28,.31,.051)
  oval(g,c,x-.004,y+.039,z,.192,.212,.061)
  const a=kind?.23:.12
  for(let k of [-1,1])oval(g,c,x+k*.106,y+.268,z,.053,a,.04).rotation.z=-k*.19
  box(g,kind?p.red:p.coat,x,y-.108,z+.047*sign,.44,.087,.063)
}

function beam(base){
  const geometry=new T.ConeGeometry(4.15,27,28,1,true)
  const material=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying float spread,lit;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        spread=1.-uv.y;
        lit=abs(dot(normalMatrix*normal,normalize(-eye.xyz)));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`varying float spread,lit;
      void main(){
        gl_FragColor=vec4(1.,.69,.25,.192*pow(1.-spread,1.96)*smoothstep(.0,.69,lit));
        #include <colorspace_fragment>
      }`
  })
  const shaft=new T.Mesh(geometry,material)
  shaft.position.set(18.76,2.57,0)
  shaft.rotation.z=Math.PI/2-.039
  base.add(shaft)
  const front=light(base,5.59,3.08,0,9.64,0xffc969,.91)
  return (t,calm)=>{front.material.opacity=.85+(calm?0:.069*Math.sin(t*9.21))}
}
function brasswork(body){
  const paint=0xb83d24
  for(const x of [-1.03,1.51]){
    rod(body,brass,[x,3.77,0],[x,4.52,0],.57,.424,20)
    oval(body,gold,x,4.51,0,.423,.201,.423)
  }
  for(let i=0;i<22;i++){
    const t=TAU*i/22
    oval(body,brass,4.91,2.65+1.29*Math.cos(t),1.29*Math.sin(t),.046,.065,.065)
  }
  hoop(body,brass,4.966,2.65,0,1.42,.084).rotation.y=Math.PI/2
  rod(body,coal,[4.89,3.04,0],[5.33,3.04,0],.584,.51,20)
  rod(body,gold,[5.34,3.04,0],[5.41,3.04,0],.51,.51,20)
  oval(body,0xfff3bd,5.412,3.04,0,.126,.427,.427,'light')
  for(let k of [-1,1]){
    pipe(body,brass,[[4.33,2.94,1.56*k],[2.48,2.94,1.56*k],[-.55,2.94,1.56*k],[-1.31,2.53,1.57*k]],.046,14,6)
    for(let j=0;j<6;j++)box(body,0xf8b953,3.82-j*.958,2.93,1.5*k,.041,.218,.163)
    for(let j=0;j<3;j++)box(body,0xae7149,-5.23,1.19-j*.37,k*1.63,.59,.085,.52)
    for(let z of [-.86,0,.86]){
      const x=-3.28+z
      box(body,brass,x,3.55,k*1.761,.084,1.39,.089)
    }
    passenger(body,-2.78,3.51,k*1.77,k,1)
    box(body,paint,-3.14,2.47,1.73*k,3.84,.28,.17)
    box(body,gold,-3.14,2.44,1.818*k,3.83,.059,.033)
    rod(body,brass,[-3.64,2.42,1.74*k],[-3.64,2.42,1.84*k],.302,.302,13)
    box(body,p.milk,-3.64,2.42,1.912*k,.409,.257,.066)
    for(let side of [-1,1])box(body,red,-3.64+side*.09,2.461,1.951*k,.229,.043,.021).rotation.z=side*.56
    for(let j=0;j<5;j++){
      const z=k*(.28+j*.38)
      rod(body,paint,[5.42,1.44,z*.87],[6.021,.27,z],.089,.112,5)
    }
    rod(body,brass,[5.42,1.19,1.32*k],[5.42,1.93,1.32*k],.148,.11,6)
    oval(body,0xffdb65,5.42,1.92,1.32*k,.161,.246,.161,'light')
  }
  box(body,red,6.064,.28,0,.14,.24,4.01)
}

export function car(engine,k){
  const base=group(),body=group(base),accent=k%2?0x056869:0xa93327
  box(body,coal,0,1.23,0,10.69,.62,3.15,.16)
  box(body,steel,0,1.15,0,11.76,.31,.59)
  box(body,brass,0,1.61,0,10.33,.21,3.29)
  let roll,shine,wave
  if(engine){
    rod(body,blue,[-2.11,2.64,0],[4.57,2.64,0],1.49,1.46,24)
    rod(body,coal,[4.55,2.64,0],[4.89,2.64,0],1.56,1.51,28)
    for(const x of [-.33,.41,2.6,3.83])rod(body,brass,[x,2.64,0],[x+.123,2.64,0],1.52,1.52,24)
    rod(body,coal,[3.28,3.5,0],[3.28,5.64,0],.489,.629,18)
    rod(body,brass,[3.28,4.46,0],[3.28,4.59,0],.592,.592,18)
    rod(body,blue,[3.28,5.35,0],[3.28,5.91,0],.73,.91,18)
    rod(body,gold,[3.28,5.87,0],[3.28,5.975,0],.937,.937,18)
    box(body,red,-3.2,3.09,0,3.87,3.29,3.32,.16)
    box(body,coal,-3.2,4.81,0,4.35,.42,3.89,.14)
    box(body,p.snow,-3.2,5.09,0,4.31,.26,3.85,.117)
    box(body,red,5.12,1.06,0,1.01,.96,3.24,.18)
    for(const sign of [-1,1])box(body,p.sun,-3.28,3.57,sign*1.67,2.26,1.31,.127,.11,'light')
    brasswork(body)
    roll=runningGear(base,body)
    shine=beam(base)
  }else{
    box(body,accent,0,2.74,0,10.04,2.82,3.32,.26)
    box(body,coal,0,4.38,0,10.64,.51,3.65,.26)
    box(body,p.snow,0,4.67,0,10.65,.32,3.59,.16)
    for(let sign of [-1,1]){
      box(body,p.milk,0,2.2,sign*1.671,9.73,.117,.103)
      box(body,brass,0,3.98,sign*1.68,9.87,.092,.113)
      for(let i=-2;i<=2;i++){
        const x=i*1.91
        box(body,coal,x,3.16,sign*1.675,1.55,1.453,.082,.065)
        box(body,(k+i)%2?0xffaf43:0xffe092,x,3.16,sign*1.722,1.406,1.29,.079,.046,'light')
        box(body,brass,x,3.56,sign*1.789,1.417,.067,.068)
        box(body,p.milk,x,2.49,sign*1.813,1.567,.073,.216,.025)
        if((i+k)%3){
          const centre=x+(i%2?.28:-.11)
          passenger(body,centre,3.086,1.805*sign,sign,(k+i)%2)
          // A different silhouette waves from each coach as the mail arrives.
          if(sign<0&&i===(k%3===0?-2:0)){
            wave=group(base,centre+.184,2.86,-1.846)
            const shade=(k+i)%2?0x371c24:0x432c2c
            rod(wave,shade,[0,0,0],[.078,.16,0],.067,.052,8)
            oval(wave,shade,.076,.197,0,.081,.105,.034)
            oval(wave,shade,.005,.176,0,.036,.053,.033)
            bake(wave,false)
          }
        }
      }
      for(let j of [-4.38,-3.11,3.11,4.38]){
        rod(body,coal,[j,.659,sign*.98],[j,.659,sign*1.51],.657,.657,15)
        rod(body,brass,[j,.659,sign*1.5],[j,.659,sign*1.56],.413,.413,13)
        rod(body,coal,[j,.659,sign*1.56],[j,.659,sign*1.65],.195,.195,10)
      }
      for(let end of [-1,1]){
        box(body,blue,end*5.194,2.53,0,.48,2.59,2.42)
        rod(body,brass,[end*5.33,1.25,sign*1.61],[end*5.33,3.21,sign*1.61],.038)
      }
      if(k===5)oval(body,0xf54c21,-5.518,2.29,1.246*sign,.215,.223,.213,'light')
    }
  }
  bake(body,false)
  for(const part of body.children)if(part.material.isMeshBasicMaterial){
    part.material=part.material.clone();part.material.color.setRGB(2.31,1.51,1.092)
  }
  return {base,update(distance,t,reduce,pose=null){
    const {x,y,z,yaw,pitch}=pose||trackAt(distance)
    base.visible=x>=-339&&x<=366
    if(!base.visible)return
    base.position.set(x,y,z)
    base.rotation.set(0,yaw,pitch,'YXZ')
    body.position.y=reduce?0:.021*Math.sin(distance*1.29)
    body.rotation.x=reduce?0:.0071*Math.sin(distance*.873+k)
    if(wave){
      wave.position.y=2.86+body.position.y-body.rotation.x*(-1.846)
      const f=t*9.1+k*3.13
      const lift=reduce?0:Math.min(1,1.46*Math.max(0,Math.sin(.263*f)))
      wave.rotation.z=-1.9+lift*(1.48+.62*Math.sin(f))
    }
    roll?.(distance)
    shine?.(t,reduce)
  }}
}
