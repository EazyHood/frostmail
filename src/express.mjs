import * as T from 'three'
import {C,v,TAU,group,instances,box,bake,rod,patch,oval,light,hoop,palette as p} from './craft.mjs'
import {windowThrough} from './viaduct.mjs'
import {rail,railY,ground} from './valley.mjs'
import {random,clamp,curve} from './route.mjs'
import {envelope} from './courier.mjs'
const steam=C(0xfff6e2)
function bridge(){
  const arch=group()
  for(const sign of [-1,1]){
    const z=sign*2.62
    for(let k=0;k<18;k++){
      const u=Math.PI*k/18,w=Math.PI*(k+1)/18
      const x=10.2*Math.cos(u),y=-13.25+10.2*Math.sin(u),x2=10.2*Math.cos(w),y2=-13.25+10.2*Math.sin(w)
      const pts=[[x,y,z],[x2,y2,z],[x,-1.2,z],[x2,-1.2,z]]
      patch(arch,k%3?0x804236:0x884838,pts,[0,1,2,2,1,3,2,1,0,3,1,2])
      rod(arch,k%2?0xb5825c:0xab7758,[x,y,z],[x2,y2,z],.56,.56,6)
      const face=[[x,y,2.62],[x,y,-2.62],[x2,y,2.62],[x2,y,-2.62]]
      if(sign>0)patch(arch,0x70473d,face,[0,1,2,2,1,3,2,1,0,3,1,2])
    }
    box(arch,p.milk,0,-1.41,z,27,.46,.24)
    box(arch,0xf2eeea,0,-.47,z,27,.46,.33)
    box(arch,p.navy,0,.92,z,27,.124,.14)
    for(let k=-4;k<=4;k++)box(arch,p.navy,k*3,.29,z,.102,1.35,.11)
    box(arch,p.ink,0,-.08,sign*.81,27,.18,.17)
    box(arch,0xad7456,sign*11.94,-6.28,0,3.55,11.31,5.28)
    box(arch,0x714131,sign*11.94,-6.21,0,3.12,11.23,5.55)
    for(let j=-2;j<=2;j++)oval(arch,0xffbe45,j*5,-.99,z+sign*.22,.16,.18,.17,'light')
  }
  box(arch,0x633734,0,-1.04,0,27,1.82,5.34)
  box(arch,p.snow,0,-.31,0,27,.33,5.45)
  return bake(arch,false)
}
function car(engine,k){
  const base=group(),body=group(base),accent=k%2?0x00777e:0xb6302c
  box(body,0x1d2f3b,0,1.13,0,10.69,.77,3.28,.16)
  box(body,0x182633,0,.88,0,11.76,.31,.59)
  box(body,0xf7ad54,0,1.61,0,10.33,.21,3.29)
  if(engine){
    rod(body,p.ink,[-2.11,2.64,0],[4.57,2.64,0],1.49,1.46,20)
    rod(body,p.rope,[4.55,2.64,0],[4.89,2.64,0],1.56,1.51,20)
    for(const x of [.41,2.6,3.83])rod(body,0xc6853c,[x,2.64,0],[x+.155,2.64,0],1.5,1.5,20)
    rod(body,p.ink,[3.28,3.5,0],[3.28,5.42,0],.53,.7,14)
    rod(body,0x592c31,[3.28,5.3,0],[3.28,5.81,0],.87,.82,14)
    box(body,p.red,-3.2,3.09,0,3.87,3.29,3.32,.16)
    box(body,p.ink,-3.2,4.81,0,4.35,.42,3.89,.14)
    box(body,p.snow,-3.2,5.09,0,4.31,.26,3.85,.117)
    box(body,p.red,5.12,1.06,0,1.36,1.13,3.67,.21)
    oval(body,0xffffb6,5,3.03,0,.23,.47,.47,'light')
    for(const sign of [-1,1])box(body,p.sun,-3.28,3.57,sign*1.67,2.26,1.31,.127,.11,'light')
  }else{
    box(body,accent,0,2.74,0,10.04,2.82,3.32,.26)
    box(body,p.ink,0,4.38,0,10.64,.51,3.65,.26)
    box(body,p.snow,0,4.67,0,10.65,.32,3.59,.16)
    for(const sign of [-1,1]){
      box(body,p.milk,0,2.23,sign*1.671,9.63,.15,.114)
      for(let i=-2;i<=2;i++)box(body,i%2?0xffcb61:0xffdf82,i*1.91,3.22,sign*1.675,1.39,1.21,.119,.08,'light')
    }
  }
  for(let i=-2;i<=2;i++)for(const sign of [-1,1]){
    const x=i*2.08
    rod(body,p.navy,[x,.77,sign*.98],[x,.77,sign*1.5],.781,.781,12)
    rod(body,p.berry,[x,.77,sign*1.48],[x,.77,sign*1.57],.5,.5,12)
    rod(body,p.sun,[x,.77,sign*1.57],[x,.77,sign*1.63],.21,.21,10)
  }
  bake(body,false)
  if(engine)light(base,5.87,3.07,0,8.49,0xffc467,.88)
  return base
}
export function railway(world,book){
  const pier=group()
  box(pier,0x74493b,0,-.5,0,5.61,1,5.41)
  box(pier,0x825340,0,-.5,0,4.91,1.04,5.79)
  box(pier,0xa77858,0,0,0,6.15,.035,6.12)
  box(pier,p.snow,0,.024,0,6.18,.011,6.14)
  bake(pier,false)
  const arches=[],pillars=[]
  const rot=x=>-Math.atan((rail(x+1)-rail(x-1))*.5)
  for(const q of book.piers){
    const y=railY(q.x)-11.8
    pillars.push([q.x,y,q.z,rot(q.x),1,y-ground(q.x,q.z)+4])
    const j=q.x+13.5
    arches.push([j,railY(j),(rail(q.x)+rail(q.x+27))*.5,rot(j),1/Math.cos(rot(j))+.003,1])
  }
  const focus={value:new T.Vector4()}
  windowThrough([...instances(world,pier,pillars),...instances(world,bridge(),arches)],focus)
  const cars=Array.from({length:6},(_,i)=>car(i===0,i))
  world.add(...cars)
  const origin=group(world)
  for(const k of [-1,1])for(let i=0;i<10;i++){
    const x=k*(4.8+i*3),z=rail(x)
    box(origin,0xffb940,x,railY(x)+1.07,z-2.5,.36,.37,.4,.052,'light')
  }
  bake(origin,false)
  return (a,t,reduce,paint)=>{
    focus.value.set(a.x,a.y+1.18,a.z,a.phase==='go'?.72+a.fold*2.48:0)
    const active=a.completed
    const front=a.phase==='festival'?Math.min(95,-93+24.4*a.ending):active?((t*19.8+600)%654)-279: -28
    for(const [j,body] of cars.entries()){
      const x=front-11.45*j
      body.visible=active&&Math.abs(x)<324
      if(!body.visible)continue
      body.position.set(x,railY(x)+.08,rail(x))
      body.rotation.y=rot(x)
      body.rotation.z=.006
    }
    if(active&&!reduce){
      for(let i=0;i<39;i++){
        const u=(t*.58+i/39)%1
        const x=front+3.39-u*31
        paint.put(x,railY(x)+6+u*12,rail(x)+Math.sin(21*u)*.58,2+6*u,steam,.86*(1-u),3)
      }
    }
  }
}
