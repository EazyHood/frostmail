// Two cabins are counterweights on a reversible mountain tram. Their
// hangers track the tangent of the carrying cable, while the carriage
// has its own pendulum. At a terminal both cabins dwell for boarding.
import {box,group,bake,pipe,rod,stone,palette as p} from './craft.mjs'
import {ground} from './valley.mjs'
import {clamp} from './route.mjs'
import {carrier,trolley,passage,setback} from './haul.mjs'
export {carrier,trolley,passage,setback} from './haul.mjs'
import {gondola} from './landmarks.mjs'

import {tramEnds as targets} from './lots.mjs'
export function tramSites(book){
  // Reuse the footprints of existing solid pines, leaving both the
  // course layouts and all the old paths through the forest intact.
  return targets.map(([x,z,top])=>{
    const a=book.trees.find(q=>(q.x-x)**2+(q.z-z)**2<1.25)
    return a?{point:a,x:a.x,z:a.z,y:ground(a.x,a.z),top}:null
  })
}
function landing(parent,a,b){
  const c=trolley(a,b,0,0)
  const t=group(parent,a.x,c.y-3.61,a.z)
  t.rotation.y=c.yaw
  const x=setback
  box(t,steel,3.43,-.18,0,7.24,.42,2.43)
  box(t,porcelain,3.48,.081,0,7.29,.182,2.48)
  for(let s of [-1,1]){
    rod(t,steel,[0,-3.137,s*.39],[6.67,-.28,s*1.141],.164,.174,6)
    box(t,red,x,.071,1.24*s,3.84,.17,.151)
    box(t,steel,1.69,1.14,1.12*s,3.01,.1,.1)
    for(const xx of [1.195,2.96,6.94]){
      box(t,steel,xx,1.05,1.09*s,.135,2.101,.141)
      box(t,porcelain,xx,1.64,1.09*s,.16,.176,.15)
    }
    // The cable rises and falls all the way to the stationary pulley.
    const endpoint=carrier(a,b,0,s)
    const y=endpoint.y-c.y+3.61
    box(t,steel,0,y-1.07,2.96*s,.51,1.49,.59)
    rod(t,gold,[0,y-.32,2.59*s],[0,y-.32,3.32*s],.37,.37,12)
  }
  box(t,steel,x,1.17,0,.158,2.33,.157)
  box(t,red,x,2.28,0,3.99,.171,1.856)
  box(t,porcelain,x,2.419,0,4.173,.145,1.942)
  box(t,0xffcd6b,6.42,2.11,0,.51,.231,.492,0,'light')
  box(t,steel,6.97,1.051,0,.118,.11,2.29)
}
const steel=0x2b4655,gold=0xeeaf57,porcelain=0xe7f2fa,red=0xb84030
function tower(parent,a,yaw,terminal){
  const m=group(parent,a.x,a.y,a.z)
  m.rotation.y=yaw
  const h=a.top-a.y
  rod(m,0x535565,[0,-1.1,0],[0,1.23,0],1.29,1.16,8)
  rod(m,porcelain,[0,1.2,0],[0,1.5,0],1.25,1.21,8)
  const count=Math.floor(h/3.18)
  for(let i=0;i<4;i++){
    const v=group(m);v.rotation.y=i*Math.PI/2
    const point=(s,u)=>[s*(.895-u*.456),1.27+(h-1.27)*u,.895-u*.456]
    rod(v,steel,point(1,0),point(1,1),.15,.112,5)
    for(let k=0;k<count;k++){
      const t=k/count,u=(k+1)/count,x=k%2?1:-1
      rod(v,k>count-3?red:steel,point(x,t),point(-x,u),.075,.071,4)
      rod(v,k%3?steel:gold,point(-1,u),point(1,u),.09,.086,4)
    }
  }
  for(let s of [-1,1]){
    rod(m,steel,[0,h-4,0],[0,h,s*3.69],.188,.159,6)
    box(m,red,0,h-.17,s*2.77,1.79,.71,1.42)
    box(m,steel,0,h+.143,s*2.77,2.09,.25,1.7)
    box(m,porcelain,0,h+.31,s*2.77,2.13,.19,1.83)
    rod(m,steel,[0,h+.31,s*3.45],[0,h+1.38,s*3.45],.099,.07,5)
    stone(m,gold,0,h+1.38,s*3.45,.206,.233,.19)
  }
  box(m,steel,0,h-.23,0,1.09,.41,7.98)
  box(m,porcelain,0,h+.02,0,1.21,.19,8.12)
  const w=terminal?4.12:2.05
  box(m,red,0,h+1.33,0,w,2.73,w)
  for(let j=0;j<4;j++){
    const f=group(m)
    f.rotation.y=j*Math.PI*.5
    box(f,p.navy,0,h+1.53,w*.502,w-.17,1.23,.091)
    for(let s of [-1,1])box(f,0xffc26c,s*w*.213,h+1.57,w*.537,w*.377,.904,.127,0,'light')
  }
  rod(m,steel,[0,h+2.6,0],[0,h+4.85,0],w*.925,.22,4).rotation.y=Math.PI/4
  rod(m,porcelain,[0,h+2.91,0],[0,h+5.12,0],w*.932,.15,4).rotation.y=Math.PI/4
  rod(m,gold,[0,h+5,0],[0,h+6.1,0],.107,.09)
  stone(m,gold,0,h+6.26,0,.35,.48,.35)
}
export function tramway(world,sites){
  const metal=group(world),stock=gondola(),legs=[]
  for(const [i,a] of sites.entries()){
    if(!a)continue
    const b=sites[i+1],near=b||sites[i-1]
    if(!near)continue
    tower(metal,a,carrier(a,near,0,0).yaw,!b||!i)
    if(!b)continue
    landing(metal,a,b);landing(metal,b,a)
    const period=2*(Math.hypot(b.x-a.x,b.z-a.z)-2*setback)/6.93
    for(const side of [-1,1]){
      const path=Array.from({length:19},(_,j)=>{
        const {x,y,z}=carrier(a,b,j/18,side)
        return [x,y,z]
      })
      pipe(metal,steel,path,.075,24,4)
      const car=stock.clone()
      car.rotation.order='YXZ';world.add(car)
      legs.push({a,b,side,period,i,car})
    }
  }
  bake(metal,false)
  return (a,t,reduce)=>{
    for(const {a:start,b,side,period,i,car} of legs){
      const phase=t/period+.19+i*.066
      let u=passage(reduce?.198:phase)
      const pos=trolley(start,b,side===1?u:1-u,side)
      car.position.set(pos.x,pos.y,pos.z)
      car.rotation.y=pos.yaw
      car.rotation.z=reduce?0:.017*Math.sin(t*1.82+i)+pos.pitch*.087
      car.rotation.x=reduce?0:clamp(.006*a.breeze.z+.02*Math.sin(t*.91+i+side),-.12,.12)
      // Let the frustum and atmospheric haze handle distance.
    }
  }
}
