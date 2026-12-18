// Six creases unfold like a concertina. Vertices on either side of a crease
// refer to the same moving hinge. No full-size plane scales out of the coat.
// Everything, including the lights and vapour trails, uses the same spar.
import * as T from 'three'
import {group,oval,light,v,C,TAU} from './craft.mjs'
import {clamp,lerp,ramp} from './route.mjs'

const span=[0,.46,.92,1.49,2.06,2.7,3.34]
const leading=[-.802,-.754,-.711,-.353,.044,.521,1.04]
const trailing=[.66,1.134,.995,1.282,1.122,1.462,1.136]
const set=[0,.063,.114,.18,.288,.415]
const count=span.length-1
export function frame(){
  return Array.from({length:count+1},()=>v())
}
export function hinges(joints,a,t,s,reduced){
  const load=ramp(a.pressure,3,27)
  const shear=clamp(s*((a.crosswind||0)-(a.side||0))/12,-1,1)
  const climb=clamp(a.vy/10,-1,1)
  const brake=a.braking||0
  const flex=reduced?0:clamp(.085*load+.125*shear+.12*climb-.17*brake,-.33,.31)
  const bank=reduced?0:.24*a.wingBank*s
  joints[0].set(0,0,0)
  for(let i=0;i<count;i++){
    const reach=(i+1)/count
    // The small inner folds lift before the longer tip creases. At the
    // end of the stroke a damped travelling wave catches up to the tip.
    const u=ramp(a.fold,.03+.37*reach,.63+.35*reach)
    const fold=(i%2?-1:1)*1.484
    const flutter=reduced?0:Math.sin(t*10.75-4.7*reach+s*.89)*load*.056*reach*reach
    const pulse=reduced?0:Math.sin(u*TAU*1.23)*Math.sin(u*Math.PI)*.15
    const theta=lerp(fold,set[i]+bank+.092+flex*reach+flutter,u)+pulse
    const w=span[i+1]-span[i]
    const j=joints[i]
    joints[i+1].set(j.x+s*w*Math.cos(theta),j.y+w*Math.sin(theta),0)
  }
  return joints[count]
}

