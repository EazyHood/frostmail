import * as T from 'three'
import {C,group,instances,vertexGeometry,box,bake,patch,mesh,palette as p} from './craft.mjs'
import {concourse} from './concourse.mjs'
import {tunnel} from './tunnels.mjs'
import {car,trackAt,runAt,festivalTime,goodsAt,goodsSpeed} from './locomotive.mjs'
import {supports,vault} from './masonry.mjs'
import {windowThrough} from './viaduct.mjs'
import {rail,railY} from './valley.mjs'
import {ramp} from './route.mjs'
const steam=C(0xe4f2ff),edge=C(0xffdead),cinder=C(0xff913d)
export function bridge(){
  const arch=group()
  const bulb=new T.IcosahedronGeometry(.174,0)
  vault(arch)
  for(const sign of [-1,1]){
    const z=sign*2.62
    for(let k=0;k<18;k++){
      const u=Math.PI*k/18,w=Math.PI*(k+1)/18
      const x=10.2*Math.cos(u),y=-13.25+10.2*Math.sin(u),x2=10.2*Math.cos(w),y2=-13.25+10.2*Math.sin(w)
      const pts=[[x,y,z],[x2,y2,z],[x,-1.2,z],[x2,-1.2,z]]
      patch(arch,k%3?0x804236:0x884838,pts,[0,1,2,2,1,3,2,1,0,3,1,2])
    }
    box(arch,p.milk,0,-1.41,z,27,.46,.24)
    box(arch,0xf2eeea,0,-.47,z,27,.46,.33)
    box(arch,p.navy,0,.92,z,27,.124,.14)
    box(arch,p.navy,0,.42,z,27,.059,.113)
    for(let i=0;i<3;i++){
      const j=i-1
      box(arch,p.milk,j*11,-2.97,z+sign*.11,.7,.115,.41)
      if(j)box(arch,0x9c4c2e,j*11.72,-4.09,z,.52,4.37,.49)
    }
    for(let k=-4;k<=4;k++)box(arch,p.navy,k*3,.29,z,.102,1.35,.11)
    box(arch,0xad7456,sign*11.94,-6.28,0,3.55,11.31,5.28)
    box(arch,0x714131,sign*11.94,-6.21,0,3.12,11.23,5.55)
    box(arch,0x754938,sign*11.875,-12.344,0,3.36,1.927,5.46)
    box(arch,0x5f3b3a,sign*11.723,-13.387,0,3.626,.514,5.932)
    box(arch,0xc48a6a,sign*11.57,-13.188,0,3.9,.282,6.101)
    for(let j=-2;j<=2;j++)mesh(arch,bulb,0xffbe45,j*5,-.99,z+sign*.22,'light')
  }
  box(arch,0x633734,0,-1.04,0,27,1.82,5.34)
  box(arch,p.snow,0,-.31,0,27,.33,5.45)
  return bake(arch,false)
}
function rails(world){
  // Gauge and elevation come from the same rail samples as the wheelsets.
  const xyz=[],tint=[],tri=[],sleepers=[]
  for(const side of [-1,1]){
    let i=0
    for(let d=-338;d<=370;d+=.88){
      const {x,y,z,yaw}=trackAt(d)
      const s=Math.sin(yaw),c=Math.cos(yaw)
      const start=xyz.length/3
      const section=[[1.34,-.148,0x353443],[1.34,0,0xd3c9a2],[1.54,0,0xaab6c5],[1.54,-.148,0x3c3139]]
      for(const [q,h,col] of section){
        xyz.push(x+q*s*side,y+h,z+q*c*side)
        tint.push(...C(col).toArray())
      }
      if(side>0)sleepers.push([x,y-.18,z,yaw])
      if(i>0)for(let j=0;j<3;j++){
        const k=start+j
        tri.push(k-4,k-3,k,k,k-3,k+1)
      }
      i++
    }
  }
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const runners=new T.Mesh(vertexGeometry(xyz,null,tint,tri),m)
  world.add(runners)
  const plank=group()
  box(plank,0x8a5339,0,0,0,.31,.13,3.89)
  instances(world,bake(plank,false),sleepers,false)
}

