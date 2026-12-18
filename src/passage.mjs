// The down mail crosses the start in both the opening shot and the
// playable route. The train, carriage wheels, coupling rods, shadows and
// steam share a metre clock. Both portals bury the consist out of sight.
import {group,box,rod,patch,stone,bake,instances,TAU,C,palette as p,overhead} from './craft.mjs'
import {bridge} from './express.mjs'
import {cloud} from './flurry.mjs'
import {car} from './locomotive.mjs'
import {ramp} from './route.mjs'
const brass=0xf3b35b,brick=0xa64b32,stonework=0x815657,copper=0x226a73
const air=C(0xfff5ef),shade=C(0xecdee2),mist=C(0xcedef3),spark=C(0xffb050)
function spire(g,x,y,z){
  const m=group(g,x,y,z)
  m.scale.setScalar(.772)
  m.position.y-=1.16
  const form=(col,b,t,r,w=r,n=12,style='paint')=>rod(m,col,[0,b,0],[0,t,0],r,w,n,style)
  form(stonework,-18,.61,3.31,2.37,8)
  form(p.navy,.6,1.03,3.02,3.35)
  form(p.snow,1,1.33,3.44,3.31)
  form(brick,1.36,6.75,2.77,2.77,8).rotation.y=Math.PI/8
  for(let j=0;j<4;j++){
    const side=group(m)
    side.rotation.y=j*TAU/4
    rod(side,p.navy,[0,4.26,2.31],[0,4.26,2.76],1.935,1.796,24)
    rod(side,brass,[0,4.26,2.72],[0,4.26,2.849],1.693,1.64,24)
    rod(side,0xffde95,[0,4.26,2.822],[0,4.26,2.876],1.49,1.48,24,'light')
    for(let k=0;k<12;k++){
      const tooth=group(side,0,4.26,2.92)
      tooth.rotation.z=k*TAU/12
      box(tooth,p.navy,0,1.256,0,.106,k%3?.201:.346,.067)
    }
    for(let k of [-1,1]){
      box(side,brass,k*1.91,4.11,2.133,.154,5.96,.149)
      const hand=group(side,0,4.26,2.97)
      hand.rotation.z=k*.91
      box(hand,p.navy,0,k===1?.393:.517,0,.156,k===1?.84:1.19,.12)
    }
  }
  form(copper,6.72,7.15,2.99,3.355)
  form(p.snow,7.14,7.53,3.35,3.24)
  form(copper,7.51,9.96,3.21,1.45)
  form(p.snow,8.94,10.04,2.38,1.52)
  form(p.navy,10.04,10.64,1.78,1.7)
  form(0xffc15a,10.64,12.44,1.238,1.246,12,'light')
  for(let i=0;i<8;i++){
    const x=1.241*Math.sin(i*TAU/8),z=1.246*Math.cos(i*TAU/8)
    rod(m,p.navy,[x,10.49,z],[x,12.63,z],.121,.085,5)
  }
  form(copper,12.42,16.51,2.041,.112,8)
  form(p.snow,15.3,16.69,.796,.12,8)
  form(brass,16.5,17.86,.101,.067,5)
  stone(m,brass,0,17.91,0,.36,.48,.36)
  const flag=[[0,17.731,0],[3.31,17.13,0],[2.42,16.82,0],[3.227,16.38,0],[0,16.596,0]]
  patch(m,p.red,flag,[0,2,1,0,4,2,1,2,0,2,4,0,2,3,4,4,3,2])
}

