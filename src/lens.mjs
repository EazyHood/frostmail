import {Quaternion,Vector3} from 'three'
import {clamp,lerp,ramp} from './route.mjs'

// The boom tracks terrain and the camera tracks the rider. Looking ahead
// on a steep uphill should not push both runners under the speedometer.
// Work in angles, so portrait and landscape obey the same framing guide.
const offset=new Vector3(),inverse=new Quaternion()
export function frameRider(camera,frame,air,portrait,amount=1){
  const position=frame.position
  const half=Math.tan(camera.fov*Math.PI/360)
  offset.copy(position)
  offset.y+=.84
  offset.sub(camera.position).applyQuaternion(inverse.copy(camera.quaternion).invert())
  if(offset.z>=-.34)return
  if(portrait){
    // On a narrow screen a wide bend can look past the outside runner.
    // Correct only the excess so steering still leads the turn naturally.
    const norm=half*camera.aspect
    const x=offset.x/(-offset.z)
    const soft=.259*norm
    const target=soft*Math.tanh(x/soft)
    camera.rotateY((Math.atan(target)-Math.atan(x))*amount)
    offset.copy(position)
    offset.y+=.84
    offset.sub(camera.position).applyQuaternion(inverse.copy(camera.quaternion).invert())
  }
  const centre=Math.atan2(offset.y,-offset.z)
  const at=portrait?-.252:-.364
  const bias=at+air*(portrait?.142:.199)
  const goal=Math.atan(bias*half)
  const span=(portrait?.06:.084)*half
  const error=centre-goal
  const residual=Math.tanh(error/span)*span
  let adjust=error-residual
  const bottom=Math.atan((portrait?-.54:-.684)*half)
  // A rear view puts the curled prow closest to the bottom edge.
  for(const side of [-1,1])for(const skid of [1.14,-1.157]){
    offset.set(side*.365,0,skid).applyQuaternion(frame.quaternion)
    offset.add(position).sub(camera.position).applyQuaternion(inverse)
    if(offset.z<-.16){
      const y=Math.atan2(offset.y,-offset.z)
      adjust=Math.min(adjust,y-bottom)
    }
  }
  camera.rotateX(adjust*amount)
}

// On a phone the house and rider can be a whole screen apart. Ease
// outward before the arch and hold both in frame through the catch.
// Distance (rather than frame count) also makes a restart or a stop
// under the arch keep exactly the same composition.
export function handoff(a,aspect,reduced=false){
  if(aspect>=1.62||reduced)return 0
  // One gentle glance across the fleet from the top of the bend.
  // Get square behind the runners again ahead of the jump.
  if(!a.route.level&&a.s>457&&a.s<561)
    return (a.assistance?.88:.54)*ramp(aspect,.93,.46)*ramp(a.s,457,490)*ramp(a.s,561,514)
  for(const g of a.route.letters){
    const d=a.s-g.s
    if(d<=-23||d>=34)continue
    return Math.sign(g.x)*ramp(aspect,1.62,.495)*ramp(d,-23,5)*ramp(d,34,13)
  }
  return 0
}
export function frameCatch(camera,rider,side){
  if(!side)return
  const norm=Math.tan(camera.fov*Math.PI/360)*camera.aspect
  offset.copy(rider.position)
  offset.y+=.84
  offset.sub(camera.position).applyQuaternion(inverse.copy(camera.quaternion).invert())
  const x=Math.atan2(offset.x,-offset.z)
  camera.rotateY((-Math.sign(side)*Math.atan(norm*.421)-x)*Math.abs(side))
}

// Continuous response to loading, accelerating and touching down. No
// impulse noise on the horizon and no camera lag in the reduced preset.
export class Boom{
  constructor(){this.reset()}
  reset(){this.dip=this.snap=this.bank=this.kick=this.look=0}
  move(a,dt,reduced,cut=false){
    if(cut||reduced)this.reset()
    if(reduced)return this
    const filter=(value,target,hz)=>lerp(value,target,cut?1:1-Math.exp(-dt*hz))
    const high=ramp(a.speed,7,31)
    const charge=a.coil||0,release=a.carved||0
    const contact=(a.impact||0)*Math.min(1,a.contact||0)
    const load=clamp((a.compression||0)*1.83+.22*contact,-.1,.36)
    this.dip=filter(this.dip,load+.262*charge+.112*high-.057*(a.caught||0),16)
    this.kick=filter(this.kick,-2.24*charge+2.43*(a.extension||0)+1.51*(a.caught||0)+1.67*release-1.31*contact,14)
    this.snap=filter(this.snap,.27*charge+.216*(a.axial||0)/15-.19*(a.caught||0),9.7)
    this.bank=filter(this.bank,a.lean*(.033+.017*(a.bite||0))+(a.seatRoll||0)*.068-.042*(a.wingBank||0)*(a.fold||0),9)
    this.look=filter(this.look,clamp((a.steering||0)*.59-(a.drift||0)*.34,-.86,.86),6.8)
    return this
  }
}

// Settle the look point on the courier before swinging around the sled.
// Lateral momentum can take the sled through the centre during run-out.
// The arc belongs to one side for the entire shot.
const track=new Vector3(),aim=new Vector3(),leaving=new Quaternion()
export function salute(camera,a,real,portrait){
  const u=a.celebrate
  if(!u)return
  const turn=(u<.32?u*u/.64:u-.16)/.84
  const startX=camera.position.x-real[0],startZ=camera.position.z-real[2]
  const heading=Math.atan2(startX,startZ)
  const theta=lerp(heading,a.victorySide*2.51,turn)
  const end=portrait?Math.max(5.92,3.35/camera.aspect):5.24
  const radius=lerp(Math.hypot(startX,startZ),end,u)
  track.set(real[0]+radius*Math.sin(theta),
    lerp(camera.position.y,real[1]+(portrait?1.62:1.41),u),
    real[2]+radius*Math.cos(theta))
  camera.position.copy(track)
  leaving.copy(camera.quaternion)
  camera.lookAt(aim.set(real[0],real[1]+(portrait?1.05:.989),real[2]))
  camera.quaternion.slerp(leaving,1-ramp(u,0,.284))
  camera.fov=lerp(camera.fov,portrait?52:39,u)
}

// Keep the runners, pack and waving hand inside the cover, clear of
// the controls. A squarer display moves the tripod back rather than
// swinging the optical axis and distorting the foremost runner.
export function coverLens(aspect,wait=0){
  const portrait=aspect<=22/25
  const fov=portrait?54:Math.max(37,Math.min(45,Math.atan(.619/aspect)*360/Math.PI))
  const pull=portrait?Math.max(1,.515/aspect):Math.max(1,1.527/aspect)
  const offset=portrait?0:1.55+.74*Math.max(0,aspect-1.85)
  return {x:portrait?-1.65+.094*wait:-offset+.03+.087*wait,aim:portrait?-.063:-offset,
    y:portrait?1.73:1.55,z:(portrait?5.49:4.66)*pull+.071*wait,
    look:portrait?.861:.912,fov}
}
