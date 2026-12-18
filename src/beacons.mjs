import * as T from 'three'
import {v,group,rod,oval,box,pipe,hoop,bake,patch,palette as p,TAU,C} from './craft.mjs'
import {ground,gap} from './valley.mjs'
import {ramp,lerp,clamp} from './route.mjs'
import {Pools} from './hearth.mjs'
import {strips} from './spindrift.mjs'

const brass=0xf6a534,oxide=0x21626c,cream=0xffefbe,wax=0xff5c23
const amber=C(0xffbf4d).multiplyScalar(2.51),lightning=C(0x8bfcff).multiplyScalar(1.83)
const mint=C(0x36f7c8).multiplyScalar(2.17),white=C(0xe5faff).multiplyScalar(1.31)
function star(parent,y,r,fill,trim){
  const coin=group(parent,0,y,0)
  const outline=[],points=[[0,0,.27]]
  for(let k=0;k<10;k++){
    const theta=k*TAU/10,d=k%2?.46:1
    const q=[d*Math.sin(theta)*r,d*Math.cos(theta)*r,0]
    points.push(q);outline.push(q)
  }
  const a=[],b=[]
  for(let i=0;i<10;i++)(i%2?b:a).push(0,1+(i+1)%10,1+i)
  patch(coin,fill,points,a,'light')
  patch(coin,trim,points,b,'light')
  points[0][2]=-.27
  patch(coin,brass,points,[...a,...b].reverse(),'light')
  for(let i=0;i<10;i++)rod(coin,p.red,outline[i],outline[(i+1)%10],.026)
  return coin
}