function cut(s,gold){
  const points=[],color=[]
  const face=(a,b,c,dye)=>{
    // Front of each triangle is the top of the sheet.
    const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    if(cross*s>0)points.push(a,c,b)
    else points.push(a,b,c)
    for(let i=0;i<3;i++)color.push(...C(dye).toArray())
  }
  const quad=(a,b,c,d,tint)=>{
    face(a,b,c,tint);face(a,c,d,tint)
  }
  for(let i=0;i<count;i++){
    // A section lives in span coordinates (crease number, chord, loft).
    // Only the six hinge angles change. The paper grain and print keep
    // their exact rest dimensions through the whole deployment.
    function pos(x,y,h=0){
      const lo=lerp(leading[i],leading[i+1],x)
      const hi=lerp(trailing[i],trailing[i+1],x)
      const z=lerp(lo,hi,y)
      return [i+x,z,h]
    }
    const p00=pos(0,0),p10=pos(1,0),p11=pos(1,1),p01=pos(0,1)
    const apex=pos(.52,.427,(i%2?.049:.075)*(i===5?.6:1))
    const sun=gold?0xffd369:0xfff3d7
    const bone=gold?0xfdbc46:0xfbe7c5
    const cool=gold?0xe39b35:0xaec9cf
    face(p00,p10,apex,sun)
    face(p10,p11,apex,i%2?cool:bone)
    face(p11,p01,apex,i%2?bone:sun)
    face(p01,p00,apex,i%2?sun:cool)
    // Crimson end panels, a folded brass edge and indigo air-mail slashes.
    const red=gold?0xd76221:0xc93122,blue=gold?0xfff7c1:0x0c536c
    const band=i===5?.72:i===4?.36:i===0?.149:.109
    const lip=band*.061+.027
    quad(pos(0,0,.009),pos(1,0,.009),pos(1,band,lip),pos(0,band,lip),red)
    quad(pos(0,-.006,.011),pos(1,-.006,.011),pos(1,-.006,-.027),pos(0,-.006,-.027),0x8d3023)
    quad(pos(0,.004,.015),pos(1,.004,.015),pos(1,.033,.031),pos(0,.033,.031),0xffb849)
    if(i===4||i===5){
      for(let j=0;j<2;j++){
        const x=.09+j*.46
        quad(pos(x,.043,.042),pos(x+.135,.043,.042),pos(x+.34,band,.084),pos(x+.19,band,.084),0xffedb9)
      }
    }
    // Vent along the trailing fold. The deep blue reverse shows when
    // the wing is banked high above the camera.
    quad(pos(.024,.99,.004),pos(.975,.99,.004),pos(.955,.9,.03),pos(.049,.9,.03),blue)
    quad(pos(0,1,0),pos(1,1,0),pos(1,.924,-.044),pos(0,.924,-.044),0x744129)
    if(i===1||i===3){
      for(let j=0;j<2;j++){
        const x=.14+.36*j
        quad(pos(x,.781,.045),pos(x+.13,.781,.045),pos(x+.33,.895,.038),pos(x+.2,.895,.038),j?blue:red)
      }
    }
    // A one-sided folded edge, shaded at the valley of each crease.
    const edge=i%2?0xe0a24b:0x895042
    quad(pos(0,0,.007),pos(.025,0,.007),pos(.025,1,.007),pos(0,1,.007),edge)
    if(gold){
      const high=i%2?.32:.184
      face(pos(.02,.918,.045),pos(.98,.918,.045),pos(.64,1+high,.013),0xffb934)
      face(pos(.12,.91,.057),pos(.94,.91,.057),pos(.64,1+high,.024),0xfff4af)
    }
  }
  const geometry=new T.BufferGeometry()
  const xyz=new T.BufferAttribute(new Float32Array(points.length*3),3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',xyz)
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
  const fabric=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,
    specular:gold?0xbe7f28:0x684327,shininess:22,emissive:gold?0x4c2e03:0x150d08})
  const part=new T.Mesh(geometry,fabric)
  part.frustumCulled=false;part.castShadow=true;part.receiveShadow=true
  function pose(joints){
    for(let i=0;i<points.length;i++){
      const [u,z,h]=points[i]
      const j=Math.min(count-1,Math.floor(u)),q=joints[j],r=joints[j+1]
      const x=lerp(q.x,r.x,u-j),y=lerp(q.y,r.y,u-j)
      xyz.setXYZ(i,x,y+h,z)
    }
    xyz.needsUpdate=true
    geometry.computeVertexNormals()
  }
  return {part,pose}
}

export class PaperWing{
  constructor(parent,s,gold,lamplight=true){
    this.side=s
    this.joints=frame()
    this.root=group(parent,s*.527,.565,.027)
    this.root.visible=false
    this.sheet=cut(s,gold)
    this.root.add(this.sheet.part)
    this.lamp=group(this.root)
    oval(this.lamp,0x81402a,0,0,0,.091,.057,.117)
    oval(this.lamp,gold?0xfff8bf:s===1?0x7affea:0xff7144,s*.045,.012,0,.076,.05,.081,'light')
    if(lamplight)this.glow=light(this.lamp,s*.035,.012,0,1.14,gold?0xffc348:s===1?0x85ffed:0xff653b,.57)
  }
  pose(a,t,reduced,tip){
    const g=this.root
    g.visible=a.fold>.034
    if(!g.visible)return
    const end=hinges(this.joints,a,t,this.side,reduced)
    this.sheet.pose(this.joints)
    const free=ramp(a.fold,.015,.41)
    const gust=clamp((a.crosswind||0)*.005,-.07,.07)
    g.rotation.set(-.029+.12*a.braking-.09*a.trim,-this.side*.16*(1-free)-gust,0,'YXZ')
    g.scale.set(1,.24+.76*free,.12+.88*free)
    this.lamp.position.set(end.x,end.y,1.069)
    if(this.glow)this.glow.material.opacity=.65*free
    g.localToWorld(tip.copy(this.lamp.position))
  }
}
