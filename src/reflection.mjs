import * as T from 'three'
import {lake} from './valley.mjs'
import {freeze} from './ice.mjs'
import {ramp,clamp} from './route.mjs'

// Mirror the eye in the top of the lake, keeping the right vector. Reading
// the actual reflected view lets the moving train and the glider skim the
// ice. Fade out before the distant bank, or on the lightweight preset.
const level=.044
const horizontal=new T.Plane(new T.Vector3(0,1,0),-level)
export function reflectPose(mirror,camera,aim,plane=horizontal){
  mirror.position.copy(camera.position).addScaledVector(plane.normal,-2*plane.distanceToPoint(camera.position))
  mirror.projectionMatrix.copy(camera.projectionMatrix)
  mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion)
  mirror.up.reflect(plane.normal).negate()
  aim.set(0,0,-1).applyQuaternion(camera.quaternion)
  aim.reflect(plane.normal)
  mirror.lookAt(aim.add(mirror.position))
  mirror.updateMatrixWorld()
}

// The trial hill curves and banks. Pick its tangent nearest the eye,
// recomputing the slope in world coordinates as the centreline turns.
export function glacierPlane(route,camera,plane,point){
  const s=-camera.position.z
  const x=clamp(camera.position.x-route.center(s),-7,7)
  const m=route.center(s)+x
  const gradX=(route.height(s,x+1)-route.height(s,x-1))*.5
  const gradZ=(route.height(s-1,m-route.center(s-1))-route.height(s+1,m-route.center(s+1)))*.5
  plane.normal.set(-gradX,1,-gradZ).normalize()
  return plane.setFromNormalAndCoplanarPoint(plane.normal,point.set(m,route.height(s,x)+.062,-s))
}
export function polish(ice,route=null){
  const tangent=new T.Plane(),point=new T.Vector3()
  const target=new T.WebGLRenderTarget(640,360,{depthBuffer:true,stencilBuffer:false})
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
    freeze(shader,mat,!route)
  }
  ice.onBeforeRender=(renderer,scene,camera)=>{
    if(camera.userData.mirror)return
    const p=camera.position
    const plane=route?glacierPlane(route,camera,tangent,point):horizontal
    gain.value=0
    if(renderer.shadowMap.enabled&&plane.distanceToPoint(p)>.02){
      if(route){
        for(const {s,end} of route.fields){
          gain.value=Math.max(gain.value,1-ramp(Math.max(s+p.z,-p.z-end,0),11,38))
        }
      }else gain.value=1-ramp(lake(p.x,p.z),2.86,3.65)
    }
    if(gain.value<=0)return
    reflectPose(mirror,camera,aim,plane)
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
