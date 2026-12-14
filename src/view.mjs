import * as T from 'three'
import {group,v,box,TAU,bake,light,palette as p} from './craft.mjs'
import {clamp,lerp,ramp,curve,random} from './route.mjs'
import {skyline} from './sky.mjs'
import {at,orient,forest,mountainGround} from './scenery.mjs'
import {Courier,envelope} from './courier.mjs'
import {village,checkpoints} from './post.mjs'
import {landmarks} from './landmarks.mjs'
import {coast} from './finish.mjs'
import {Flurry} from './flurry.mjs'
function collectibles(world,r){
  const model=group()
  box(model,0xce7321,0,0,0,.683,.766,.107,.067)
  box(model,0xffbc36,0,0,.056,.638,.725,.067,.05)
  for(let i=-2;i<3;i++)for(let s of [-1,1]){
    box(model,0xffc637,i*.123,s*.373,.025,.084,.061,.128,.018)
    box(model,0xffd147,s*.33,i*.148,.025,.059,.104,.118,.018)
  }
  envelope(model,0,0,.092,.515)
  bake(model,false)
  const stamps=r.stamps.map(k=>{
    const q=model.clone()
    const pos=at(r,k.s,k.x,.99+k.h)
    q.position.set(...pos);world.add(q)
    const gl=light(q,0,0,-.06,2.31,0xffb33d,.51)
    return [q,k,pos[1],gl]
  })
  return (a,t)=>{
    for(let [q,k,y,gl] of stamps){
      const gap=k.s-a.s
      q.visible=!a.picked.has(k.id)&&gap>-4&&gap<117
      if(!q.visible)continue
      const u=t*2.84+.53*k.id
      q.position.y=y+.09*Math.sin(u)
      q.rotation.y=.47*Math.sin(.8*u)
      q.rotation.z=.106*Math.sin(u)+.12
      q.scale.setScalar(1+.0022*Math.max(0,gap))
      gl.material.opacity=.52+.11*Math.sin(u)
    }
  }
}
export function release(world){
  const materials=new Set(),geo=new Set(),textures=new Set()
  world.traverse(o=>{
    if(o.geometry)geo.add(o.geometry)
    if(o.isInstancedMesh)o.dispose()
    if(o.material)materials.add(o.material)
    if(o.shadow)o.shadow.dispose()
  })
  for(let g of geo)g.dispose()
  for(let m of materials){
    if(m.map)textures.add(m.map)
    m.dispose()
  }
  for(let tex of textures)tex.dispose()
  world.clear()
}
export class Alpine {
  constructor(canvas){
    this.canvas=canvas
    this.renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance',stencil:false})
    this.renderer.shadowMap.enabled=true
    this.renderer.shadowMap.type=T.PCFSoftShadowMap
    this.renderer.outputColorSpace=T.SRGBColorSpace
    this.renderer.setClearColor(0xebc59e,1)
    this.scene=null;this.camera=new T.PerspectiveCamera(61,1,.08,780)
    this.clock=0;this.resolution=1
    this.photo=false;this.cx=0;this.jolt=0
    this.previous=null
    this.resize()
  }
  resize(){
    const w=Math.max(1,this.canvas.clientWidth),h=Math.max(1,this.canvas.clientHeight)
    this.aspect=w/h
    this.phone=this.aspect<.88
    let pixel=Math.min(devicePixelRatio||1,1.75,Math.sqrt(2250000/(w*h)))*this.resolution
    this.renderer.setPixelRatio(Math.max(.56,pixel))
    this.renderer.setSize(w,h,false)
    this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
  }
  setup(r){
    if(this.scene&&this.level===r.level){
      this.previous=null;this.flurry.reset();this.jolt=0;this.clock=0;return
    }
    if(this.scene)release(this.scene)
    const world=this.scene=new T.Scene()
    this.clock=0
    this.level=r.level
    this.route=r
    this.sky=skyline(world,r.level)
    this.ground=mountainGround(world,r)
    this.trees=forest(world,r)
    this.houses=village(world,r)
    this.gates=checkpoints(world,r)
    this.stamps=collectibles(world,r)
    this.landmarks=landmarks(world,r)
    this.rider=new Courier(world)
    this.ghost=null
    this.flurry=new Flurry(world,r,this.houses)
    this.previous=null
    this.cx=0
  }
  shadowRun(a,t,reduce){
    const b=this.opponent,r=this.route
    if(this.ghost)this.ghost.root.visible=false
    if(!b||b.s<a.s-1||b.s>a.s+54||a.phase!=='go')return
    const distance=Math.hypot(b.s-a.s,b.x-a.x)
    if(distance<2.6)return
    if(!this.ghost){
      const q=this.ghost=new Courier(this.scene)
      const mat=this.frost=new T.MeshBasicMaterial({color:0x52d3ec,transparent:true,opacity:.23,depthWrite:false})
      q.root.traverse(o=>{
        if(o.isMesh){o.material=mat;o.castShadow=o.receiveShadow=false}
        if(o.isSprite)o.visible=false
      })
      q.shadow.visible=false
    }
    const q=this.ghost
    q.root.visible=true
    this.frost.opacity=.246*curve((distance-2.6)/3)*curve((54-distance)/11)
    q.root.position.set(...at(r,b.s,b.x,.066+b.jump+(!b.jump?r.takeoff(b.s,b.x):0)))
    orient(r,q.root,b.s,b.x)
    q.root.rotation.y-=b.dx*.031
    q.pose(b,t,false,reduce)
  }
  photograph(a,index){
    // A real, paused frame. A separate lens preserves the play camera
    // and the game clock, even if the device refuses an export.
    const s=a.s,r=a.route,x=a.x
    const pos=this.rider.root.position
    const lens=new T.PerspectiveCamera(55,16/9,.08,780)
    const side=x>0?-1:1
    const look=pos.clone().add(v(0,1,0))
    if(index===0){
      lens.position.set(...at(r,s-5.9,x*.96,3.4+a.jump*.67))
      look.set(...at(r,s+10,x*.72,1.45+a.jump*.29))
      lens.fov=60
    }else if(index===1){
      lens.position.set(...at(r,s-2.2,x+side*4.05,1.31+a.jump*.72))
      look.z-=1.36;lens.fov=43
    }else if(index===2){
      lens.position.set(...at(r,s+4.76,x+side*1.76,2.34+a.jump))
      look.y-=.16;lens.fov=42
    }else{
      lens.position.set(...at(r,s-7,x+side*6,13.4+a.jump))
      look.z-=5.6;lens.fov=52
    }
    lens.lookAt(look)
    lens.updateProjectionMatrix()
    const renderer=this.renderer,ratio=renderer.getPixelRatio()
    const size=renderer.getSize(new T.Vector2())
    const visible=this.ghost?.root.visible
    try{
      if(this.ghost)this.ghost.root.visible=false
      renderer.setDrawingBufferSize(1600,900,1)
      this.sky.update(lens,pos,this.clock)
      renderer.render(this.scene,lens)
      const out=this.canvas.toDataURL('image/jpeg',.962)
      if(!out.startsWith('data:image/jpeg;base64,'))throw Error('Capture failed')
      return out
    }finally{
      if(this.ghost)this.ghost.root.visible=visible
      this.sky.update(this.camera,pos,this.clock)
      renderer.setDrawingBufferSize(size.width,size.height,ratio)
      renderer.render(this.scene,this.camera)
    }
  }
  guide(g){
    const pos=v(...at(this.route,g.s,g.x,6.1)).project(this.camera)
    return {
      x:(pos.x+1)*this.canvas.clientWidth*.5,
      y:(1-pos.y)*this.canvas.clientHeight*.5,
      visible:Math.abs(pos.x)<.92&&pos.y>-.84&&pos.y<.48&&pos.z<1
    }
  }
  event(e,a,reduce=false){
    if(e.kind==='finish')this.finishAt=this.clock
    this.flurry.event(e,a,reduce)
    if(!reduce){
      if(e.kind==='impact')this.jolt=.064
      if(e.kind==='land')this.jolt=.013
    }
  }
  render(a,dt,opening=0,reduce=false){
    const r=this.route,t=this.clock+=dt
    if(a.phase==='done')a=coast(a,Math.max(0,t-(this.finishAt??t)),reduce)
    const cam=this.camera,position=this.rider.root.position
    const s=a.s,x=a.x
    const entry=clamp(opening,0,1)
    const press=!!(entry>.5)
    const mobile=this.phone
    const wind=Math.min(1,a.speed/20)
    const real=at(r,s,x,.066+a.jump+(!a.jump?r.takeoff(s,x):0))
    position.set(...real)
    orient(r,this.rider.root,s,x)
    this.rider.root.rotation.y-=a.dx*.031
    this.rider.root.rotation.y+=entry*(Math.PI*.733+.042*Math.cos(t*.49))
    this.rider.root.rotation.z+=a.phase==='recover'?Math.sin((1.25-a.recovery)*7)*.74:0
    this.rider.pose(a,t,press,reduce)
    this.shadowRun(a,t,reduce)
    const cast=this.rider.shadow
    cast.position.set(...at(r,s,x,.052+r.takeoff(s,x)))
    cast.quaternion.copy(this.rider.root.quaternion)
    cast.rotateX(-Math.PI/2)
    cast.material.opacity=.51/(1+a.jump*.85)
    this.ground(s);this.trees(s);this.houses.update(a,this.flurry.parcel?a.next-1:-1);this.gates(a,t);this.stamps(a,t)
    const reset=this.previous===null||this.previous>s+.45
    this.previous=s
    if(reset)this.cx=x
    this.cx=lerp(this.cx,x,1-Math.exp(-6.8*dt))
    const ndx=clamp(a.dx*.038,-.45,.45)
    const offset=mobile?7.76:6.04
    const follow=v(r.center(s-offset)+this.cx*.94-ndx, r.height(s,x)+(mobile?4.7:4.20)+a.jump*.53+.18*a.tuck,-s+offset)
    const next=v(r.center(s+11)+this.cx*.77+ndx*.71,r.spine(s+11)+(mobile?2.0:2.02)+a.jump*.24,-s-11)
    const wait=reduce?0:Math.sin(t*.26)
    const hW=clamp((this.aspect-1.)*.6,.04,.55)
    const from=v(r.center(s)-1.65+.12*wait,real[1]+(mobile?1.78:1.52),-s+(mobile?5.23:4.64)+.085*wait)
    const focus=v(real[0]-(mobile?.025:1.37+hW*.70),real[1]+(mobile?.91:.98),-s-.54)
    cam.position.copy(follow.lerp(from,entry))
    cam.up.set(0,1,0)
    cam.lookAt(next.lerp(focus,entry))
    cam.rotateZ((reduce?0:.038)*a.lean*(1-entry)+this.jolt*Math.sin(t*41))
    cam.fov=lerp((mobile?65:62)+(reduce?0:3.3*wind+4.7*a.boost),(mobile?53:37),entry)
    if(a.celebrate>0){
      const u=a.celebrate,theta=u*2.52*(a.x>0?-1:1)
      const radius=lerp(offset,mobile?5.74:4.77,u)
      const arc=v(real[0]+radius*Math.sin(theta),real[1]+lerp(mobile?4.7:4.20,mobile?1.52:1.32,u),real[2]+radius*Math.cos(theta))
      cam.position.lerp(arc,curve(u*2.35))
      const face=v(real[0],real[1]+(mobile?1.19:1.32),real[2])
      cam.lookAt(next.lerp(face,curve(u*1.56)))
      cam.fov=lerp(cam.fov,mobile?53:40,u)
    }
    cam.updateProjectionMatrix()
    this.jolt*=Math.exp(-6.7*dt)
    this.sky.update(cam,position,t)
    this.landmarks(a,t,reduce)
    this.flurry.draw(a,t,dt,reduce,reset,this.canvas.height)
    this.renderer.render(this.scene,cam)
  }
}
