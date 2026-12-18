import * as T from 'three'
import {ramp} from './route.mjs'
import {ground} from './valley.mjs'

// Project the muntins of the actual windows onto the slope. Static
// receivers follow the snow and share one draw for all lights on a street.
export class Pools{
  constructor(route=null){
    this.route=route
    this.xyz=[];this.uv=[];this.kind=[];this.index=[]
  }
  patch(x,z,yaw,w,h,kind,scale=1){
    const s=Math.sin(yaw),c=Math.cos(yaw),r=this.route
    const rows=kind?7:10,cols=kind?5:8,start=this.xyz.length/3
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i*2/cols-1,v=j/rows
      const b=w*u*scale,d=h*(kind?v:v*2-1)*scale
      const px=x+s*d+c*b,pz=z+c*d-s*b
      const m=r?r.height(-pz,px-r.center(-pz)):ground(px,pz)
      this.xyz.push(px,m+.053,pz);this.uv.push(u,v);this.kind.push(kind)
      if(i&&j){
        const n=start+i+j*(cols+1)
        this.index.push(n-cols-2,n-1,n,n,n-cols-1,n-cols-2)
      }
    }
  }
  windows(plan,node){
    const {x,z}=node.position,theta=node.rotation.y,scale=node.scale.x
    const s=Math.sin(theta),c=Math.cos(theta)
    for(let d of [-1,1]){
      const y=plan.d+.11,t=d*plan.w*.68
      this.patch(x+(y*s+t*c)*scale,z+(y*c-t*s)*scale,theta,2.05,5.57,1,scale)
      for(let j of [-1,1]){
        const a=plan.w*d,b=plan.d*.51*j
        this.patch(x+(b*s+a*c)*scale,z+(b*c-a*s)*scale,theta+Math.PI*.5*d,1.71,4.65,1,scale)
      }
    }
    this.patch(x+2.2*s*scale,z+2.2*c*scale,theta,4.7,6.6,0,scale)
  }
  light(x,z,w=4.52){
    this.patch(x,z,0,w,w,0)
  }
  finish(parent){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geo.setAttribute('shape',new T.Float32BufferAttribute(this.kind,1))
    geo.setIndex(this.index)
    const gain={value:0}
    const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
      uniforms:{gain},vertexShader:`
        attribute float shape;
        varying vec4 coord;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          coord=vec4(uv,shape,-p.z);
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying vec4 coord;
        uniform float gain;
        void main(){
          float x=abs(coord.x),y=coord.y;
          float mask;
          if(coord.z>.5){
            float border=.348+.574*y;
            float spread=.095+.23*y;
            float pane=(1.-smoothstep(border-spread,border+spread,x))*
              (.28+.72*smoothstep(.0,.049+.135*y,x));
            float transom=.38+.62*smoothstep(.0,.12,abs(y-.368));
            float falloff=(1.-smoothstep(.1,1.,y))*smoothstep(.0,.19,y);
            mask=(.145+.61*pane*transom)*falloff*(1.-smoothstep(.68,1.,x));
          }else{
            float d=length(vec2(x,y*2.-1.));
            mask=.46*exp(-d*d*3.79)*(1.-smoothstep(.72,1.,d));
          }
          vec3 warm=mix(vec3(.99,.49,.12),vec3(1.,.285,.041),smoothstep(.08,.83,x));
          float fade=1.-smoothstep(60.,97.,coord.w);
          gl_FragColor=vec4(warm,gain*mask*fade);
          #include <colorspace_fragment>
        }`
    })
    const object=new T.Mesh(geo,mat)
    parent.add(object)
    return (night,active=true)=>{
      object.visible=active
      gain.value=.13+.91*ramp(night,0,.94)
    }
  }
}

// Only the nearest practical lights need to illuminate moving surfaces.
// Interpolate positions and fade rapidly at their short physical range.
export function lantern(world,anchors){
  const light=new T.PointLight(0xff913c,0,8.2,1.7)
  world.add(light)
  return (x,y,z,night)=>{
    let best=100,anchor=null
    for(const a of anchors){
      const d=(x-a.x)**2+(z-a.z)**2+(y-a.y)**2
      if(d<best){best=d;anchor=a}
    }
    if(anchor)light.position.copy(anchor)
    light.intensity=(2.8+17*night)*(1-ramp(best,18,58))
  }
}
