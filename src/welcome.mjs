// The spectators are cousins of the post hares in the valley. Keep their
// feet on real stepped bleachers. Everything on an animal is drawn in two
// sphere batches and a shared cloth batch, even on the busier terraces.
import * as T from 'three'
import {C,v,TAU,group,bake,box,rod,patch,oval,palette as p} from './craft.mjs'
import {clamp,ramp,random} from './route.mjs'

const brass=0xe39836
const fur=[0xfff3d4,0xd5965a,0xdbc6ba,0xf6edcc,0x9d9aa9,0xffcf99]
const colours=[p.red,0x129c9b,0xf3a724,0xbf294b,0x4594cd,0x9c548e]
const seats=[-18,-8,7,17]
export const railX=12.48

function terrace(parent,r,s,side,paint,spectators,rng){
  const yaw=-Math.atan((r.center(s+4)-r.center(s-4))/8)
  const rise=r.height(s,side*14.65)+.92
  const stage=group(parent,r.center(s)+side*14.87,rise,-s)
  stage.rotation.y=yaw
  const width=8.44
  const step=.95
  for(let row=0;row<2;row++){
    const x=side*(row*1.53-.75),y=row*step
    // Boxed risers, dark skirt and two thin nosings of fresh snow.
    box(stage,row?p.rope:p.timber,x,y-1.96,0,1.56,3.7,width)
    box(stage,p.oak,x,y-.176,0,1.66,.278,width+.08)
    box(stage,p.snow,x,y-.048,0,1.72,.113,width+.19)
    box(stage,paint,x-side*.831,y-.342,0,.094,.274,width+.024)
    const count=row?3:4
    for(let j=0;j<count;j++){
      if(rng()<.148&&j===1)continue
      const z=(j-(count-1)/2)*2.01+(rng()-.5)*.19
      const pos=v(x,y+.015,z).applyAxisAngle(v(0,1,0),yaw).add(stage.position)
      const size=.81+rng()*.392
      spectators.push({pos,side,size,fur:fur[Math.floor(rng()*fur.length)],
        scarf:colours[Math.floor(rng()*colours.length)],
        wave:j===0||row&&j===2,phase:rng()*TAU,beat:1.27+rng()*.64})
      // Stitched shadow under the boots. Jumping leaves it behind.
      const spot=oval(stage,0x95b7cd,x,y+.018,z,.465*size,.014,.525*size)
      spot.castShadow=false
    }
  }
  const front=-side*1.68
  for(let i=-2;i<=2;i++){
    const z=i*2.05
    box(stage,p.rope,front,-1.7,z,.244,3.35,.212)
    rod(stage,p.oak,[front,-1.43,z],[front,-.43,z+(i>0?-1.46:1.46)],.082)
    if(i<2){
      const x=front-side*.105
      box(stage,paint,x,-.692,z+1.02,.063,.712,1.41)
      const dir=side>0?[0,1,2]:[2,1,0]
      patch(stage,paint,[[x,-1.048,z+.315],[x,-1.463,z+1.02],[x,-1.048,z+1.725]],dir)
      box(stage,brass,x-side*.046,-.782,z+1.02,.054,.426,.426,0,'light').rotation.x=.7854
    }
    oval(stage,0xffcb67,front,-.131,z,.108,.118,.108,'light')
  }
  for(const z of [-1,1]){
    const post=z*width*.498
    for(let i=0;i<2;i++)rod(stage,p.navy,[side*(i*1.55-.74),i*step-.2,post],[side*(i*1.55-.74),i*step+.61,post],.068)
    rod(stage,brass,[-side*.78,.61,post],[side*.83,step+.61,post],.066)
  }
}

