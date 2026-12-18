// The valley is one continuous height field shared with the sled.
import * as T from 'three'
import {C,v,TAU,group,instances,vertexGeometry,add,box,bake,rod,patch,palette as p} from './craft.mjs'
import {clamp,ramp,lerp,random} from './route.mjs'
import {lanes,wornSnow,tracks} from './footpaths.mjs'
import {lay,snowMaterial} from './surface.mjs'
import {swimmers} from './char.mjs'
import {polish} from './reflection.mjs'
import {vanes,sway} from './alpine.mjs'
import {skyline,palettes} from './sky.mjs'
import {tramSites,tramway} from './tramway.mjs'
import {rowan,groveType} from './rowan.mjs'
import {fir,rock} from './scenery.mjs'
import {ground,incline,lake,trackDistance,stops,vents,spurs,routes,LIMIT,plantingDepth} from './valley.mjs'

export function weather(world){
  const s=skyline(world,0,true),uniform=s.sky.material.uniforms
  for(let chain of s.chains){chain.material.depthWrite=false;chain.material.depthTest=false}
  const c=C(0)
  return (camera,p,t,mix)=>{
    const x=clamp(mix,0,1)*2,i=Math.min(1,Math.floor(x)),a=palettes[i],b=palettes[i+1],f=x-i
    const tone=(color,key)=>color.set(a[key]).lerp(c.set(b[key]),f)
    for(const key of ['low','mid','high','zen','disk'])tone(uniform[key].value,key)
    uniform.night.value=x*.5
    uniform.sun.value.set(.32+.25*mix,.232+.043*Math.sin(mix*7),-1.).normalize()
    tone(s.hemi.color,'ambient');tone(s.hemi.groundColor,'ground');tone(s.sun.color,'key')
    s.hemi.intensity=lerp(a.skyPower,b.skyPower,f)+.12*mix
    s.sun.intensity=lerp(a.keyPower,b.keyPower,f)
    s.rim.intensity=.5+.04*mix
    s.rim.color.set(0x93dbfc).lerp(c.set(0x6aa4f3),mix)
    tone(world.fog.color,'fog')
    world.fog.density=.00223+.00081*mix
    s.update(camera,p,t)
  }
}

const SIDE=896
function paintedSnow(book,alleys){
  const paper=document.createElement('canvas')
  paper.width=paper.height=2048
  const g=paper.getContext('2d'),n=2048/SIDE
  g.setTransform(n,0,0,n,1024,1024)
  g.fillStyle='#edf6fb';g.fillRect(-448,-448,896,896)
  const rng=random(98121)
  function patch(x,z,width,height,color,rot=0){
    g.fillStyle=color
    g.beginPath();g.ellipse(x,z,width,height,rot,0,TAU);g.fill()
  }
  for(let i=0;i<9000;i++){
    const x=rng()*884-442,z=rng()*884-442
    patch(x,z,1+rng()*15,.1+rng()*1.76,i%4?'rgba(205,221,243,.17)':'rgba(255,254,239,.46)',-.37+rng()*.21)
  }
  g.lineCap='round'
  function line(a,b,width,c,dx=0,dz=0){
    g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(a.x+dx,a.z+dz);g.lineTo(b.x+dx,b.z+dz);g.stroke()
  }
  for(let [w,col] of [[13.9,'#c4dcf32e'],[12.9,'#abc4d635'],[12.1,'#fbfdff'],[10.8,'#f3f4f4']]){
    for(let {a,b} of routes)line(a,b,w,col)
  }
  for(let f of stops){
    patch(f.x,f.z,14,14,'#fbfcff70')
    patch(f.x,f.z,11.5,11.5,'#fff3da7a')
  }
  wornSnow(g,alleys)
  for(let tree of book.obstacles){
    // A blue contact shadow under each branch tier beyond the live
    // shadow frustum. The density tapers towards the crown's tip.
    if(tree.kind==='pine'){
      const s=(tree.r-.94)/.42
      g.save();g.translate(tree.x,tree.z);g.rotate(.53);g.scale(s,s)
      const fade=g.createLinearGradient(0,0,0,6.72)
      fade.addColorStop(0,'#28537876');fade.addColorStop(.65,'#2f5a854f');fade.addColorStop(1,'#335ea732')
      g.fillStyle=fade;g.beginPath()
      g.moveTo(-.16,0)
      for(let k=0;k<5;k++){
        const r=(1.52-.23*k)
        g.lineTo(-r,1.13+k);g.lineTo(-r*.25,2.96+k*.82)
      }
      g.lineTo(0,6.73)
      for(let k=4;k>=0;k--){
        const r=1.52-.23*k
        g.lineTo(r*.29,2.96+k*.82);g.lineTo(r,1.13+k)
      }
      g.lineTo(.18,0);g.fill()
      patch(0,.38,1.46,1.25,'#42678841')
      patch(0,.12,.89,.68,'#2f485947')
      g.restore()
    }else{
      const r=tree.r
      const d=tree.kind==='rock'?.71:1
      patch(tree.x-r*.43*d,tree.z+r*.57*d,r*.96*d,r*1.54*d,'#365a7e63',.53)
      patch(tree.x,tree.z,r*d,r*.84*d,'#2437593e')
    }
  }
  for(let i=0;i<19000;i++)patch(rng()*800-400,rng()*800-400,.12+rng()*.9,.08+rng()*.3,i%3?'#abc3d455':'#ffffffe0',-.56)
  const tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}
