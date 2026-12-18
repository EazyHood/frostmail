// Three ribbons share one batch: twin runner imprints on the snow, the
// moving air above the ridges and the two vortices shed by a deployed wing.
import * as T from 'three'
import {baseHeight,foot} from './spray.mjs'
import {ground,lake} from './valley.mjs'
import {ramp,clamp,random} from './route.mjs'
import {C,TAU} from './craft.mjs'
import {windAt} from './runners.mjs'

const ivory=C(0xfff2cd),frost=C(0xcefbff),mist=C(0xeefaff),blue=C(0x6085aa),ice=C(0x96dff8)
const glitter=C(0xffd36a),tilt=C(0x6ecce0)
export function strips(scene,cap=5248){
  const geometry=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage)
  const dye=new T.BufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage)
  const index=new T.BufferAttribute(new Uint16Array(cap*3),1).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',pos);geometry.setAttribute('color',dye);geometry.setIndex(index)
  const material=new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,side:T.DoubleSide,
    transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3})
  material.forceSinglePass=true
  const batch=new T.Mesh(geometry,material)
  batch.frustumCulled=false;batch.renderOrder=2;scene.add(batch)
  let cursor=0,n=0,start=0
  function edge(x,y,z,rise,dx,dz,tint,alpha,edgeTint=tint,beta=alpha){
    if(cursor+1>=cap)return
    const j=cursor
    pos.setXYZ(j,x-dx,y-rise,z-dz);dye.setXYZW(j,tint.r,tint.g,tint.b,alpha)
    pos.setXYZ(j+1,x+dx,y+rise,z+dz);dye.setXYZW(j+1,edgeTint.r,edgeTint.g,edgeTint.b,beta)
    if(j>start){
      const ids=index.array
      ids[n++]=j-2;ids[n++]=j-1;ids[n++]=j
      ids[n++]=j;ids[n++]=j-1;ids[n++]=j+1
    }
    cursor+=2
  }
  return {edge,open(){cursor=n=start=0},break(){start=cursor},end(){
    geometry.setDrawRange(0,n)
    for(const [att,len] of [[pos,cursor*3],[dye,cursor*4],[index,n]]){
      att.clearUpdateRanges?.();if(len)att.addUpdateRange?.(0,len);att.needsUpdate=true
    }
  }}
}
// Deposit the channel from the blade first and a little shoulder of
// kicked-up snow outside it. Track breaks follow takeoff and recovery,
// so an old carve can remain in the distance across a jump.
export class Ruts{
  constructor(route=null){
    this.route=route
    this.clear()
  }
  clear(){
    this.cuts=[]
    this.id=0
    this.last=null
  }
  cut(a,t){
    const last=this.cuts.at(-1)
    if(a.jump>.03||a.ramp>.36||a.phase==='recover'||a.phase==='ready'){
      if(last&&last.id===this.id)this.id++
      return
    }
    const [x,z,dir]=foot(a,this.route)
    if(last&&last.id===this.id){
      const step=(x-last.x)**2+(z-last.z)**2
      if(step<.112)return
      if(step>12)this.id++
    }
    const r=Math.cos(dir),s=Math.sin(dir)
    const hard=a.terrain==='ice',loose=a.terrain==='powder'
    const load=clamp(.21*a.coil+.23*a.impact+.25*a.skid,0,.58)
    const width=hard?.021+.04*load:(loose?.082:.044)+.122*load
    const record={t,x,z,id:this.id,ice:hard,clean:a.caught>.14||a.carved>.21,
      depth:.4+load+(loose?.14:0),lanes:[]}
    for(let k of [-1,1]){
      const xx=x+r*.359*k-s*.56,zz=z+s*.359*k+r*.56
      const h=baseHeight(this.route,xx,zz,hard)+(this.route?.023:.044)
      const dx=k*r*width,dz=k*s*width
      const dy=(baseHeight(this.route,xx+dx,zz+dz,hard)-baseHeight(this.route,xx-dx,zz-dz,hard))*.5
      record.lanes.push({x:xx,z:zz,h,dx,dy,dz})
    }
    this.cuts.push(record)
    if(this.cuts.length>182)this.cuts.shift()
  }
  draw(sheet,a,t){
    this.cut(a,t)
    for(let lane=0;lane<2;lane++)for(let lip=0;lip<2;lip++){
      sheet.break()
      let prev=-1
      for(const b of this.cuts){
        if(prev!==b.id)sheet.break()
        prev=b.id
        const q=b.lanes[lane]
        const alpha=(1-ramp(t-b.t,3.5,8.5))*b.depth
        if(alpha<.003)continue
        const edge=b.clean?glitter:b.ice?frost:mist
        if(lip){
          sheet.edge(q.x+1.56*q.dx,q.h+1.56*q.dy+.005,q.z+1.56*q.dz,
            .56*q.dy,.56*q.dx,.56*q.dz,edge,alpha*.88,edge,0)
        }else{
          sheet.edge(q.x,q.h,q.z,q.dy,q.dx,q.dz,b.ice?ice:blue,alpha*.61,
            b.ice?frost:b.clean?glitter:blue,alpha)
        }
      }
    }
  }
}
export class Draft{
  constructor(scene){
    const rng=random(40812)
    this.sheet=strips(scene)
    this.ruts=new Ruts()
    this.banks=Array.from({length:25},()=>({
      phase:rng(),frequency:.26+rng()*.23,swirl:rng()*TAU,run:10+rng()*27,
      wide:rng()*40-20,high:.24+rng()*.55,w:{}
    }))
    this.crossings=Array.from({length:20},(_,i)=>({
      seed:rng(),x:rng()*116,z:rng()*116,y:1+rng()**2*18,
      length:6+rng()*15,period:3.8+4.9*rng(),curl:i%6===0,
      height:.52+rng(),flow:{}
    }))
    this.clear()
  }
  clear(){
    this.ruts.clear();this.trails=[]
    this.last=null
    this.airX=0;this.airZ=0
    for(const field of [this.banks,this.crossings])for(const cell of field)cell.tick=null
  }
  draw(a,t,dt,reduce,paint){
    const sheet=this.sheet
    sheet.open()
    if(this.last!==a||a.rewind>.62||this.time>t)this.clear()
    this.time=t;this.last=a
    this.ruts.draw(sheet,a,t)
    this.airX+=dt*a.breeze.x
    this.airZ+=dt*a.breeze.z
    if(!reduce){
      this.currents(a,t,paint)
      this.scud(a,t,paint)
      this.wake(a,t,paint)
    }
    sheet.end()
  }
  // Low streamers of windblown powder skim the hill and reveal the wind
  // before the lip. Edge grains accelerate as they part from the bank.
  scud(a,t,paint){
    const sin=Math.sin(a.yaw),cos=Math.cos(a.yaw)
    for(const b of this.banks){
      const f=b.phase+t*b.frequency,tick=Math.floor(f),part=f-tick
      if(b.tick!==tick){
        b.tick=tick
        const u=Math.cos(3.97*tick+b.swirl)*b.wide
        b.x=a.x+b.run*sin+u*cos
        b.z=a.z-b.run*cos+u*sin
        windAt(b.x,b.z,a.airClock,.8,b.w)
        b.ice=lake(b.x,b.z)<.95
      }
      if(b.ice||b.w.surge<.12)continue
      const d=Math.hypot(b.x-a.x,b.z-a.z)
      if(d>47||d<3)continue
      const gain=(1-ramp(d,29,47))*ramp(d,3,8)*b.w.surge
      const lift=Math.sin(Math.PI*part)
      const size=(.48+.7*b.w.surge)*lift
      for(let j=0;j<9;j++){
        const u=j/8,tau=(part+.57*u)/b.frequency
        const offset=Math.sin(1.43*tau+u+b.swirl)*u*.23
        const x=b.x+b.w.x*tau+b.w.z*offset,z=b.z+b.w.z*tau-b.w.x*offset
        const y=ground(x,z)+b.high*(u*u+part*.67)+.04
        const alpha=gain*lift*(1-u*.82)
        paint.put(x,y,z,1.1*size*(.46+u*1.97),mist,.38*alpha,3)
        paint.put(x,y+b.high*Math.abs(Math.sin(41*u+tau)),z,.112*size,ivory,.93*alpha,0)
      }
    }
  }
  currents(a,t,paint){
    const sheet=this.sheet
    for(const b of this.crossings){
      const cycle=t/b.period+b.seed
      const tick=Math.floor(cycle),age=cycle-tick
      const gain=ramp(age,0,.28)*(1-ramp(age,.66,.99))
      if(gain<.006)continue
      // A new wisp is anchored only when its predecessor has faded.
      if(b.tick!==tick){
        b.tick=tick
        const az=b.seed*TAU+tick*1.73
        const ahead=19+Math.sin(b.x+tick)*17
        b.startX=a.x+Math.cos(az)*(19+b.z*.23)+Math.sin(a.yaw)*ahead
        b.startZ=a.z+Math.sin(az)*(19+b.z*.23)-Math.cos(a.yaw)*ahead
        const w=windAt(b.startX,b.startZ,a.airClock,b.y,b.flow)
        const m=Math.max(1,Math.hypot(w.x,w.z))
        b.dirX=w.x/m;b.dirZ=w.z/m
        b.speed=m
        b.elevation=ground(b.startX,b.startZ)+b.y
      }
      const x=b.startX+b.flow.x*age*b.period,z=b.startZ+b.flow.z*age*b.period
      const d=Math.hypot(a.x-x,a.z-z)
      if(d>80||d<4)continue
      const fade=(1-ramp(d,47,80))*gain*ramp(d,4,9)*(.14+.28*b.flow.surge)
      const curl=b.curl&&b.flow.surge>.21
      const strength=1.17+.66*b.flow.surge
      sheet.break()
      const floor=ground(x,z)+1.2
      for(let j=0;j<=18;j++){
        const u=j/18,spot=u*TAU-3.4*age+b.seed
        const travel=b.length*(u-.6)+(curl?1.64*strength*Math.sin(spot):0)
        const drift=.64*Math.sin(spot*1.47+.18*t)
        const xx=x+b.dirX*travel+b.dirZ*drift,zz=z+b.dirZ*travel-b.dirX*drift
        const h=Math.max(b.elevation,floor)+strength*(curl?1.18*Math.cos(spot):.27*Math.sin(spot*1.45))
        const wave=Math.sin(Math.PI*u)
        const w=b.height*wave*(.024+.016*b.flow.surge)
        sheet.edge(xx,h,zz,w,w*b.dirZ*.47,-w*b.dirX*.47,mist,fade*wave,frost,.21*fade*wave)
        if((j+b.tick)%7===0)paint.put(xx,h-.14,zz,.21*wave,ivory,fade*.95,0)
      }
    }
  }
  wake(a,t,paint){
    if(a.fold>.29&&a.tips&&a.speed>6){
      if(!this.trails.length||t-this.trails.at(-1).t>=.009){
        this.trails.push({t,tips:a.tips.map(p=>({x:p.x,y:p.y,z:p.z})),dx:a.breeze.x,dz:a.breeze.z})
      }
    }
    while(this.trails.length&&(this.trails.length>77||t-this.trails[0].t>.86))this.trails.shift()
    for(let k of [0,1]){
      let time=-1
      for(const q of this.trails){
        if(time<0||q.t-time>.117) this.sheet.break()
        time=q.t
        const pt=q.tips[k],age=t-q.t,s=age/.86,u=Math.sin(Math.PI*s)
        const w=.063*(1-s)+.085*u,dx=q.dx*age*.55,dz=q.dz*age*.55
        this.sheet.edge(pt.x+dx,pt.y+.22*Math.sin(s*6)+.12*u,pt.z+dz,w,.5*w,0,
          a.gilded?glitter:frost,.67*(1-s),a.gilded?ivory:tilt,.04)
        if((Math.floor(q.t*117)+k)%5===0)
          paint.put(pt.x+dx,pt.y+.56*Math.sin(s*8),pt.z+dz,.135*(1-s),ivory,.85*(1-s),1)
      }
    }
  }
}
