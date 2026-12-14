// The valley is one continuous height field shared with the sled.
import * as T from 'three'
import {C,v,TAU,group,instances,vertexGeometry,add,box,bake,rod,patch,palette as p} from './craft.mjs'
import {clamp,ramp,lerp,random} from './route.mjs'
import {polish} from './reflection.mjs'
import {vanes,sway} from './alpine.mjs'
import {skyline,palettes} from './sky.mjs'
import {fir,rock} from './scenery.mjs'
import {ground,incline,lake,stops,vents,spurs,routes,LIMIT} from './valley.mjs'

export function weather(world){
  const s=skyline(world,0),uniform=s.sky.material.uniforms
  world.userData.horizon=s.sky.parent
  for(let chain of s.chains){chain.material.depthWrite=false;chain.material.depthTest=false}
  const dim=C(0x6596b6),white=C(0xffffff),c=C(0)
  return (camera,p,t,mix)=>{
    const x=clamp(mix,0,1)*2,i=Math.min(1,Math.floor(x)),a=palettes[i],b=palettes[i+1],f=x-i
    const tone=(color,key)=>color.set(a[key]).lerp(c.set(b[key]),f)
    for(const key of ['low','mid','high','zen','disk'])tone(uniform[key].value,key)
    uniform.night.value=x*.5
    uniform.sun.value.set(.32+.25*mix,.232+.043*Math.sin(mix*7),-1.).normalize()
    tone(s.hemi.color,'ambient');tone(s.hemi.groundColor,'ground');tone(s.sun.color,'key')
    s.hemi.intensity=lerp(a.skyPower,b.skyPower,f)+.12*mix
    s.sun.intensity=lerp(a.keyPower,b.keyPower,f)
    s.rim.intensity=.5+.22*mix
    for(let k of s.chains)k.material.color.copy(white).lerp(dim,mix*.93)
    tone(world.fog.color,'fog')
    world.fog.density=.00332+.00043*mix
    s.update(camera,p,t)
    s.sun.position.copy(p).add(v(27,46,-46))
    s.sun.target.position.copy(p)
  }
}

