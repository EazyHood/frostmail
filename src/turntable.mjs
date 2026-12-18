import * as T from 'three'
import {v} from './craft.mjs'
import {clamp,lerp,ramp} from './route.mjs'
import {PaperWing} from './airfoil.mjs'
import {Carrier} from './courier.mjs'
import {shopGlass} from './shopglass.mjs'
import {postLoft} from './loft.mjs'
import {release} from './view.mjs'

// Local focus, angle from the front, elevation and minimum frame size.
// Zoom is physical. Moving to the visor changes the parallax of the
// bottles, rafters and window. Turning rotates the dial with the sled.
const views=[
 [0,.834,-.04,2.303,.174,3.32,2.551],
 [0,.173,-.152,2.75,.062,1.41,1.04],
 [0,-.13,.1,-.462,.083,1.47,1.144],
 [0,.244,-.437,2.05,.133,2.63,1.277],
 [0,1.004,.1,2.897,.337,9.74,3.61]
]
const tip=v()
const arc=angle=>Math.atan2(Math.sin(angle),Math.cos(angle))
const frame={w:1,h:1,x:0,y:0}
export class Turntable{
  constructor(gold=false){
    this.scene=new T.Scene()
    this.loft=postLoft(this.scene)
    this.rider=new Carrier(this.scene)
    this.rider.root.position.y=.031
    this.wings=[-1,1].map(s=>new PaperWing(this.rider.pivot,s,gold))
    this.state={lean:0,speed:0,boost:0,x:0,pressure:0,wingBank:0,fold:0,vy:0,braking:0,trim:0,phase:'ready'}
    this.camera=new T.PerspectiveCamera(31,1,.04,780)
    this.focus=v();this.target=v();this.turn=this.yaw=views[0][3];this.tilt=this.rise=views[0][4]
    this.width=views[0][5];this.height=views[0][6]
    this.time=0;this.breeze=0;this.fan=0;this.part=0;this.spin=false;this.fresh=true
  }
  select(n){
    if(!Number.isInteger(n)||n<0||n>=views.length)return
    this.spin=false;this.part=n
    this.turn=this.yaw+arc(views[n][3]-this.yaw)
    this.tilt=views[n][4]
  }
  drag(dx,dy){
    this.spin=false
    this.turn+=dx
    this.tilt=clamp(this.tilt+dy,.023,.781)
  }
  display(dt,aspect,reduce,box=frame){
    const {camera:eye,rider:q,part:n,state:a}=this,row=views[n]
    const still=reduce||this.fresh
    this.fresh=false
    if(!reduce)this.time+=dt
    const gain=still?1:1-Math.exp(-dt*7.77)
    if(this.spin)this.turn+=dt*.54
    const move=arc(this.turn-this.yaw)*(still?1:1-Math.exp(-dt*9.7))
    this.yaw+=move
    this.breeze=still?0:lerp(this.breeze,clamp(move/Math.max(.018,dt*4),-1,1),1-Math.exp(-5.6*dt))
    a.turntable=this.breeze
    this.rise=lerp(this.rise,this.tilt,gain)
    this.fan=still?+(n===4):clamp(this.fan+(n===4?1:-1)*dt*1.096,0,1)
    a.fold=ramp(this.fan,.237,1)
    const wide=ramp(this.fan,0,.567)
    a.pressure=a.fold*12
    const wasOpen=this.fan>0&&n!==4&&!still
    const mark=wasOpen?views[0]:row
    const targetWidth=mark[5]
    const targetHeight=mark[6]+(mark===views[0]?.485*ramp(this.rise,.117,.793):0)
    this.width=lerp(this.width,targetWidth,gain)
    this.height=lerp(this.height,targetHeight,gain)
    q.root.rotation.y=this.yaw
    q.pose(a,this.time,n===0&&!this.spin,reduce)
    for(const wing of this.wings)wing.pose(a,this.time,reduce,tip)
    const target=this.target.set(mark[0],mark[1],mark[2])
    if(mark===views[0])target.y-=.269*ramp(this.rise,.119,.792)
    const anchor=!wasOpen&&n===1?q.head:!wasOpen&&n===2?q.bag:q.root
    anchor.localToWorld(target)
    if(still)this.focus.copy(target)
    else this.focus.lerp(target,gain)
    eye.aspect=aspect
    eye.fov=32.3
    const vertical=Math.max(this.height,lerp(1,views[4][6],wide))/box.h
    const horizontal=Math.max(this.width,views[4][5]*wide)/(aspect*box.w)
    const tall=Math.max(vertical,horizontal)
    const tan=Math.tan(eye.fov*Math.PI/360)
    // Rotate a 3.94 m radius around the full dial. At steep angles
    // its near edge projects much farther than the flat wingspan.
    const lip=Math.sin(this.rise),up=Math.cos(this.rise)
    const y=tan*box.h*.95
    const reach=lip/y+up,edge=up/y-lip
    const lower=Math.max(2.37*reach+.62*edge,3.39*reach+.29*edge,4.06*reach)
    const outer=Math.max(lower,4.06*Math.abs(lip/y-up)+.84*(up/y+lip))
    const dist=Math.max(.5*tall/tan,outer*wide)
    eye.position.copy(this.focus)
    eye.position.y+=dist*Math.sin(this.rise)
    eye.position.z+=dist*Math.cos(this.rise)
    eye.lookAt(this.focus)
    // Aim the optical centre at the space between the two racks of
    // controls. A notch or a second row on a phone changes that space.
    eye.setViewOffset(aspect,1,box.x*aspect,box.y,aspect,1)
    eye.userData.subject=dist
    eye.userData.aperture=lerp(.79,.18,ramp(dist,2.6,6))
    eye.updateMatrixWorld()
    this.loft.animate(eye,this.time,dt,this.yaw,reduce)
    return eye
  }
  reflect(view){
    if(this.probe===undefined)this.probe=shopGlass(this.scene,this.rider,view.renderer)
  }
  paint(view,dt,reduce,bounds){
    const eye=this.display(dt,view.aspect,reduce,bounds)
    this.reflect(view)
    view.optic.draw(this.scene,eye,this.state,reduce,true)
  }
  dispose(){this.probe?.dispose();release(this.scene)}
}
