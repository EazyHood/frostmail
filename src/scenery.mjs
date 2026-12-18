import * as T from 'three'
import {C,v,TAU,group,bake,mesh,box,rod,pipe,oval,stone,patch,vertexGeometry,light,instances,shadow,textPlane,palette as p} from './craft.mjs'
import {slipway} from './yachts.mjs'
import {shoulder} from './outcrops.mjs'
import {onGlacier} from './icefall.mjs'
import {polish} from './reflection.mjs'
import {lay,snowMaterial,crust,cliffMaterial} from './surface.mjs'
import {rowan,groveType} from './rowan.mjs'
import {spruce as fir} from './spruce.mjs'
export {fir}
import {envelope} from './courier.mjs'
import {random,lerp,clamp,ramp,hazardScale} from './route.mjs'
export function at(r,s,x,y=0){
  return [r.center(s)+x,r.height(s,x)+y,-s]
}
export function orient(r,o,s,x=0){
  o.rotation.order='YXZ';o.rotation.y=-Math.atan((r.center(s+1)-r.center(s-1))*.5)
  o.rotation.x=-Math.atan(r.slopeAt(s,x));o.rotation.z=Math.atan(r.bank(s)+x*.01)
}
function geometry(parent,positions,colors,ids,normal=null,material=null){
  const g=vertexGeometry(positions,normal,colors,ids)
  const m=material||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const o=new T.Mesh(g,m)
  o.receiveShadow=true;parent.add(o);return o
}
const span=64,rowsPerSpan=Math.ceil(span/1.45)
const xvals=[-55,-46]
for(let x=-40;x<=40;x+=Math.abs(x)<12||x===-12?1:2)xvals.push(x)
xvals.push(46,55)