// Keep the same profile on all gates. The enamel, globe and cut-out change
// with the task, so a gold hop is visible even without distinguishing hue.
function beacon(world,course,k){
  const end=k.i===course.lights
  const g=group(world,k.x,k.y,k.z)
  g.rotation.y=-k.dir
  const side=group(g),light=group(g)
  const tint=k.high?wax:end?p.red:oxide
  const s=Math.sin(k.dir),c=Math.cos(k.dir)
  const foot=x=>ground(k.x+x*c,k.z+x*s)-k.y
  const hill=Math.max(0,foot(k.w),foot(-k.w))
  const tall=(course.number===1&&k.i>=2&&k.i<=4)?17.33:end?8.3:6.86
  const h=tall+hill
  const pools=new Pools(),pieces=[]
  for(const sig of [-1,1]){
    const x=k.w*sig,y=foot(x)
    const stop=group(side,x,y,0)
    const height=h-y
    rod(stop,p.ink,[0,-.63,0],[0,height+.45,0],.204,.112,10)
    rod(stop,tint,[0,-.32,0],[0,1.13,0],.379,.317,10)
    for(let j of [.21,.94])rod(stop,brass,[0,j,0],[0,j+.084,0],.368,.353,10)
    for(let j=0;j<6;j++){
      const lo=1.11+.41*j
      rod(stop,j%2?p.milk:tint,[0,lo,0],[0,lo+.42,0],.225,.224,10)
    }
    // Curved bracket, gimbal, pressed brass crown, ribbed glass and finial.
    for(const dy of [-1.39,-.29]){
      rod(stop,brass,[0,4.57+dy,0],[-1.09*sig,4.33,0],.063)
    }
    rod(stop,p.ink,[.22*sig,4.34,0],[-1.65*sig,4.34,0],.089)
    const off=x-1.31*sig,base=group(side,off,3.22+y,0)
    hoop(base,brass,0,.92,0,.195,.041)
    rod(base,tint,[0,.56,0],[0,.91,0],.553,.216,10)
    rod(base,brass,[0,.55,0],[0,.64,0],.596,.571,10)
    rod(base,brass,[0,-.68,0],[0,-.55,0],.33,.46,10)
    rod(base,tint,[0,-.92,0],[0,-.68,0],.17,.34,10)
    for(let j=0;j<5;j++){
      const theta=j*TAU/5
      const a=.44*Math.sin(theta),b=.44*Math.cos(theta)
      rod(base,p.ink,[a*.85,-.56,b*.85],[a,.56,b],.035)
    }
    const bulb=group(light,off,3.22+y,0)
    rod(bulb,0xfff6ce,[0,-.58,0],[0,.56,0],.32,.422,10,'light')
    rod(bulb,0xffecac,[0,-.959,0],[0,-.869,0],.078,.16,8,'light')
    const px=k.x+c*off,pz=k.z+s*off
    pools.light(px,pz,5.2)
    pieces.push({x:px,z:pz,y:k.y+y+3.22})
    // Split pennant with an inlaid chevron.
    const pt=(u,w,z=0)=>[x+sig*u,h+w,z]
    patch(side,tint,[pt(0,0),pt(1.76,0),pt(1.19,-1.11),pt(1.67,-2.38),pt(0,-2.02)],
      [0,1,2,0,2,4,4,2,3,2,1,0,4,2,0,3,2,4])
    for(let j of [-1,1])rod(side,p.milk,pt(.36,-1.09,.08),pt(.92,-1.09+j*.49,.08),.069)
    oval(side,brass,x,h+.44,0,.186,.235,.186)
  }
  const line=u=>[u*k.w,h-1.09*(1-u*u),0]
  pipe(side,0x3f3128,Array.from({length:13},(_,j)=>line(j/6-1)),.035,22,6)
  for(let i=-7;i<=7;i++){
    const [x,y]=line(i/8)
    if(i===0)continue
    rod(light,i%2?cream:0xff9c46,[x,y-.225,0],[x,y,0],.093,.052,7,'light')
  }
  const badge=group(light,0,h-1.71,0)
  if(end){
    for(let i=-7;i<=7;i++)for(let j=0;j<2;j++)box(badge,(i+j)%2?p.ink:cream,i*.663,j*.64-.49,0,.67,.647,.047,0,'light')
  }else if(k.high){
    // A knot where the two strings meet, with one stealable star below.
    rod(badge,cream,[0,.70,0],[0,.24,0],.09,.064,8,'light')
    oval(badge,brass,0,.23,0,.154,.159,.153)
  }else{
    for(let j of [-1,1])rod(badge,0xfff3ac,[j*.633,0,0],[0,-.56,0],.108,.123,8,'light')
  }
  bake(side,false);bake(light,false)
  const lamb=light.children.find(o=>o.material.isMeshBasicMaterial)
  if(lamb)lamb.material=lamb.material.clone()
  const pad=pools.finish(world)
  let prize
  if(k.high){
    prize=group(g,0,2.61,0)
    hoop(prize,brass,0,0,0,1.194,.044,'light')
    hoop(prize,p.red,0,0,-.04,1.267,.092)
    star(prize,0,1.08,0xfff2a2,0xffad2b)
    bake(prize)
    for(const o of prize.children)if(o.material.isMeshBasicMaterial){
      o.material=o.material.clone()
      o.material.color.setRGB(2.17,1.57,1.24)
    }
  }
  let kind=''
  return (run,t,reduce,paint)=>{
    const dist=gap(k,run.sled)
    const on=k.i===run.lit+1,done=k.i<=run.lit
    // The lake circuit begins just behind its finish banner. Reveal it
    // on the far shore rather than sending new riders into the last gate.
    const hidden=end&&course.number===0&&run.lit<3
    const visible=on||dist<152&&!hidden
    g.visible=visible
    pad(run.sled.night,visible&&(on||done))
    if(!visible)return
    const next=on?'current':done?'past':'far'
    if(next!==kind&&lamb){
      kind=next
      const c=lamb.material.color
      if(on)c.setRGB(3.12,2.31,1.63)
      else if(done)c.setRGB(.099,2.38,1.56)
      else c.setRGB(.56,.85,1.23)
    }
    if(prize){
      prize.visible=!done&&(on||dist<93)
      prize.scale.setScalar(on?1:.63)
      prize.rotation.set(.018,reduce?0:.47*Math.sin(t*2.7),reduce?0:.067*Math.cos(t*2.4))
      prize.position.y=2.61+(reduce?0:.119*Math.sin(t*3.22))
    }
    if(!on&&!done)return
    const lit=done?mint:k.high?amber:lightning
    const pulse=reduce?1:.856+.144*Math.sin(t*3.61)
    for(const o of pieces){
      paint.put(o.x,o.y,o.z,5.68,lit,.372*pulse,0)
      if(on){
        paint.put(o.x,o.y,o.z,1.924,white,.62,1)
        for(let n=0;n<6;n++){
          const age=(n/6+(reduce?0:t*.27))%1
          const w=TAU*age
          paint.put(o.x+.43*Math.sin(w),o.y+age*3,o.z+.56*Math.cos(w),.156+age*.29,
            lit,.88*Math.sin(age*Math.PI),1)
        }
      }
    }
    if(on&&prize)paint.put(k.x,k.y+2.62,k.z,5,amber,.338*pulse,0)
  }
}

