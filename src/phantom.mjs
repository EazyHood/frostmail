import * as T from 'three'
import {Carrier} from './courier.mjs'
import {PaperWing} from './airfoil.mjs'
import {curve,lerp,ramp} from './route.mjs'
import {v} from './craft.mjs'

// A cool rim and thin engraved lines distinguish a previous run even on
// a blue lake. Keep the centre nearly transparent so the path stays legible.
function shell(){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{amount:{value:0}},
    vertexShader:`varying float edge;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        vec3 n=normalize(normalMatrix*normal);
        edge=1.-abs(dot(n,normalize(eye.xyz)));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`varying float edge;
      uniform float amount;
      void main(){
        float etch=.5+.5*sin(gl_FragCoord.y*1.38+.32*gl_FragCoord.x);
        float a=.12+.59*edge*edge+.061*etch;
        gl_FragColor=vec4(mix(vec3(.038,.43,.75),vec3(.39,1.,1.),edge),a*amount);
        #include <colorspace_fragment>
      }`
  })
}
export class Phantom{
  constructor(scene){
    const q=this.rider=new Carrier(scene)
    const ice=this.surface=shell()
    this.sails=[-1,1].map(s=>new PaperWing(q.pivot,s,false,false))
    this.tip=v()
    q.root.traverse(o=>{
      if(o.isMesh){o.material=ice;o.castShadow=o.receiveShadow=false}
      if(o.isSprite)o.visible=false
    })
    q.root.visible=false
  }
  ride(a,b,t,reduce){
    const q=this.rider
    q.root.visible=false
    if(!b)return
    const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
    if(d<2.75||d>67||dx*Math.sin(a.yaw)-dz*Math.cos(a.yaw)<-1)return
    const u=ramp(b.jump,0,1)
    this.surface.uniforms.amount.value=.74*curve((d-2.75)/3)*curve((67-d)/10)
    q.root.visible=true
    q.root.position.set(b.x,b.y+.071,b.z)
    q.root.rotation.set(lerp(b.trackPitch,b.trim,u),-b.yaw,lerp(b.trackRoll,-b.lean*.27,u),'YXZ')
    q.pose(b,t,false,reduce)
    for(const sail of this.sails)sail.pose(b,t,reduce,this.tip)
  }
}
