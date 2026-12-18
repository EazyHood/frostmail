import * as T from 'three'
import {group,box,rod,bake} from './craft.mjs'

// The uphill wall is behind the camera. It appears in the polished
// goggles, but has to be out of the way for the wide shot on a phone.
function clerestory(scene){
  const wall=group(scene,0,0,5.98)
  box(wall,0x452a29,0,4.674,.041,17,11,.097)
  box(wall,0x3a2424,0,8.112,-5.03,15,.295,16)
  for(const s of [-1,1]){
    const p=group(wall,s*2.356,2.576,0)
    box(p,0xc2843d,0,0,-.154,3.74,3.49,.215)
    box(p,0x724531,0,0,-.199,3.4,3.34,.174)
    for(let row=-1;row<3;row++)for(let col=-1;col<2;col++){
      const x=col*1.049,y=row*.716-.358
      box(p,[0xf3ac72,0xffecc2,0xb9dffc,0x517bb4][row+1],x,y,-.296,.972,.643,.046,0,'light')
    }
    for(let j=0;j<4;j++){
      const y=.566+j*.998
      rod(wall,0xc4722d,[s*5.456,y,-.51],[s*.216,y,-.51],.027)
    }
    const beam=group(wall,s*4.586,3.06,-.687)
    box(beam,0xa3532e,0,0,0,.362,6.94,.391)
    for(const y of [.07,.47,2.463])box(beam,0xffb553,0,y,.014,.402,.11,.45,0,'light')
    rod(wall,0x724532,[s*3.946,6.23,-1],[s*5.231,4.31,-1],.167)
    rod(wall,0xffb068,[s*4.49,5.028,-.938],[s*.075,5.028,-.938],.039,.039,8,'light')
  }
  return bake(wall,false)
}

// One probe at the rider's eye. Only the reflection vector changes on a
// turn. The six sides are captured once, never on the animation path.
export function shopGlass(scene,rider,renderer){
  const mirror=rider.head.children.find(m=>m.userData.finish==='shield')?.material
  if(!mirror)return null
  const target=new T.WebGLCubeRenderTarget(renderer.shadowMap.enabled?256:128,{
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter
  })
  const probe=new T.CubeCamera(.057,113,target)
  probe.position.set(0,1.443,0)
  const extra=clerestory(scene)
  rider.root.visible=false
  const cast=renderer.shadowMap.autoUpdate
  try{
    renderer.shadowMap.autoUpdate=false
    probe.update(renderer,scene)
  }finally{
    renderer.shadowMap.autoUpdate=cast
    rider.root.visible=true
    scene.remove(extra)
    extra.children.forEach(o=>o.geometry.dispose())
  }
  mirror.uniforms.workLight={value:target.texture}
  mirror.fragmentShader=`
    varying vec3 eye,N;
    uniform samplerCube workLight;
    void main(){
      vec3 V=normalize(eye);
      vec3 normal=normalize(N);
      vec3 R=reflect(-V,normal)*mat3(viewMatrix);
      float h=R.y;
      vec3 view=textureCube(workLight,R,1.04).rgb;
      float edge=clamp(1.-abs(dot(V,normal)),0.,1.);
      float blue=smoothstep(-.82,.99,h);
      vec3 tint=mix(vec3(.012,.04,.086),vec3(.054,.019,.078),blue);
      float glare=smoothstep(.95,.991,cos(R.x*6.6-h*4.6+.23))*smoothstep(.014,.72,h);
      vec3 reflection=vec3(.664,.631,.745)*view;
      vec3 light=tint+reflection+glare*vec3(.289,.298,.39);
      light+=vec3(.48,.239,.087)*pow(edge,3.6);
      gl_FragColor=vec4(light,1.);
      #include <colorspace_fragment>
    }`
  mirror.needsUpdate=true
  return target
}
