// The post roads are wide. Back lanes pick their way from actual doors
// between the houses and through the gaps in the trees. Keep those two
// scales distinct, especially in raking light and from a pair of wings.
import * as T from 'three'
import {lerp,random} from './route.mjs'
import {routes,ground,houseSite,gap,lake,stops} from './valley.mjs'

const pitch=1.25,side=620,mid=side/2
const cell=x=>Math.round(x/pitch)+mid
const address=(x,z)=>cell(z)*side+cell(x)
const centre=i=>({x:((i%side)-mid)*pitch,z:(Math.floor(i/side)-mid)*pitch})
const interpolate=(a,b,t)=>({x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t)})
const heading=(a,d,v,u=0)=>({x:a.x+v*Math.sin(d)+u*Math.cos(d),z:a.z+v*Math.cos(d)-u*Math.sin(d)})

// A single eight-way distance field for all the villages. The two
// asymmetric passes propagate costs around the backs of the buildings.
function streetMap(book){
  const blocked=-1,open=1000,cost=new Float32Array(side*side).fill(open)
  function disc(x,z,r,c){
    const w=Math.ceil(r/pitch),i=cell(x),j=cell(z)
    for(let v=Math.max(j-w,1);v<=Math.min(j+w,side-2);v++){
      for(let u=Math.max(i-w,1);u<=Math.min(i+w,side-2);u++){
        if(((u-mid)*pitch-x)**2+((v-mid)*pitch-z)**2<r*r)cost[v*side+u]=c
      }
    }
  }
  for(const {a,b} of routes){
    const n=Math.ceil(gap(a,b)/pitch)
    for(let j=0;j<=n;j++)disc(lerp(a.x,b.x,j/n),lerp(a.z,b.z,j/n),2.8,0)
  }
  // A pedestrian crosses at a clearing on the shore, never on the ice.
  for(let j=cell(-160);j<cell(90);j++){
    for(let i=cell(-186);i<cell(88);i++)
      if(lake((i-mid)*pitch,(j-mid)*pitch)<1.022)cost[j*side+i]=blocked
  }
  for(let o of book.obstacles)disc(o.x,o.z,o.r-(o.kind==='house'?.36:.06),blocked)
  const diag=Math.SQRT2
  function pass(step){
    const dz=side*step
    for(let n=side+1;n<cost.length-side-1;n++){
      const i=step===1?n:cost.length-1-n
      if(cost[i]<=0)continue
      const left=cost[i-step],up=cost[i-dz],a=cost[i-dz-1],b=cost[i-dz+1]
      cost[i]=Math.min(cost[i],left<0?open:left+1,up<0?open:up+1,a<0?open:a+diag,b<0?open:b+diag)
    }
  }
  for(let i=0;i<3;i++){pass(1);pass(-1)}
  return cost
}

function lane(q,map){
  const {soil,y,depth,front}=houseSite(q)
  const gapY=y+.17-front,sideStep=q.style<4&&gapY>.22&&gapY<1.72
  const u=sideStep?(soil(2.63,.88)>soil(-2.63,.88)?2.83:-2.83):0
  const door=heading(q,q.d,depth+(q.style>=4?2.02:sideStep?.88:1.34),u)
  if(q.big){
    // The hares have walked from the sorting room to their mailbox,
    // including the last few hops across the corduroy.
    const post=stops[q.owner],end={x:post.x+2.15,z:post.z}
    const by=heading(post,q.d,-1.211,Math.sign(Math.cos(q.d))*2.467)
    const cross=interpolate(door,by,.64)
    return [door,interpolate(door,cross,.5),cross,by,interpolate(by,end,.5),end]
  }
  const nose=heading(door,q.d,1.43)
  let at=address(nose.x,nose.z),best=Infinity
  for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
    const ix=address(nose.x,nose.z)+x+z*side
    if(map[ix]<0)continue
    const cell=centre(ix)
    if(gap(q,cell)<gap(q,door)+.82)continue
    const score=gap(nose,cell)+map[ix]*.44
    if(score<best){best=score;at=ix}
  }
  if(!Number.isFinite(best)||map[at]===1000)return [door,nose]
  const path=[door,centre(at)]
  while(map[at]>0&&path.length<90){
    let use=at
    for(let k of [-1,1,side,-side,side-1,side+1,-side-1,1-side]){
      if(map[at+k]>=0&&map[at+k]<map[use])use=at+k
    }
    if(use===at)break
    at=use
    path.push(centre(at))
  }
  // Two corner cuts soften the zig-zag. Endpoints stay at the sill
  // and on the lane itself.
  for(let j=0;j<2;j++){
    const copy=path.slice()
    for(let i=1;i<copy.length-1;i++)path[i]=interpolate(copy[i],interpolate(copy[i-1],copy[i+1],.5),.73)
  }
  return path
}

