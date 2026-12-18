// Small modelling vocabulary shared by the figure, the village and props.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const C=s=>new T.Color(s)
export const TAU=Math.PI*2
export const palette={
  coat:0x167080, navy:0x122e43, night:0x102434, trim:0x70bbb2, ink:0x13364a,
  red:0xe34729, scarf:0xf14024, berry:0x982433, coral:0xff6731, sun:0xffb840, milk:0xfff2d5,
  snow:0xe2f5ff,cloud:0xbee4ed, timber:0x905331,oak:0xc37942,rope:0x513023,rail:0x334459
}
const materials=new Map()
export function mat(color,style='paint'){
  if(color?.isMaterial)return color
  const id=color+':'+style
  if(!materials.has(id)){
    let m
    if(style==='light')m=new T.MeshBasicMaterial({color})
    else if(style==='glass')m=new T.MeshPhongMaterial({color,specular:0xffcf91,shininess:45,emissive:0x3b1910})
    else if(style==='lacquer')m=new T.MeshPhongMaterial({color,shininess:30,specular:0x574a3f})
    else m=new T.MeshLambertMaterial({color,flatShading:style==='flat'})
    materials.set(id,m)
  }
  return materials.get(id)
}
export function add(parent,obj,x=0,y=0,z=0){
  obj.position.set(x,y,z)
  parent?.add(obj)
  return obj
}
export const group=(parent,...p)=>add(parent,new T.Group(),...p)
// Mark roofs and elevated crossings by their extent along a mountain
// route. A paused photo needs only the groups within the camera boom.
export function overhead(parent,from,to,...pos){
  const roof=group(parent,...pos)
  roof.userData.span=[from,to]
  return roof
}
export function mesh(parent,geo,color,x=0,y=0,z=0,type='paint'){
  const a=new T.Mesh(geo,mat(color,type))
  a.castShadow=a.receiveShadow=type!=='light'
  return add(parent,a,x,y,z)
}
const unitBox=new T.BoxGeometry()
const sphere=new T.SphereGeometry(1,20,14)
const pebble=new T.IcosahedronGeometry(1,0)
const rounds=new Map()
export function box(p,c,x,y,z,a,b,d,r=0,style='paint'){
  if(!r){
    const obj=mesh(p,unitBox,c,x,y,z,style)
    obj.scale.set(a,b,d);return obj
  }
  const key=[a,b,d,r].join('/')
  if(!rounds.has(key))rounds.set(key,new RoundedBoxGeometry(a,b,d,1,r))
  return mesh(p,rounds.get(key),c,x,y,z,style)
}
export function oval(p,c,x,y,z,a,b,d,mode='paint'){
  let o=mesh(p,sphere,c,x,y,z,mode)
  o.scale.set(a,b,d);return o
}
export function stone(p,c,x,y,z,a,b,d){
  const o=mesh(p,pebble,c,x,y,z,'flat');o.scale.set(a,b,d);return o
}
export function rod(p,c,a,b,r,r2=r,n=8,style='paint'){
  let start=v(...a),end=v(...b),dir=end.clone().sub(start)
  const length=dir.length(),m=start.lerp(end,.5)
  const obj=mesh(p,new T.CylinderGeometry(r2,r,length,n,1),c,m.x,m.y,m.z,style)
  obj.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize());return obj
}
export function pipe(p,c,pts,r=.02,steps=16,sides=7,style='paint'){
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(k=>v(...k))),steps,r,sides,false),c,0,0,0,style)
}
export function hoop(p,c,x,y,z,r,w,style='paint'){
  return mesh(p,new T.TorusGeometry(r,w,8,32),c,x,y,z,style)
}
export function patch(p,c,pts,indices,style='paint'){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
  g.setIndex(indices);g.computeVertexNormals()
  return mesh(p,g,c,0,0,0,style)
}
export function vertexGeometry(x,n,col,index){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(x,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  if(index)geo.setIndex(index)
  if(n)geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  else geo.computeVertexNormals()
  return geo
}
const matte=new T.MeshLambertMaterial({vertexColors:true})
const bulbs=new T.MeshBasicMaterial({vertexColors:true})
const shine=new T.MeshPhongMaterial({vertexColors:true,specular:0x703d25,shininess:50})
// Merge immutable pieces in local space. This keeps the art's individual
// colours without using one draw per button, roof tile or sled runner.
export function bake(g,cast=true){
  const bins=new Map()
  g.updateWorldMatrix(true,true)
  const inv=g.matrixWorld.clone().invert()
  const temp=v(),tint=C(0)
  g.traverse(o=>{
    if(!o.isMesh)return
    const type=o.material.isMeshBasicMaterial?bulbs:o.material.isMeshPhongMaterial?shine:matte
    if(!bins.has(type))bins.set(type,{xyz:[],n:[],color:[],i:[]})
    const b=bins.get(type),m=inv.clone().multiply(o.matrixWorld)
    const nm=new T.Matrix3().getNormalMatrix(m)
    const a=o.geometry.attributes
    const base=b.xyz.length/3
    for(let i=0;i<a.position.count;i++){
      temp.fromBufferAttribute(a.position,i).applyMatrix4(m)
      b.xyz.push(temp.x,temp.y,temp.z)
      temp.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm)
      b.n.push(temp.x,temp.y,temp.z)
      tint.copy(o.material.color)
      if(a.color){tint.r*=a.color.getX(i);tint.g*=a.color.getY(i);tint.b*=a.color.getZ(i)}
      b.color.push(tint.r,tint.g,tint.b)
    }
    if(o.geometry.index)for(const i of o.geometry.index.array)b.i.push(i+base)
    else for(let i=0;i<a.position.count;i++)b.i.push(i+base)
  })
  g.clear()
  for(const [material,b] of bins){
    const o=mesh(g,vertexGeometry(b.xyz,b.n,b.color,b.i),material)
    o.castShadow=cast&&material!==bulbs;o.receiveShadow=material!==bulbs
  }
  return g
}
export function instances(parent,source,poses,cast=false){
  const created=[]
  for(const part of source.children){
    const m=new T.InstancedMesh(part.geometry,part.material,poses.length)
    m.castShadow=cast&&part.castShadow;m.receiveShadow=part.receiveShadow
    const pose=new T.Object3D()
    let i=0
    for(const [x,y,z,rot=0,s=1,sy=s] of poses){
      pose.position.set(x,y,z);pose.rotation.y=rot;pose.scale.set(s,sy,s)
      pose.updateMatrix();m.setMatrixAt(i++,pose.matrix)
    }
    m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()
    created.push(m);parent.add(m)
  }
  return created
}
export function radial(stops,size=128){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d'),c=size/2
  let grad=ctx.createRadialGradient(c,c,0,c,c,c)
  for(let [t,color] of stops)grad.addColorStop(t,color)
  ctx.fillStyle=grad;ctx.fillRect(0,0,size,size)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  return tex
}
let dot,shadowMap
export function light(parent,x,y,z,r,color=0xffab49,opacity=.55){
  dot??=radial([[0,'#fff'],[.08,'#ffffffb0'],[.24,'#ffffff45'],[.6,'#ffffff0b'],[1,'#ffffff00']])
  let m=new T.SpriteMaterial({map:dot,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity})
  const spr=add(parent,new T.Sprite(m),x,y,z)
  spr.scale.set(r,r,1);return spr
}
export function shadow(parent,w,h,alpha=.32){
  shadowMap??=radial([[0,'#ffffffff'],[.35,'#ffffffdb'],[.78,'#ffffff39'],[1,'#ffffff00']])
  const m=new T.MeshBasicMaterial({map:shadowMap,transparent:true,color:0x233554,opacity:alpha,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
  const s=new T.Mesh(new T.PlaneGeometry(w,h),m)
  s.rotation.x=-Math.PI/2;parent.add(s);return s
}
export function textPlane(parent,text,w,h,y,z,ink='#fff3c9',font='900 italic 74px Parcel',size=512){
  const c=document.createElement('canvas')
  c.width=size;c.height=Math.round(size*h/w)
  const ctx=c.getContext('2d')
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle=ink;ctx.font=font
  ctx.fillText(text,c.width/2,c.height/2,c.width*.94)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  return add(parent,o,0,y,z)
}
