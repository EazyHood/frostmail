// The flume and its overshot wheel. The stream has a horizontal lip,
// falls freely until it hits a paddle, then spills to a stone trough.
import * as T from 'three'
import {bake,group,box,rod,TAU,palette as p,instances,stone,mesh,C,vertexGeometry} from './craft.mjs'
import {gable,hearth,sash} from './canton.mjs'
import {random,ramp} from './route.mjs'
import {strata} from './outcrops.mjs'
import {Pools} from './hearth.mjs'

const nut=0x673729,grain=0xab552d,iron=0x243747,gilt=0xda8433,stonework=0x7e6971
const radius=5.94,axle=.71,high=6.278,depth=8.187
const bladeCount=24
export const wheelSpin=.487
export function waterArc(t){
  const x=.338+3.29*t,y=15.452-4.905*t*t
  return {x,y}
}
export function catchTime(){
  let a=0,b=1.31
  for(let i=0;i<19;i++){
    const m=(a+b)*.5,{x,y}=waterArc(m)
    if(Math.hypot(x-axle,y-high)>radius)a=m
    else b=m
  }
  return (a+b)*.5
}
function runner(parent){
  const g=group(parent,axle,high,depth)
  const point=(a,r,z)=>[r*Math.sin(a),r*Math.cos(a),z]
  for(let i=0;i<bladeCount;i++){
    const sector=group(g)
    const angle=TAU*i/bladeCount
    sector.rotation.z=-angle
    for(const z of [-.86,.86]){
      const spoke=group(sector,0,0,z)
      if(i%2===0){
        box(spoke,grain,0,2.631,0,.262,5.421,.223)
        box(spoke,nut,0,1.422,.037,.387,2.123,.251)
      }
      const hoop=group(spoke)
      hoop.rotation.z=-TAU/(bladeCount*2)
      for(const [r,c,w] of [[5.476,nut,.578],[5.669,0xffcd74,.169],[5.237,iron,.134]]){
        box(hoop,c,0,r,0,2*r*Math.tan(Math.PI/bladeCount)+.1,w,c===nut?.38:.421)
      }
      rod(spoke,gilt,[0,5.511,-.277],[0,5.511,.275],.119,.119,6)
      rod(g,nut,point(angle,1.895,z),point(angle+TAU*2/bladeCount,2.9,z),.121,.118,5)
    }
    box(sector,grain,0,5.613,0,.13,.82,2.174).rotation.z=.401
    box(sector,iron,-.132,5.988,0,.162,.134,2.183).rotation.z=.401
  }
  rod(g,iron,[0,0,-1.74],[0,0,1.74],1.118,1.119,12)
  for(const z of [-1,1]){
    rod(g,gilt,[0,0,z*1.205],[0,0,z*1.429],1.331,1.329,16)
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      rod(g,nut,point(a,.986,z*1.403),point(a,.986,z*1.527),.128,.119,6)
    }
  }
  return bake(g)
}
function wheelhouse(parent){
  const h=group(parent)
  const slate=0x31525c
  box(h,stonework,-1,-5.46,0,15.11,10.87,10.89)
  box(h,grain,-1,6,0,14.95,12,10.74)
  for(const d of [-1,1]){
    for(let j=0;j<11;j++){
      box(h,j%3?0x984524:0x773421,-1,.543+j*1.056,d*5.38,14.94,1,.131)
    }
    const panel=group(h,-1+d*7.47,0,0)
    panel.rotation.y=d*Math.PI/2
    for(let k of [-1,0,1]){
      box(panel,nut,k*4.83,6,.02,.39,12.61,.428)
      for(let j=0;j<3;j++)sash(panel,k*3.179,j*3.74+2.02,0,1.58,2.011,j===2)
    }
    for(let k of [0,1,2]){
      box(panel,nut,0,k*3.73,.216,11.558,.41,.523)
      box(panel,p.snow,0,k*3.73+.279,.289,11.579,.137,.537)
    }
  }
  for(let d of [-1,1]){
    for(let x of [-6.84,-3.18,1.54,5.411]){
      box(h,nut,x,5.82,d*5.481,.429,12.54,.36)
    }
    for(let j=0;j<3;j++)box(h,nut,-1,j*3.73,d*5.67,15.31,.36,.36)
  }
  for(const x of [-5.038,-.933,3.489]){
    sash(h,x,9.66,5.502,1.913,2.434,true)
    sash(h,x,5.621,5.502,1.511,2.147,false)
  }
  const roof=group(h,-1)
  gable(roof,7.51,5.446,12.132,5.79,slate,0x98472f)
  rod(roof,nut,[0,14.36,5.409],[0,14.36,5.67],1.771,1.771,24)
  rod(roof,0xffcc75,[0,14.36,5.69],[0,14.36,5.835],1.437,1.437,24,'light')
  for(let i=0;i<12;i++){
    const rib=group(roof,0,14.36,5.93)
    rib.rotation.z=i*TAU/12
    box(rib,slate,0,.831,0,.124,1.227,.16)
  }
  hearth(h,-4.31,16.633,-3.361)
  rod(h,iron,[axle,high,5.34],[axle,high,10.68],.439,.455,14)
  for(let k of [-1,1]){
    rod(h,nut,[axle+3.728*k,-.14,10.296],[axle,high,10.296],.44,.377,6)
    rod(h,gilt,[axle+1.37*k,high-2.7,10.332],[axle,high,10.332],.46,.416,6)
  }
  for(let k=0;k<9;k++){
    const x=-6.07+1.55*k
    box(h,iron,x,-.266,12.41,1.389,.306,.133)
    box(h,0xb37651,x,-.153,12.489,1.392,.121,.138)
  }
  box(h,nut,axle,high,10.25,1.75,.795,.72)
  box(h,p.snow,axle,high+.478,10.25,1.881,.211,.84)
  // Captured water drops inside the wheel pit and exits through the drain.
  box(h,stonework,0,-5.63,8.811,14.64,10.322,6.889)
  for(const d of [-1,1]){
    box(h,stonework,d*7,-.39,8.674,.658,1.62,6.91)
    box(h,p.snow,d*7,.43,8.674,.72,.23,6.95)
  }
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const x=side*7.25,z=6.21+2.5*j
    box(h,nut,x,-1.386,z,.468,4.179,.477)
    box(h,gilt,x,.344,z,.524,.219,.596)
    box(h,p.snow,x,.741,z,.635,.215,.729)
  }
  box(h,0x2998bd,0,-.213,8.869,13.572,.14,6.278)
  box(h,stonework,0,-.41,12.141,14.69,1.61,.499)
  box(h,p.snow,0,.423,12.145,14.73,.201,.565)
  for(let j=-6;j<7;j++)box(h,iron,j*1.15,-1.68,12.32,.829,.93,.242)
}
function headrace(g,rng){
  box(g,grain,-10.725,12.831,depth,22.19,.284,1.935)
  for(const side of [-1,1]){
    const z=depth+side*.95
    box(g,nut,-10.754,13.27,z,22.13,1.071,.237)
    box(g,p.snow,-10.794,13.87,z,22.279,.272,.308)
    box(g,grain,-10.77,12.61,z,22.35,.309,.349)
    for(const x of [-3.06,-9.81,-16.56]){
      box(g,grain,x,1.012,z,.49,23.16,.49)
      for(const d of [-1,1]){
        rod(g,nut,[x,8.04,z],[x+d*2.85,12.611,z],.231,.182,5)
        box(g,gilt,x,10.01+d*2.21,z,.593,.22,.604)
      }
    }
    for(let j=0;j<32;j++){
      const x=-.65-j*.508
      rod(g,p.cloud,[x,12.61,z],[x,12.472-rng()**2*1.677,z],.102,.022,5)
    }
  }
  box(g,0x8ed6ec,-10.696,13.039,depth,22.29,.212,1.675)
  const rock=strata(g,rng)
  for(let j=0;j<4;j++){
    const z=1.8+j*4.01
    rock.slab(-24.34,15.6+8.27*rng(),z,4.91,6.073,-12,-1,1.021,.12)
  }
  rock.slab(-16.3,12.29,6.98,5.93,6.87,-11,-1.18,.84,.29)
  rock.slab(-13.56,6.26,13.31,4.73,5.98,-12,-2.37,.68,.39)
  rock.slab(-11.03,3.087,16.76,4.86,4.862,-13,-2.61,2.2,-.16)
  rock.grove(-12.43,8.496,12.936,8.8)
  rock.grove(-14.88,8.052,14.471,6.09)
  rock.grove(-11.76,4.235,16.32,7.51)
  rock.finish()
}
function spill(parent,rng){
  const time=catchTime(),contact=waterArc(time)
  const startAngle=Math.atan2(contact.x-axle,contact.y-high)
  const sheet=[],tones=[],index=[],steps=29,lanes=16
  const white=C(0xf8ffff),deep=C(0x56c7fc)
  const fallAt=p=>{
    if(p<.82)return waterArc(time*p/.82)
    const turn=startAngle+(p-.82)*1.795,u=(p-.82)/.18
    return {x:axle+(radius-.31*u)*Math.sin(turn),y:high+(radius-.31*u)*Math.cos(turn)}
  }
  for(let i=0;i<=steps;i++)for(let k=0;k<=lanes;k++){
    const {x,y}=fallAt(i/steps)
    const z=depth+(k/lanes-.5)*1.421
    const n=sheet.length/3
    sheet.push(x+.026*rng(),y+.055*rng(),z)
    tones.push(...deep.clone().lerp(white,.161+.32*Math.sin(2*k)**2+.43*ramp(i,14,27)).toArray())
    if(i&&k)index.push(n-1,n,n-lanes-1,n-1,n-lanes-1,n-lanes-2)
  }
  mesh(parent,vertexGeometry(sheet,null,tones,index),new T.MeshPhongMaterial({vertexColors:true,
    side:T.DoubleSide,transparent:true,opacity:.84,specular:0xbbedff,shininess:44}))
  const model=group()
  stone(model,0xc4f1ff,0,0,0,1,1,1)
  const flecks=Array.from({length:104},(_,i)=>({
    phase:rng(),side:rng()>.5?-1:1,width:.073+.136*rng(),drift:1.727*rng(),shift:i%4
  }))
  const [spray]=instances(parent,bake(model),flecks.map(()=>[0,0,0]))
  spray.frustumCulled=false
  const pose=new T.Object3D()
  return (t,reduce)=>{
    spray.visible=!reduce
    if(reduce)return
    for(const [i,f] of flecks.entries()){
      const step=(f.phase+t*(f.shift===0?1.76:.743))%1
      const size=f.width*(.3+Math.sin(Math.PI*step))
      if(f.shift===0){
        const {x,y}=fallAt(step)
        pose.position.set(x+.061,y+.046,depth+f.drift*.747-.65)
        pose.rotation.z=Math.atan2(3.29,4.905*step)
        pose.scale.set(size*.44,size*1.77,size*.44)
      }else{
        const ang=startAngle+.21+step*1.81
        const radial=radius-.214+Math.sin(step*3.14)*(.246+.273*f.drift)
        const x=radial*Math.sin(ang)+axle
        const y=radial*Math.cos(ang)+high-step*step*3.38
        pose.position.set(x,y,depth+f.side*(.41+.34*f.drift+.41*step))
        pose.rotation.z=.165
        pose.scale.set(size*.72,size*1.34,size*.84)
      }
      pose.updateMatrix();spray.setMatrixAt(i,pose.matrix)
    }
    spray.instanceMatrix.needsUpdate=true
  }
}
export const FLUME=293
export function headMill(world,r){
  const rng=random(4719)
  const m=group(world,r.center(FLUME)-24.56,r.spine(FLUME)+6.28,-FLUME)
  m.rotation.y=.326
  const shell=group(m)
  wheelhouse(shell);headrace(group(shell,0,2.3,0),rng)
  bake(shell)
  const wheel=runner(m)
  const water=spill(m,rng)
  const pools=new Pools(r)
  pools.light(r.center(FLUME)-15.35,-FLUME+10.79,7.62)
  const lights=pools.finish(world)
  return (a,t,reduce)=>{
    m.visible=a.s<FLUME+48&&a.s>FLUME-242
    lights(.426,m.visible)
    if(!m.visible)return
    wheel.rotation.z=reduce?.123:-t*wheelSpin
    water(t,reduce)
  }
}
