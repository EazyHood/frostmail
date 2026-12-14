import * as T from 'three'
import {v,C,group,light,TAU} from './craft.mjs'
import {ValleyFX,threads} from './flight.mjs'
import {dress,weather} from './cover.mjs'
import {neighbourhoods} from './hamlets.mjs'
import {railway} from './express.mjs'
import {railY,ground,incline,stops,gap,wrap,angle} from './valley.mjs'
import {curve,ramp,lerp,clamp} from './route.mjs'
import {Courier} from './courier.mjs'
import {release} from './view.mjs'
export class Outlook{
  constructor(view,a){
    this.base=view
    if(view.scene)release(view.scene)
    view.scene=this.scene=new T.Scene()
    view.previous=null;view.level=-1;view.ghost=null;view.opponent=null
    this.sun=weather(this.scene)
    this.trees=dress(this.scene,a.world)
    this.street=neighbourhoods(this.scene,a.world)
    this.rail=railway(this.scene,a.world)
    this.rider=new Courier(this.scene)
    this.ink=threads(this.scene,this.rider)
    this.fx=new ValleyFX(this.scene)
    this.clock=0;this.yaw=a.yaw;this.up=a.y;this.used=false
    this.halo=new T.PointLight(0xfca764,2.25,4.31)
    this.scene.add(this.halo)
    this.cue=null
    this.cameraYaw=0
  }
  event(e,a,reduce){
    this.fx.cue(e,a,this.clock,reduce)
    if(e.kind==='return')this.used=false
  }
  place(a){
    const x=a.x,z=a.z,root=this.rider.root
    const [gx,gz]=incline(x,z,.84)
    const s=Math.sin(a.yaw),c=Math.cos(a.yaw)
    const pitch=Math.atan(gx*s-gz*c),side=Math.atan(gx*c+gz*s)
    root.position.set(x,a.y+(a.jump?0:a.ramp||0)+.075,z)
    root.rotation.order='YXZ';root.rotation.y=-a.yaw
    const u=ramp(a.jump,0,1)
    const wing=a.fold??0
    const supportPitch=a.at>.017?a.trackPitch:pitch
    const supportRoll=a.at>.017?a.trackRoll:side
    root.rotation.x=lerp(supportPitch,a.trim,u)
    root.rotation.z=lerp(supportRoll,lerp(-a.lean*.27,a.wingBank*.72,wing),u)
    const cast=this.rider.shadow
    cast.rotation.order='YXZ';cast.rotation.set(pitch,-a.yaw,side,'YXZ')
    cast.rotateX(-Math.PI/2)
    cast.position.set(x,ground(x,z)+.079+(a.ramp||0),z)
    cast.material.opacity=.61/(1+.39*a.jump)
    this.halo.position.set(x+.63*s,root.position.y+1.71,z-.63*c)
    this.halo.intensity=.29+a.night*2.75
  }
  aim(a,lens,dt,reduce){
    const position=this.rider.root.position,phone=this.base.phone
    const reset=!this.used||a.rewind>.63
    this.used=true
    const chase=reset?1:1-Math.exp(-(reduce?16:10.7)*dt)
    const followYaw=a.yaw+(reduce?0:.34*a.drift)
    this.yaw=wrap(this.yaw+wrap(followYaw-this.yaw)*chase)
    const floorTarget=position.y-(reduce?0:a.compression*.57)
    if(reset){
      this.up=floorTarget;this.heave=0
      this.pace=a.speed;this.nod=0;this.scout=0
    }
    // A damped camera boom follows sustained motion. The landing has
    // one soft dip. Fast pole strikes are never copied to the horizon.
    const w=reduce?25:15.8
    this.heave=(this.heave+dt*w*w*(floorTarget-this.up))/(1+dt*(1.82*w+dt*w*w))
    this.up=clamp(this.up+this.heave*dt,floorTarget-1.76,floorTarget+1.95)
    this.nod=lerp(this.nod,reduce?0:clamp(a.axial/34,-.48,.1),1-Math.exp(-8*dt))
    this.pace=lerp(this.pace,a.speed,1-Math.exp(-5.3*dt))
    this.scout=lerp(this.scout,reduce?0:clamp(.71*a.turnRate+.106*a.side,-1.3,1.3),1-Math.exp(-8.1*dt))
    const angle=this.yaw+this.cameraYaw
    const dx=Math.sin(angle),dz=-Math.cos(angle)
    const offset=(phone?8.38:6.69)+2.29*a.fold+.036*this.pace+this.nod
    const back=v(position.x-offset*dx,this.up+(phone?4.63:4.27)+a.fold*1.76,position.z-offset*dz)
    const close=v(position.x+dx*2,this.up+1.21,position.z+dz*2)
    // Shorten the boom when it would put the lens in a house or a tree.
    let d=offset
    for(const b of a.world.local(position.x,position.z,offset+8)){
      if(b.kind==='rock'||(b.kind==='bridge'?position.y>railY(b.x)+1.2:a.jump>(b.kind==='pine'?6:12)))continue
      const u=position.x-b.x,w=position.z-b.z,along=u*dx+w*dz
      const lateral=Math.abs(u*dz-w*dx)
      let r=b.r+(b.kind==='bridge'?1.52:b.kind==='pine'?1.12:.94)
      if(along<1.92||along>offset+r||lateral>r)continue
      const hit=along-Math.sqrt(r*r-lateral*lateral)
      d=Math.min(d,Math.max(2.38,hit-.35))
    }
    this.dist=reset?d:Math.min(d,lerp(this.dist,d,1-Math.exp(-6*dt)))
    back.x=position.x-dx*this.dist;back.z=position.z-dz*this.dist
    back.y-=Math.max(0,offset-this.dist)*.26
    const nextHill=ground(position.x+dx*10,position.z+dz*10)-ground(position.x,position.z)
    this.rise=reset?nextHill:lerp(this.rise,nextHill,1-Math.exp(-8*dt))
    const slope=this.rise*(1-.69*ramp(a.jump,.5,8))
    back.y=Math.max(back.y-.215*slope,ground(back.x,back.z)+1.44)
    const target=v(position.x+dx*9.7,position.y+1.51+clamp(slope*.72,-3.34,3.69)-1.56*a.fold,position.z+dz*9.7)
    target.x-=dz*this.scout;target.z+=dx*this.scout
    target.y+=.34*this.nod
    target.lerp(close,1-ramp(this.dist,1.98,6.25))
    const festival=a.phase==='festival'
    if(festival){
      const k=curve(a.ending/2.15),s=curve((a.ending-2.51)/4.77)
      const orbit=1.23*curve(a.ending/3.8)+.22
      const arc=v(position.x-8.49*Math.cos(orbit),position.y+3.01+s*6.6,position.z-6.83*Math.sin(orbit))
      back.lerp(arc,k)
      target.lerp(v(position.x,position.y+1.47,position.z),k)
      if(a.ending>1.81){
        target.lerp(v(0,55,285),ramp(a.ending,2.12,4.27)*.56)
      }
      if(reduce){back.set(position.x,position.y+6.3,position.z-10);target.set(0,47,275)}
    }
    lens.position.copy(back)
    lens.up.set(0,1,0)
    lens.lookAt(target)
    if(!reduce&&!festival)lens.rotateZ(.025*a.lean-.042*a.wingBank*a.fold+this.fx.jolt*Math.sin(this.clock*41))
    lens.fov=(phone?65:60)+(reduce?0:clamp(this.pace/29,0,1)*4.14+a.boost*4.39+3*a.fold)
    lens.updateProjectionMatrix()
  }
  draw(a,dt,reduce,freeze=false){
    const t=this.clock+=dt,r=this.base
    const lens=r.camera
    this.place(a)
    this.rider.pose(a,t,false,reduce)
    this.aim(a,lens,dt,reduce)
    this.ink(a,t,reduce);this.trees(a,reduce,dt)
    this.sun(lens,this.rider.root.position,t,a.night)
    this.fx.paint.begin()
    this.street(a,t,reduce,this.fx.paint)
    this.rail(a,t,reduce,this.fx.paint)
    this.fx.draw(a,t,dt,reduce,r.canvas.height)
    r.renderer.render(this.scene,lens)
  }
  photograph(a,index){
    const lens=new T.PerspectiveCamera(45,16/9,.07,800),base=this.base
    const pos=this.rider.root.position
    const [d,h,turn,fov]=[[6.3,2.76,.4,48],[4.76,1.61,Math.PI-.53,37],[9.7,2.13,1.47,41],[22.1,24.6,-.64,54]][index]
    const theta=a.yaw+turn
    const x=a.x-d*Math.sin(theta),z=a.z+d*Math.cos(theta)
    lens.position.set(x,Math.max(pos.y+h,ground(x,z)+1),z)
    lens.lookAt(a.x,pos.y+1.18,a.z)
    lens.fov=fov;lens.updateProjectionMatrix()
    const renderer=base.renderer,ratio=renderer.getPixelRatio(),size=renderer.getSize(new T.Vector2())
    try{
      renderer.setDrawingBufferSize(1600,900,1)
      this.sun(lens,pos,this.clock,a.night)
      renderer.render(this.scene,lens)
      return base.canvas.toDataURL('image/jpeg',.965)
    }finally{
      this.sun(base.camera,pos,this.clock,a.night)
      renderer.setDrawingBufferSize(size.width,size.height,ratio)
    }
  }
}
