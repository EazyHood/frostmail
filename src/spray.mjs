// An edge sheds compressed snow as well as powder. Thin flakes decelerate
// quickly in the wind; chunks (or ice splinters) cross the mist in an arc.
// Evaluate the path from birth, never change the simulation's random state.
import {clamp,lerp,ramp,random} from './route.mjs'
import {C,TAU} from './craft.mjs'
import {ground} from './valley.mjs'

const frost=C(0xedfaff),blue=C(0x90c3e7),mirror=C(0x83f9ff),white=C(0xffffff)
const pearl=C(0xffefbb),gold=C(0xffbc38)
export function foot(a,r){
  if(!r)return [a.x,a.z,a.yaw]
  return [r.center(a.s)+a.x,-a.s,Math.atan((r.center(a.s+1)-r.center(a.s-1))*.5)+a.dx*.031]
}
export function baseHeight(r,x,z,ice){
  if(!r)return ground(x,z)+(ice?.044:0)
  const u=x-r.center(-z)
  return r.height(-z,u)+Math.max(ice?.062:0,r.takeoff(-z,u)+.048)
}
export class Rime{
  constructor(route=null){
    this.route=route
    this.seed=random(35722)
    this.particles=[]
    this.reset()
  }
  reset(){
    this.cursor=0
    this.debt=0
    this.particles.length=0
  }
  add(x,y,z,s,c,k,force,tip,ice,boost,wind,extra=false){
    if(this.particles.length>=520)return
    const q=this.seed,u=q(),angle=q()*TAU
    const mist=!ice&&u<.43
    const star=boost&&(ice||!mist)&&u>.68
    const fleck=ice?u<.59:!mist&&u<.83
    const loud=extra&&!mist
    const kind=star?1:mist?4:fleck?5:0
    const dye=star?(q()<.5?pearl:gold):ice?(q()<.5?mirror:white):mist?frost:q()>.14?white:blue
    const life=.24+q()*.21+(mist?.42:ice?.023:.097)+(loud?.18:0)
    const size=(mist?.3+q()*.29:star?.11+q()*.099:.028+q()**2*(ice?.079:.125))*(1+force*.26)
    const w=(.33+1.44*q())*clamp(force,.2,1.55)
    const lateral=k*(.38+(.52+3.86*force)*(.25+.99*q()))
    const v=tip*(.35+q())
    this.particles.push({x,y,z,life,age:0,size,dye,kind,angle,force,
      vx:lateral*c+s*v,vz:lateral*s-c*v,
      lift:(mist?.49:ice?.85:1.12)*w+.59+force*(loud?1.11:.44),
      drag:mist?3.1:ice?.74:1.7,
      wx:wind.x*(mist?.66:.21),wz:wind.z*(mist?.66:.21)})
  }
  hit(e,a,reduce){
    if(e.kind==='return'||e.kind==='reset'){this.reset();return}
    if(!['pop','jump','lift','land','soar','impact','graze','carve'].includes(e.kind))return
    if(e.kind==='soar'&&a.jump>1.24)return
    const [x,z,dir]=foot(a,this.route),s=Math.sin(dir),c=Math.cos(dir),ice=a.terrain==='ice'
    const q=this.seed
    const land=e.kind==='land',crash=e.kind==='impact',cut=e.kind==='carve'
    const hard=clamp((e.power??e.load??e.force??.44)+(crash?.56:land?.28:cut?.52:.035),.25,1.46)
    const count=Math.floor((24+68*hard)*(reduce?.21:1))
    for(let j=0;j<count;j++){
      const k=cut&&j%4?-e.sign:j%2?1:-1
      const offset=q()*1.74-.68
      const xx=x+k*.35*c-offset*s,zz=z+k*.35*s+offset*c
      const y=baseHeight(this.route,xx,zz,ice)+.084
      this.add(xx,y,zz,s,c,k,hard,(crash?-4:(.21+a.speed*.105))+.77*(q()-.5),
        ice,e.timed||cut,a.breeze,true)
    }
  }
  render(paint,a,dt,reduce,rolling){
    const step=Math.min(dt,.07)
    const ice=a.terrain==='ice'
    if(rolling&&a.jump<=.001&&a.speed>1.66&&step>0){
      const [x,z,dir]=foot(a,this.route),s=Math.sin(dir),c=Math.cos(dir)
      const speed=ramp(a.speed,1.66,23),skid=clamp(a.skid+.17*a.coil,0,1.52)
      const force=(ice?.25:a.terrain==='powder'?1.05:.61)*(.23+.61*speed)+skid*.69
      const lateral=a.side??a.dx??0
      const heavy=clamp(-a.sideLoad*.039+.083*lateral,-1,1)
      const flux=(24+speed*74+116*force)*(reduce?.2:1)
      this.debt+=step*flux
      while(this.debt>=1){
        this.debt--
        const k=this.cursor++%2?1:-1
        const load=clamp(force*(1+k*heavy*.58),.089,1.59)
        const back=.43+this.seed()*.48+this.debt*a.speed/flux
        const drift=.36*k+(this.seed()-.5)*.081
        const xx=x+drift*c-back*s,zz=z+drift*s+back*c
        const h=baseHeight(this.route,xx,zz,ice)+.094
        this.add(xx,h,zz,s,c,k,load,-.056*a.speed,ice,
          a.caught>.17||a.edgeReady||a.carved>.24||(this.route&&a.boost>.52),a.breeze)
      }
    }
    const particles=this.particles
    let n=0
    for(let p of particles){
      const age=p.age+=step
      if(age>=p.life)continue
      const f=age/p.life,d=(1-Math.exp(-p.drag*age))/p.drag
      const x=p.x+p.vx*d+p.wx*(age-d),z=p.z+p.vz*d+p.wz*(age-d)
      const mist=p.kind===4
      const y=p.y+p.lift*d-(mist?.67:4.905)*age*age
      if(y<p.y-.61)continue
      const alpha=(1-ramp(f,.12,.98))*(mist?Math.min(.69,.38+p.force*.22):.96)
      const u=mist?p.size*(.64+f*3.3):p.size*lerp(1,.45,f)
      const turn=p.angle+age*(mist?2.4:8.5)*Math.sin(p.angle*12)
      paint.put(x,y,z,u,p.dye,alpha,p.kind,turn)
      particles[n++]=p
    }
    particles.length=n
  }
}
