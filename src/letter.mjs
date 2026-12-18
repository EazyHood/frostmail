import {Vector3} from 'three'
import {ground} from './valley.mjs'
import {clamp,lerp,ramp} from './route.mjs'

export const looseAt=.254,arrivalAt=.785
const tau=2*Math.PI
// Decide the throwing arm at the instant of the stamp. This choice stays
// fixed even if the sled swings around and passes the box on the other side.
export class Toss{
  constructor(a,dest,t){
    this.at=t;this.target=dest
    const x=dest.x-a.x,z=dest.z-a.z
    const c=Math.cos(a.yaw),s=Math.sin(a.yaw)
    const right=x*c+z*s,forward=x*s-z*c
    this.side=right<-.12?-1:1
    this.forward=clamp(forward/Math.max(1,Math.hypot(x,z)),-1,1)
    this.face=-a.yaw
    this.start=new Vector3(a.x,a.y+1.5,a.z)
    this.wind=new Vector3(a.breeze.x,0,a.breeze.z)
    this.slot=new Vector3(dest.x,ground(dest.x,dest.z)+1.23,dest.z)
    this.prev=new Vector3()
    this.here=new Vector3()
    this.detached=false
  }
  gesture(t){
    this.age=t-this.at
    if(this.age>=.576)return null
    // Draw, snap at the wrist, follow through and catch the handle again.
    this.draw=ramp(this.age,0,.137)
    this.snap=ramp(this.age,.115,.288)
    this.weight=this.draw*(1-ramp(this.age,.306,.576))
    this.turn=this.side*this.weight*(.51-this.snap)
    return this
  }
  attach(rider,t){
    if(this.detached)return
    const arm=rider.rig.arms[this.side<0?0:1]
    this.start.copy(arm.contact)
    this.start.x+=.059*this.side
    this.start.y+=.139
    this.start.z-=.043
    rider.pivot.localToWorld(this.start)
    if(t-this.at>=looseAt)this.detached=true
  }
  point(out,u,yaw,still){
    const arc=4*u*(1-u)
    const x=this.slot.x,z=this.slot.z,dirX=Math.sin(yaw),dirZ=Math.cos(yaw)
    const distance=Math.hypot(this.start.x-x,this.start.z-z)
    // Tangent to the opening over the final metre. The lift from the paper
    // trades away height on approach while the crosswind bends the flight.
    const aim=(1-ramp(u,.923,1))*.97+.302
    const tilt=ramp(u,.31,.91)
    const lift=still?.43:clamp(distance*.139+.56,.79,3.31)
    const curve=arc*(1-ramp(u,.62,.936))
    const wind=still?0:curve*Math.min(.164,distance*.013)
    out.set(lerp(this.start.x,x,u)+aim*dirX*tilt+wind*this.wind.x,
      lerp(this.start.y,this.slot.y,ramp(u,.031,.921))+lift*curve,
      lerp(this.start.z,z,u)+aim*dirZ*tilt+wind*this.wind.z)
    return out
  }
  place(letter,a,t,still,paint,hot,white){
    const age=t-this.at
    const u=clamp((age-looseAt)/(arrivalAt-looseAt),0,1)
    const dest=this.target
    const yaw=Math.atan2(a.x-dest.x,a.z-dest.z)
    const turn=Math.atan2(Math.sin(yaw-this.face),Math.cos(yaw-this.face))
    const flatten=ramp(u,.64,.95)
    const prep=ramp(age,.066,looseAt)
    const wide=4*u*(1-u)
    this.point(letter.position,u,yaw,still)
    letter.visible=age>.068&&u<1
    letter.rotation.set(-.19*(1-prep)+Math.PI*.5*flatten,
      this.face+turn*ramp(u,.32,.93)+(still?0:tau*this.side*ramp(u,.09,.91)),
      this.side*(.59*(1-prep)+(still?0:.64*wide*Math.sin(u*5.76))),'YXZ')
    const size=.351*ramp(age,.063,.151)+.069*u+(still?.07:.584)*wide*(1-flatten)
    letter.scale.setScalar(size)
    if(still||u<=0||!paint)return
    for(let k=0;k<14;k++){
      const sample=u-(k+1)*.012
      if(sample<=0)break
      this.point(this.prev,sample,yaw,false)
      const faze=k*1.84+t*18
      const offset=.09+.01*k
      paint.put(this.prev.x+Math.sin(faze)*offset,this.prev.y+Math.cos(faze)*offset,this.prev.z,
        .16+(14-k)*.015,k%3?hot:white,.89-k*.058,1)
    }
  }
}