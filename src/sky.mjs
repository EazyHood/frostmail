import * as T from 'three'
import {C,v,group} from './craft.mjs'
import {heavens,range} from './horizon.mjs'
export const palettes=[
  {low:0xffc787,mid:0xfa835e,high:0x326bb3,zen:0x264b95,mist:0xffd1af,base:0xb17d91,cap:0xffebd5,shade:0x6e6e95,
   disk:0xfffcd7,ambient:0xd5e6ff,ground:0xb7c8eb,key:0xffc68c,fog:0xc1aabe,snow:0xf1eff5,keyPower:2.96,skyPower:1.13},
  {low:0xffb676,mid:0xe98582,high:0x375692,zen:0x182d6f,mist:0xefb0a1,base:0x785d83,cap:0xdfc7d3,shade:0x4a4976,
   disk:0xffebbd,ambient:0xacc9ff,ground:0x928cc9,key:0xffb687,fog:0xacabc9,snow:0xbcd9ff,keyPower:1.97,skyPower:1.18},
  {low:0x5cb1bf,mid:0x235b81,high:0x102456,zen:0x0c1236,mist:0x7db7c3,base:0x265175,cap:0xbbeff1,shade:0x213361,
   disk:0xe0fff5,ambient:0x718dd1,ground:0x4c62b2,key:0x99d2fd,fog:0x314572,snow:0xb0d6ff,keyPower:1.04,skyPower:1.02}
]
const vertex=`
varying vec3 viewDir;
void main(){
 viewDir=position;
 vec4 pos=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_Position=pos.xyww;
}
`
// The daylight rig follows in the two axes of its own view. Quantising
// the light-space origin keeps a subpixel turn from making tree shadows
// swim across the snow. Its normal distance is left continuous.
export function shadowRig(sun,axis,bias=v()){
  const right=v().crossVectors(v(0,1,0),axis).normalize()
  const up=v().crossVectors(axis,right).normalize()
  const {left,right:x,top,bottom}=sun.shadow.camera
  const sx=(x-left)/sun.shadow.mapSize.x,sy=(top-bottom)/sun.shadow.mapSize.y
  return pos=>{
    const centre=sun.target.position.copy(pos).add(bias)
    const h=centre.dot(right),k=centre.dot(up)
    centre.addScaledVector(right,Math.round(h/sx)*sx-h)
    centre.addScaledVector(up,Math.round(k/sy)*sy-k)
    sun.position.copy(centre).add(axis)
  }
}
export function skyline(world,level,valley=false){
  const p=palettes[level],bg=group(world),u={}
  for(const k of ['low','mid','high','zen','disk'])u[k]={value:C(p[k])}
  u.sun={value:!valley&&level===0?v(.417,.218,-1).normalize():v(.30,.265,-1).normalize()}
  u.clock={value:0};u.night={value:[0,.53,1][level]}
  const sky=new T.Mesh(new T.SphereGeometry(610,48,20),new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader:heavens,uniforms:u,depthWrite:false,depthTest:false,side:T.BackSide,fog:false
  }))
  sky.frustumCulled=false;sky.renderOrder=-30
  bg.add(sky)
  world.userData.horizon=bg
  world.userData.sky=u
  const chains=[0,1,2].map(i=>range(u,level,i))
  chains.forEach((g,i)=>{bg.add(g);g.renderOrder=-28+i})
  world.background=C(p.low)
  world.fog=new T.FogExp2(p.fog,level===2?.0072:.0067)
  const hemi=new T.HemisphereLight(p.ambient,p.ground,p.skyPower)
  const sun=new T.DirectionalLight(p.key,p.keyPower)
  const rim=new T.DirectionalLight(level!==2?0x9adfff:0x6aa4f3,level===2?.49:.59)
  rim.position.set(-30,18,35)
  if(!valley&&level===0){
    // Warm bounce off the rising floor of Juniper Pass.
    rim.position.set(9,19,38)
    rim.color.set(0xffd6a3)
    rim.intensity=.934
  }
  world.add(hemi,sun,sun.target,rim)
  sun.castShadow=true
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.bias=-.00038;sun.shadow.normalBias=.028
  Object.assign(sun.shadow.camera,{near:1.,far:122,left:-30,right:30,bottom:-29,top:29})
  sun.shadow.camera.updateProjectionMatrix()
  const follow=valley?shadowRig(sun,v(25,38,-49)):shadowRig(sun,v(28,39,-43),v(0,-1,-9))
  return {sky,sun,hemi,p,rim,chains,update(cam,pos,t){
    u.clock.value=t;bg.position.copy(cam.position)
    chains.forEach((g,i)=>{
      // Parallax comes from camera displacement, with a smaller baseline
      // for the far peaks. The horizon never rotates with the rider.
      const shift=[.009,.028,.046][i]
      g.position.set(-cam.position.x*shift,-cam.position.y*shift,-cam.position.z*shift)
    })
    follow(pos)
  }}
}
