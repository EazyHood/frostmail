import {hull} from './float.mjs'
import {compose,expose,preset} from './stills.mjs'
import * as T from 'three'
import {v,C,group,light,TAU} from './craft.mjs'
import {ValleyFX,threads} from './flight.mjs'
import {dress,weather} from './cover.mjs'
import {neighbourhoods} from './hamlets.mjs'
import {ridgeTown} from './parish.mjs'
import {railway} from './express.mjs'
import {railY,ground,incline,stops,gap,wrap,angle} from './valley.mjs'
import {curve,ramp,lerp,clamp} from './route.mjs'
import {frameFinale} from './finale.mjs'
import {Boom,frameRider} from './lens.mjs'
import {Phantom} from './phantom.mjs'
import {Courier} from './courier.mjs'
import {exhale} from './flurry.mjs'
import {release} from './view.mjs'
export class Outlook{
  constructor(view,a){
    this.base=view
    if(view.scene)release(view.scene)
    view.scene=this.scene=new T.Scene()
    view.previous=null;view.level=-1;view.ghost=null;view.opponent=null
    this.sun=weather(this.scene)
    ridgeTown(this.scene)
    this.trees=dress(this.scene,a.world)
    this.street=neighbourhoods(this.scene,a.world)
    this.rail=railway(this.scene,a.world)
    this.rider=new Courier(this.scene)
    this.ink=threads(this.scene,this.rider)
    this.fx=new ValleyFX(this.scene)
    this.clock=0;this.yaw=a.yaw;this.up=a.y;this.used=false
    this.halo=new T.PointLight(0xffb777,2.25,5.27)
    this.scene.add(this.halo)
    this.cue=null
    this.cameraYaw=this.cameraPitch=0
    this.boom=new Boom()
  }
  event(e,a,reduce){
    this.fx.cue(e,a,this.clock,reduce)
    this.beacons?.light(e,this.clock)
    if(e.kind==='return')this.used=false
  }
  place(a){
    const x=a.x,z=a.z,root=this.rider.root
    const [gx,gz]=incline(x,z,.84)
    const s=Math.sin(a.yaw),c=Math.cos(a.yaw)
    const pitch=Math.atan(gx*s-gz*c),side=Math.atan(gx*c+gz*s)
    const sole=a.terrain==='ice'?.068:a.terrain==='powder'?.019:.034
    root.position.set(x,a.y+(a.jump?0:a.ramp||0)+sole,z)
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
    this.halo.position.set(x+1.59*s+.573*c,root.position.y+2.34,z-1.59*c+.573*s)
    this.halo.intensity=.49+a.night*3.35
  }
  aim(a,lens,dt,reduce){
    const position=this.rider.root.position,phone=this.base.phone
    const reset=!this.used||a.rewind>.63
    this.used=true
    const boom=this.boom.move(a,dt,reduce,reset)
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
    const wingClearance=phone?clamp(6.5/lens.aspect-8,2.55,9):1.82
    const offset=(phone?7.9:5.95)+wingClearance*a.fold+.032*this.pace+this.nod-boom.snap
    const back=v(position.x-offset*dx,this.up+(phone?4.51:3.62)+a.fold*1.53-boom.dip,position.z-offset*dz)
    if(this.cameraPitch)back.y+=offset*Math.tan(this.cameraPitch)
    // A lower boom on the railway straights leaves headroom for the
    // locomotives without changing the aim point at the next lantern.
    if(a.course?.id==='arch'&&!reduce){
      const ahead=ramp(Math.sin(angle),.61,.96)
      back.y-=ahead*.61
    }
    const close=v(position.x+dx*2,this.up+1.21,position.z+dz*2)
    // Shorten the boom when it would put the lens in a house or a tree.
    let d=offset
    for(const b of a.world.local(position.x,position.z,offset+8)){
      const balloon=b.kind==='balloon'
      const width=balloon?hull(a,ground(b.x,b.z),Math.min(position.y,back.y),Math.max(position.y+1.9,back.y+.22)):b.r
      if(!width)continue
      if(b.kind==='rock'||(!balloon&&(b.kind==='bridge'?position.y>railY(b.x)+1.2:a.jump>(b.height|| (b.kind==='pine'?6:12)))))continue
      const u=position.x-b.x,w=position.z-b.z,along=u*dx+w*dz
      const lateral=Math.abs(u*dz-w*dx)
      let r=width+(b.kind==='bridge'?1.52:b.kind==='pine'?1.12:.94)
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
    target.x-=dz*(this.scout+boom.look);target.z+=dx*(this.scout+boom.look)
    target.y+=.34*this.nod-9.7*Math.tan(this.cameraPitch)
    target.lerp(close,1-ramp(this.dist,1.98,6.25))
    const festival=a.phase==='festival'||a.phase==='rest'
    const cut=festival&&frameFinale(a,lens,back,target,reduce)
    lens.position.copy(back)
    lens.up.set(0,1,0)
    lens.lookAt(target)
    if(!reduce&&!festival)lens.rotateZ(boom.bank+this.fx.jolt*Math.sin(this.clock*41))
    lens.fov=cut||(phone?64:57)+(reduce?0:clamp(this.pace/29,0,1)*5.01+a.boost*4.17+3.2*a.fold+boom.kick)
    if(!festival)lens.fov+=12.4*(1-ramp(this.dist,2.38,4.94))
    if(!festival)frameRider(lens,this.rider.root,ramp(a.jump,0,3),phone)
    lens.updateProjectionMatrix()
  }
  draw(a,dt,reduce,freeze=false){
    const t=this.clock+=dt,r=this.base
    const lens=r.camera
    this.place(a)
    if(this.opponent&&!this.ghost)this.ghost=new Phantom(this.scene)
    this.ghost?.ride(a,this.opponent,t,reduce)
    const letter=this.fx.pending
    this.rider.pose(a,t,false,reduce,letter?.gesture(t))
    letter?.attach(this.rider,t)
    this.aim(a,lens,dt,reduce)
    if(this.replayLens){
      const view=preset(this.replayLens,a.jump)
      if(lens.aspect<1)view.zoom=clamp(104*lens.aspect,.58*100,88)
      compose(lens,this.rider.root,a,view)
    }
    this.ink(a,t,reduce);this.trees(a,reduce,dt,t)
    this.sun(lens,this.rider.root.position,t,a.night)
    this.fx.paint.begin()
    exhale(this.fx.paint,this.rider,a,t,reduce)
    this.street(a,t,reduce,this.fx.paint)
    this.rail(a,t,reduce,this.fx.paint)
    this.beacons?.paint(a,t,reduce,this.fx.paint)
    this.fx.draw(a,t,dt,reduce,r.canvas.height)
    r.optic.draw(this.scene,lens,a,reduce)
  }
  photograph(a,index){return expose(this,a,preset(index,a.jump))}
}