function cutting(parent,s){
  const base=group(parent,44.9*s,0,0)
  base.rotation.y=-s*Math.PI/2
  for(let b of [-1,1]){
    box(base,stonework,b*4.71,-4.65,-6.69,3.16,21.3,13.5)
    box(base,brick,b*3.686,2.93,.165,.765,6.66,.861)
    box(base,p.snow,b*3.686,6.31,.198,1.21,.327,1.173)
    for(let i=0;i<5;i++){
      box(base,0x8b4538,b*6.13,.31,-i*3.25,1.93,14.06,1.37)
      box(base,p.milk,b*6.13,6.014,-i*3.25,2.04,.46,1.6)
    }
  }
  box(base,p.ink,0,3.17,-11,7.118,8.77,1.01)
  box(base,brick,0,7.12,-6,12.8,1.38,14.49)
  box(base,p.navy,0,7.81,-6,14.19,.54,15.5)
  box(base,p.snow,0,8.17,-6,14.26,.61,15.69,.18)
}
export function crossing(world,route){
  const s=87,y=route.spine(s)+19.22,x=route.center(s),z=-s
  const root=overhead(world,s-7,s+7,x,y,z)
  const stone=group(root),wood=group(root)
  const stride=37.8
  instances(root,bridge(),[-1,0,1].map(i=>[i*stride,0,0,0,1.403,1.046]),false)
  for(let side of [-1,1]){
    box(stone,0x82463b,side*stride*.5,-16.2,0,8.16,25.25,5.23)
    box(stone,0x5c4745,side*stride*.5,-13.13,0,7.56,1.64,6.13)
    box(stone,0xffdfbc,side*stride*.5,-13.82,0,8.14,.416,6.52)
    box(stone,0xba804f,side*stride*.5,-8.56,0,4.35,3.96,5.57)
    box(stone,p.snow,side*stride*.5,-6.63,0,4.76,.22,5.938)
    box(wood,0x2b3741,0,.003,side*1.438,95,.109,.185)
    for(let i=-6;i<=6;i++){
      const X=i*6.11
      rod(wood,p.navy,[X,.38,side*2.537],[X,2.346,side*2.537],.067,.073,5)
      box(wood,0xffbd64,X,2.437,side*2.537,.316,.51,.312,0,'light')
      box(wood,p.navy,X,2.735,side*2.537,.472,.176,.471)
      box(wood,p.snow,X,2.861,side*2.537,.47,.122,.47)
    }
    cutting(stone,side)
  }
  for(let i=-58;i<=58;i++)box(wood,p.rope,i*.777,-.061,0,.221,.095,3.685)
  spire(stone,-stride*.5+1.61,-2.22,5.56)
  bake(stone);bake(wood,false)
  const cars=Array.from({length:5},(_,j)=>car(j===0,j))
  for(let q of cars)root.add(q.base)
  const plume=cloud(root)
  return (a,t,reduce,height)=>{
    root.visible=a.s<144
    if(!root.visible)return
    const speed=9.21,run=reduce?6.2:(speed*t+31)%181-58
    for(let j=0;j<cars.length;j++){
      const d=run-11.45*j
      const {base,update}=cars[j]
      if(Math.abs(d)>51){base.visible=false;continue}
      update(d,t,reduce,{x:d,y:.064,z:0,yaw:0,pitch:0})
    }
    plume.begin()
    if(!reduce&&run>-50&&run<67){
      for(let j=0;j<23;j++){
        const v=(j/23+t*.406)%1,x=run+3.27-v*speed/.406
        const opacity=(1-ramp(v,.242,1))*ramp(x,-43,-37)*(1-ramp(x,39,44))
        const y=5.849+Math.pow(v,.685)*8.167+v*Math.sin(8.04*v+j)
        const k=v*v*11.9,r=2.11+v*8.964
        plume.put(x-k,y,.17,r,air,opacity,4,v*7+j)
        plume.put(x-k+.33*r,y-.28*r,.096,r*.85,shade,opacity*.773,4,j-v*4)
        plume.put(x-k-.281*r,y-.09*r,.15,r*.82,mist,opacity*.684,3)
        plume.put(x-k-.31,y+.53,.74,.193,spark,opacity*.61,1)
      }
    }
    plume.end(height)
  }
}
