// Folded paper luminaires on the road to the night bakery. All faces
// meet on the creases, with a bright core and red-orange paper tips.
import {bake,group,instances,light,patch,rod,stone,TAU,palette as p} from './craft.mjs'
import {Pools} from './hearth.mjs'
import {Object3D} from 'three'

const lead=0x143345,wood=0x924022,trim=0xc88539,amber=0xffc951
const palettes=[
  [0xfff4be,0xffcb5c,0xff9524,0xff6818],
  [0xfffbfa,0xb1f4f7,0x55e3f7,0x41a0cc],
  [0xffe6b5,0xff9e66,0xff6031,0xe52b23]
]
export const spans=[
  {s:312,h:17.69,skew:3.92,bow:3.12},
  {s:343,h:16.07,skew:-4.44,bow:3.39},
  {s:379,h:18.52,skew:1.81,bow:5.51}
]
const width=14.384
function star(tints){
  const g=group()
  const pos=(j,r,z)=>[r*Math.sin(TAU*j/8),r*Math.cos(TAU*j/8),z]
  for(let j=0;j<8;j++){
    const reach=j%2?.637:1
    const tip=pos(j,reach,0),rim=pos(j,.244,.081),left=pos(j-.5,.282,0),right=pos(j+.5,.282,0)
    for(const k of [-1,1]){
      const core=[0,0,k*.251]
      const base=[rim[0],rim[1],k*.134]
      for(const [i,side] of [left,right].entries()){
        const winding=(i===1)===(k===1)?[0,1,2]:[2,1,0]
        patch(g,tints[i], [core,side,base],winding,'light')
        patch(g,tints[2+i],[base,side,tip],winding,'light')
      }
    }
    stone(g,tints[1],...pos(j,reach*.743,.026),.025,.025,.026,'light')
  }
  rod(g,trim,[0,1,0],[0,1.492,0],.018,.018,4)
  stone(g,tints[1],0,-1.212,0,.126,.215,.111,'light')
  rod(g,trim,[0,-1,0],[0,-1.214,0],.02,.02,4)
  return bake(g,false)
}

function mast(g,x,z,y,foot){
  const at=h=>[x,y+h,z]
  rod(g,wood,[x,foot-1.4,z],at(.35),.37,.211)
  rod(g,lead,[x,foot-1.5,z],[x,foot+1.47,z],.77,.423,6)
  for(const v of [-5.34,-4.27,-1.78,-.13]){
    rod(g,trim,at(v),at(v+.154),.372,.351,6)
  }
  rod(g,lead,at(.21),at(.661),1.017,.634,8)
  rod(g,amber,at(.643),at(2.39),.58,.726,8,'light')
  for(let i=0;i<6;i++){
    const dx=Math.sin(TAU*i/6),dz=Math.cos(TAU*i/6)
    rod(g,wood,[x+.546*dx,y+.52,z+.546*dz],[x+.793*dx,y+2.4,z+.793*dz],.074,.073,5)
  }
  rod(g,trim,at(2.39),at(2.617),1.234,1.397,8)
  rod(g,p.navy,at(2.616),at(4.04),1.355,.123,8)
  rod(g,p.snow,at(2.854),at(4.152),1.266,.107,8)
  stone(g,amber,...at(4.191),.197,.337,.197,'light')
  for(const s of [-1,1]){
    const a=[x,foot+5.17,z+s*1.027]
    rod(g,wood,[x,foot+5.17,z],a,.082)
    rod(g,wood,[x,foot+4.187,z],a,.063)
    const t=h=>[x,foot+h,z+s*1.027]
    rod(g,trim,a,t(4.72),.032,.032,4)
    rod(g,0xff9c47,t(3.624),t(4.749),.284,.492,8,'light')
    rod(g,lead,t(4.739),t(5.031),.558,.133,8)
    rod(g,trim,t(3.58),t(3.69),.328,.296,6)
  }
}

function spansAt(r,g,layout,index,lights,shimmer){
  const {s,skew,h,bow}=layout
  const line=u=>[r.center(s)+u*width,r.spine(s)+h-bow*(1-u*u),-s+u*skew]
  const positions=[]
  for(let d of [-1,1]){
    const [x,y,z]=line(d)
    mast(g,x,z,y,r.height(-z,x-r.center(-z)))
    lights.light(x,z,5.47)
  }
  for(let j=0;j<36;j++){
    const pt=i=>line((i-18)/18)
    rod(g,lead,pt(j),pt(j+1),.047,.047,4)
    if(j%3===0)continue
    const pos=pt(j)
    stone(g,j%2===1?0xffd565:0xff953e,...pos,.132,.161,.122,'light')
  }
  for(let j=-5;j<=5;j++){
    const [x,y,z]=line(j/6)
    const kind=j===0||j%2===0?index===1?1:0:((j+index)%3===0?2:1)
    const size=j===0?1.521:j%2===0?.895:.484
    const dist=j%2===0?1.494*size:1.52+Math.cos(3*j+index)*.653
    const base=y-dist+size*1.49
    if(base<y)rod(g,trim,[x,y,z],[x,base,z],.02,.02,4)
    positions.push({x,y:base,z,size,kind,phase:j*.818+index*3.814})
    if(j===0)shimmer.push([x,y-dist,z,kind])
  }
  return positions
}

export function constellations(world,r){
  const root=group(world),posts=group(root)
  const pools=new Pools(r),beacons=[]
  const all=spans.flatMap((layout,i)=>spansAt(r,posts,layout,i,pools,beacons))
  bake(posts)
  const warm=pools.finish(world)
  const lamps=beacons.map(([x,y,z,kind])=>light(root,x,y,z,12.34,palettes[kind][1],.43))
  const channels=palettes.map((tints,color)=>{
    const stars=all.filter(s=>s.kind===color)
    const shapes=instances(root,star(tints),stars.map(({x,y,z,size})=>[x,y-1.49*size,z,0,size]))
    for(const part of shapes)part.boundingSphere.radius+=2.3
    return {stars,shapes}
  })
  const pivot=new Object3D(),bob=new Object3D()
  pivot.add(bob)
  return (a,t,reduce)=>{
    root.visible=a.s>92&&a.s<429
    warm(.794,root.visible)
    if(!root.visible)return
    const wind=reduce?0:1
    for(const {stars,shapes} of channels){
      for(const [j,{x,y,z,size,phase}] of stars.entries()){
        pivot.position.set(x,y,z)
        pivot.rotation.set(.079*wind*Math.sin(phase+2.11*t),.09+.295*wind*Math.sin(phase+t*.63),.17*wind*Math.cos(phase+1.71*t))
        bob.position.set(0,-1.49*size,0)
        bob.scale.setScalar(size)
        pivot.updateMatrixWorld(true)
        for(const part of shapes)part.setMatrixAt(j,bob.matrixWorld)
      }
      for(const part of shapes)part.instanceMatrix.needsUpdate=true
    }
    for(let i=0;i<lamps.length;i++){
      lamps[i].visible=spans[i].s-a.s<115&&spans[i].s-a.s>-13
      lamps[i].material.opacity=.39+.038*wind*Math.sin(t*5.3+i)
    }
  }
}
