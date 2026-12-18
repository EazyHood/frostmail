// Jointed slabs slope in the direction of the bedrock. Broken cornices
// carry the same ridgeline around each shoulder of a pass.
import {mesh,C,TAU,vertexGeometry} from './craft.mjs'

export function strata(parent,rng){
  const xyz=[],tones=[]
  const wall=[0x48627a,0x58728a,0x728699,0x475c76,0x8999ae,0x6f849c].map(C)
  const frost=[0xc5ddf3,0xeaf7ff,0xa2bedb,0xdbeeff,0xf9feff].map(C)
  function tri(a,b,c,ink,l=1,k=l,h=l){
    xyz.push(...a,...b,...c)
    for(const w of [l,k,h])tones.push(ink.r*w,ink.g*w,ink.b*w)
  }
  function slab(x,y,z,rx,rz,base,drift=0,lean=0,angle=0){
    const n=10
    const height=y-base
    const top=Math.min(rx,rz,height*.37)
    const nodes=Array.from({length:n},(_,i)=>{
      const a=(i+.6*rng())*TAU/n
      const dx=Math.cos(a),dz=-Math.sin(a)
      const k=(.887+.15*rng())/Math.pow(dx**4+dz**4,.25)
      return {dx:dx*k,dz:dz*k,r:top*(.42*rng()+dx*.263+dz*.172),fold:rng()}
    })
    const css=Math.cos(angle),sn=Math.sin(angle)
    const belt=(t,r,h,split=0)=>nodes.map(({dx,dz,r:rise,fold})=>{
      const u=rx*dx*(r+split*fold),v=rz*dz*(r+.066*fold)
      return [x+u*css-v*sn+drift*(1-t),base+height*t+rise*t+h*top,z+u*sn+v*css+lean*(1-t)]
    })
    const skirt=belt(0,1.36,-.118,.15),a=belt(.48,1.22,.013,.27)
    const b=belt(.833,1,-.02,.122),ledge=belt(1,.797,0,.13)
    const lip=belt(1,.85,.055,.135),crown=belt(1,.568,.328)
    const peak=[x,y+.634*top,z]
    for(let i=0;i<n;i++){
      const j=(i+1)%n,tint=wall[Math.floor(wall.length*rng())]
      const shade=.76+.28*rng()
      for(const [low,high,m,v] of [[skirt,a,.48,.76],[a,b,.72,shade],[b,ledge,shade,.97]]){
        tri(low[i],low[j],high[i],tint,m,m,v)
        tri(low[j],high[j],high[i],tint,m,v,v)
      }
      const slip=.14+nodes[i].fold**2*.85
      const foot=[0,1,2].map(n=>lip[i][n]*(1-slip)+b[i][n]*slip)
      const flank=[0,1,2].map(n=>lip[j][n]*.877+lip[i][n]*.123)
      tri(foot,flank,lip[i],frost[2])
      tri(ledge[i],ledge[j],lip[i],frost[0])
      tri(ledge[j],lip[j],lip[i],frost[0])
      tri(lip[i],lip[j],crown[i],frost[0])
      tri(lip[j],crown[j],crown[i],frost[3])
      tri(crown[i],crown[j],peak,i%4===0?frost[4]:frost[1])
    }
  }
  // Small clumps of subalpine spruce rooted in the sheltered benches.
  function grove(x,y,z,height){
    const n=7
    const ring=(t,r,phase)=>Array.from({length:n},(_,i)=>{
      const a=i*TAU/n+phase,w=r*height*(.86+rng()*.24)
      return [x+w*Math.cos(a),y+height*(t-rng()*.04),z-w*Math.sin(a)]
    })
    const spruce=C(rng()<.6?0x253e4a:0x2c5055)
    for(let k=0;k<3;k++){
      const at=.233*k,r=.231-k*.046
      const a=ring(at-.06,r,k),b=ring(at+.066,r*.87,k)
      const tip=[x,y+(at+.583)*height,z]
      for(let i=0;i<n;i++){
        const j=(i+1)%n
        tri(a[i],a[j],b[i],spruce);tri(a[j],b[j],b[i],spruce)
        tri(b[i],b[j],tip,frost[0],.77,.78,1.09)
      }
    }
  }
  function finish(){
    return mesh(parent,vertexGeometry(xyz,null,tones),0xffffff)
  }
  return {slab,grove,finish}
}

// Secondary ridges are rooted in the actual banks of each descent.
// Avalanche gullies open the skyline at intervals so the far peaks
// reappear rather than passing the player behind a continuous wall.
export function shoulder(parent,r,first,last,rng,material){
  const spine=strata(parent,rng)
  const seed=r.seed%37
  for(const sign of [-1,1]){
    for(let s=first+rng()*6;s<last;s+=4.69+rng()*5.12){
      const hollow=Math.sin(s*.053+seed+sign*1.155)+.65*Math.sin(.16*s+sign*.84)
      if(hollow<-.74)continue
      const broad=rng()>.41,span=broad?5.47+rng()*3.84:2.94+rng()*2.04
      const x=sign*(47.77+rng()*6.2)
      const y=r.height(s,x)
      const height=span*(.36+.532*rng()+.361*hollow)
      const east=r.center(s)+x
      spine.slab(east,y+height,-s,span,span*(.56+.61*rng()),y-span*3.527,
        sign*1.42,-.51,rng()*.94)
      if(hollow>.262&&rng()>.533){
        const extent=1.14+2.46*rng()
        spine.slab(east+sign*1.947,y+height+extent*2.167,-s+span*.145,span*.517,
          span*.524,y-8.241,sign*1.23,-.811,rng())
      }
    }
    // Forest at this height grows in isolated islands of thin firs.
    // Stagger the sites and shorten the trees near the snow line.
    for(let s=first+1.23;s<last;s+=5.74+rng()*5.14){
      const cover=Math.sin(s*.091+sign*1.311+seed)+.61*Math.sin(.041*s+sign*1.81)
      if(cover<-.82)continue
      const trees=1+Math.floor(2.71*rng()+Math.max(cover,0)*1.741)
      for(let j=0;j<trees;j++){
        const u=s+5.4*rng()
        const x=sign*(37.49+7.973*rng())
        const h=6.942+rng()*4.57+cover*1.344
        spine.grove(r.center(u)+x,r.height(u,x)-h*.173,-u,h)
      }
    }
  }
  const crag=spine.finish()
  crag.material=material
  crag.castShadow=false
  return crag
}
