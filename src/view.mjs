import {expose,preset} from './stills.mjs'
import * as T from 'three'
import {group,v,box,TAU,bake,light,palette as p} from './craft.mjs'
import {clamp,lerp,ramp,curve,random} from './route.mjs'
import {crossing} from './passage.mjs'
import {skyline} from './sky.mjs'
import {at,orient,forest,mountainGround} from './scenery.mjs'
import {Courier,envelope} from './courier.mjs'
import {village,checkpoints} from './post.mjs'
import {landmarks} from './landmarks.mjs'
import {Optic} from './optic.mjs'
import {footing} from './footing.mjs'
import {Boom,frameRider,handoff,frameCatch,salute,coverLens} from './lens.mjs'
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
  // Keep the outline warm and the wax seal legible in moonlight.
  // The shading underneath still rolls around each perforation.
  const parcel=envelope(model,0,0,.098,.54)
  parcel.rotation.z=-.099
  for(let sign of [-1,1]){
    box(model,p.berry,0,.278*sign,.09,.46,.012,.012)
    for(let j=-1;j<=1;j++)box(model,p.milk,j*.069,.216*sign,.09,.037,.036,.014).rotation.z=.785
  }
  bake(model,false)
  const paper=model.children[0].material.clone()
  const bounce={value:[.108,.39,.671][r.level]}
  paper.onBeforeCompile=shader=>{
    shader.uniforms.bounce=bounce
    shader.fragmentShader='uniform float bounce;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float edge=max(0.,1.-abs(dot(normal,normalize(vViewPosition))));edge*=edge;
        outgoingLight+=diffuseColor.rgb*bounce+vec3(.37,.18,.032)*edge;
        #include <opaque_fragment>`)
  }
  model.children[0].material=paper
  const stamps=r.stamps.map(k=>{
    const q=model.clone()
    const pos=at(r,k.s,k.x,.99+k.h)
    q.position.set(...pos);world.add(q)
    const gl=light(q,0,0,-.06,r.level===2?3.16:2.68,0xffba45,.51)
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
      q.scale.setScalar(1+.0061*clamp(gap,0,66))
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
    this.optic=new Optic(this.renderer)
    this.renderer.setClearColor(0xebc59e,1)
    this.scene=null;this.camera=new T.PerspectiveCamera(61,1,.08,780)
    this.clock=0;this.resolution=1
    this.photo=false;this.cx=0;this.jolt=0
    this.boom=new Boom()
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
    this.crossing=r.level===0?crossing(world,r):null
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
  photograph(a,index){return expose(this,a,preset(index,a.jump))}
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
    const press=ramp(entry,.08,.98)
    const mobile=this.phone
    const wind=Math.min(1,a.speed/20)
    const sole=a.terrain==='ice'?.081:a.terrain==='powder'?.018:.034
    const real=at(r,s,x,sole+a.jump+(!a.jump?r.takeoff(s,x):0))
    position.set(...real)
    orient(r,this.rider.root,s,x)
    this.rider.root.rotation.y-=a.dx*.031
    this.rider.root.rotation.y+=entry*(Math.PI*.733+(reduce?0:.042*Math.cos(t*.49)))
    const hold=footing(r,s,x,this.rider.root.rotation.y,real[1]-sole-a.jump,a.jump,a.trim||0,a.lean||0)
    this.rider.root.rotation.x=hold.pitch
    this.rider.root.rotation.z=hold.roll
    position.y=hold.y+sole
    this.rider.root.rotation.z+=a.phase==='recover'?Math.sin((1.25-a.recovery)*7)*.74:0
    this.rider.pose(a,t,press,reduce)
    this.shadowRun(a,t,reduce)
    const cast=this.rider.shadow
    cast.position.set(...at(r,s,x,.052+r.takeoff(s,x)))
    cast.rotation.set(hold.tangent,this.rider.root.rotation.y,hold.bank,'YXZ')
    cast.rotateX(-Math.PI/2)
    cast.material.opacity=.51/(1+a.jump*.85)
    this.ground(s);this.trees(s);this.houses.update(a,this.flurry.parcel?a.next-1:-1,t,reduce);this.gates(a,t,reduce);this.stamps(a,reduce?0:t)
    const reset=this.previous===null||this.previous>s+.45
    this.previous=s
    const boom=this.boom.move(a,dt,reduce,reset)
    if(reset)this.cx=x
    this.cx=lerp(this.cx,x,1-Math.exp(-6.8*dt))
    const ndx=clamp(a.dx*.038,-.45,.45)
    const side=handoff(a,this.aspect,reduce)*(1-entry)
    const offset=(mobile?7.72:5.54)-boom.snap+1.93*Math.abs(side)
    const follow=v(r.center(s-offset)+this.cx*.94-ndx-side*1.338, r.height(s,x)+(mobile?4.44:3.61)+a.jump*.54+.16*a.tuck-boom.dip,-s+offset)
    const next=v(r.center(s+11)+this.cx*.77+ndx*.71+boom.look,r.spine(s+11)+(mobile?2.0:2.02)+a.jump*.24,-s-11)
    const cover=entry?coverLens(this.aspect,reduce?0:Math.sin(t*.26)):null
    const from=cover?v(r.center(s)+cover.x,real[1]+cover.y,-s+cover.z):follow
    const focus=cover?v(real[0]+cover.aim,real[1]+cover.look,-s-.54):next
    cam.position.copy(follow.lerp(from,entry))
    cam.up.set(0,1,0)
    cam.lookAt(next.lerp(focus,entry))
    cam.rotateZ(boom.bank*(1-entry)+(reduce?0:this.jolt*Math.sin(t*41)))
    cam.fov=lerp((mobile?64:59)+Math.abs(side)*(8+6*ramp(this.aspect,.481,.402))+(reduce?0:4.34*wind+4.7*a.boost+boom.kick),cover?.fov??37,entry)
    frameRider(cam,this.rider.root,ramp(a.jump,0,3),mobile,(1-entry)*(1-(a.celebrate||0)))
    frameCatch(cam,this.rider.root,side)
    salute(cam,a,real,mobile)
    cam.updateProjectionMatrix()
    this.jolt*=Math.exp(-6.7*dt)
    this.sky.update(cam,position,t)
    this.landmarks(a,t,reduce)
    this.crossing?.(a,t,reduce,this.canvas.height)
    this.flurry.draw(a,t,dt,reduce,reset,this.canvas.height,this.rider,press)
    this.calm=reduce
    this.optic.draw(this.scene,cam,a,reduce)
  }
}
