import * as T from 'three'
import {salute} from './finale.mjs'
import {Toss,arrivalAt} from './letter.mjs'
import {Rime} from './spray.mjs'
import {Draft} from './spindrift.mjs'
import {PaperWing} from './airfoil.mjs'
import {C,v,TAU,group,box,mesh,bake,rod,patch,oval,pipe,light,palette as p} from './craft.mjs'
import {ground,stops,station,gap} from './valley.mjs'
import {envelope} from './courier.mjs'
import {cloud} from './flurry.mjs'
import {random,clamp,lerp,ramp} from './route.mjs'

const ivory=C(0xfff7d7),glow=C(0xffc138),warm=C(0xf66229),mint=C(0x57fed9),white=C(0xffffff),haze=C(0xe4f6ff)
function fan(parent,sign,gold=false){
  const wing=group(parent)
  const s=sign
  const panel=(a,b,c,color)=>patch(wing,color,[a,b,c,a,b,c],[0,1,2,5,4,3])
  const nose=[.11*s,0,-1.37],tip=[3.27*s,.68,1.25],fold=[1.06*s,.112,.919]
  const heel=[.12*s,.49,1.44]
  panel(nose,tip,fold,gold?0xffc447:0xfff8e3)
  panel(nose,fold,heel,gold?0xffed9f:0xd4e3ea)
  panel(nose,heel,[.14*s,-.14,1.23],p.milk)
  panel(nose,tip,[2.74*s,.631,1.179],p.red)
  panel([1.73*s,.373,.14],[3.01*s,.632,1.226],[2.66*s,.563,1.181],0xf6452a)
  if(gold){
    const ray=[1.06*s,.155,.9]
    for(let z=0;z<5;z++){
      const u=.13+.2*z
      const peak=[lerp(3.25,.12,u)*s,lerp(.68,.49,u),lerp(1.25,1.44,u)]
      const edge=[peak[0]-.41*s,peak[1]-.04,peak[2]+.58-.068*z]
      panel(ray,peak,edge,z%2?0xfff6ce:0xe68b20)
      rod(wing,0xffefb5,peak,edge,.019,.011)
      oval(wing,0xfffbd5,...edge,.055,.049,.055,'light')
    }
  }
  rod(wing,gold?0xffd961:0xcb593b,nose,tip,.022,.039)
  rod(wing,p.berry,fold,heel,.022,.026)
  oval(wing,0xffa13d,3.27*s,.68,1.25,.094,.09,.089,'light')
  bake(wing)
  light(wing,3.27*s,.68,1.25,1.21,0xffbb42,.63)
  return wing
}
function pathInk(world,cap,live){
  const n=cap*2
  const xyz=new T.Float32BufferAttribute(new Float32Array(3*n),3)
  const uv=new T.Float32BufferAttribute(new Float32Array(2*n),2)
  const index=[]
  const g=new T.BufferGeometry()
  g.setAttribute('position',xyz);g.setAttribute('uv',uv)
  for(let i=0;i<cap-1;i++)index.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
  g.setIndex(index)
  const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-5,
    uniforms:{time:{value:0},live:{value:live?1:0}},
    vertexShader:`varying vec2 thread;varying float range;
    void main(){thread=uv;vec4 q=modelViewMatrix*vec4(position,1.);range=-q.z;gl_Position=projectionMatrix*q;}`,
    fragmentShader:`varying vec2 thread;varying float range;uniform float time,live;
    void main(){
      float d=abs(thread.y), stripe=1.-smoothstep(.44,.53,d);
      float moving=fract((thread.x-time*8.5)*.103);
      float gold=smoothstep(.92,.988,moving)*(1.-smoothstep(.989,1.,moving));
      float cord=thread.x*33.+thread.y*5.;
      float detail=1.-smoothstep(.8,3.5,fwidth(cord));
      float fibres=sin(cord)*.041+cos(2.*cord)*.057;
      vec3 c=mix(vec3(.88,.034,.018),vec3(.48,.012,.041),live);
      c*=1.+detail*fibres+.25*thread.y;
      float stitch=smoothstep(.19,.27,d)*(1.-smoothstep(.27,.36,d))*step(.38,fract(thread.x*3.6));
      float brass=.76*gold+.36*smoothstep(.38,.53,d)+stitch*.74*detail;
      c=mix(c,vec3(1.27,.73,.21),clamp(brass,0.,1.));
      float halo=1.-smoothstep(.42,1.,d);
      gl_FragColor=vec4(c,(.8*stripe+.16*halo)*(1.-smoothstep(74.,248.,range)));
      #include <colorspace_fragment>
    }`})
  const ribbon=new T.Mesh(g,mat);world.add(ribbon);ribbon.frustumCulled=false;ribbon.renderOrder=1
  const width=live?.184:.638
  // The saved route uses sparse samples. Keep a separate moving end
  // under the runners without mutating the path used for crossings.
  const set=(points,end=null,partial=false)=>{
    const tail=end&&points.length&&gap(points.at(-1),end)>.018
    const count=points.length+Number(!!tail)
    const first=partial?Math.max(0,points.length-1):0
    let n=first,prev=points[first-1],d=first?uv.getX(2*first-2):0
    for(let i=first;i<count&&n<cap;i++){
      const a=points[i]||end,b=points[i+1]||(tail?end:a),c=points[Math.max(0,i-1)]
      const direct=Math.atan2(b.x-c.x,c.z-b.z)
      let dx=width*Math.cos(direct),dz=width*Math.sin(direct)
      if(prev)d+=gap(a,prev)
      for(let j=0;j<2;j++){
        const z=a.z+dz*(2*j-1),x=a.x+dx*(2*j-1)
        xyz.setXYZ(n*2+j,x,((a===end?null:a.y)??ground(x,z))+.108,z)
        uv.setXY(n*2+j,d,j*2-1)
      }
      n++
      prev=a
    }
    xyz.needsUpdate=uv.needsUpdate=true
    g.setDrawRange(0,Math.max(0,n-1)*6)
  }
  set([])
  return {ribbon,set,tick(t){mat.uniforms.time.value=t}}
}
export function threads(world,rider){
  const old=Array.from({length:7},()=>pathInk(world,676,false))
  const current=pathInk(world,676,true)
  let prev=-1,num=-1,lastRider
  const sails=[false,true].map(gold=>[new PaperWing(rider.pivot,-1,gold),new PaperWing(rider.pivot,1,gold)])
  const tips=[v(0,0,0),v(0,0,0)]
  const planes=old.map(()=>{
    const root=group(world)
    const sides=[fan(root,-1),fan(root,1)]
    root.scale.setScalar(.39)
    return {root,sides}
  })
  return (a,t,reduce)=>{
    const dirty=prev!==a.revision||lastRider!==a
    lastRider=a
    if(dirty){
      for(let i=0;i<old.length;i++)old[i].set(a.legs[i]?.path||[])
      prev=a.revision
    }
    current.set(a.ink,a,num===a.ink.length&&!dirty&&a.ink===current.samples)
    current.samples=a.ink;num=a.ink.length
    current.tick(reduce?0:t)
    for(let [j,q] of old.entries()){
      q.tick(reduce?0:t)
      const g=planes[j].root
      const path=a.legs[j]?.path
      g.visible=!!path&&!reduce
      if(!g.visible)continue
      const f=(t*6.3+j*11)%(path.length-1),k=Math.floor(f)
      const u=path[k],w=path[k+1]
      const x=lerp(u.x,w.x,f-k),z=lerp(u.z,w.z,f-k)
      g.visible=(x-a.x)**2+(z-a.z)**2<115**2
      if(g.visible){
        g.position.set(x,ground(x,z)+3.64+.41*Math.sin(3.7*t+j),z)
        g.rotation.y=-Math.atan2(w.x-u.x,u.z-w.z)
        g.rotation.z=.26*Math.cos(t*2.26+j)
      }
    }
    const gild=a.gilded?1:0
    for(const g of sails[1-gild])g.root.visible=false
    for(const [i,g] of sails[gild].entries())g.pose(a,t,reduce,tips[i])
    if(a.fold>.22)a.tips=tips
  }
}
function confetti(colors,paint,src,age,scale){
  for(let i=0;i<48;i++){
    const phi=i*2.409,angle=Math.sin(i*.94)*.72
    const range=scale*(.62+.36*Math.sin(phi*1.33))*age
    paint.put(src.x+range*Math.sin(phi),
      src.y+age*scale*(.54+.39*Math.cos(angle*5))-.5*9.81*age*age,
      src.z+range*Math.cos(phi),
      .105+.036*scale,colors[i%colors.length],clamp(1-age*.69,0,1),2,i+age*8)
  }
}
export class ValleyFX{
  constructor(world){
    this.paint=cloud(world)
    this.draft=new Draft(world);this.rime=new Rime()
    const rng=random(18723)
    this.flakes=Array.from({length:343},()=>[rng()*61,rng()*42,rng()*61,rng(),rng()*TAU])
    this.bursts=[]
    this.post=group(world);envelope(this.post,0,0,0,1.27);bake(this.post)
    this.post.visible=false;this.pending=null
    this.jolt=0
  }
  cue(e,a,t,reduce){
    this.rime.hit(e,a,reduce)
    if(e.kind==='return'){this.draft.clear();this.pending=null;this.bursts=[];this.jolt=0}
    if(e.kind==='deliver'){
      this.pending=new Toss(a,stops[e.place],t)
    }
    if(e.kind==='find'||e.kind==='knot'||e.kind==='vent'||e.kind==='soar'){
      if(!reduce)this.bursts.push({x:a.x,z:a.z,y:a.y+.46,start:t,size:e.kind==='find'?5.44:3.11})
    }
    if(e.kind==='impact')this.jolt=reduce?0:.019+.043*(e.force??1)
  }
  draw(a,t,dt,reduce,pixelHeight){
    const paint=this.paint
    this.jolt*=Math.exp(-9*dt)
    this.draft.draw(a,t,dt,reduce,paint)
    this.rime.render(paint,a,dt,reduce,!a.rewind&&a.phase!=='festival')
    if(!reduce){
      for(let [x,y,z,r,b] of this.flakes){
        let X=x+this.draft.airX*(.58+.38*r)+.81*Math.cos(b+.83*t)
        let Z=z+this.draft.airZ*(.61+.31*r)+.68*Math.cos(b+.53*t),span=61
        X+=span*Math.round((a.x-X)/span);Z+=span*Math.round((a.z-Z)/span)
        let Y=y-t*(.86+r)+.46*Math.sin(.97*t+b)
        Y+=42*Math.round((a.y+7-Y)/42)
        paint.put(X,Y,Z,.049+.144*r,white,.62+.16*r,0)
      }
      this.bursts=this.bursts.filter(q=>t-q.start<1.44)
      for(const b of this.bursts)confetti([glow,mint,warm,ivory],paint,b,t-b.start,b.size)
      const final=a.phase==='festival'||a.phase==='rest'
      if(final||!a.course&&a.completed&&a.z>132)salute(paint,final?a.ending:t,a.breeze,final)
    }
    this.post.visible=false
    if(this.pending){
      const q=this.pending
      if(t-q.at>=arrivalAt){
        if(!reduce)this.bursts.push({x:q.slot.x,y:q.slot.y+.43,z:q.slot.z,start:t,size:5.02})
        this.pending=null
      }else q.place(this.post,a,t,reduce,paint,glow,ivory)
    }
    paint.end(pixelHeight)
  }
}