// A raised double inlay of windblown snow marks the passing lane. At
// crossings the lit arrows point to one gate at a time.
export class Beacons{
  constructor(scene,run){
    this.run=run
    this.ports=run.course.line.slice(1).map(k=>beacon(scene,run.course,k))
    this.strips=strips(scene,4900)
    this.sparks=[]
    this.line=new T.CatmullRomCurve3(run.course.line.map(p=>v(p.x,p.y,p.z)))
    this.line.arcLengthDivisions=400
    this.trace=[]
    for(let j=0;j<run.course.lights;j++){
      const dots=[],units=Math.ceil(run.course.paths[j].d/1.63)
      for(let n=0;n<=units;n++){
        const at=(j+n/units)/run.course.lights
        const {x,z}=this.line.getPoint(at),d=this.line.getTangent(at)
        const w=1/Math.hypot(d.x,d.z)
        const c=-d.z*w,s=d.x*w
        const left=ground(x-.339*c,z-.339*s)+.125
        const right=ground(x+.339*c,z+.339*s)+.125
        dots.push({x,z,c,s,left,right})
      }
      this.trace.push(dots)
    }
  }
  light(e,t){
    if(e.kind==='return')this.sparks=[]
    if(e.kind!=='light')return
    const p=this.run.course.line[e.i]
    this.sparks.push({p,t,bonus:e.high})
  }
  paint(a,t,reduce,paint){
    const g=this.run,sheet=this.strips
    for(const gate of this.ports)gate(g,t,reduce,paint)
    sheet.open()
    for(let j=Math.max(0,g.lit-1);j<Math.min(g.course.lights,g.lit+4);j++){
      const p=g.course.line[j+1],dots=this.trace[j]
      const active=j===g.lit,behind=j<g.lit
      const tint=behind?mint:active?p.high?amber:lightning:white
      for(let side of [-1,1]){
        sheet.break()
        for(let n=0;n<dots.length;n++){
          const {x,z,left,right,c,s}=dots[n]
          const y=side===1?right:left
          const dx=c*side,dz=s*side
          const k=active?.103:.064
          const glow=active?.264+.325*Math.max(0,Math.cos(n*.56-(reduce?0:5*t)))**4:.159
          sheet.edge(x+.339*dx,y,z+.339*dz,0,dx*k,dz*k,tint,glow,tint,.007)
        }
      }
      if(!behind){
        for(let n=4;n<dots.length-1;n+=6){
          const {x,z,c,s}=dots[n]
          const open=p.high&&active
          const k=open?.92:.702
          const bright=active?.83:.27
          for(let side of [-1,1]){
            sheet.break()
            sheet.edge(x+s*k,ground(x+s*k,z-c*k)+.13,z-c*k,0,.151*s,-.151*c,tint,bright)
            const u=x+side*c*k-s*.11,v=z+side*s*k+c*.11
            sheet.edge(u,ground(u,v)+.13,v,0,s*.147,-c*.147,tint,bright)
          }
        }
      }
    }
    sheet.end()
    this.sparks=this.sparks.filter(o=>t-o.t<1.55)
    if(!reduce)for(const o of this.sparks){
      const {p,bonus}=o,age=t-o.t
      for(let j=0;j<(bonus?63:36);j++){
        const u=age*(1+.55*Math.sin(j+.85))
        if(u>1.14)continue
        const d=1-Math.exp(-2.81*u)
        const s=Math.sin(j*2.4),c=Math.cos(j*2.4)
        const x=p.x+(j%2?1:-1)*(bonus?1.19:p.w-1.44)*(-p.nz)+s*d*3.9
        const z=p.z+(j%2?1:-1)*(bonus?1.19:p.w-1.44)*p.nx+c*d*3.9
        paint.put(x,p.y+2.94+u*(5.4+3.42*s)-5.26*u*u,z,.224+d*.244,j%3?(bonus?amber:mint):white,1-ramp(u,.53,1.14),1)
      }
    }
  }
}