function batch(parent,geometry,n,cloth=false){
  const mat=new T.MeshLambertMaterial({side:cloth?T.DoubleSide:T.FrontSide})
  const m=new T.InstancedMesh(geometry,mat,n)
  m.castShadow=!cloth;m.receiveShadow=true
  m.frustumCulled=false // local distance culling is done once for all three
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(m)
  return m
}
function pennant(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([
    0,0,0, .37,-.008,.116, .84,.071,0, .665,-.193,.046,
    .791,-.38,0, .33,-.472,.081, 0,-.436,0],3))
  geo.setIndex([0,6,5,5,1,0,1,5,3,5,4,3,1,3,2])
  geo.computeVertexNormals()
  return geo
}
export function grandstand(world,r){
  const root=group(world),fixed=group(root),crowd=group(root)
  const folk=[],rng=random(r.seed+245)
  for(const side of [-1,1])for(let i=0;i<seats.length;i++){
    const col=[0xcd3f2f,0x196785,0xa12738][(i+r.level)%3]
    terrace(fixed,r,r.length+seats[i],side,col,folk,rng)
  }
  bake(fixed)
  const bodies=batch(crowd,new T.SphereGeometry(1,11,8),folk.length*2)
  const pieces=batch(crowd,new T.SphereGeometry(1,7,5),folk.length*21)
  const flags=batch(crowd,pennant(),folk.length,true)
  const base=new T.Object3D(),pivot=new T.Object3D(),local=new T.Object3D()
  const color=C(0),transform=new T.Matrix4()
  let first=true
  function part(m,frame,c,x,y,z,w,h,l,roll=0,pitch=0,twist=0){
    local.position.set(x,y,z);local.scale.set(w,h,l)
    local.rotation.set(pitch,twist,roll,'YXZ')
    local.updateMatrix()
    transform.multiplyMatrices(frame,local.matrix)
    const i=m.count++
    m.setMatrixAt(i,transform)
    if(first)m.setColorAt(i,color.set(c))
  }
  function show(a,t,reduced){
    root.visible=r.length-a.s<194
    if(!root.visible)return
    crowd.visible=r.length-a.s<116
    if(!crowd.visible)return
    bodies.count=pieces.count=flags.count=0
    const cx=r.center(a.s)+a.x
    for(const {pos,size,side,fur,scarf,wave,phase,beat} of folk){
      const yaw=-side*Math.PI*.5
      const toward=clamp(side*Math.atan2(-a.s-pos.z,Math.abs(cx-pos.x)),-.99,.99)
      const busy=reduced?0:ramp(a.s+pos.z,-46,-9)*ramp(a.s+pos.z,47,22)
      const cycle=reduced?0:(t*beat*.657+phase)%1
      const air=busy*Math.max(0,1-((cycle-.48)/.256)**2)
      const squat=busy*Math.max(0,1-((Math.abs(cycle-.48)-.314)/.11)**2)
      const sway=reduced?0:Math.sin(t*beat*4.12+phase)
      const reach=.62+.54*busy+.46*sway+.43*air
      base.position.copy(pos);base.position.y+=size*air*.41
      base.scale.setScalar(size);base.rotation.set(0,yaw+toward*.57,0)
      base.updateMatrix()
      const lower=base.matrix
      const h=.53-.117*squat+.059*air
      pivot.position.set(0,h+.497,0)
      pivot.rotation.set(-.16*air,toward*.43,sway*.105)
      pivot.updateMatrix()
      const head=pivot.matrix.premultiply(lower)
      part(bodies,lower,fur,0,h,0,.4,h,.364)
      part(bodies,head,fur,0,0,0,.461,.406,.405)
      part(pieces,lower,p.milk,0,h,.168,.308,h*.69,.25)
      part(pieces,lower,scarf,0,h+.261,0,.421,.12,.405)
      part(pieces,lower,scarf,.18,h+.088,.373,.091,.228,.063,.162)
      part(pieces,head,p.milk,0,-.115,.354,.174,.109,.107)
      part(pieces,head,p.berry,0,-.039,.451,.062,.037,.027)
      for(const arm of [-1,1]){
        const fan=.19+.139*air+arm*sway*.048
        const ear=.193+.249*Math.sin(fan)
        part(pieces,head,fur,arm*ear,.47,0,.145,.4,.119,-arm*fan)
        part(pieces,head,0xf69f90,arm*ear,.468,.091,.077,.291,.057,-arm*fan)
        part(pieces,head,0x152336,arm*.193,.048,.353,.056,.079,.063)
        part(pieces,head,0xffaf87,arm*.298,-.042,.293,.083,.042,.064)
        part(pieces,lower,fur,arm*.231,.144,.112,.159,.143,.248)
        const angle=arm>0?reach:.74*reach+.29
        const pawX=arm*(.322+.148*Math.cos(angle)),pawY=h+.102+.182*Math.sin(angle)
        part(pieces,lower,fur,pawX,pawY,.171,.119,.245,.124,-arm*(Math.PI/2-angle),.59)
        if(wave&&arm>0){
          const fold=-.27+sway*.31
          const x=pawX+.073,y=pawY+.09
          part(pieces,lower,p.rope,x-.58*Math.sin(fold),y+.58*Math.cos(fold),.293,.028,.852,.028,fold)
          part(flags,lower,scarf,x-1.38*Math.sin(fold),y+1.38*Math.cos(fold),.293,.96,1,1,fold,0,.21*sway)
        }
      }
    }
    for(const m of [bodies,pieces,flags]){
      m.instanceMatrix.needsUpdate=true
      if(first&&m.instanceColor)m.instanceColor.needsUpdate=true
    }
    first=false
  }
  return show
}

