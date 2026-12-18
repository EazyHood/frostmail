// The prevailing wind packs the leeward slab against the flue.
// The same continuous skin rounds over the ridge and the four eaves.
// Colour in the curved return is blue skylight trapped under the lip.
import {C,mesh,rod,vertexGeometry} from './craft.mjs'
import {random,ramp} from './route.mjs'

const ice=C(0xb1d5eb),snow=C(0xf1f9ff),white=C(0xffffff),cold=C(0x80a9c6)
const bell=(u,v)=>Math.exp(-(u*u+v*v))
export function cornice(parent,base,w,d,pitch,flue){
  const pos=[],tint=[],idx=[],colour=C(0)
  const m=w>4.7?22:18,n=w>4.7?22:18,line=m+1
  const seed=Math.round(1827*pitch+17*w),rng=random(seed)
  const phase=rng()*5.7
  const top=base+w*pitch
  const profile=(x,z)=>{
    const dx=x-flue.x,dz=z-flue.z
    const shadow=bell(dx*.69,dz*.71)
    const curl=bell((dx+.286)*.94,(dz-1.137)*.61)
    const wind=Math.sin(1.66*z+phase+Math.sin(.938*x))*.047+.027*Math.sin(2.89*x-z*1.64)
    const roll=Math.sqrt(x*x+.025)
    const ridge=.193*bell(x*.76,z*.18)
    const drift=.11*Math.sin(1.32*x-.59*z+phase)*bell(x*.28,z*.28)
    const bank=top-pitch*roll+.548+wind+ridge+drift-.09*shadow+.27*curl
    return {bank,shadow,curl}
  }
  const at=(x,y,z,c)=>{
    pos.push(x,y,z)
    tint.push(c.r,c.g,c.b)
    return pos.length/3-1
  }
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
    const a=i*2/m-1,b=j*2/n-1
    const x=(w+.124)*a+.084*Math.pow(a,7)*Math.sin(5.37*b+phase+a)
    const z=(d+.069)*b+.061*Math.pow(b,7)*Math.sin(4.11*a+b*phase)
    const {bank,shadow,curl}=profile(x,z)
    colour.copy(snow).lerp(white,.24+curl*.4).lerp(ice,.86*shadow+.09*ramp(x,1,3))
    const k=at(x,bank,z,colour)
    if(i&&j)idx.push(k-line-1,k-1,k,k-line-1,k,k-line)
  }
  const rim=[]
  for(let j=0;j<n;j++)rim.push(j*line)
  for(let i=0;i<m;i++)rim.push(n*line+i)
  for(let j=n;j>0;j--)rim.push(j*line+m)
  for(let i=m;i>0;i--)rim.push(i)
  const extra=[],tips=[]
  for(let j=0;j<rim.length;j++){
    const k=3*rim[j],x=pos[k],y=pos[k+1],z=pos[k+2]
    const sx=Math.abs(x)>w-.058?Math.sign(x):0
    const sz=Math.abs(z)>d-.055?Math.sign(z):0
    const wrap=.099+.113*rng()
    const iceY=top-Math.abs(x)*pitch+.067-.089*Math.cos(phase+j*.67)-.113*rng()
    const mid=at(x+sx*wrap,y-.178,z+sz*wrap,colour.copy(snow).lerp(ice,.37))
    const low=at(x+.68*sx*wrap,iceY+.09,z+.68*sz*wrap,ice)
    const tuck=at(x-.16*sx,iceY+.074,z-.173*sz,cold)
    extra.push([rim[j],mid,low,tuck])
    if(sx&&!sz&&rng()<.54){
      const len=.19+.64*rng()**2
      tips.push([x,iceY,z,len])
    }
  }
  for(let j=0;j<rim.length;j++){
    const a=extra[j],b=extra[(j+1)%rim.length]
    for(let k=0;k<3;k++)idx.push(a[k],a[k+1],b[k+1],a[k],b[k+1],b[k])
  }
  mesh(parent,vertexGeometry(pos,null,tint,idx),0xffffff)
  for(const [x,y,z,h] of tips){
    const u=x+.07*Math.sign(x)
    rod(parent,0xafdbe8,[u,y+.222,z],[u,y-h,z-.025],.067,.005,5)
    rod(parent,0xe4fafb,[u,y+.172,z+.093],[u,y-h*.48,z+.099],.041,.004,4)
  }
}