export function railway(world,book){
  const arches=[],pillars=[]
  const rot=x=>-Math.atan((rail(x+1)-rail(x-1))*.5)
  for(const q of book.piers){
    const y=railY(q.x)-11.8
    pillars.push([q.x,y,q.z,rot(q.x)])
    const j=q.x+13.5
    arches.push([j,railY(j),(rail(q.x)+rail(q.x+27))*.5,rot(j),1/Math.cos(rot(j))+.003,1])
  }
  tunnel(world,-324);tunnel(world,351)
  rails(world)
  concourse(world)
  const focus={value:new T.Vector4()}
  windowThrough([...supports(world,pillars),...instances(world,bridge(),arches)],focus)
  const cars=Array.from({length:6},(_,i)=>car(i===0,i))
  for(let vehicle of cars)world.add(vehicle.base)
  const under=new T.PointLight(0xffad5b,0,7.32,1.76)
  world.add(under)
  const origin=group(world)
  for(const k of [-1,1])for(let i=0;i<10;i++){
    const x=k*(4.8+i*3),z=rail(x)
    box(origin,0xffb940,x,railY(x)+1.07,z-2.5,.36,.37,.4,.052,'light')
  }
  bake(origin,false)
  let epoch=null
  return (a,t,reduce,paint)=>{
    focus.value.set(a.x,a.y+1.18,a.z,a.phase==='go'?.72+a.fold*2.48:0)
    if(!a.completed){
      for(let vehicle of cars)vehicle.base.visible=false
      epoch=null;under.intensity=0
      return
    }
    if(a.phase==='festival'||a.phase==='rest')epoch=t-festivalTime(a.ending||0,reduce)
    else if(epoch===null)epoch=t-festivalTime(a.ending||0,reduce)
    const downhill=a.course?.id==='arch'
    const elapsed=a.railClock??Math.min(0,t-2.4)
    const run=downhill?goodsAt(elapsed):a.course?runAt(elapsed):runAt(t-epoch)
    for(const [j,vehicle] of cars.entries())vehicle.update(run-11.45*j,t,reduce)
    under.intensity=cars[0].base.visible?11.9:0
    under.position.set(.21,2.03,-3.6).applyEuler(cars[0].base.rotation).add(cars[0].base.position)
    if(!reduce&&cars[0].base.visible){
      const front=trackAt(run+3.28)
      const exit=ramp(front.x,-324,-287)*(1-ramp(front.x,332,351))
      // Three turbulent lobes per exhaust stroke. The old end drifts
      // with the crosswind after the locomotive has left it behind.
      for(let i=0;i<20;i++){
        const age=(t*.588+i/20)%1
        const plume=age*age
        const puff=trackAt(run+3.28-age*(downhill?goodsSpeed*1.65:40.26))
        const life=(1-ramp(age,.21,1))*exit
        const y=puff.y+5.84+Math.pow(age,.72)*12.41
        const drift=age*.81*Math.sin(i*4.78+age*12)
        const bend=puff.z+plume*a.breeze.z+.42*Math.cos(i*2.31)*age
        const x=puff.x+1.94*age+plume*a.breeze.x+drift
        const r=1.21+6.07*age
        paint.put(x,y,bend,r,steam,life*.99,4,i+age*4)
        paint.put(x+.31*r,y-.34*r,bend-.15*r,r*.86,steam,life*.64,3)
        paint.put(x-.27*r,y+.17*r,bend+.14*r,r*.94,edge,life*.62,4,i-age*3)
        if(i%3)paint.put(x+drift,y+age*4.4,bend+.73*age,.14+.26*age,cinder,life*.86,1)
      }
    }
  }
}
