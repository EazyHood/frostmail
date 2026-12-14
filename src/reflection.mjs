import * as T from 'three'
import {lake} from './valley.mjs'
import {ramp} from './route.mjs'

// Mirror the eye in the top of the lake, keeping the right vector. Reading
// the actual reflected view lets the moving train and the glider skim the
// ice. Fade out before the distant bank, or on the lightweight preset.
const level=.044
export function reflectPose(mirror,camera,aim){
  mirror.position.copy(camera.position)
  mirror.position.y=2*level-camera.position.y
  mirror.projectionMatrix.copy(camera.projectionMatrix)
  mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion)
  mirror.up.x*=-1;mirror.up.z*=-1
  aim.set(0,0,-1).applyQuaternion(camera.quaternion)
  aim.y*=-1
  mirror.lookAt(aim.add(mirror.position))
  mirror.updateMatrixWorld()
}

export function polish(ice){
  const target=new T.WebGLRenderTarget(480,300,{depthBuffer:true,stencilBuffer:false})
  target.texture.name='Skating lake'
  const mirror=new T.PerspectiveCamera(),aim=new T.Vector3()
  mirror.userData.mirror=true
  const reflected=new T.Matrix4(),gain={value:0}
  const mat=ice.material
  mat.addEventListener('dispose',()=>target.dispose())
  mat.onBeforeCompile=shader=>{
    shader.uniforms.lookingGlass={value:target.texture}
    shader.uniforms.reflectionView={value:reflected}
    shader.uniforms.mirrorGain=gain
    shader.vertexShader=`uniform mat4 reflectionView;
      varying vec4 mirrorPos;
      varying vec3 lakePos;
      `+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec4 lakeWorld = modelMatrix * vec4(transformed,1.);
        mirrorPos=reflectionView*lakeWorld;
        lakePos=lakeWorld.xyz;`)
    shader.fragmentShader=`uniform sampler2D lookingGlass;
      uniform float mirrorGain;
      varying vec4 mirrorPos;
      varying vec3 lakePos;
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eye=normalize(cameraPosition-lakePos);
        float rim=pow(1.-clamp(eye.y,0.,1.),3.);
        float surface=sin(lakePos.x*4.8+lakePos.z*5.77)*sin(lakePos.x*1.9-lakePos.z*.42);
        float frost=texture2D(map,vMapUv).r;
        vec2 coords=.5+.5*mirrorPos.xy/max(mirrorPos.w,.01);
        vec2 offset=vec2(.0008,.0014)*surface;
        vec3 reflection=texture2D(lookingGlass,coords+offset).rgb;
        float strength=mirrorGain*(.29+.47*rim)*(1.-.65*smoothstep(.41,.87,frost));
        outgoingLight=mix(outgoingLight,reflection*vec3(.79,.94,1.)+vec3(.016,.044,.072),strength);
        diffuseColor.a=.53+.23*rim*mirrorGain;
        #include <opaque_fragment>`)
  }
  ice.onBeforeRender=(renderer,scene,camera)=>{
    if(camera.userData.mirror)return
    const p=camera.position
    gain.value=renderer.shadowMap.enabled&&p.y>level ? 1-ramp(lake(p.x,p.z),1.04,1.6):0
    if(gain.value<=0)return
    reflectPose(mirror,camera,aim)
    reflected.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    const original=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate
    const horizon=scene.userData.horizon
    try{
      ice.visible=false
      if(horizon)horizon.position.copy(mirror.position)
      renderer.shadowMap.autoUpdate=false
      renderer.setRenderTarget(target)
      renderer.render(scene,mirror)
    }finally{
      renderer.setRenderTarget(original)
      renderer.shadowMap.autoUpdate=shadows
      if(horizon){horizon.position.copy(p);horizon.updateMatrixWorld(true)}
      ice.visible=true
    }
  }
}
