// Weather instruments at the ramp lips. Every cross-section has its own
// time delay and a fixed distance to its neighbour. A gust fills the mouth
// first, the tail follows and falls under gravity in a lull.
import * as T from 'three'
import {windAt} from './runners.mjs'
import {C,v,TAU} from './craft.mjs'
import {ramp} from './route.mjs'

const bands=15,sides=10,dl=.152
export function rig(points,t,anchor,reduce=false){
  const dir={},wake={}
  const phase=anchor.x*2.29+anchor.z*.87
  let {x,y,z}=anchor
  windAt(x,z,t,4,dir)
  const length=Math.hypot(dir.x,dir.z)
  const curl=reduce?0:1
  const lag=.96/(length+1.2)
  for(let i=0;i<=bands;i++){
    const u=i/bands
    windAt(anchor.x,anchor.z,t-u*lag*1.6,4,wake)
    const flow=Math.hypot(wake.x,wake.z)
    const roll=curl*u*u*(.73*Math.sin(phase+14*t-12*u)+.31*Math.sin(phase+22*t-16*u))
    const sag=(1.3+3*u)/(1+flow*.38)
    const dx=wake.x+roll*dir.z/length,dz=wake.z-roll*dir.x/length
    const dy=curl*u*.86*Math.cos(t*12+phase-10*u)-sag+.28*wake.up
    const k=1/Math.hypot(dx,dy,dz)
    if(i){x+=dx*k*dl;y+=dy*k*dl;z+=dz*k*dl}
    const p=points[i]??(points[i]={})
    p.x=x;p.y=y;p.z=z;p.dx=dx*k;p.dy=dy*k;p.dz=dz*k
    p.radius=(.318-.158*u)*(.94+roll*.06)
  }
  return points
}

export function vanes(world,hooks){
  const g=new T.BufferGeometry()
  const colors=[],indices=[],temp=[]
  const slab=bands*2*sides,red=C(0xf3431d),pale=C(0xffefcc)
  for(let h=0;h<hooks.length;h++){
    for(let j=0;j<bands;j++){
      const base=h*slab+j*2*sides
      const ink=Math.floor(j/3)%2?pale:red
      for(let k=0;k<2*sides;k++)colors.push(ink.r,ink.g,ink.b)
      for(let k=0;k<sides;k++){
        const a=base+k,b=base+(k+1)%sides
        indices.push(a,b,a+sides,b,b+sides,a+sides)
      }
    }
  }
  const pos=new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',pos)
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  const tube=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  tube.frustumCulled=false
  world.add(tube)
  const along=v(),across=v(),other=v(),p=v()
  return (a,reduce)=>{
    for(let h=0;h<hooks.length;h++){
      const start=hooks[h]
      const distance=(a.x-start.x)**2+(a.z-start.z)**2
      if(start.set&&distance>158**2)continue
      start.set=true
      rig(temp,a.airClock,start,reduce)
      for(let j=0;j<=bands;j++){
        const b=temp[j]
        along.set(b.dx,b.dy,b.dz)
        across.set(b.dz,0,-b.dx).normalize()
        other.crossVectors(along,across)
        const offset=h*slab+j*2*sides
        for(let k=0;k<sides;k++){
          const angle=k*TAU/sides
          p.set(b.x,b.y,b.z).addScaledVector(across,b.radius*Math.cos(angle))
            .addScaledVector(other,b.radius*Math.sin(angle))
          if(j<bands)pos.setXYZ(offset+k,p.x,p.y,p.z)
          if(j)pos.setXYZ(offset-sides+k,p.x,p.y,p.z)
        }
      }
    }
    pos.needsUpdate=true
    g.computeVertexNormals()
  }
}

// Lean the upper crown using the local wind and damped, lagging movement
// while keeping the root pinned. The shadow pass uses the same matrix.
export function sway(grove,a,reduce,dt){
  const w=grove.wind??(grove.wind={})
  const t=a.airClock
  for(const tree of grove.trees){
    const inst=tree.instanceMatrix,m=inst.array
    const g=tree.userData.spring??(tree.userData.spring=new Float32Array(tree.count*2))
    for(let i=0;i<tree.count;i++){
      const j=i*16,x=m[j+12],z=m[j+14],s=m[j+5]
      const weight=reduce?0:1-ramp((a.x-x)**2+(a.z-z)**2,57**2,108**2)
      const bend=weight*(.007+.0023*Math.sin(t*2.6+x*.38+z*.24)+.001*Math.cos(t*5.43+x))
      windAt(x,z,t-.21,4.5,w)
      const decay=1/(1+dt*10+dt*dt*61)
      for(let k=0;k<2;k++){
        const target=(k?w.z:w.x)*bend*s
        const idx=j+4+2*k,vel=i*2+k
        g[vel]=(g[vel]+dt*61*(target-m[idx]))*decay
        m[idx]=reduce?0:m[idx]+dt*g[vel]
      }
    }
    inst.needsUpdate=true
  }
}
