import {clamp,lerp,ramp} from './route.mjs'
import {TAU} from './craft.mjs'

// A polar elevation grid. Coordinates wrap east to west. Moving downhill
// damps short spurs first, gathers their runoff and spreads a talus fan
// under the main summit. The ridge receives the sharpest cracks, with
// smooth, light-catching snowfields lower down.
const wave=(a,n,p)=>Math.sin(n*a+p)
const freqs=[5,9,17,34,67,133,278]
function crags(x,seed,fall){
  let sum=0,gain=.108
  for(let i=0;i<freqs.length;i++){
    const f=freqs[i],p=seed*(.731+i*.338)
    const a=wave(x,f,p)+.31*wave(x,f+3,p+.69)
    sum+=(.64-Math.abs(a))*gain
    gain*=fall
  }
  return sum
}
const grey=(x,n,seed)=>1-Math.abs(wave(x,n,seed))
function crown(a,seed,layer,fall){
  const saddle=Math.exp((Math.cos(a-.33)-1)*65)
  const shoulder=.039*wave(a,3,seed*.469)+.018*wave(a,8,seed)
  const cliff=crags(a+.021*wave(a,6,seed+.6),seed,fall)
  return clamp([.161,.094,.028][layer]+shoulder+cliff*[.98,.89,.62][layer]-.075*saddle,-.057,.336)
}
const known=new Map()
export function highland(level,layer){
  const tag=level*3+layer
  if(known.has(tag))return known.get(tag)
  const N=[830,1040,717][layer],L=[24,32,23][layer]
  const size=(N+1)*(L+1)
  const xyz=new Float32Array(size*3),slope=new Float32Array(size*2),ids=new Uint16Array(N*L*6)
  const d=531-86*layer,seed=52+17.91*layer+level*37
  const idx=(i,j)=>(i+N)%N*(L+1)+clamp(j,0,L)
  // Sample the skyline only once. Sharp high-frequency teeth enclose
  // separated peaks. The lower contours are increasingly broad: a chute
  // joins the rock faces on both sides, a snow fan fills the valley floor.
  const crest=Float32Array.from({length:N},(_,i)=>crown(TAU*i/N,seed,layer,.51))
  const smooth=(width)=>Float32Array.from(crest,(_,i)=>{
    let total=0
    for(let k=-width;k<=width;k++)total+=crest[(i+k+N)%N]*(1+width-Math.abs(k))
    return total/((width+1)**2)
  })
  const shelf=smooth(Math.round(N*.019)),floor=smooth(Math.round(N*.048))
  let b=0
  for(let i=0;i<=N;i++){
    const k=i%N,a=k/N*TAU
    const peak=crest[k],apron=shelf[k],wide=floor[k]
    const toward=.064*wave(a,3,seed*.91)+.031*wave(a,8,seed)
    const drift=.19*wave(a,4,seed*.86)+.062*wave(a,13,seed*.71)
    const ca=Math.cos(a),sa=Math.sin(a)
    for(let j=0;j<=L;j++){
      const o=i*(L+1)+j,u=j/L
      const f=Math.pow(1-u,2.7)
      const base=lerp(apron,wide,ramp(u,.02,.76))
      const grade=lerp(base,-.32,u*(.87+.13*u))
      // Radius varies along the contour as well as across it. Only
      // depth is displaced, so even thin spurs can't invert the horizon.
      const alt=lerp(grade,peak+(grade-base),f)
      const erosion=a+u*drift+.024*Math.sin(7*a+seed-6*u)+.008*Math.cos(23*a+u*9.1+seed)
      const spine=grey(erosion,13,seed)+.48*grey(erosion+.093*u,24,seed*.77)
      const ravine=grey(erosion+.19*u,39,seed+.92)+.54*grey(erosion-.059*u,89,seed)
      const rock=.063*(spine-.54)+.013*(ravine-.58)
      const detail=.004*wave(a,138,seed+11*u)+.002*wave(a,187,29*u)
      const relief=.64+.36*ramp(u,0,.16)-ramp(u,.29,.94)
      const d0=1.036-.288*u-.151*u*u+toward*(1-u)
      const radius=d0-(rock+detail)*relief-.31*(peak-apron)*f
      const r=d*radius,ht=alt*radius
      xyz[o*3]=sa*r
      xyz[o*3+1]=ht*d
      xyz[o*3+2]=-ca*r
      slope[o*2]=ht
      slope[o*2+1]=clamp(.13+.48*spine+.27*ravine,0,1)
      if(i&&j){
        const x=o-L-2,y=o-L-1,z=o-1
        const diag=Math.abs(ht-slope[x*2])<Math.abs(slope[y*2]-slope[z*2])
        if(diag){ids[b++]=x;ids[b++]=o;ids[b++]=z;ids[b++]=x;ids[b++]=y;ids[b++]=o}
        else{ids[b++]=x;ids[b++]=y;ids[b++]=z;ids[b++]=z;ids[b++]=y;ids[b++]=o}
      }
    }
  }
  // Ambient exposure in a neighbourhood of two different radii. A pass
  // should appear darker than a projecting fin at the same elevation.
  for(let i=0;i<=N;i++)for(let j=0;j<=L;j++){
    const o=i*(L+1)+j,h=slope[o*2]
    let ambient=0
    for(let k of [2,7,19]){
      const left=idx(i-k,j),right=idx(i+k,j)
      ambient+=clamp((2*h-slope[left*2]-slope[right*2])/(.013*k),-1,1)
    }
    slope[o*2+1]=clamp(.35+.22*slope[o*2+1]+ambient*.175,0,1)
  }
  const record={xyz,slope,ids,N,L}
  known.set(tag,record)
  return record
}