function shimmer(world){
  const xyz=[-48,.044,-35],uv=[.5,.5],index=[]
  for(let j=0;j<=192;j++){
    const angle=TAU*j/192
    let r=1
    const x=Math.cos(angle)*115,z=Math.sin(angle)*105
    for(let i=0;i<7;i++)r+=.8*(.984-lake(x*r-48,z*r-35))
    xyz.push(x*r-48,.044,z*r-35);uv.push(.5+x*r/257,.5+z*r/245)
    if(j)index.push(0,j+1,j)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  const sheet=new T.Mesh(geo,new T.MeshPhongMaterial({color:0x5ab1d2,specular:0xcef1ff,shininess:93,transparent:true,opacity:.62,depthWrite:false}));sheet.receiveShadow=true;world.add(sheet);polish(sheet)
}
function snow(world,book){
  const alleys=lanes(book)
  const material=snowMaterial(paintedSnow(book,alleys))
  tracks(world,alleys)
  const width=56
  for(let tx=-4;tx<4;tx++)for(let tz=-4;tz<4;tz++){
    const xyz=[],normal=[],tint=[],uv=[],profile=[],idx=[],shade=C(0),n=width+1
    for(let j=0;j<=width;j++)for(let i=0;i<=width;i++){
      const x=tx*112+2*i,z=tz*112+2*j,y=ground(x,z),ice=lake(x,z)
      // The mirror remains the running surface. Let the submerged
      // snow fall away below it before the water becomes shallow.
      xyz.push(x,y-2.38*ramp(ice,.951,.862),z);uv.push(.5+x/SIDE,.5-z/SIDE)
      profile.push(Math.min(12,trackDistance(x,z)),1-ramp(ice,.973,1.016))
      const [gx,gz]=incline(x,z,1)
      const l=1/Math.hypot(gx,1,gz)
      normal.push(-gx*l,l,-gz*l)
      if(ice<1.03){
        shade.set(0x419db9)
        shade.lerp(C(0x245d90),(.68+.32*Math.sin(x*.041+z*.14))*.51)
        shade.lerp(C(0xf6fdff),ramp(ice,.85,1.03))
      }else{
        const t=ramp(Math.hypot(x,z),346,410)*(.85+.14*Math.sin(x*.31-z*.05))
        shade.set(0xffffff).lerp(C(0x687e99),t)
      }
      tint.push(shade.r,shade.g,shade.b)
      if(i&&j){let k=j*n+i;idx.push(k-n-1,k-1,k,k-n-1,k,k-n)}
    }
    const geo=vertexGeometry(xyz,normal,tint,idx)
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    const part=lay(new T.Mesh(geo,material),profile);part.receiveShadow=true
    part.userData.centre=[112*tx+56,112*tz+56];world.add(part)
  }
  shimmer(world)
}

function groves(world,book,sites){
  const shapes=[fir(45,true),fir(93,true),fir(74,true),rock(873),rowan(),rowan(true)]
  const distant=fir(45,false),bare=[rowan(false,false),rowan(true,false)]
  const batches=new Map()
  function plant(x,z,scale,turn,kind){
    const i=Math.floor(x/81),j=Math.floor(z/81)
    const key=i*100+j
    let g=batches.get(key)
    if(!g){g={x:i*81+40,z:j*81+40,poses:[[],[],[],[],[],[]]};batches.set(key,g)}
    g.poses[kind].push([x,ground(x,z)-plantingDepth,z,turn,scale,scale])
  }
  const poles=new Set(sites.filter(Boolean).map(k=>k.point))
  for(const tree of book.trees)if(!poles.has(tree)){
    const {x,z,size,turn,k}=tree;plant(x,z,size,turn,groveType(x,z,k))
  }
  for(const {x,z,size,turn} of book.boulders)plant(x,z,size,turn,3)
  const rng=random(54221)
  for(let j=0;j<855;j++){
    const a=rng()*TAU,r=LIMIT+7+rng()*42
    plant(Math.sin(a)*r,Math.cos(a)*r,.8+rng()*2.1,a,j%2)
  }
  const tiles=[]
  for(const {x,z,poses} of batches.values()){
    const coarse=group(world),fine=group(world)
    const small=[...poses[0],...poses[1],...poses[2]]
    if(small.length)instances(coarse,distant,small,false)
    if(poses[3].length)instances(coarse,shapes[3],poses[3],false)
    const trees=[]
    for(let i=0;i<shapes.length;i++)if(poses[i].length){
      if(i>3)instances(coarse,bare[i-4],poses[i],false)
      const sets=instances(fine,shapes[i],poses[i],true)
      if(i!==3)trees.push(...sets)
    }
    tiles.push({x,z,fine,coarse,trees})
  }
  return (a,reduce,dt)=>{
    for(const tile of tiles){
      const {x,z,fine,coarse}=tile
      const d=(x-a.x)**2+(z-a.z)**2
      fine.visible=d<125**2
      if(fine.visible)sway(tile,a,reduce,Math.min(.064,dt))
      coarse.visible=d<445**2&&!fine.visible
    }
  }
}

function jump(parent,d,hooks){
  const planks=group(parent),s=Math.sin(d.dir),c=Math.cos(d.dir)
  // Sample the same heights as the runners. On convex hills a single
  // tangent plane can leave the heel of a board half a metre in the air.
  function top(offset,back,up=0){
    const x=d.x+c*offset-s*back,z=d.z+s*offset+c*back
    return [x,ground(x,z)+.98*clamp(1-back/9,0,1)+up,z]
  }
  const quad=(color,a,b,c,d)=>patch(planks,color,[a,b,c,d],[0,2,1,0,3,2])
  for(let i=-1;i<18;i++){
    const t=i*.5,b=t+.5
    for(let j=0;j<8;j++){
      const l=-3.8+.95*j,r=l+.95
      const timber=i<0?p.red:(i%2?0xaf7147:0xb6784d)
      const a=top(l,t,.015),w=top(r,t,.015)
      quad(timber,a,w,top(r,b,.015),top(l,b,.015))
      quad(0x754331,a,w,top(r,t+.028,.018),top(l,t+.028,.018))
      if(i===-1)quad(p.berry,a,top(l,t,-1.09),top(r,t,-1.09),w)
    }
    for(let sign of [-1,1]){
      const e=sign*3.81,finish=i%2?p.red:p.milk
      quad(finish,top(e-.162,t,.042),top(e+.162,t,.042),top(e+.162,b,.042),top(e-.162,b,.042))
      const points=[top(e,t,-1.03),top(e,t,.042),top(e,b,.042),top(e,b,-1.03)]
      if(sign===1)points.reverse()
      quad(finish,...points)
    }
  }
  for(let sign of [-1,1]){
    for(let z of [.13,1.83,3.53]){
      for(let j=0;j<6;j++){
        const strip=(u,v)=>top(sign*u*2.64,z+u*1.05+v,.049)
        const a=j/6,b=(j+1)/6
        let points=[strip(a,0),strip(b,0),strip(b,.41),strip(a,.41)]
        if(sign<0)points.reverse()
        quad(p.milk,...points)
      }
    }
    const peg=sign*3.88
    rod(planks,p.red,top(peg,0,-1.51),top(peg,0,2.46),.084)
    rod(planks,p.sun,top(peg,0,2.46),top(peg,0,2.81),.124,.124,7)
    const [x,y,z]=top(peg,0,2.67)
    hooks.push({x,y,z})
  }
  bake(planks)
}
export function dress(world,book){
  snow(world,book)
  const shoal=swimmers(world)
  const hooks=[]
  for(let d of book.boards||spurs)jump(world,d,hooks)
  const sites=tramSites(book),cars=tramway(world,sites)
  const flags=vanes(world,hooks),trees=groves(world,book,sites)
  return (a,reduce,dt,t)=>{flags(a,reduce);trees(a,reduce,dt);cars(a,t,reduce);shoal(a,reduce,dt,t)}
}
