import * as T from 'three'
import {v,C,group,bake,light,TAU} from './craft.mjs'
import {envelope} from './courier.mjs'
import {clamp,curve,lerp,random,ramp,shelter} from './route.mjs'
import {strips,Ruts} from './spindrift.mjs'
import {Rime} from './spray.mjs'
import {at} from './scenery.mjs'

// All snow, embers, smoke and paper share one transparent draw call.
// Diameters are in metres. Fade out before a flake reaches the lens.
export function cloud(world){
  const capacity=3000,geo=new T.BufferGeometry()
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
        float alpha=smoothstep(.57,form.z<.5?2.19:1.73,d)*min(w*.83,1.);
        if(form.z<.5)alpha*=1.-.79*smoothstep(22.,78.,w);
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
        if(kind.x>3.5){
          float k=kind.y;
          vec2 p=mat2(cos(k),sin(k),-sin(k),cos(k))*xy;
          if(kind.x>4.5){
            float u=abs(p.x+.24*p.y);
            float cut=max(u*2.0+abs(p.y)*.47,abs(p.y)*1.34);
            a=1.-smoothstep(.77,.93,cut);
            gl_FragColor=vec4(ink.rgb*(.68+.36*step(.15,p.x+p.y)),ink.a*a);
          }else{
            float cloud=length(p+.14*vec2(.53*sin(7.*p.y+k)+.22*sin(13.*p.x),sin(6.*p.x)*.51));
            float mist=1.-smoothstep(.075,.94,cloud);
            float grain=cos(10.*p.x+7.*p.y)*cos(13.*p.y-5.*p.x);
            float lit=clamp(.42-.57*p.y+.09*grain,0.,1.);
            gl_FragColor=vec4(ink.rgb*mix(vec3(.59,.74,.9),vec3(1.08,1.08,1.),lit),
              ink.a*mist*mist*(.8+.2*grain));
          }
          #include <colorspace_fragment>
          return;
        }else if(kind.x>2.5){
          a=(1.-smoothstep(.0,1.,d))*.57;
        }else if(kind.x>1.5){
          float k=kind.y;
          vec2 px=abs(mat2(cos(k),sin(k),-sin(k),cos(k))*xy);
          float flip=.16+.84*abs(sin(2.2*k));
          a=1.-smoothstep(.68,.86,max(px.x*1.2,px.y*1.86/flip));
        }else if(kind.x>.5){
          vec2 b=abs(xy);
          a=max(1.-smoothstep(.01,.095,min(b.x,b.y)+b.x*b.y),
            .88*(1.-smoothstep(.0,.21,d))+.26*a)*(1.-d);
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
      for(const a of [pos,color,form]){
        a.clearUpdateRanges()
        if(n){a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
      }
    }
  }
}
const vapour=C(0xe3f4ff),mouth=v(),direction=v()
export function exhale(paint,rider,a,t,reduce=false,pose=0){
  if(!rider||reduce||a.speed>4)return
  const breath=(t+.146)%(Math.PI*2/2.32)
  if(breath>1.46)return
  const strength=(1-ramp(a.speed,0,4))*(.81+.19*pose)
  rider.head.localToWorld(mouth.set(0,.019,-.409))
  direction.set(0,0,-1).transformDirection(rider.head.matrixWorld)
  for(let i=0;i<11;i++){
    const age=breath-i*.047
    if(age<=0||age>=.99)continue
    const rise=age*age*.49+.054*Math.sin(i*3.4)*age
    const away=.294*(1-Math.exp(-age*5))+.178*age
    const x=mouth.x+direction.x*away+age*age*(.18+.13*Math.sin(i*.73))
    const z=mouth.z+direction.z*away+.1*age*Math.cos(.61*i+t)
    const y=mouth.y+direction.y*away+rise
    const alpha=.205*strength*(1-ramp(age,.08,.97))*Math.sin((i+1)*.26)
    paint.put(x,y,z,.169+.71*age,vapour,alpha,4,i*2.12+2*age)
  }
}
function tracks(world,r){
  const sheet=strips(world,1590),ruts=new Ruts(r)
  return (a,t,rewind)=>{
    if(rewind||a.phase==='ready')ruts.clear()
    sheet.open()
    ruts.draw(sheet,a,t)
    sheet.end()
  }
}
const frost=C(0xe6f8ff),fresh=C(0xffffff),gold=C(0xffef7b)
const confetti=[0xf34226,0xffd13d,0x22ccc7,0xffffff,0xff9e47].map(C)
export class Flurry {
  constructor(world,r,houses){
    this.r=r;this.town=houses
    const rng=this.rng=random(r.seed*3+33)
    this.field=cloud(world);this.marks=tracks(world,r)
    this.rime=new Rime(r)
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
    this.rime.reset()
  }
  flecks(pos,count,kind,power=1){
    const q=this.rng
    for(let i=0;i<count&&this.particles.length<730;i++){
      const t=q()*TAU,spd=(1+q()*4)*power,conf=kind===2
      const vel=v(Math.cos(t)*spd,(.45+q())*spd+.62,Math.sin(t)*spd-3)
      const life=conf?.87+q()*.66:.24+q()*.39
      this.particles.push({pos:pos.clone(),vel,life,t:life,w:conf?.14+.19*q():.055+.118*q(),
        c:conf?confetti[Math.floor(q()*5)]:kind?gold:fresh,angle:t,kind,drag:conf?2.6:1.3})
    }
  }
  event(e,a,reduce){
    const atRider=v(...at(this.r,a.s+.65,a.x,.26+a.jump))
    this.rime.hit(e,a,reduce)
    switch(e.kind){
      case 'reset':this.reset();break
      case 'post':{
        const porch=this.town.builds[e.gate.id],to=porch.mail.clone()
        const from=atRider.clone().add(v(0,1.17,0))
        const duration=e.duration??.49
        this.parcel={to,from,t:0,duration,spin:Math.sign(e.gate.x),yaw:porch.root.rotation.y}
        this.delivery.visible=true
        this.flecks(from,reduce?8:42,2)
        break
      }
      case 'stamp':atRider.y+=.71;this.flecks(atRider,reduce?3:15,1,.86);break
      case 'finish':for(let side of [-1,1])
        this.flecks(atRider.clone().add(v(3.5*side,.7,-6.1)),reduce?18:117,2,1.48)
    }
  }
  draw(a,t,dt,reduce,rewind,height,rider=null,pose=0){
    const field=this.field
    this.marks(a,t,rewind)
    field.begin()
    exhale(field,rider,a,t,reduce,pose)
    const baseX=this.r.center(a.s)+a.x,baseY=this.r.height(a.s,a.x)+a.jump
    const S=Math.sin
    // Wind carries the field downhill. The lattice wraps behind the camera.
    if(!reduce)for(let [x,y,z,w,seed,b] of this.air){
      const forward=((z-a.s+2*t)%34+34)%34-6.7
      const high=((y-t*(1.3+seed*.6))%16+16)%16-3
      let u=baseX+x+.56*S(t+b)+.275*S(.36*forward-.81*t)
      let vY=baseY+high-.12*forward
      const cover=shelter(this.r.level,a.s+forward,a.x+x)
      const fall=(1-cover)*(.44+.52*seed)*(1-ramp(forward,20,27))
      if(fall>.002)field.put(u,vY,-a.s-forward,w,fresh,fall)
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
    this.rime.render(field,a,dt,reduce,moving)
    if(this.parcel){
      const m=this.parcel,obj=this.delivery
      m.t+=dt
      const u=clamp(m.t/m.duration,0,1),arc=4*u*(1-u)
      obj.position.lerpVectors(m.from,m.to,u)
      obj.position.y+=2.43*arc
      obj.position.z-=arc*1.523
      const enter=ramp(u,.62,1)
      // Glide edge first into the brass opening in the actual door.
      obj.scale.setScalar(1.24-.511*u)
      obj.rotation.set(.25*S(u*TAU)-enter*1.49,m.yaw*enter-m.spin*.31*arc,
        m.spin*(u-.49)*1.1*(1-enter),'YXZ')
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
