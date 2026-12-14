import * as T from 'three'
import {v,C,group,bake,light,TAU} from './craft.mjs'
import {envelope} from './courier.mjs'
import {clamp,curve,lerp,random,ramp} from './route.mjs'
import {at} from './scenery.mjs'

// All snow, embers, smoke and paper share one transparent draw call.
// Diameters are in metres. Fade out before a flake reaches the lens.
export function cloud(world){
  const capacity=1760,geo=new T.BufferGeometry()
  const attribute=(name,size)=>{
    const a=new T.BufferAttribute(new Float32Array(size*capacity),size)
    a.setUsage(T.DynamicDrawUsage)
    geo.setAttribute(name,a)
    return a
  }
  const pos=attribute('position',3),color=attribute('dye',3),form=attribute('form',4)
  const shader=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{height:{value:720}},
    vertexShader:`
      uniform float height;
      attribute vec4 form;
      attribute vec3 dye;
      varying vec4 ink;
      varying vec2 kind;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float d=max(.01,-eye.z);
        float w=form.x*height*projectionMatrix[1][1]*.5/d;
        float alpha=smoothstep(.32,1.3,d)*min(w*.83,1.);
        gl_PointSize=clamp(w,1.,168.);
        gl_Position=projectionMatrix*eye;
        ink=vec4(dye,form.y*alpha);kind=form.zw;
      }`,
    fragmentShader:`
      varying vec4 ink;
      varying vec2 kind;
      void main(){
        vec2 xy=gl_PointCoord*2.-1.;
        float d=dot(xy,xy);
        if(d>1.) discard;
        float a=1.-smoothstep(.08,1.,d);
        if(kind.x>2.5){
          a=(1.-smoothstep(.0,1.,d))*.57;
        }else if(kind.x>1.5){
          float k=kind.y;
          vec2 px=abs(mat2(cos(k),sin(k),-sin(k),cos(k))*xy);
          a=1.-smoothstep(.78,1.,max(px.x*1.3,px.y*2.25));
        }else if(kind.x>.5){
          vec2 b=abs(xy);
          a=max(1.-smoothstep(.03,.12,min(b.x,b.y)+b.x*b.y),a*a*.9)*(1.-d);
        }
        gl_FragColor=vec4(ink.rgb,ink.a*a);
        #include <colorspace_fragment>
      }`
  })
  let n=0
  const mesh=new T.Points(geo,shader)
  mesh.frustumCulled=false;mesh.renderOrder=4;world.add(mesh)
  return {
    begin(){n=0},
    put(x,y,z,w,tint,alpha,type=0,angle=0){
      if(n>=capacity||alpha<=.001)return
      pos.setXYZ(n,x,y,z);color.setXYZ(n,tint.r,tint.g,tint.b)
      form.setXYZW(n++,w,alpha,type,angle)
    },
    end(height){
      shader.uniforms.height.value=height
      geo.setDrawRange(0,n)
      pos.needsUpdate=color.needsUpdate=form.needsUpdate=true
    }
  }
}
function tracks(world,r){
  const rows=80
  const geometry=new T.BufferGeometry()
  const xyz=new T.BufferAttribute(new Float32Array(rows*12),3)
  const tint=new T.BufferAttribute(new Float32Array(rows*16),4)
  geometry.setAttribute('position',xyz);geometry.setAttribute('color',tint)
  const indices=[]
  for(let j=0;j<rows-1;j++)for(let d of [0,2]){
    const a=4*j+d
    indices.push(a,a+1,a+4,a+4,a+1,a+5)
  }
  geometry.setIndex(indices)
  const mat=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,
     side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const mesh=new T.Mesh(geometry,mat)
  mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=1
  world.add(mesh)
  let history=[],skip=false
  const deep=C(0x335581),ice=C(0xfffcde),power=C(0xffb145)
  return (a,rewind)=>{
    if(rewind||a.phase==='ready'){history=[];mesh.visible=false;skip=false}
    if(a.phase==='ready')return
    if(a.jump>.01){skip=true;return}
    if(skip){history=[];skip=false}
    const s=a.s-.61
    if(s-(history[0]?.s??-21)<.17)return
    const x=a.x-.56*a.dx/Math.max(7,a.speed)
    const m=r.takeoff(s,x),w=.047+.022*a.skid+.047*a.boost
    const col=a.boost>.42?power:r.onIce(s,x)?ice:deep
    const sample={s,col,pts:[]}
    for(let d of [-1,1])for(let t of [-1,1]){
      const offset=x+.359*d+w*t
      sample.pts.push(...at(r,s,offset,.05+m))
    }
    history.unshift(sample)
    if(history.length>rows)history.length=rows
    let j=0
    for(const p of history){
      const alpha=(1-ramp(s-p.s,.7,11))*(p.col===power?.86:p.col===ice?.53:.335)
      xyz.array.set(p.pts,12*j)
      for(let i=0;i<4;i++)tint.setXYZW(4*j+i,p.col.r,p.col.g,p.col.b,alpha)
      j++
    }
    mesh.visible=j>1
    geometry.setDrawRange(0,Math.max(0,12*(j-1)))
    xyz.needsUpdate=tint.needsUpdate=true
  }
}
const frost=C(0xe6f8ff),fresh=C(0xffffff),gold=C(0xffef7b)
const confetti=[0xf34226,0xffd13d,0x22ccc7,0xffffff,0xff9e47].map(C)
export class Flurry {
  constructor(world,r,houses){
    this.r=r;this.town=houses
    const rng=this.rng=random(r.seed*3+33)
    this.field=cloud(world);this.marks=tracks(world,r)
    this.air=Array.from({length:r.level?760:552},()=>[rng()*37-18.5,rng()*16,rng()*34,.044+.076*rng(),rng(),rng()*TAU])
    this.particles=[]
    this.delivery=group(world)
    envelope(this.delivery,0,0,0,.991)
    bake(this.delivery,false)
    light(this.delivery,0,0,-.07,2.14,0xffba45,.81)
    this.reset()
  }
  reset(){
    this.delivery.visible=false
    this.parcel=null;this.particles.length=0
    this.carry=0;this.fall=0
  }
  flecks(pos,count,kind,power=1){
    const q=this.rng
    for(let i=0;i<count&&this.particles.length<730;i++){
      const t=q()*TAU,spd=(1+q()*4)*power,conf=kind===2
      const vel=v(Math.cos(t)*spd,(.45+q())*spd+.62,Math.sin(t)*spd-3)
      const life=conf?.87+q()*.66:.24+q()*.39
      this.particles.push({pos:pos.clone(),vel,life,t:life,w:conf?.14+.19*q():.053+.15*q(),
        c:conf?confetti[Math.floor(q()*5)]:kind?gold:fresh,angle:t,kind,drag:conf?2.6:1.3})
    }
  }
  event(e,a,reduce){
    const atRider=v(...at(this.r,a.s+.65,a.x,.26+a.jump))
    switch(e.kind){
      case 'reset':this.reset();break
      case 'post':{
        const to=this.town.builds[e.gate.id].mail.clone()
        const from=atRider.clone().add(v(0,1.17,0))
        this.parcel={to,from,t:0,duration:.49,spin:Math.sign(e.gate.x)}
        this.delivery.visible=true
        this.flecks(from,reduce?8:42,2)
        break
      }
      case 'stamp':atRider.y+=.71;this.flecks(atRider,reduce?3:15,1,.86);break
      case 'land':this.flecks(atRider,reduce?8:56,0,1.08);break
      case 'impact':this.flecks(atRider,reduce?8:94,0,1.38);break
      case 'finish':for(let side of [-1,1])
        this.flecks(atRider.clone().add(v(3.5*side,.7,-6.1)),reduce?18:117,2,1.48)
    }
  }
  draw(a,t,dt,reduce,rewind,height){
    const q=this.rng,field=this.field
    this.marks(a,rewind)
    field.begin()
    const baseX=this.r.center(a.s)+a.x,baseY=this.r.height(a.s,a.x)+a.jump
    const S=Math.sin
    // Wind carries the field downhill. The lattice wraps behind the camera.
    if(!reduce)for(let [x,y,z,w,seed,b] of this.air){
      const forward=((z-a.s+2*t)%34+34)%34-6.7
      const high=((y-t*(1.3+seed*.6))%16+16)%16-3
      let u=baseX+x+.56*S(t+b)+.275*S(.36*forward-.81*t)
      let vY=baseY+high-.12*forward
      field.put(u,vY,-a.s-forward,w,fresh,(.44+.52*seed)*(1-ramp(forward,20,27)))
    }
    for(const c of this.town.smoke){
      const ahead=c.s-a.s
      if(ahead<-12||ahead>96||c.target>=a.next)continue
      const p=c.origin
      for(let n=0;n<9;n++){
        const u=((reduce?0:t*.147)+n/9+c.s*.11)%1
        field.put(p.x+3.45*u*u+.23*S(10*u+c.s),p.y+5.9*u,p.z-.97*u,
          .75+2.37*u,frost,(1-u)*.42*(1-ramp(ahead,64,94)),3)
      }
    }
    const moving=!a.waiting&&(a.phase==='go'||a.phase==='done')&&a.speed>6
    if(moving&&!a.jump){
      this.carry+=dt*(17+88*a.skid+55*a.boost)*(reduce?.17:1)
      const flares=a.boost>.32,ice=a.terrain==='ice'
      const y=this.r.takeoff(a.s,a.x)
      while(this.carry>=1){
        this.carry--
        const dir=q()>.5?1:-1
        const pos=v(baseX+.36*dir,baseY+.14+y,-a.s+.57)
        const vel=v(dir*(.55+q()*(.7+2.95*a.skid))-.28*a.dx,.68+q()*(1.0+2.7*a.skid),1.1+q()*1.8)
        const life=.17+.2*q(),spark=flares&&q()>.47
        this.particles.push({pos,vel,life,t:life,w:(spark?.17:.13)+q()*.25,
          c:spark?gold:ice?frost:fresh,kind:spark?1:0,angle:0,drag:2.1})
      }
    }
    if(this.parcel){
      const m=this.parcel,obj=this.delivery
      m.t+=dt
      const u=clamp(m.t/m.duration,0,1),arc=4*u*(1-u)
      obj.position.lerpVectors(m.from,m.to,u)
      obj.position.y+=2.43*arc
      obj.position.z-=arc*2.45
      obj.scale.setScalar(1.23-.55*u)
      obj.rotation.set(.25*S(u*TAU),m.spin*(.36*u+.18*S(4*u)),m.spin*(u-.49)*1.1)
      if(!reduce)this.flecks(obj.position,1,1,.31)
      if(u>=1){this.parcel=null;obj.visible=false;this.flecks(m.to,reduce?7:28,1)}
    }
    for(let i=this.particles.length-1;i>=0;i--){
      const p=this.particles[i]
      p.t-=dt
      if(p.t<=0){
        const last=this.particles.pop()
        if(i<this.particles.length)this.particles[i]=last
        continue
      }
      p.pos.addScaledVector(p.vel,dt)
      p.vel.x*=Math.exp(-dt*p.drag)
      p.vel.y-=dt*(p.kind===2?5:9.6)
      p.vel.z+=dt*.17
      const fade=ramp(p.t/p.life,0,.68)
      field.put(p.pos.x,p.pos.y,p.pos.z,p.w,p.c,fade,p.kind,p.angle+10*p.t)
    }
    field.end(height)
  }
}