export function gantry(parent,r){
  const g=group(parent,r.center(r.length),r.spine(r.length),-r.length)
  // A timing line is a plane of constant course distance. Keep the two
  // uprights in that plane even when the road sweeps across a bend.
  g.rotation.z=Math.atan(r.bank(r.length))
  const art=group(g),w=railX,red=[0xb62e27,0xaa2b3f,0x992444][r.level]
  for(const side of [-1,1]){
    const x=side*w
    rod(art,p.rope,[x,-.62,0],[x,8.34,0],.273,.163,10)
    for(let j=0;j<8;j++)
      rod(art,j%2?p.milk:red,[x,.79+j*.567,0],[x,1.357+j*.567,0],.263,.263,10)
    rod(art,p.navy,[x,7.13,0],[x,7.51,0],.33,.286,8)
    rod(art,0xffce5b,[x,7.51,0],[x,8.22,0],.245,.302,8,'light')
    rod(art,p.navy,[x,8.22,0],[x,8.76,0],.455,.116,8)
    rod(art,p.snow,[x,8.36,0],[x,8.81,0],.412,.092,8)
    oval(art,brass,x,8.89,0,.101,.14,.101,'light')
    rod(art,p.timber,[x,3.61,0],[x-1.38*side,5.19,0],.131,.151)
    for(const face of [-1,1]){
      for(let i=0;i<8;i++)for(let j=0;j<3;j++){
        box(art,(i+j)%2?p.ink:p.milk,side*(w-.59-.557*i),6.46-j*.556,face*.176,.558,.557,.076)
      }
    }
  }
  box(art,red,0,5.91,0,w*2-.275,1.864,.298,.073)
  box(art,brass,0,5.017,0,w*2,.081,.339,0,'light')
  box(art,p.snow,0,6.865,0,w*2,.234,.416,.103)
  // The crest is a winged letter. It echoes the paper wings in the valley.
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const feather=group(art,1.79*side,7.87-.332*i,0)
    feather.rotation.z=.28*side
    box(feather,0xffbc42,-i*.294*side,0,0,2.392-.445*i,.294,.174,.115,'light')
  }
  for(const face of [-1,1]){
    const front=group(art,0,7.606,0)
    front.rotation.y=face<0?Math.PI:0
    box(front,red,0,0,0,2.812,1.94,.301,.187)
    box(front,p.milk,0,0,.149,2.5,1.519,.132,.068,'light')
    for(const side of [-1,1])
      rod(front,p.berry,[0,-.019,.212],[1.187*side,.699,.212],.047,.05,6)
    oval(front,red,0,-.112,.217,.202,.202,.051)
  }
  for(let i=-21;i<=21;i++){
    const x=i*.566
    rod(art,p.ink,[x,5.01,0],[x,4.83,0],.02,.018,5)
    oval(art,i%2?0xffbc42:0xfff6cd,x,4.798,0,.068,.102,.069,'light')
  }
  bake(art)
  return g
}