export function lanes(book){
  const map=streetMap(book)
  return [...book.cabins,...book.plots].map(q=>({q,points:lane(q,map)}))
}

export function wornSnow(g,lanes){
  g.save()
  g.lineJoin=g.lineCap='round'
  for(const [width,color] of [[2.44,'#92b3d538'],[1.83,'#87a9d066'],[1.37,'#f7f5eece'],[.84,'#b5c4d049']]){
    g.strokeStyle=color
    for(const {points,q} of lanes){
      g.lineWidth=(q.big?1.42:q.style>=4?1.16:1)*width
      g.beginPath();g.moveTo(points[0].x,points[0].z)
      for(let i=1;i<points.length;i++)g.lineTo(points[i].x,points[i].z)
      g.stroke()
    }
  }
  g.restore()
}

// Interpolate the same two triangles per square as the snow mesh.
// Sampling the analytic height field would leave the prints floating
// or submerged along the steep banks.
export function tread(x,z){
  const u=Math.floor(x/2)*2,v=Math.floor(z/2)*2
  const a=(x-u)*.5,b=(z-v)*.5
  const y=ground(u,v)*(1-Math.max(a,b))+ground(u+2,v+2)*Math.min(a,b)
  return y+(a>b?ground(u+2,v)*(a-b):ground(u,v+2)*(b-a))
}

export function tracks(world,lanes){
  const xyz=[],uv=[],ids=[],rng=random(59043)
  function mark(x,z,yaw,w,h,pressure){
    const c=Math.cos(yaw),s=Math.sin(yaw),start=xyz.length/3
    for(let u of [-1,1])for(let v of [-1,1]){
      const xx=x+c*w*u+s*h*v,zz=z+c*h*v-s*w*u
      xyz.push(xx,tread(xx,zz)+.006,zz)
      uv.push(u,v,pressure)
    }
    for(const k of [0,1,2,2,1,3])ids.push(start+k)
  }
  for(const {q,points} of lanes){
    // The large split prints belong to the hares at the post offices.
    let left=.1,foot=1
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],length=gap(a,b)
      const d=Math.atan2(b.x-a.x,b.z-a.z)
      while(left<length){
        const q0=interpolate(a,b,left/length)
        const press=.82+rng()*.18
        if(q.big){
          const p=heading(q0,d,.21,.141),r=heading(q0,d,.19,-.141),s=heading(q0,d,-.18,.041)
          mark(p.x,p.z,d+.16,.124,.231,press);mark(r.x,r.z,d-.16,.124,.231,press)
          mark(s.x,s.z,d,.129,.141,press)
          left+=.97+rng()*.41
        }else{
          const b=heading(q0,d,0,foot*(.12+rng()*.077))
          mark(b.x,b.z,d+foot*.147,.143,.262,press)
          left+=.456+rng()*.19;foot*=-1
        }
      }
      left-=length
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('indent',new T.Float32BufferAttribute(uv,3))
  g.setIndex(ids)
  const m=new T.ShaderMaterial({
    transparent:true,blending:T.MultiplyBlending,premultipliedAlpha:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`
      attribute vec3 indent;
      varying vec3 pit;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        pit=vec3(indent.xy,indent.z*(1.-smoothstep(18.,50.,length(v.xyz))));
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec3 pit;
      void main(){
        float r=length(pit.xy);
        float heel=smoothstep(.14,.38,abs(pit.y+.236));
        float mask=1.-smoothstep(.44+.13*heel,1.,r);
        vec3 tint=vec3(.838,.752,.583)*min(1.11,.99+.48*pit.y+.22*pit.x);
        tint-=vec3(.84)*smoothstep(.44,.82,r)*(1.-smoothstep(-.66,-.08,pit.y));
        gl_FragColor=vec4(1.-pit.z*mask*tint,1.);
      }`
  })
  const mesh=new T.Mesh(g,m)
  mesh.renderOrder=-4
  world.add(mesh)
  return mesh
}
