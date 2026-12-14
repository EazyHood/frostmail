import * as T from 'three'
import {C,v,TAU,group,bake,mesh,box,rod,pipe,oval,stone,patch,vertexGeometry,light,instances,shadow,textPlane,palette as p} from './craft.mjs'
import {envelope} from './courier.mjs'
import {random,lerp,clamp,ramp} from './route.mjs'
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
function textureMaterial(type){
  const m=type==='ice'?new T.MeshPhongMaterial({vertexColors:true,shininess:32,specular:0x81cedd}):new T.MeshLambertMaterial({vertexColors:true})
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 snowWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n snowWorld=(modelMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader=`
    varying vec3 snowWorld;
    float fleck(vec2 pt) {
      vec3 a=fract(vec3(pt.xyx)*vec3(.1031,.1030,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    `+shader.fragmentShader.replace('#include <color_fragment>',type==='ice'?`
      #include <color_fragment>
      vec2 u=snowWorld.xz;
      float cut=1.-smoothstep(0.,.014,abs(fract(sin(u.y*.73+u.x*.08)*.08+u.x*.31-u.y*.071)-.5));
      float sweep=pow(abs(sin(u.y*1.8+u.x*.37)),15.);
      diffuseColor.rgb+=vec3(.16,.22,.24)*cut+vec3(.023,.077,.085)*sweep;
      diffuseColor.rgb+=vec3(.11)*max(0.,fleck(floor(u*vec2(80.,2.)))-.83);
    `:`
      #include <color_fragment>
      vec2 u=snowWorld.xz;
      float fl=fleck(floor(u*48.));
      float wobble=sin(u.x*3.+sin(u.y*.4))*sin(u.y*4.+u.x*.94);
      diffuseColor.rgb*=1.+.016*wobble+.047*(fl-.5);
      float spark=step(.986,fl)*(1.-smoothstep(4.,35.,length(cameraPosition-snowWorld)));
      diffuseColor.rgb+=spark*.17;
    `)
  }
  m.customProgramCacheKey=()=>type
  return m
}
function ribbon(parent,r,s1,s2,step,f,w,col,y=.053,m=null){
  const ps=[],cs=[],ids=[]
  const n=Math.ceil((s2-s1)/step)
  for(let i=0;i<=n;i++){
    const s=lerp(s1,s2,i/n),u=f(s)
    for(let sign of [-1,1]){
      const x=u+sign*w
      ps.push(...at(r,s,x,y));cs.push(...col.toArray())
    }
    if(i){const a=2*i;ids.push(a-2,a-1,a,a,a-1,a+1)}
  }
  return geometry(parent,ps,cs,ids,null,m)
}
function terrain(parent,r,s1,s2,material){
  const xvals=[-53,-42,-34,-28,-23,-19,-16,-14,-12,-11,-10]
  for(let i=-9;i<=9;i++)xvals.push(i)
  xvals.push(10,11,12,14,16,19,23,28,34,42,53)
  const xyz=[],colors=[],ids=[],w=xvals.length
  const n=Math.ceil((s2-s1)/1.45)
  const blue=C(0xa6cce2),milk=C(0xf7fbff),shade=C(0x7298c3)
  for(let i=0;i<=n;i++){
    const s=lerp(s1,s2,i/n)
    for(let j=0;j<w;j++){
      const x=xvals[j]
      xyz.push(...at(r,s,x))
      let amp=.085*Math.sin(.83*x-.065*s)+.025*Math.sin(.64*s-.21*x)+.042*Math.cos(.09*s-.35*x)
      const edge=ramp(Math.abs(x)+.38*Math.sin(s*.45),r.width-1.6,r.width+1.3)
      let color=milk.clone().lerp(blue,.19+amp).lerp(shade,edge*(.28+.14*Math.sin(.107*s+.5*x)))
      if(Math.abs(x)===9)color.lerp(blue,.28)
      colors.push(...color.toArray())
      if(i&&j){let a=i*w+j;ids.push(a-w-1,a-w,a-1,a-1,a-w,a)}
    }
  }
  return geometry(parent,xyz,colors,ids,null,material)
}
function sheet(parent,r,f,material){
  const xyz=[],colors=[],ids=[],N=Math.ceil((f.end-f.s)/.84),w=22
  for(let i=0;i<=N;i++){
    const s=lerp(f.s,f.end,i/N)
    let mid=r.iceCenter(s,f),h=r.iceWidth(s,f)
    for(let j=0;j<=w;j++){
      const u=2*j/w-1
      let x=clamp(mid+h*u,-9.6,9.6)
      xyz.push(...at(r,s,x,.062))
      const edge=Math.max(Math.abs(u),Math.abs(2*i/N-1))
      const q=.5+.25*Math.sin(.48*x+.33*s)+.14*Math.cos(.2*x-.75*s)+.11*Math.sin(x*s*.027)
      const color=C(0x318ac0).lerp(C(0x67d2dc),q).lerp(C(0xd1f8ff),ramp(edge,.87,.995))
      colors.push(...color.toArray())
      if(i&&j){let a=i*(w+1)+j;ids.push(a-w-2,a-w-1,a-1,a-1,a-w-1,a)}
    }
  }
  geometry(parent,xyz,colors,ids,null,material)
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
  const xyz=[],colors=[],ids=[],nx=16
  for(let i=0;i<=18;i++){
    const s=k.s-9+i*.5
    for(let j=0;j<=nx;j++){
      const x=k.x+(j/nx*2-1)*(k.w+.08)
      const h=r.rise(s,x,k)
      xyz.push(...at(r,s,x,h+.064))
      const stripe=i>=16||j<=1||j>=nx-1
      colors.push(...C(stripe?0xff8033:0xfff5d7).toArray())
      if(i&&j){let a=i*(nx+1)+j;ids.push(a-nx-2,a-nx-1,a-1,a-1,a-nx-1,a)}
    }
  }
  geometry(parent,xyz,colors,ids,null,m)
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
  const snow=textureMaterial('snow'),ice=textureMaterial('ice')
  const node=group(world),length=64
  const pieces=[]
  for(let start=-length*2;start<r.length+230;start+=length){
    const g=group(node)
    terrain(g,r,start,start+length,snow)
    pieces.push([start,g])
  }
  for(let f of r.fields)sheet(node,r,f,ice)
  for(let k of r.kickers)rampMesh(node,r,k,snow)
  const rutMat=new T.MeshBasicMaterial({color:0x84a8cc,transparent:true,opacity:.18,depthWrite:false})
  for(let side of [-1,1])for(let n=0;n<2;n++){
    ribbon(node,r,-45,r.length+70,1.1,s=>side*(r.width-2+.29*n+.5*Math.sin(.031*s+.8*side)+.133*Math.sin(.137*s)),.045,C(0xffffff),.036,rutMat)
  }
  return s=>{for(let [d,g] of pieces)g.visible=d+length>=s-95&&d<=s+246}
}
export function fir(seed,near=true) {
  const value=random(seed),tree=group(),rings=near?7:5,sides=near?16:9
  rod(tree,0x4d3e3a,[0,-.56,0],[0,4.45,0],.144,.044,7)
  const vertices=[],rgb=[],indices=[]
  const low=C(0x092c38),top=C(seed===45?0x397a64:0x17645b),ice=C(0xb9dfe9),snow=C(0xf1fbff)
  const push=(a,c)=>{vertices.push(...a);rgb.push(c.r,c.g,c.b)}
  for(let i=0;i<rings;i++){
    let a=i/(rings-1)
    const y=.66+3.86*a,rad=(1.61-a*1.11)*(.87+.17*value())
    const h=(1.92-.58*a)
    let phase=value()*TAU,warp=[]
    for(let j=0;j<sides;j++)warp.push([.69+.19*value()+.308*(j%2),.34*(value()-.34),value()*.17])
    for(let j=0;j<sides;j++){
      const point=(n,f,u,down)=>{
        const [rr,sag,k]=warp[n%sides],t=n/sides*TAU+phase+k*.54+u*.08
        const reach=rad*f*rr
        return [Math.sin(t)*reach+.13*a,y+h*u+sag*f-down*f,Math.cos(t)*reach+.084*a]
      }
      const face=(a,b,c,c1,c2,c3)=>{
        const q=vertices.length/3
        push(a,c1);push(b,c2);push(c,c3);indices.push(q,q+1,q+2)
      }
      const c=low.clone().lerp(top,.12+value()*.84)
      const d=ice.clone().lerp(snow,.20+value()*.67)
      const htip=point(j,0,1,0)
      const A=point(j,1,.01,.14),B=point(j+1,1,.01,.14)
      const cover=seed===74||seed===93?.115:.0
      const angle=j*(TAU/sides)+phase
      const q=.265+cover+.115*Math.cos(2*angle)+.054*Math.sin(j*61+4)
      const e=.265+cover+.115*Math.cos(2*(angle+TAU/sides))+.054*Math.sin((j+1)*61+4)
      const E=point(j,.854-q*.36,q,.031),F=point(j+1,.854-e*.36,e,.031)
      const V=point(j,.992-q*.29,q-.06,.13),W=point(j+1,.992-e*.29,e-.06,.13)
      if(near){
        face(A,B,E,low,c,c);face(E,B,F,c,c,c)
        if(j%2===1){
          const tip=point(j,1.145,.023,.214)
          face(A,tip,E,low,low,c);face(tip,B,E,low,low,c)
        }
        face(V,W,E,ice,ice,d);face(E,W,F,d,ice,d)
        face(E,F,htip,d,d,snow)
      }else{
        face(A,B,htip,low,c,c)
        face(V,W,htip,ice,d,snow)
      }
    }
  }
  geometry(tree,vertices,rgb,indices)
  return bake(tree)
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
export function forest(world,r){
  const rng=random(r.seed+221)
  const shapes=[fir(74),fir(45),fir(2,false),fir(93,false)]
  let forest=group(world)
  const holders=[]
  for(let s=-60;s<r.length+150;s+=64){
    const cluster=group(forest)
    const groups=[[],[],[],[]]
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
      groups[id].push([...at(r,pos,x,-.25),rng()*TAU,scale,scale*(.91+.2*rng())])
    }
    groups.forEach((instancesAt,i)=>{if(instancesAt.length)instances(cluster,shapes[i],instancesAt,i<2)})
    holders.push([s,cluster])
  }
  let markers=group(world)
  const col=r.level===2?0xff7850:p.red
  for(let s=-22;s<r.length;s+=14.5){
    const side=(Math.floor(s/14.5)%2)?1:-1
    const x=side*(r.width+.22)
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
    dangers[+(type==='pine')].push([...pos,rng()*TAU,type==='pine'?.81:.91])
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
