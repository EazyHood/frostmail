// A spring return on the chase boom, independent of the sled's steering.
// A rear check cuts directly across, without swinging the horizon a full
// half-circle. Free look only owns the finger that started the gesture.
import {clamp,lerp} from './route.mjs'
const around=a=>Math.atan2(Math.sin(a),Math.cos(a))
const axis=n=>Math.sign(n)*clamp((Math.abs(n)-.19)/.81,0,1)
export class Glance{
  constructor(){this.clear()}
  clear(){
    this.pointer=null;this.yaw=0;this.pitch=0
    this.stick(0,0);this.key=false
  }
  down(id,x,y,width,height){
    if(this.pointer||width<=0||height<=0)return false
    this.pointer={id,x,y,width,height,start:this.yaw,elevation:this.pitch,angle:this.yaw,rise:this.pitch}
    return true
  }
  move(id,x,y){
    const p=this.pointer
    if(!p||p.id!==id)return
    p.angle=around(p.start+Math.PI*(p.x-x)*1.82/p.width)
    p.rise=clamp(p.elevation+1.84*(p.y-y)/p.height,-.63,.71)
  }
  up(id){
    if(this.pointer?.id===id)this.pointer=null
  }
  stick(x,y){
    this.x=axis(x||0);this.y=axis(y||0)
  }
  update(dt,reduced,rear){
    if(rear||this.key){
      this.key=rear
      this.yaw=rear?Math.PI:0
      this.pitch=rear?-.125:0
      return
    }
    const p=this.pointer
    const look=p?p.angle:this.x*Math.PI,rise=p?p.rise:this.y*.61
    const held=p||this.x||this.y
    const u=reduced?1:1-Math.exp(-(held?22:12)*dt)
    const delta=around(look-this.yaw)
    this.yaw=around(this.yaw+delta*u)
    this.pitch=lerp(this.pitch,rise,u)
    if(!held&&Math.abs(this.yaw)<.003)this.yaw=0
    if(!held&&Math.abs(this.pitch)<.003)this.pitch=0
  }
}
