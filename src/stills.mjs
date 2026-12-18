import * as T from 'three'
import {hull,liftHeight} from './float.mjs'
import {ground,railY} from './valley.mjs'
import {clamp} from './route.mjs'

const rad=Math.PI/180
// Distance (m), orbit and elevation (degrees), angle of view, aperture.
// All modes use the same order, measured relative to the steering frame.
const views=[
  [7,17,17,48,0],
  [7.25,72,8,34,27],
  [5.21,146,6,33,65],
  [24,-33,48,55,0]
]
export function preset(index,air=0){
  const [distance,orbit,lift,fov,blur]=views[index]
  return {distance,orbit,lift:index===2&&air>1?0:lift,fov,blur,zoom:100,roll:0}
}
export function groundUnder(a,x,z){
  if(a.world)return ground(x,z)
  const r=a.route,s=-z
  return r.height(s,x-r.center(s))
}
function sightline(a,at,eye){
  // A lens that grazes a slope or a rooftop can be metres above the
  // ground at its endpoint. Check the sightline as well as the eye.
  const dx=eye.x-at.x,dz=eye.z-at.z
  const distance=Math.hypot(dx,dz)
  let height=eye.y
  for(let j=1;j<=12;j++){
    const w=j/12
    const land=groundUnder(a,at.x+dx*w,at.z+dz*w)
    height=Math.max(height,at.y+(land+.31-at.y)/w)
  }
  if(!a.world||distance<.12)return height
  for(const b of a.world.local(at.x,at.z,distance+11)){
    const u=b.x-at.x,v=b.z-at.z
    const reach=(u*dx+v*dz)/distance
    const along=clamp(reach,.25,distance)
    const balloon=b.kind==='balloon'
    const bay=balloon?ground(b.x,b.z):0
    const level=at.y+(eye.y-at.y)*along/distance
    const radius=b.kind==='bridge'?4:b.kind==='pine'?b.r+.28:balloon?hull(a,bay,level-1.25,level+1.25):b.r
    if(!radius)continue
    if(Math.hypot(u-dx*along/distance,v-dz*along/distance)>radius)continue
    const nearer=clamp(reach-radius*.6,1.2,distance)
    const top=b.kind==='bridge'?railY(b.x)+1:balloon?bay+liftHeight(a)+25.81:
      ground(b.x,b.z)+(b.height||(b.kind==='pine'?6.7*(b.size||1):b.kind==='rock'?1.6:8.6))
    if(top>at.y-.3)height=Math.max(height,at.y+(top+.25-at.y)*distance/nearer)
  }
  return Math.min(Math.max(eye.y,at.y+distance*4.8),height)
}
// Constrain the boom against real geometry, including moving cabins.
// Test from the subject towards the lens. Starting at the lens would
// miss a roof if the chosen position were already inside the masonry.
function retract(scene,a,centre,eye){
  if(!scene||a.world)return
  const meshes=[]
  const length=eye.distanceTo(centre)
  for(const roof of scene.children){
    const span=roof.userData.span
    if(!span||!roof.visible||a.s+length<span[0]||a.s-length>span[1])continue
    roof.updateWorldMatrix(true,true)
    roof.traverseVisible(part=>{
      if(part.isMesh&&!part.material.transparent&&part.material.visible)meshes.push(part)
    })
  }
  if(!meshes.length)return
  const forward=eye.clone().sub(centre).normalize()
  const right=new T.Vector3().crossVectors(forward,lensUp).normalize()
  const up=right.clone().cross(forward)
  const cast=new T.Raycaster(),point=new T.Vector3()
  let distance=length
  // Guard the outside of the glass as well as the middle of the image.
  for(const [x,y] of [[0,0],[.31,.22],[-.31,.22],[.31,-.22],[-.31,-.22]]){
    point.copy(centre).addScaledVector(right,x).addScaledVector(up,y)
    cast.set(point,forward)
    cast.near=.1;cast.far=distance+.17
    const first=cast.intersectObjects(meshes,false)[0]
    if(first)distance=Math.min(distance,first.distance-.46)
  }
  if(distance<length)eye.copy(centre).addScaledVector(forward,Math.max(1.55,distance))
}
const lensUp=new T.Vector3(0,1,0)
export function compose(lens,root,a,frame,scene=null){
  const pos=root.position
  const centre=pos.clone()
  centre.y+=1.11
  const az=frame.orbit*rad-root.rotation.y
  const el=frame.lift*rad
  const span=frame.distance*Math.cos(el)
  const eye=lens.position
  eye.set(centre.x-Math.sin(az)*span,centre.y+frame.distance*Math.sin(el),centre.z+Math.cos(az)*span)
  eye.y=sightline(a,centre,eye)
  retract(scene,a,centre,eye)
  lens.up.set(0,1,0)
  lens.lookAt(centre)
  lens.rotateZ(-rad*frame.roll)
  lens.fov=clamp(frame.fov*100/frame.zoom,14,72)
  lens.updateProjectionMatrix()
  lens.userData.subject=eye.distanceTo(centre)
  lens.userData.aperture=frame.blur/100
  return lens
}

// The courier, snow, fabric and light trails stay at a single instant.
// Compose the real 3D scene with a second camera, never resample a still.
export function expose(world,a,frame,canvas=null,width=1600){
  const base=world.base||world,renderer=base.renderer
  const root=world.rider.root,ghost=world.ghost?.rider?.root||world.ghost?.root
  const prev=ghost?.visible,ratio=renderer.getPixelRatio()
  const size=renderer.getSize(new T.Vector2())
  const height=Math.round(width*9/16)
  const lens=compose(new T.PerspectiveCamera(33,16/9,.071,830),root,a,frame,base.scene)
  const lighting=l=>world.base?world.sun(l,root.position,world.clock,a.night):world.sky.update(l,root.position,world.clock)
  try{
    if(ghost)ghost.visible=false
    if(base.canvas.width!==width||base.canvas.height!==height)renderer.setDrawingBufferSize(width,height,1)
    lighting(lens)
    base.optic.draw(base.scene,lens,a,true,true)
    if(canvas){
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
      canvas.getContext('2d',{alpha:false}).drawImage(base.canvas,0,0)
      return
    }
    const output=base.canvas.toDataURL('image/jpeg',.97)
    if(!output.startsWith('data:image/jpeg;base64,'))throw Error('Capture failed')
    return output
  }finally{
    if(ghost)ghost.visible=prev
    lighting(base.camera)
    if(size.x!==width||size.y!==height||ratio!==1)renderer.setDrawingBufferSize(size.x,size.y,ratio)
  }
}
