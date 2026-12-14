import * as T from 'three'
import {C,v,TAU,group,box,mesh,bake,rod,patch,oval,pipe,light,palette as p} from './craft.mjs'
import {ground,stops,station,gap} from './valley.mjs'
import {envelope} from './courier.mjs'
import {cloud} from './flurry.mjs'
import {random,clamp,lerp,ramp} from './route.mjs'

const ivory=C(0xfff7d7),glow=C(0xffc138),warm=C(0xf66229),mint=C(0x57fed9),white=C(0xffffff),haze=C(0xe4f6ff)
function fan(parent,sign,gold=false){
  const wing=group(parent)
  const s=sign
  const panel=(a,b,c,color)=>patch(wing,color,[a,b,c,a,b,c],[0,1,2,5,4,3])
  const nose=[.11*s,0,-1.37],tip=[3.27*s,.68,1.25],fold=[1.06*s,.112,.919]
  const heel=[.12*s,.49,1.44]
  panel(nose,tip,fold,gold?0xffc447:0xfff8e3)
  panel(nose,fold,heel,gold?0xffed9f:0xd4e3ea)
  panel(nose,heel,[.14*s,-.14,1.23],p.milk)
  panel(nose,tip,[2.74*s,.631,1.179],p.red)
  panel([1.73*s,.373,.14],[3.01*s,.632,1.226],[2.66*s,.563,1.181],0xf6452a)
  if(gold){
    const ray=[1.06*s,.155,.9]
    for(let z=0;z<5;z++){
      const u=.13+.2*z
      const peak=[lerp(3.25,.12,u)*s,lerp(.68,.49,u),lerp(1.25,1.44,u)]
      const edge=[peak[0]-.41*s,peak[1]-.04,peak[2]+.58-.068*z]
      panel(ray,peak,edge,z%2?0xfff6ce:0xe68b20)
      rod(wing,0xffefb5,peak,edge,.019,.011)
      oval(wing,0xfffbd5,...edge,.055,.049,.055,'light')
    }
  }
  rod(wing,gold?0xffd961:0xcb593b,nose,tip,.022,.039)
  rod(wing,p.berry,fold,heel,.022,.026)
  oval(wing,0xffa13d,3.27*s,.68,1.25,.094,.09,.089,'light')
  bake(wing)
  light(wing,3.27*s,.68,1.25,1.21,0xffbb42,.63)
  return wing
}
function pathInk(world,cap,live){
  const n=cap*2
  const xyz=new T.Float32BufferAttribute(new Float32Array(3*n),3)
  const uv=new T.Float32BufferAttribute(new Float32Array(2*n),2)
  const index=[]
  const g=new T.BufferGeometry()
  g.setAttribute('position',xyz);g.setAttribute('uv',uv)
  for(let i=0;i<cap-1;i++)index.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
  g.setIndex(index)
  const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-5,
    uniforms:{time:{value:0},live:{value:live?1:0}},
    vertexShader:`varying vec2 thread;varying float range;
    void main(){thread=uv;vec4 q=modelViewMatrix*vec4(position,1.);range=-q.z;gl_Position=projectionMatrix*q;}`,
    fragmentShader:`varying vec2 thread;varying float range;uniform float time,live;
    void main(){
      float d=abs(thread.y), stripe=1.-smoothstep(.43,.53,d);
      float moving=fract((thread.x-time*9.5)*.111);
      float gold=smoothstep(.92,.988,moving)*(1.-smoothstep(.989,1.,moving));
      vec3 c=mix(vec3(.927,.069,.035),vec3(.41,.014,.053),live);
      c=mix(c,vec3(1.,.7,.19),.81*gold+.27*smoothstep(.31,.49,d));
      float halo=1.-smoothstep(.42,1.,d);
      gl_FragColor=vec4(c,(.8*stripe+.16*halo)*(1.-smoothstep(74.,248.,range)));
      #include <colorspace_fragment>
    }`})
  const ribbon=new T.Mesh(g,mat);world.add(ribbon);ribbon.frustumCulled=false;ribbon.renderOrder=1
  const width=live?.293:.779
  const set=(points,offset=0)=>{
    let n=0,prev=null,d=offset
    for(let i=0;i<points.length&&n<cap;i++){
      const a=points[i],b=points[Math.min(points.length-1,i+1)],c=points[Math.max(0,i-1)]
      const direct=Math.atan2(b.x-c.x,c.z-b.z)
      let dx=width*Math.cos(direct),dz=width*Math.sin(direct)
      if(prev)d+=gap(a,prev)
      const y=ground(a.x,a.z)
      for(let j=0;j<2;j++){
        const z=a.z+dz*(2*j-1),x=a.x+dx*(2*j-1)
        xyz.setXYZ(n*2+j,x,(a.y??ground(x,z))+.126,z)
        uv.setXY(n*2+j,d,j*2-1)
      }
      n++
      prev=a
    }
    xyz.needsUpdate=uv.needsUpdate=true
    g.setDrawRange(0,Math.max(0,n-1)*6)
  }
  set([])
  return {ribbon,set,tick(t){mat.uniforms.time.value=t}}
}
export function threads(world,rider){
  const old=Array.from({length:7},()=>pathInk(world,676,false))
  const current=pathInk(world,676,true)
  let prev=-1,num=-1,lastRider
  const sails=[false,true].map(gold=>[fan(rider.pivot,-1,gold),fan(rider.pivot,1,gold)])
  const planes=old.map(()=>{
    const root=group(world)
    const sides=[fan(root,-1),fan(root,1)]
    root.scale.setScalar(.39)
    return {root,sides}
  })
  return (a,t,reduce)=>{
    const dirty=prev!==a.revision||lastRider!==a
    lastRider=a
    if(dirty){
      for(let i=0;i<old.length;i++)old[i].set(a.legs[i]?.path||[])
      prev=a.revision
    }
    if(num!==a.ink.length||dirty){
      current.set(a.ink);num=a.ink.length
    }
    current.tick(t)
    for(let [j,q] of old.entries()){
      q.tick(t)
      const g=planes[j].root
      const path=a.legs[j]?.path
      g.visible=!!path&&!reduce
      if(!g.visible)continue
      const f=(t*6.3+j*11)%(path.length-1),k=Math.floor(f)
      const u=path[k],w=path[k+1]
      const x=lerp(u.x,w.x,f-k),z=lerp(u.z,w.z,f-k)
      g.visible=(x-a.x)**2+(z-a.z)**2<115**2
      if(g.visible){
        g.position.set(x,ground(x,z)+3.64+.41*Math.sin(3.7*t+j),z)
        g.rotation.y=-Math.atan2(w.x-u.x,u.z-w.z)
        g.rotation.z=.26*Math.cos(t*2.26+j)
      }
    }
    const gild=a.gilded?1:0
    for(const g of sails[1-gild])g.visible=false
    for(const [i,g] of sails[gild].entries()){
      const sign=i*2-1
      g.position.set(sign*.21,.77,.09)
      g.visible=a.fold>.036
      g.rotation.z=sign*(.069+.048*Math.sin(4*t)-(1-a.fold)*1.31)
      g.rotation.x=-.05+.05*Math.sin(2*t)
      g.scale.setScalar(a.fold)
    }
  }
}
function confetti(colors,paint,src,age,scale){
  for(let i=0;i<48;i++){
    const phi=i*2.409,angle=Math.sin(i*.94)*.72
    const range=scale*(.62+.36*Math.sin(phi*1.33))*age
    paint.put(src.x+range*Math.sin(phi),
      src.y+age*scale*(.54+.39*Math.cos(angle*5))-.5*9.81*age*age,
      src.z+range*Math.cos(phi),
      .32+.18*scale,colors[i%colors.length],clamp(1-age*.69,0,1),2,i+age*8)
  }
}
export class ValleyFX{
  constructor(world){
    this.paint=cloud(world)
    const rng=random(18723)
    this.flakes=Array.from({length:343},()=>[rng()*61,rng()*42,rng()*61,rng(),rng()*TAU])
    this.bursts=[];this.spray=[]
    this.post=group(world);envelope(this.post,0,0,0,1.27);bake(this.post)
    this.post.visible=false;this.pending=null
    this.tail=[]
    this.wing=[]
    this.jolt=0
  }
  cue(e,a,t,reduce){
    if(e.kind==='return'){this.pending=null;this.bursts=[];this.tail=[];this.spray=[];this.wing=[]}
    if(e.kind==='deliver'){
      this.pending={x:a.x,y:a.y+1,z:a.z,target:stops[e.place],at:t}
    }
    if(e.kind==='find'||e.kind==='knot'||e.kind==='vent'||e.kind==='land'){
      if(!reduce)this.bursts.push({x:a.x,z:a.z,y:a.y+.46,start:t,size:e.kind==='find'?5.44:3.11})
    }
    if(e.kind==='impact')this.jolt=reduce?0:.071
  }
  draw(a,t,dt,reduce,pixelHeight){
    const paint=this.paint
    this.jolt*=Math.exp(-9*dt)
    if(!reduce){
      for(let [x,y,z,r,b] of this.flakes){
        let X=x+t*(.9+r),Z=z+.45*Math.cos(b+.53*t),span=61
        X+=span*Math.round((a.x-X)/span);Z+=span*Math.round((a.z-Z)/span)
        let Y=y-t*(.86+r)
        Y+=42*Math.round((a.y+7-Y)/42)
        paint.put(X,Y,Z,.056+.145*r,white,.83,0)
      }
      if(a.speed>1.85&&dt>0){
        const sin=Math.sin(a.yaw),cos=Math.cos(a.yaw)
        for(let k of [-1,1]){
          const d=a.fold>.25?3.33*a.fold:.37
          const x=a.x+k*cos*d-sin,z=a.z+k*sin*d+cos
          if(!a.jump){
            for(let j=0;j<3;j++){
              this.spray.push({x,y:a.y+.14,z,t,dx:k*cos*(1.43+a.skid)*(.72+j*.63),dz:k*sin*1.89,j})
            }
          }
          if(a.gilded&&a.fold>.25)for(let j=0;j<12;j++){
            const u=(j+.5)/12,h=t*3.66+j*.71
            paint.put(x-7.6*u*sin+.21*Math.cos(h),a.y+1.64+Math.sin(h)*.32,z+7.6*u*cos,.29+.28*(1-u),j%3?glow:mint,1-u,1)
          }
          if(a.fold>.25||a.boost>.3)this.tail.push({x,z,y:a.y+a.fold*1.18+.32,k,t})
        }
      }
      this.spray=this.spray.filter(f=>t-f.t<.54)
      this.tail=this.tail.filter(f=>t-f.t<.57)
      for(let f of this.spray){
        const u=t-f.t
        paint.put(f.x+f.dx*u,f.y+u*(2.28+.84*f.j)-5.2*u*u,f.z+f.dz*u,.17+u*1.94,haze,(1-u*1.82)*.74,3)
      }
      for(const f of this.tail){
        const d=(t-f.t)/.57
        paint.put(f.x,f.y+.28*Math.sin(d*8),f.z,.46*(1-d),d<.5?ivory:glow,1-d,1)
      }
      this.bursts=this.bursts.filter(q=>t-q.start<1.44)
      for(const b of this.bursts)confetti([glow,mint,warm,ivory],paint,b,t-b.start,b.size)
      if(a.phase==='festival'||a.completed&&a.z>132){
        const clock=a.phase==='festival'?a.ending:t
        for(let j=Math.max(0,Math.floor(clock*1.46)-3);j<=Math.floor(clock*1.46);j++){
          const phase=clock-j/1.46
          const x=Math.sin(j*82.31+2)*53,y=61+22*Math.cos(j*.97+4.67),z=285+15*Math.sin(j*.584)
          if(phase<.48){
            for(let k=0;k<14;k++)paint.put(x,29+(y-29)*phase/.48-k*.61,z,1.51,ivory,1-k/14,1)
          }else{
            const age=phase-.48,c=[warm,mint,glow,white][j%4]
            for(let k=0;k<124;k++){
              const q=k/62-1,w=Math.sqrt(1-q*q),rot=k*2.4,r=14.5*age*(.91+Math.sin(j+k)*.21)
              const end=y+q*r-4.59*age*age
              const opacity=1-age*.77
              paint.put(x+r*w*Math.cos(rot),end,z+r*w*Math.sin(rot),1.88,c,opacity,1)
              paint.put(x+r*.92*w*Math.cos(rot),end+.4,z+r*.92*w*Math.sin(rot),1.24,ivory,opacity*.68,1)
            }
          }
        }
      }
    }
    this.post.visible=false
    if(this.pending){
      let q=this.pending
      const u=clamp((t-q.at)/.79,0,1)
      const dest=q.target,up=ground(dest.x,dest.z)+2
      if(u===1){
        if(!reduce)this.bursts.push({x:dest.x,y:up,z:dest.z,size:6.89,start:t})
        this.pending=null
      }else{
        this.post.visible=true
        this.post.position.set(lerp(q.x,dest.x,u),lerp(q.y,up,u)+Math.sin(Math.PI*u)*4.16,lerp(q.z,dest.z,u))
        this.post.rotation.y=-a.yaw+(reduce?0:TAU*u*1.5)
        this.post.rotation.z=.18+Math.sin(u*7)*.26
        this.post.scale.setScalar(.7+Math.sin(Math.PI*u)*1.07)
      }
    }
    paint.end(pixelHeight)
  }
}
