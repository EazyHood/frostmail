// Meltwater bored a gallery in the retreating glacier. The stone,
// frozen columns and arch are solid, opaque surfaces. Thin cracks and
// forward scattering are approximated in the fragment colour.
import * as T from 'three'
import {TAU,group,C,vertexGeometry,mesh,bake,overhead} from './craft.mjs'
import {random,lerp,ramp} from './route.mjs'
import {strata} from './outcrops.mjs'

export const tongues=[
  [60,115,-1],[213,243,1],[456,556,-1],[488,558,1],
  [738,781,-1],[921,966,1]
]
export function onGlacier(s,x){
  return Math.abs(x)>13.4&&tongues.some(([a,b,sign])=>Math.sign(x)===sign&&s>=a-3.25&&s<=b+3.25)
}

function crystal(){
  const m=new T.MeshPhongMaterial({vertexColors:true,shininess:64,specular:0x84b7cd,side:T.DoubleSide})
  m.onBeforeCompile=q=>{
    q.vertexShader='varying vec3 worldIce;\n'+q.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        worldIce=(modelMatrix*vec4(position,1.)).xyz;`)
    q.fragmentShader='varying vec3 worldIce;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eye=normalize(vViewPosition);
        float rim=1.-abs(dot(normal,eye)); rim*=rim;
        float coldZone=1.-smoothstep(.24,.81,vColor.r);
        vec3 h=worldIce.xyz;
        float rib=h.x*.92+h.z*.668-.157*h.y;
        float slip=h.y+sin(rib*.61)*.46+sin(h.x*.36+h.z*.3)*.54;
        float fracture=abs(fract(.082*slip+.32*sin(.17*rib)+.146*sin(.58*rib))-.5);
        float width=clamp(fwidth(fracture)*1.21,.0018,.085);
        float vein=1.-smoothstep(.001,.003+width,fracture);
        float shaft=sin(8.1*rib+.11*slip+.51*sin(h.z*.7))*.5+.5;
        float fade=1.-smoothstep(35.,90.,length(vViewPosition));
        float scatter=.16+.09*shaft*shaft*shaft*fade+.122*rim;
        float glow=.159*vein*fade*clamp(.0051/width,.045,1.);
        vec3 melt=vec3(.117,.88,1.)*vColor.b*scatter+vec3(.626,.921,1.)*(glow+.266*rim);
        outgoingLight+=coldZone*melt+vec3(.045,.104,.14)*rim;
        #include <opaque_fragment>`)
  }
  return m
}
const ink=C(0x26579a),blue=C(0x1f95b1),tide=C(0x45b6d5),glaze=C(0x99edf4)
const frost=C(0xe9f8ff),chalk=C(0xf2fcff)
function cut(parent,material,rng){
  const xyz=[],tones=[]
  function tri(a,b,c,v,w,t){
    xyz.push(...a,...b,...c)
    for(const color of [v,w,t])tones.push(color.r,color.g,color.b)
  }
  function join(a,b,c,d,v,w=v,x=w,y=v){
    tri(a,b,c,v,w,x);tri(c,d,a,x,y,v)
  }
  function serac(x,y,z,width,depth,h,lean,rotation){
    const n=7,pts=[]
    for(let k=0;k<n;k++){
      const a=(k+.37*rng())*TAU/n+rotation
      pts.push([width*Math.cos(a),depth*Math.sin(a),rng()*.38+.67,rng()-.51])
    }
    const row=(u,R,v=0)=>pts.map(([dx,dz,k,w])=>{
      const rr=R*(k+.128*w)
      return [x+dx*rr+lean*u,y+h*u+v+width*w*u,z+dz*rr+u*lean*.35]
    })
    const base=row(0,1.12),flank=row(.54,1.02),lip=row(.924,.929),cap=row(1,.813),crown=row(1,.544,.28*width)
    const top=[x+lean,y+h+.395*width,z+lean*.35]
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      const low=i%3?blue:ink,mid=i%3?tide:blue,hi=i%2?tide:glaze
      join(base[i],flank[i],flank[j],base[j],ink,mid,low,ink)
      join(flank[i],lip[i],lip[j],flank[j],mid,hi,hi,low)
      join(lip[i],cap[i],cap[j],lip[j],hi,frost,glaze,hi)
      join(cap[i],crown[i],crown[j],cap[j],glaze,frost,chalk,glaze)
      tri(crown[i],top,crown[j],frost,chalk,chalk)
    }
  }
  function tooth([x,y,z],width,h){
    const tip=[x+.36*width,y-h,z+.41*width]
    const pt=k=>[x+width*Math.cos(k*TAU/5),y,z+width*.87*Math.sin(k*TAU/5)]
    for(let k=0;k<5;k++)tri(pt(k),tip,pt(k+1),k===3?blue:tide,frost,k%2?tide:glaze)
  }
  function finish(){
    const o=mesh(parent,vertexGeometry(xyz,null,tones),material)
    o.castShadow=o.receiveShadow=true
    return o
  }
  return {serac,join,tooth,finish}
}
function vault(world,r,material){
  const rng=random(53786),{join,tooth,finish}=cut(world,material,rng)
  const spans=30
  const cutAt=(s,x,y)=>[r.center(s)+x,r.spine(s)+y,-s]
  const under=[],upper=[],far=[],ridge=[],mid=[],lip=[],crest=[]
  for(let i=0;i<=spans;i++){
    const angle=Math.PI*(i/spans-.5)
    const x=18.4*Math.sin(angle),y=3.89+10.49*Math.cos(angle)+rng()*.42
    const s=514.81+.167*x+1.32*Math.sin(i*.8)+.86*rng()
    const end=s+15.41+4.1*Math.cos(angle*3)+1.15*rng()
    const peak=y+5.65+Math.sin(i*.81)*1.277+rng()*2.08
    under.push(cutAt(s,x,y));far.push(cutAt(end,x,y+.39))
    lip.push(cutAt(s-.362,x,peak-.97))
    mid.push(cutAt(s-.699,x,y+(peak-y)*.59))
    upper.push(cutAt(s-.205,x,peak+.16))
    crest.push(cutAt(s+3.69,x,peak+.87))
    ridge.push(cutAt(end,x,peak+1.01))
    if(!i)continue
    const j=i-1
    join(under[i],under[j],far[j],far[i],blue,tide,ink,tide)
    join(far[i],far[j],ridge[j],ridge[i],blue,tide,glaze,glaze)
    join(under[j],under[i],mid[i],mid[j],ink,blue,i%3?tide:glaze,tide)
    join(mid[j],mid[i],lip[i],lip[j],tide,blue,glaze,glaze)
    join(lip[j],lip[i],upper[i],upper[j],glaze,tide,frost,chalk)
    join(upper[j],upper[i],crest[i],crest[j],frost,frost,chalk,chalk)
    join(crest[j],crest[i],ridge[i],ridge[j],chalk,frost,chalk,chalk)
    for(let k=0;k<9;k++){
      const u=.06+.88*rng(),v=k>5?.91:.036
      const pos=under[j].map((p,n)=>lerp(lerp(p,under[i][n],u),lerp(far[j][n],far[i][n],u),v))
      pos[1]+=.38
      tooth(pos,.081+rng()*.341,.89+3.48*rng()**2)
    }
  }
  finish()
}
function moraine(world,r,material,start,end,side){
  const rng=random(start+41223)
  const shelf=group(world),cliff=strata(shelf,rng)
  const gloss=cut(world,material,rng)
  for(let s=start;s<end;s+=6.67){
    const scale=Math.min(ramp(s,start-6,start+10),ramp(s,end+5,end-12))
    const x=r.center(s),z=-s,y=r.spine(s)
    const top=7.1+scale*(8+16*rng())
    const reach=side*(21.94+1.39*Math.sin(s*.24))
    cliff.slab(x+side*34,y+top+1.59,z,8.15,7.05,y-5,1.5*side,-1.71,-.09*side)
    if(s<502||s>552)cliff.grove(x+side*34,y+top+4.19,z,7.57+rng()*6)
    gloss.serac(x+side*26,y-2,z,6.19,6.36,top+5,-2.17*side,rng())
    for(let k=0;k<4;k++){
      const offset=s+rng()*7
      gloss.serac(r.center(offset)+reach,y-1.79,-offset,3.7,2.89,top*(.42+.57*rng())+4.57,
        -side*(1.45+1.76*rng()),.38*side+rng())
      const inner=side*(15.81+1.96*rng())
      gloss.serac(r.center(offset)+inner,y-1.89,-offset,1.059,1.396,4.8+3.9*rng(),-.71*side,rng())
    }
  }
  cliff.finish()
  bake(shelf,false)
  gloss.finish()
}
export function glacierPass(world,r){
  const material=crystal(),plats=[]
  for(const [a,b,sign] of tongues){
    const g=overhead(world,a-5,b+5)
    moraine(g,r,material,a,b,sign)
    if(a===488)vault(g,r,material)
    plats.push({a,b,g})
  }
  return rider=>{
    for(const {a,b,g} of plats)g.visible=b>rider.s-31&&a<rider.s+257
  }
}
