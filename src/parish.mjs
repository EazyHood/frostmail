// Hand-built contour villages around the playable slopes. Long façades,
// roofs, lanterns and columns share a single draw per district. Colours
// are in linear space. No photographs or view-facing architecture.
import * as T from 'three'
import {C,TAU} from './craft.mjs'
import {random,clamp,lerp} from './route.mjs'
import {ground,rail,houseSite} from './valley.mjs'

const slate=0x284355,stone=0x767581,snow=0xf5faff,ivory=0xffdfac,walnut=0x462c2d
const bronze=0xb67138,verdigris=0x217074,red=0x9e362c,lamp=0xffc563
const dyes=[0xf2af6b,0xbd5050,0x487679,0x29495d,0x984539,0xb27955,0xf3c887]
const paints=new Map()
const pigment=k=>{
  if(!paints.has(k))paints.set(k,C(k))
  return paints.get(k)
}

const vertex=`
attribute vec4 tint;
varying vec3 P,N;
varying vec4 dye;
void main(){
  P=(modelMatrix*vec4(position,1.)).xyz;
  N=mat3(modelMatrix)*normal;
  dye=tint;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const fragment=`
varying vec3 P,N;
varying vec4 dye;
uniform vec3 low,mid,high,sun;
uniform float night;
uniform float rangeSize;
uniform float occupied;
void main(){
  vec3 n=normalize(N);
  vec3 r=P-cameraPosition;
  float d=length(r);
  float sat=clamp(dot(n,normalize(vec3(.68,.82,-.82))),0.,1.);
  float up=smoothstep(-.22,.95,n.y);
  float sunset=sin(3.14159*night);
  float daylight=1.-smoothstep(.15,.98,night);
  vec3 lamp=mix(vec3(.14,.22,.42),vec3(.64,.68,.86),daylight);
  vec3 key=mix(vec3(.28,.46,.8),vec3(1.02,.748,.45),daylight);
  vec3 c=dye.rgb*(lamp*(.44+.56*up)+key*sat);
  c*=.90+.10*clamp(dot(n,vec3(.9,.2,.4)),0.,1.);
  float side=1.-abs(dot(n,normalize(r)));
  c+=side*side*vec3(.009,.015,.028);
  // Negative light weights mark glazing that follows the local post.
  if(dye.a<0.)c=mix(vec3(.024,.041,.071)+vec3(.031,.064,.09)*up,c,occupied);
  vec3 glow=dye.rgb*vec3(1.89,1.29,.77)*(.98+.31*night);
  float lit=max(dye.a,-dye.a*occupied)*(.31+.69*smoothstep(.07,.64,night));
  c=mix(c,glow,lit);
  vec3 air=mix(high,low,.445+.085*sunset);
  float toward=max(0.,dot(normalize(r),sun));
  vec3 haze=mix(air,mid,.12+.10*sunset);
  float x=d*rangeSize;
  float fog=1.-exp(-x*x);
  fog=min(.90,fog*(1.-.50*lit*night));
  c=mix(c,haze,fog);
  c+=vec3(.131,.062,.041)*pow(toward,8.)*fog*(1.-night);
  gl_FragColor=vec4(max(c,vec3(.003)),1.);
  #include <colorspace_fragment>
}`
class Blocks{
  constructor(){this.xyz=[];this.ink=[];this.ids=[];this.place(0,0,0)}
  place(x,y,z,theta=0,scale=1){
    this.x=x;this.z=z;this.y=y;this.size=scale
    this.c=scale*Math.cos(theta);this.s=scale*Math.sin(theta)
    return this
  }
  face(col,pts,lit=0,gain=1){
    const base=this.xyz.length/3,color=pigment(col)
    for(let [x,y,z] of pts){
      this.xyz.push(this.x+this.c*x+this.s*z,this.y+this.size*y,this.z+this.c*z-this.s*x)
      this.ink.push(color.r*gain,color.g*gain,color.b*gain,lit)
    }
    for(let i=2;i<pts.length;i++)this.ids.push(base,base+i-1,base+i)
  }
  box(col,x,y,z,w,h,d,lit=0){
    const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,f=z+d*.5,k=z-d*.5
    this.face(col,[[l,b,f],[r,b,f],[r,t,f],[l,t,f]],lit)
    this.face(col,[[r,b,k],[l,b,k],[l,t,k],[r,t,k]],lit)
    this.face(col,[[r,b,f],[r,b,k],[r,t,k],[r,t,f]],lit,.94)
    this.face(col,[[l,b,k],[l,b,f],[l,t,f],[l,t,k]],lit,.94)
    this.face(col,[[l,t,f],[r,t,f],[r,t,k],[l,t,k]],lit)
    this.face(col,[[l,b,k],[r,b,k],[r,b,f],[l,b,f]],lit,.76)
  }
  frustum(col,x,y,z,r,R,h,n=10,lit=0,turn=0){
    const p=(i,w,u)=>[x+w*Math.sin(turn+TAU*i/n),u,z+w*Math.cos(turn+TAU*i/n)]
    for(let i=0;i<n;i++){
      this.face(col,[p(i,r,y),p(i+1,r,y),p(i+1,R,y+h),p(i,R,y+h)],lit,i%2?.94:1)
    }
    if(R>.01)this.face(col,Array.from({length:n},(_,i)=>p(i,R,y+h)),lit)
  }
  roof(col,x,y,z,w,h,d){
    const l=x-w,r=x+w,k=z-d,f=z+d
    this.face(col,[[l,y,f],[r,y,f],[x,y+h,f]])
    this.face(col,[[r,y,k],[l,y,k],[x,y+h,k]])
    this.face(snow,[[l,y,f],[x,y+h,f],[x,y+h,k],[l,y,k]])
    this.face(snow,[[x,y+h,f],[r,y,f],[r,y,k],[x,y+h,k]])
  }
  build(world,soft=.00164){
    if(!this.ids.length)return
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
    geo.setAttribute('tint',new T.Float32BufferAttribute(this.ink,4))
    geo.setIndex(this.ids);geo.computeVertexNormals();geo.computeBoundingSphere()
    const mat=new T.ShaderMaterial({uniforms:{...world.userData.sky,rangeSize:{value:soft},occupied:{value:1}},
      vertexShader:vertex,fragmentShader:fragment})
    const mesh=new T.Mesh(geo,mat)
    world.add(mesh)
    return mesh
  }
}

// Pairs of deep reveals instead of flat black window marks. Segments
// follow a real semicircle and meet the impost blocks at either end.
function arcade(m,count,pitch,y,z,d,hue){
  const r=pitch*.404,top=y+r+1.12
  const strip=(q,t,back)=>[q+r*Math.cos(t),y+r*Math.sin(t),back]
  for(let i=0;i<count;i++){
    const q=(i-(count-1)*.5)*pitch
    for(let j=0;j<8;j++){
      const a=j*Math.PI/8,b=(j+1)*Math.PI/8
      const A=strip(q,a,z),B=strip(q,b,z),K=strip(q,a,z-d),L=strip(q,b,z-d)
      m.face(hue,[B,A,[A[0],top,z],[B[0],top,z]])
      m.face(hue,[K,L,[L[0],top,z-d],[K[0],top,z-d]])
      m.face(stone,[A,B,L,K],0,.71)
      const trim=p=>[q+(p[0]-q)*1.12,y+(p[1]-y)*1.12,z+.083]
      m.face(ivory,[[B[0],B[1],z+.08],[A[0],A[1],z+.08],trim(A),trim(B)])
    }
  }
  for(let i=0;i<=count;i++){
    const x=(i-count*.5)*pitch,b=-64,w=pitch-2*r
    m.box(hue,x,(b+top)*.5,z-d*.5,w,top-b,d)
    m.box(slate,x,y-1,z-d*.5,w*1.22,2,d+.75)
    m.box(stone,x,(b+y)*.5,z-d*.5,.66*w,y-b,d+1.13)
    m.box(ivory,x,y-1.98,z-d*.5,w*1.51,.62,d+1.56)
  }
  m.box(slate,0,top+.74,z-d*.5,count*pitch+2.6,1.52,d+2.2)
  m.box(snow,0,top+1.76,z-d*.5,count*pitch+2.74,.74,d+2.58)
  for(let i=0;i<=count;i++){
    const x=(i-count*.5)*pitch
    m.box(bronze,x,top+3,z-.27,.6,3.02,.6)
    m.box(lamp,x,top+4.51,z-.27,.85,1.03,.85,1)
  }
  return top+2.13
}

function drum(m,x,y,z,r,h,wall,sides=16){
  m.frustum(wall,x,y,z,r,r,h,sides)
  m.frustum(slate,x,y+h-1,z,r,r+1.06,1.43,sides)
  m.frustum(snow,x,y+h+.42,z,r+1.13,r+.86,.47,sides)
  const g=(s,k,t)=>[x+(r+.083)*Math.sin((s+k)*TAU/sides),y+t,z+(r+.083)*Math.cos((s+k)*TAU/sides)]
  for(let i=0;i<sides;i++){
    // At the observatory these are tall glass lanterns. At the towns
    // in the foothills the same drum is a stack of inhabited rooms.
    const floors=Math.max(1,Math.floor(h/5.1))
    for(let k=0;k<floors;k++){
      const bottom=.74+(h-1.31)*k/floors
      const top=.24+(h-1.36)*(k+1)/floors
      const light=i%5===k%5?.37:.69
      m.face(lamp,[g(i,.24,bottom),g(i,.76,bottom),g(i,.76,top),g(i,.24,top)],light)
    }
  }
}
function dome(m,x,y,z,r){
  const f=(c,h,a,b,k)=>m.frustum(c,x,y+h*r,z,a*r,b*r,k*r,20)
  f(bronze,0,.99,1.05,.09)
  f(verdigris,.09,1.05,.976,.37)
  f(0x36868c,.46,.976,.812,.3)
  f(0x80b3b7,.76,.812,.56,.27)
  f(snow,1.03,.56,.28,.13)
  f(bronze,1.16,.29,.28,.08)
  f(slate,1.24,.21,.21,.3)
  f(lamp,1.54,.12,.055,.13)
  f(bronze,1.67,.045,.01,.5)
  // Meridional brass seams trace the curve all the way to the cupola.
  for(let i=0;i<10;i++){
    const rows=[[.09,1.07],[.46,1],[.76,.833],[1.03,.577],[1.16,.30]]
    const pt=([t,w],s)=>[x+r*w*Math.sin(.2*Math.PI*i+s),y+r*t,z+r*w*Math.cos(.2*Math.PI*i+s)]
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j]
      m.face(0xf7bd72,[pt(a,-.019),pt(a,.019),pt(b,.019),pt(b,-.019)])
    }
  }
}
function steeple(m,x,y,z,r,h,k=0){
  const c=k%2?red:verdigris
  m.frustum(k%2?0xb66c4b:ivory,x,y-54,z,r*1.25,r,54+h,8)
  m.frustum(stone,x,y+h-1.4,z,r,r+1.05,1.4,8)
  drum(m,x,y+h,z,r*1.01,r*1.42,slate,8)
  const h0=y+h+1.42*r+.82
  m.frustum(c,x,h0,z,r*1.32,r*.85,.84*r,8)
  m.frustum(c,x,h0+.84*r,z,r*.85,r*.37,1.89*r,8)
  m.frustum(snow,x,h0+2.73*r,z,r*.4,.12,r*1.37,8)
  m.frustum(bronze,x,h0+4*r,z,.19,.09,1.55*r,6)
  m.face(red,[[x,h0+5.1*r,z],[x+r*1.49,h0+5.19*r,z],[x,h0+5.59*r,z]])
}

function palace(m){
  // The brass observatory sits in the saddle of two ridges. Three
  // glazed terraces descend from it towards the North Signal.
  m.box(stone,0,-21,0,111,66,34)
  m.box(0x8d6050,0,-5,1,103,42,31)
  m.box(0x4b4450,0,-19,15,109,43,13)
  const top=arcade(m,9,12,1,24,4,0x996451)
  m.box(0xb05c40,0,top+5,5,103,10,31)
  m.box(slate,0,top+9.92,6,105,1.78,31)
  m.box(snow,0,top+10.78,6,106,.92,31.68)
  m.box(0xf6b874,-3,top+17,0,74,13.5,30.7)
  m.box(slate,-3,top+23.5,0,75,1.5,32)
  m.box(snow,-3,top+24.4,0,75.8,.87,32.7)
  for(let i=-11;i<=11;i++){
    let l=i*4.33
    m.box(ivory,l-1.61,top+4.32,20.75,.69,9.25,.72)
    m.box(lamp,l,top+4.54,20.64,1.82,6.39,.41,i%5?.89:.23)
    if(i>=-8&&i<=6){
      m.box(slate,l,top+16.98,15.52,3.01,9.2,.5)
      m.box(lamp,l,top+17,15.9,2,7.9,.31,.7)
      m.box(walnut,l,top+17,16.1,2.2,.52,.25)
    }
  }
  // The two main towers differ in height, colour and silhouette.
  drum(m,-7,top+22.2,0,18.85,11.26,slate)
  dome(m,-7,top+34.33,0,18.92)
  for(const s of [-1,1]){
    const u=s*47
    drum(m,u,top+8,7,9.27,8.67,slate)
    dome(m,u,top+17.52,7,9.52)
    steeple(m,s*30-4,top+22,-6,5.84,s===1?16.4:28.4,s===1?0:1)
    steeple(m,s*59,4,18,4.1,s===1?15.3:7.4,1)
    steeple(m,s*25,top-2,21,3.59,11.4)
  }
  drum(m,-7,top+5,19,10.88,13.8,ivory)
  dome(m,-7,top+19.65,19,10.92)
  steeple(m,39,top+8,-8,3.08,19,1)
}

function chalet(m,w,h,d,key,rng,foundation=13,lighted=true){
  const col=dyes[key%dyes.length],L=w+.56,D=d+.6,pitch=.59+.12*(key%3)
  m.box(stone,0,-foundation/2,0,w*2+.12,foundation+.45,d*2+.14)
  m.box(col,0,h*.5,0,w*2,h,d*2)
  m.box(walnut,0,h-.08,0,L*2,.43,D*2)
  m.roof(col,0,h,0,L,w*pitch,D)
  m.box(0x7d4d44,w*.5,h+w*.52,-d*.47,.94,w*.81,1.19)
  m.box(snow,w*.5,h+w*.92,-d*.47,1.09,.26,1.32)
  const floors=Math.max(1,Math.round(h/3.6))
  for(let j=0;j<floors;j++){
    const y=h*(j+.52)/floors
    const window=(xx,zz,dx,dz)=>{
      const v=(l,t)=>[xx+l*dx,y+t,zz+l*dz]
      const lit=lighted&&rng()>.31
      m.face(lit?lamp:slate,[v(-.65,-.87),v(.65,-.87),v(.65,.87),v(-.65,.87)],lit?.76:0)
    }
    for(let x of [-1,1]){
      window(x*.54*w,d+.08,1,0)
      if(foundation<20)window(-x*.54*w,-d-.08,-1,0)
      window(x*(w+.08),x*.32*d,0,-x)
    }
    if(j>0)m.box(j%2?ivory:walnut,0,j*h/floors,0,2*w+.31,.23,2*d+.31)
  }
}

function port(x,z,d,b,h){
  return {x:x+b*Math.cos(d)+h*Math.sin(d),z:z-b*Math.sin(d)+h*Math.cos(d)}
}

function highStreet(m,x,z,d,rng,n,width,base){
  const roofs=[]
  for(let i=0;i<n;i++){
    let a=(i+.82*rng())/n
    const u=port(x,z,d,width*(a-.5),rng()*6)
    if(Math.abs(u.z-rail(u.x))<14)continue
    const bed=base(u.x,u.z),w=3.2+2*rng(),h=6.22+6.2*rng()
    const c=Math.floor(rng()*dyes.length)
    m.place(u.x,bed,u.z,d+.64*(rng()-.5))
    chalet(m,w,h,w*.86,c,rng,27)
    roofs.push([u.x,bed+h+w*.97,u.z])
  }
  return roofs
}

function pineLine(m,x,z,d,rng,width,count,base,scale=1){
  // On the unplayable slopes individual treetops break up the bottom
  // of the snowfields. Small clumps leave gaps between tree lines.
  for(let i=0;i<count;i++){
    const f=rng(),g=Math.sin(f*19),g2=Math.sin(f*41+2.7)
    const u=port(x,z,d,(f-.5)*width,g*7+g2*4+(rng()-.5)*18)
    if(Math.abs(u.z-rail(u.x))<10)continue
    const y=base(u.x,u.z),h=(4.2+9*rng()+g*1.2)*scale
    const tint=i%4?0x19455a:0x165452
    m.place(u.x,y-.52,u.z,TAU*rng())
    // Three offset fans expose an irregular fringe of needles under
    // the snow. Keep these distant trees to 24 triangles each.
    const r=h*(.193+.033*g2)
    const lean=.041*g*h
    for(let k=0;k<3;k++){
      const t=k*.267,w=r*(1-k*.244),tip=t+(k===2?.49:.53)
      const ring=(j,v,size)=>{
        const a=j*TAU/4+k*.63
        return [lean*v+w*size*Math.sin(a),v*h,w*size*Math.cos(a)]
      }
      for(let j=0;j<4;j++){
        const droop=.019*Math.sin(i*12.7+k*4.7+j*3.12)
        m.face(tint,[ring(j,t,1),ring(j+1,t,1),ring(0,tip,0)])
        m.face(i%3?0xb0cbdf:0xd2e3ef,[ring(j,t+.103+droop,.865),ring(j+1,t+.103-droop,.865),ring(0,tip+.037,0)])
      }
    }
  }
}

function panorama(world){
  const m=new Blocks(),rng=random(117803)
  m.place(-85,58,-405,.111,.937)
  palace(m)
  m.place(38,49,-404,-.124)
  arcade(m,9,17,8,0,6,0x936159)
  steeple(m,78,16,-2,4.81,12.91,1)
  steeple(m,90,11,-2,3.6,8.7)
  highStreet(m,-99,-379,.106,rng,15,183,ground)
  highStreet(m,105,-420,-.24,rng,13,182,ground)
  m.build(world,.00131)
  for(let i=0;i<12;i++){
    const d=i*TAU/12,m=new Blocks()
    const point=(u,h)=>port(0,0,d,u,-h)
    const strand=(fn,b,h,...a)=>{
      const {x,z}=point(b,h)
      fn(m,x,z,d,rng,...a)
    }
    for(let row=0;row<3;row++){
      strand(pineLine,0,392+row*16,215,106,ground,row===0?.83:1.05)
    }
    if(i&&i!==11){
      const f=[1,4,7,9].includes(i)
      strand(highStreet,0,387,14,192,ground)
      if(f)strand(highStreet,0,408,11,161,ground)
      let {x,z}=point(-9,399)
      if(Math.abs(rail(x)-z)>43){
        const elevation=ground(x,z)
        m.place(x,elevation,z,d)
        if(f){
          arcade(m,6,15,5,0,4.6,stone)
          for(let side of [-1,1]){
            steeple(m,side*45,9,-2,4.53,12,i)
            steeple(m,side*56,7,-2,3.4,9,i+1)
          }
        }else{
          steeple(m,4,1,-7,5.9,23,i)
          drum(m,-10,-10,-4,10,29,0xbc695a,12)
          dome(m,-10,19.71,-4,9.83)
        }
      }
    }
    m.build(world,.00157)
  }
}
export function ridgeTown(world){
  panorama(world)
}

// A whole neighbourhood collapses to one mesh with the same roof
// heights and orientation once the window joinery is sub-pixel.
export function remoteVillage(world,lots){
  const m=new Blocks(),rng=random(24048)
  for(const lot of lots){
    const {x,z,d,style,big}=lot
    m.place(x,houseSite(lot).y,z,d)
    const pane=(x,y,z,across,sg,w,h,power)=>{
      const p=(u,k)=>[x+(across?0:sg*u),y+k,z+(across?-sg*u:0)]
      const quad=(c,l,r,b,t,light=0)=>m.face(c,[p(l,b),p(r,b),p(r,t),p(l,t)],light)
      quad(lamp,-w,w,-h,h,power)
      // A pale jamb on the top and sill line catches sky light at
      // a distance, even in a village that hasn't had its mail.
      quad(ivory,-w-.122,w+.122,h,h+.108)
      quad(snow,-w-.135,w+.135,-h-.127,-h)
      for(let e of [-1,1])quad(walnut,e*w-.075,e*w+.075,-h,h)
    }
    if(style<=3){
      const w=big?4.35:3.1,h=big?6.36:[3.74,5.56,3.74,5.97][style]
      const color=[0xc35037,0x347f83,0xe7a14e,0x835252][style],D=big?3.45:2.73
      const pitch=[.75,.582,.891,.71][style],edge=h-pitch*.626,peak=h+pitch*w
      m.box(stone,0,-2.09,0,2*w+.27,5.7,2*D+.27)
      m.box(color,0,(h+.76)*.5,0,w*2,h-.76,D*2)
      m.box(walnut,0,edge-.02,0,2*w+1.23,.31,D*2+1.58)
      m.roof(color,0,edge+.19,0,w+.66,pitch*(w+.68),D+.82)
      const cz=D*.27
      m.box(walnut,w*.54,peak-.29,cz,.82,3.23,.864)
      m.box(snow,w*.54,peak+1.314,cz,.98,.32,.95)
      if(h>5)m.box(ivory,0,3.49,0,w*2+.39,.169,D*2+.328)
      for(const sign of [-1,1]){
        for(const j of [-1,1]){
          m.box(walnut,j*(w-.026),.47*h,sign*D,.214,.98*h,.17)
          for(let i=0;i<(h>5?2:1);i++){
            const y=i?h-1.35:1.943
            const lit=-.68-rng()*.21
            pane(j*w*(i?.411:sign>0?.667:.583),y,sign*(D+.113),false,sign,.526,.663,lit)
            pane(sign*(w+.064),y,j*D*.51,true,sign,.577,.63,lit)
          }
        }
        if(h>5&&(big||style===1||sign===-1)){
          m.box(walnut,0,3.64,sign*(D+.54),w*1.67,.57,.94)
          m.box(snow,0,3.95,sign*(D+.962),w*1.69,.127,.201)
        }
        pane(0,h+.77,sign*(D+.116),false,sign,.42,.405,-.92)
      }
      m.box(walnut,0,1.43,D+.147,1.54,2.86,.32)
    }else{
      const body=[0xc46a47,0xe9b763,0xf6d694][style-4],col=style===5?red:verdigris
      m.box(0x56515c,0,-2.5,0,8.61,6.06,7.28)
      m.box(body,0,4.667,0,8.24,8.54,7.11)
      for(const [y,w,c] of [[3.74,.42,slate],[4.01,.13,ivory],[8.968,.38,col],[9.24,.16,ivory]]){
        m.box(c,0,y,0,9.41,w,8.47)
      }
      m.roof(body,0,9.305,0,4.95,4.038,4.31)
      for(const j of [-1,1]){
        for(const side of [false,true]){
          for(let i=-1;i<=1;i++)for(let level=0;level<3;level++){
            const b=i*(side?2.24:2.69)
            pane(side?4.308*j:b,[2.09,5.07,7.48][level],side?b:j*3.724,side,j,.742,level?.767:1,.84)
          }
          for(let i=-3;i<=3;i+=2){
            const x=i*(side?1.117:1.337)
            m.box(ivory,side?4.277*j:x,4.62,side?x:j*3.698,.315,8.024,.311)
          }
        }
        m.box(col,0,3.042,j*4.64,3.64,.48,2.52)
        m.box(snow,0,3.36,j*4.65,3.68,.23,2.62)
        pane(0,10.563,j*4.36,false,j,.57,.6,.864)
        if(style===4)m.box(slate,j*2.71,11.44,0,1.18,4.597,1.1)
      }
      if(style>4){
        m.frustum(style===5?stone:lamp,0,11.64,0,1.77,1.72,2.76,10)
        m.frustum(snow,0,14.4,0,2.14,2.08,.28,10)
        m.frustum(verdigris,0,14.68,0,2.07,.996,1.53,10)
        m.frustum(verdigris,0,16.21,0,1.02,.096,style===5?3.19:1.28,10)
      }
    }
  }
  const mesh=m.build(world,.00219)
  if(mesh)mesh.visible=false
  return mesh
}