const SIDE=896
function paintedSnow(book){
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
  for(let [w,col] of [[13.5,'#aecde126'],[12.8,'#abc4d671'],[12.1,'#fcfeff'],[10.3,'#f4f3ee']]){
    for(let {a,b} of routes)line(a,b,w,col)
  }
  for(let {a,b} of routes){
    const yaw=Math.atan2(b.z-a.z,b.x-a.x)
    for(let k of [-4.8,-2.3,-1,1.7,2.9,4.6]){
      line(a,b,.28,'#b0c5d887',Math.sin(yaw)*k,-Math.cos(yaw)*k)
    }
  }
  for(let f of stops){
    patch(f.x,f.z,13,13,'#fdfbf3')
    patch(f.x,f.z,12,12,'#f0efe9')
    g.setLineDash([.7,1.36]);g.strokeStyle='#cd733b';g.lineWidth=.72;g.stroke();g.setLineDash([])
  }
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
function roughness(){
  const mat=new T.MeshPhongMaterial({color:0x93def1,specular:0xb4ebf8,shininess:35,transparent:true,opacity:.50,depthWrite:false})
  const ice=document.createElement('canvas');ice.width=ice.height=1024
  const g=ice.getContext('2d'),rng=random(6518)
  g.fillStyle='#a8d8ed';g.fillRect(0,0,1024,1024)
  for(let i=0;i<1750;i++){
    const x=rng()*1024,y=rng()*1024
    g.save();g.translate(x,y);g.rotate(-.63)
    g.fillStyle=i%4?'#cfedfc26':'#98bbd552'
    g.fillRect(0,0,10+120*rng(),1+rng()*10)
    g.restore()
  }
  function crack(x,y,theta,d){
    g.strokeStyle='#f8ffffc4';g.lineWidth=d*.47;g.beginPath();g.moveTo(x,y)
    for(let i=0;i<d*3;i++){
      theta+=rng()-.5;x+=Math.cos(theta)*19;y+=Math.sin(theta)*19;g.lineTo(x,y)
    }
    g.stroke()
    if(d>1){crack(x,y,theta-.9,d-1);crack(x,y,theta+.66,d-1)}
  }
  for(let i=0;i<37;i++)crack(rng()*1024,rng()*1024,rng()*TAU,3)
  const map=new T.CanvasTexture(ice);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;mat.map=map
  return mat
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
  const sheet=new T.Mesh(geo,roughness());sheet.receiveShadow=true;world.add(sheet);polish(sheet)
}
function snow(world,book){
  const material=new T.MeshLambertMaterial({vertexColors:true,map:paintedSnow(book)})
  const width=56
  for(let tx=-4;tx<4;tx++)for(let tz=-4;tz<4;tz++){
    const xyz=[],normal=[],tint=[],uv=[],idx=[],shade=C(0),n=width+1
    for(let j=0;j<=width;j++)for(let i=0;i<=width;i++){
      const x=tx*112+2*i,z=tz*112+2*j,y=ground(x,z),ice=lake(x,z)
      xyz.push(x,y,z);uv.push(.5+x/SIDE,.5-z/SIDE)
      const [gx,gz]=incline(x,z,1)
      const l=1/Math.hypot(gx,1,gz)
      normal.push(-gx*l,l,-gz*l)
      if(ice<1.03){
        shade.set(0x66bbd7)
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
    const part=new T.Mesh(geo,material);part.receiveShadow=true
    part.userData.centre=[112*tx+56,112*tz+56];world.add(part)
  }
  shimmer(world)
}

function groves(world,book){
  const shapes=[fir(45,false),fir(93,false),fir(74,true),rock(873)]
  const batches=new Map()
  function plant(x,z,scale,turn,kind){
    const i=Math.floor(x/81),j=Math.floor(z/81)
    const key=i*100+j
    let g=batches.get(key)
    if(!g){g={x:i*81+40,z:j*81+40,poses:[[],[],[],[]]};batches.set(key,g)}
    g.poses[kind].push([x,ground(x,z)-.16,z,turn,scale,scale])
  }
  for(const {x,z,size,turn,k} of book.trees)plant(x,z,size,turn,k)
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
    if(small.length)instances(coarse,shapes[0],small,false)
    if(poses[3].length)instances(coarse,shapes[3],poses[3],false)
    const trees=[]
    for(let i=0;i<=3;i++)if(poses[i].length){
      const sets=instances(fine,shapes[i],poses[i],true)
      if(i<3)trees.push(...sets)
    }
    tiles.push({x,z,fine,coarse,trees})
  }
  return (a,reduce,dt)=>{
    for(const tile of tiles){
      const {x,z,fine,coarse}=tile
      const d=(x-a.x)**2+(z-a.z)**2
      fine.visible=d<125**2
      if(fine.visible)sway(tile,a,reduce,Math.min(.064,dt))
      coarse.visible=d<343**2&&!fine.visible
    }
  }
}

function jump(parent,d,hooks){
  const g=group(parent,d.x,ground(d.x,d.z),d.z)
  const f=Math.sin(d.dir),n=-Math.cos(d.dir),[gx,gz]=incline(d.x,d.z)
  g.rotation.order='YXZ';g.rotation.y=-d.dir
  g.rotation.x=Math.atan(f*gx+n*gz);g.rotation.z=Math.atan(-n*gx+f*gz)
  const planks=group(g)
  for(let j=0;j<18;j++){
    let z=j*.50
    box(planks,j===0?p.red:j%2===0?0x99613e:0xa16a42,0,.87-z*.11,z,7.58,.175,.494).rotation.x=.11
  }
  for(let sign of [-1,1]){
    for(let z of [.34,1.83,3.32]){
      let bottom=[0,.97-z*.11,z+.65]
      rod(planks,p.milk,bottom,[sign*2.9,1.117-z*.11,z+1.83],.157,.157,5)
    }
    for(let i=0;i<6;i++){
      const z=i*1.52
      box(planks,i%2?p.milk:p.red,sign*3.78,.88-.111*z,z,.24,.29,1.49).rotation.x=.112
    }
    rod(planks,p.red,[sign*3.88,-.86,0],[sign*3.88,3.42,0],.084)
    const peg=sign*3.88
    rod(planks,p.sun,[peg,3.4,0],[peg,3.76,0],.124,.124,7)
    const hook=g.localToWorld(v(peg,3.63,0))
    hooks.push({x:hook.x,y:hook.y,z:hook.z})
  }
  bake(planks)
}
export function dress(world,book){
  snow(world,book)
  const hooks=[]
  for(let d of spurs)jump(world,d,hooks)
  const flags=vanes(world,hooks),trees=groves(world,book)
  return (a,reduce,dt)=>{flags(a,reduce);trees(a,reduce,dt)}
}