// On the far banks the ridge curves noticeably between samples. Root
// each tree in the supporting triangle, not the underlying height curve.
// The course centre also moves laterally between the two vertex rows.
function seat(r,s,east){
  const step=span/rowsPerSpan
  const lo=Math.floor(s/step)*step,hi=lo+step
  const z=(s-lo)/step
  const x=east-lerp(r.center(lo),r.center(hi),z)
  const j=xvals.findIndex(value=>value>x)
  const left=xvals[j-1],right=xvals[j]
  const u=(x-left)/(right-left)
  if(u+z<=1)return r.height(lo,left)*(1-u-z)+r.height(lo,right)*u+r.height(hi,left)*z
  return r.height(hi,right)*(u+z-1)+r.height(hi,left)*(1-u)+r.height(lo,right)*(1-z)
}
function terrain(parent,r,s1,s2,material){
  const {shade:under}=plantings(r)
  const xyz=[],colors=[],ids=[],bed=[],w=xvals.length
  const n=rowsPerSpan
  const blue=C(0xa6cce2),milk=C(0xf7fbff),shade=C(0x7298c3)
  for(let i=0;i<=n;i++){
    const s=lerp(s1,s2,i/n)
    for(let j=0;j<w;j++){
      const x=xvals[j]
      bed.push(x*6/(r.width-.55),0)
      xyz.push(...at(r,s,x))
      let amp=.085*Math.sin(.83*x-.065*s)+.025*Math.sin(.64*s-.21*x)+.042*Math.cos(.09*s-.35*x)
      const edge=ramp(Math.abs(x)+.38*Math.sin(s*.45),r.width-1.6,r.width+1.3)
      let color=milk.clone().lerp(blue,.19+amp).lerp(shade,edge*(.28+.14*Math.sin(.107*s+.5*x)))
      if(Math.abs(x)===9)color.lerp(blue,.28)
      if(Math.abs(x)>8)color.lerp(shade,.59*under(r.center(s)+x,s))
      colors.push(...color.toArray())
      if(i&&j){let a=i*w+j;ids.push(a-w-1,a-w,a-1,a-1,a-w,a)}
    }
  }
  return lay(geometry(parent,xyz,colors,ids,null,material),bed)
}
function sheet(parent,r,f,{xyz,colors,ids}){
  const base=xyz.length/3,N=Math.ceil((f.end-f.s)/.84),w=22
  for(let i=0;i<=N;i++){
    const s=lerp(f.s,f.end,i/N)
    let mid=r.iceCenter(s,f),h=r.iceWidth(s,f)
    for(let j=0;j<=w;j++){
      const u=2*j/w-1
      let x=clamp(mid+h*u,-r.width+.55,r.width-.55)
      xyz.push(...at(r,s,x,.062))
      const edge=Math.max(Math.abs(u),Math.abs(2*i/N-1))
      const q=.5+.25*Math.sin(.48*x+.33*s)+.14*Math.cos(.2*x-.75*s)+.11*Math.sin(x*s*.027)
      const color=C(0x23668f).lerp(C(0x62cadd),q).lerp(C(0xd1f8ff),ramp(edge,.87,.995))
      colors.push(...color.toArray())
      if(i&&j){let a=base+i*(w+1)+j;ids.push(a-w-2,a-w-1,a-1,a-1,a-w-1,a)}
    }
  }
  for(let s=f.s+1;s<f.end;s+=11){
    for(let side of [-1,1]){
      const xx=side*(r.width-.12)
      const q=group(parent,...at(r,s,xx))
      box(q,0x236491,0,.57,0,.083,1.18,.083)
      box(q,0x8dffff,0,1.14,0,.118,.19,.118,.015,'light')
      box(q,0x2ca1d2,-side*.19,1.01,0,.37,.22,.045)
    }
  }
}
function rampMesh(parent,r,k,m){
  const xyz=[],colors=[],ids=[],bed=[],nx=16
  for(let i=0;i<=18;i++){
    const s=k.s-9+i*.5
    for(let j=0;j<=nx;j++){
      const x=k.x+(j/nx*2-1)*(k.w+.08)
      const h=r.rise(s,x,k)
      bed.push(x-k.x,0)
      xyz.push(...at(r,s,x,h+.064))
      const stripe=i>=16||j<=1||j>=nx-1
      colors.push(...C(stripe?0xff8033:0xfff5d7).toArray())
      if(i&&j){let a=i*(nx+1)+j;ids.push(a-nx-2,a-nx-1,a-1,a-1,a-nx-1,a)}
    }
  }
  lay(geometry(parent,xyz,colors,ids,null,m),bed)
  for(let i=0;i<3;i++){
    for(let d of [-1,1]){
      const ps=[],cs=[],s=k.s-2.1-i*1.93
      for(let [x,t] of [[0,0],[d*1.05,-.82],[d*1.05,-1.38],[0,-.56]]){
        const u=k.x+x,w=s+t
        ps.push(...at(r,w,u,r.rise(w,u,k)+.098))
        cs.push(...C(0xe47825).toArray())
      }
      geometry(parent,ps,cs,[0,1,2,0,2,3])
    }
  }
}
export function mountainGround(world,r){
  const grains=crust(),stonework=cliffMaterial(grains)
  world.userData.cliffMaterial=stonework
  const snow=snowMaterial(null,grains),ice={xyz:[],colors:[],ids:[]}
  const node=group(world),length=span
  const pieces=[]
  for(let start=-length*2;start<r.length+230;start+=length){
    const g=group(node)
    terrain(g,r,start,start+length,snow)
    shoulder(g,r,start,start+length,random(r.seed*131+start),stonework)
    pieces.push([start,g])
  }
  const posts=group(node)
  for(let f of r.fields)sheet(posts,r,f,ice)
  if(!r.level)slipway(r,ice)
  bake(posts,false)
  const glass=new T.MeshPhongMaterial({vertexColors:true,specular:0xbde5f9,shininess:86})
  polish(geometry(node,ice.xyz,ice.colors,ice.ids,null,glass),r)
  for(let k of r.kickers)rampMesh(node,r,k,snow)
  return s=>{for(let [d,g] of pieces)g.visible=d+length>=s-95&&d<=s+246}
}
export function rock(seed){
  let g=group(),rng=random(seed)
  for(let i=0;i<3;i++){
    let x=(i-1)*.64,z=rng()*.5,h=i===1?1.18:.70
    stone(g,0x345463,x,h*.19,z,.91,h,.79).rotation.y=rng()*3
    stone(g,0xd8ecfa,x,h*.79,z,.834,.44,.73).rotation.y=rng()*3
  }
  return bake(g)
}
const plans=new WeakMap()
function plantings(r){
  if(plans.has(r))return plans.get(r)
  const rng=random(r.seed+221),buckets=new Map(),rows=[]
  for(let s=-60;s<r.length+150;s+=64){
    const groups=[[],[],[],[],[],[]]
    for(let side of [-1,1])for(let i=0;i<34;i++){
      const pos=s+rng()*64
      let x=side*(r.width+2.35+Math.pow(rng(),1.44)*25)
      if(pos>-14&&pos<24&&Math.abs(x)<18.7)continue
      if(r.level===0&&pos>173&&pos<218&&x<0&&x>-26)continue
      if(r.level===2&&pos>1300&&pos<1362&&x<0&&x>-25)continue
      if(r.level===1&&[328,837].some(b=>Math.abs(b-pos)<25)&&Math.abs(x)<34)continue
      if(r.letters.some(g=>Math.sign(x)===Math.sign(g.x)&&Math.abs(pos-g.s-10)<12&&Math.abs(x)<25))continue
      const id=(Math.abs(x)>17?2:0)+(rng()>.53?1:0)
      const scale=(.65+1.0*rng())*(1+(Math.abs(x)-r.width)*.022)
      if(Math.abs(x)<25&&r.letters.some(g=>Math.sign(x)===Math.sign(g.x)&&pos>g.s+17&&pos<g.s+57))
        x=side*(25+.427*(Math.abs(x)-10))
      if(pos>r.length-31&&pos<r.length+76&&Math.abs(x)<28)
        x=side*(28+.533*(Math.abs(x)-10))
      if(!r.level&&pos>392&&pos<482&&x>0&&x<32){
        const retreat=ramp(pos,392,421)*ramp(pos,482,474)
        x=lerp(x,32+.312*(x-10),retreat)
      }
      if(!r.level&&pos>471&&pos<693&&x>0&&x<37){
        const retreat=ramp(pos,471,503)*ramp(pos,693,669)
        x=lerp(x,37+.252*(x-10),retreat)
      }
      if(r.level===2&&pos>516&&pos<623&&Math.abs(x)<34){
        const retreat=ramp(pos,516,551)*ramp(pos,623,612)
        x=lerp(x,side*(34+.215*(Math.abs(x)-10)),retreat)
      }
      if(r.level===2&&pos>268&&pos<391&&Math.abs(x)<21){
        const retreat=ramp(pos,268,300)*ramp(pos,391,382)
        x=lerp(x,side*(21+.66*(Math.abs(x)-10)),retreat)
      }
      if(r.level===2&&pos>102&&pos<181&&x>0&&x<33){
        const retreat=ramp(pos,102,138)*ramp(pos,181,169)
        x=lerp(x,33+.276*(x-10),retreat)
      }
      if(r.level===2&&pos>=1180&&pos<=1227&&x>0&&x<34.76)
        x=35+.14*(x-10)
      if(r.level===2&&Math.abs(pos-1163)<26&&Math.abs(x)<29)
        x=side*(30+.37*(Math.abs(x)-10))
      const east=r.center(pos)+x,up=seat(r,pos,east)-.26,north=-pos
      const treeYaw=rng()*TAU,sy=scale*(.91+.2*rng())
      // Keep the clock face in view on approach. Consume the same
      // random draws so that the remainder of the course stays fixed.
      if(!r.level&&pos>=243&&pos<=313&&x<0)continue
      if(r.level===2&&Math.abs(pos-842)<15&&Math.abs(x)<29)continue
      if(r.level===1&&onGlacier(pos,x))continue
      if(!r.level&&(Math.abs(pos-87)<8.84||pos>16&&pos<87&&Math.abs(east+1.67+pos*.039)<2.08))continue
      groups[groveType(east,pos,id)].push([east,up,north,treeYaw,scale,sy])
      const band=Math.floor(pos/12)
      if(!buckets.has(band))buckets.set(band,[])
      buckets.get(band).push({east,pos,size:scale})
    }
    rows.push({s,groups})
  }
  const plan={rows,shade(x,s){
    let occlusion=0
    const band=Math.floor(s/12)
    for(let h=band-1;h<=band+1;h++){
      const patch=buckets.get(h)
      if(!patch)continue
      for(const tree of patch){
        const dx=x-tree.east+.51*tree.size,dz=s-tree.pos+1.08*tree.size
        const falloff=Math.max(0,1-(dx*dx+.64*dz*dz)/(tree.size*tree.size*6.6))
        occlusion=Math.min(1,occlusion+falloff*falloff)
      }
    }
    return occlusion
  }}
  plans.set(r,plan)
  return plan
}
export function forest(world,r){
  const rng=random(r.seed+429)
  const shapes=[fir(74),fir(45),fir(2,false),fir(93,false),rowan(),rowan(true)]
  const forest=group(world),holders=[]
  for(const {s,groups} of plantings(r).rows){
    const cluster=group(forest)
    groups.forEach((entries,i)=>{if(entries.length)instances(cluster,shapes[i],entries,i<2||i>=4)})
    holders.push([s,cluster])
  }
  let markers=group(world)
  const col=r.level===2?0xff7850:p.red
  for(let s=-22;s<r.length;s+=14.5){
    const side=(Math.floor(s/14.5)%2)?1:-1
    if(r.letters.some(g=>side===Math.sign(g.x)&&s>g.s&&s<g.s+29))continue
    const x=side*(s>r.length-36?12.46:r.width+.22)
    let g=group(markers,...at(r,s,x))
    rod(g,p.oak,[0,-.25,0],[0,1.34,0],.057,.048,6)
    box(g,col,0,1.19,0,.118,.35,.127)
    box(g,p.milk,0,1.15,0,.121,.094,.129)
  }
  bake(markers,false)
  const boulder=rock(94)
  const dangers=[[],[]]
  const ring=group(world)
  for(let obstacle of r.rocks){
    const {s,x,type}=obstacle
    const pos=at(r,s,x)
    dangers[+(type==='pine')].push([...pos,rng()*TAU,type==='pine'?.81:hazardScale])
    let o=group(ring,...pos)
    for(const d of [-1,1]){
      const xx=d*(obstacle.radius*.805)
      const b=box(o,0xbf3525,xx,.68,.95,.11,1.39,.1)
      b.rotation.z=-.21*d
      box(o,0xffdc60,xx+.105*d,1.22,.95,.136,.26,.12,0,'light').rotation.z=-.21*d
    }
    // A high-contrast chevron makes the silhouette readable through snow.
    for(let d of [-1,1]){
      box(o,p.berry,.14*d,.826,1.178,.174,.9,.085,.03).rotation.z=d*.785
      box(o,p.milk,.14*d,.826,1.228,.082,.749,.046,.01,'light').rotation.z=d*.785
    }
  }
  bake(ring,false)
  instances(forest,boulder,dangers[0],true)
  instances(forest,shapes[0],dangers[1],true)
  return s=>{for(let [d,o] of holders)o.visible=d+64>s-66&&d<s+218}
}
