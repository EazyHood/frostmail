import * as T from 'three'
import {C,v,TAU,group,mesh,vertexGeometry} from './craft.mjs'
import {random,clamp,lerp} from './route.mjs'
export const palettes=[
  {low:0xffce80,mid:0xff875d,high:0x398ec1,zen:0x2968a3,mist:0xffd1af,base:0xb17d91,cap:0xffebd5,shade:0x6e6e95,
   disk:0xfffcd7,ambient:0xffe9ee,ground:0xc9c6ec,key:0xffd5a6,fog:0xead1c5,snow:0xf1eff5,keyPower:2.0,skyPower:1.63},
  {low:0xffb676,mid:0xe98582,high:0x375692,zen:0x182d6f,mist:0xefb0a1,base:0x785d83,cap:0xdfc7d3,shade:0x4a4976,
   disk:0xffebbd,ambient:0xb6d8ff,ground:0x9b9ace,key:0xffbb92,fog:0xacabc9,snow:0xbcd9ff,keyPower:1.74,skyPower:1.47},
  {low:0x7bced2,mid:0x428eab,high:0x153670,zen:0x0d1749,mist:0x7db7c3,base:0x265175,cap:0xbbeff1,shade:0x213361,
   disk:0xe0fff5,ambient:0x9cbceb,ground:0x687bc2,key:0xbdfff2,fog:0x789ebb,snow:0xb0d6ff,keyPower:1.4,skyPower:1.35}
]
const vertex=`
varying vec3 viewDir;
void main(){
 viewDir=position;
 vec4 pos=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_Position=pos.xyww;
}
`
const fragment=`
varying vec3 viewDir;
uniform vec3 low,mid,high,zen,disk,sun;
uniform float clock,night;
float hash(vec2 v){
  vec3 p=fract(vec3(v.xyx)*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise(vec2 v){
  vec2 u=fract(v);u=u*u*(3.-2.*u);
  vec2 k=floor(v);
  return mix(mix(hash(k),hash(k+vec2(1,0)),u.x),mix(hash(k+vec2(0,1)),hash(k+vec2(1,1)),u.x),u.y);
}
float fb(vec2 p){
  return noise(p)*.57+noise(p*2.1+2.7)*.25+noise(p*4.1+8.1)*.125+noise(p*8.12)*.055;
}
void main(){
 vec3 d=normalize(viewDir);
 float y=max(d.y,0.);
 float az=atan(d.x,-d.z);
 vec3 sky=mix(low,mid,smoothstep(.005,.146,y));
 sky=mix(sky,high,smoothstep(.122,.405,y));
 sky=mix(sky,zen,smoothstep(.45,1.,y));
 vec2 cloud=vec2(az*2.1+clock*.0029,y*22.);
 float m=fb(cloud*.87+vec2(1.5,0.));
 float f=fb(cloud*1.79+vec2(0.,m*.5));
 float density=smoothstep(.51,.70,m*.69+f*.31);
 float cap=smoothstep(.10,.28,y)*(1.-smoothstep(.39,.87,y));
 sky=mix(sky,mix(low,high,.31+f*.35),density*cap*.63);
 sky+=low*max(0.,1.-abs(m-.556)*28.)*.11*cap;
 if(night>.2){
   vec2 stars=vec2(az*73.,d.y*92.);
   float h=hash(floor(stars));
   float bright=step(.97,h)*(1.-smoothstep(.025,.134,length(fract(stars)-.5)));
   sky+=bright*smoothstep(.155,.41,y)*(.6+.25*sin(clock*1.1+361.*h))*night;
 }
 if(night>.85){
   float q=sin(az*3.7+clock*.13)*.093+.079*sin(az*6.8-clock*.14)+.34;
   float offset=y-q;
   float band=smoothstep(-.02,.018,offset)*exp(-10.*abs(offset));
   float tendril=.33+.67*noise(vec2(az*118.+.62*sin(y*10.+clock*.35),clock*.16));
   sky+=mix(vec3(.05,.84,.51),vec3(.32,.19,.78),smoothstep(.02,.19,offset))*band*tendril*.87;
 }
 float ds=length(d-sun);
 sky+=disk*exp(-ds*6.8)*(.38-.18*night);
 sky+=disk*.37*exp(-ds*25.);
 sky=mix(sky,disk,(1.-smoothstep(.045,.047,ds)));
 sky=mix(low,sky,smoothstep(-.17,.064,d.y));
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
}
`
const peak=(x,seed)=>{
  const phase=seed*.424
  const wave=(n,k=0)=>Math.sin(x*n+phase+k)
  return .094*wave(4)+.064*wave(10,3)+.038*wave(19,3)+.015*wave(43)+.009*wave(72,1)+.005*wave(132)
}
function ridge(level,layer){
  const a=palettes[level],g=random(442+layer*197)
  const N=630,L=16
  const geom=[],colors=[],ids=[],d=480-layer*96
  const key=v(-.66,.37,-.67).normalize()
  const point=(i,j)=>{
    let s=i/N*TAU,t=j/L,th=s+.045*Math.sin(s*17+4)*t+.042*Math.sin(s*6.1)*t
    const top=.116-.058*layer+peak(s,42+layer*19)*(.646+.057*layer)
    const h=top*(1-t)-.37*t+.031*t*Math.sin(s*15.5)
    const dist=d*(1-.31*t+.084*Math.sin(13*s+7.3)+.022*Math.sin(s*27.6+18)+.013*g())
    return v(Math.sin(th)*dist,h*d,-Math.cos(th)*dist)
  }
  for(let i=0;i<=N;i++)for(let j=0;j<=L;j++){
    const A=point(i,j)
    geom.push(A.x,A.y,A.z)
    if(i&&j){
      const o=i*(L+1)+j
      ids.push(o-L-2,o-L-1,o,o-L-2,o,o-1)
    }
  }
  // Independent planes retain the carved, screen-printed edges of ridgelines.
  let face=[]
  const stone=C(a.base),shade=C(a.shade),snow=C(a.cap),haze=C(a.mist)
  for(let t=0;t<ids.length;t+=3){
    const a0=ids[t],b=ids[t+1],c=ids[t+2]
    const A=v().fromArray(geom,a0*3),B=v().fromArray(geom,b*3),D=v().fromArray(geom,c*3)
    const normal=v().subVectors(B,A).cross(v().subVectors(D,A)).normalize()
    if(normal.dot(A)>0)normal.negate()
    const s=(a0%(L+1))/L
    const lit=clamp(normal.dot(key)*.76+.36,0,1)
    const hasSnow=(s<.10+g()*.12+(normal.y*.21))&&layer<2
    const color=shade.clone().lerp(hasSnow?snow:stone,lit*.85+.15)
    if(hasSnow)color.lerp(snow,.19)
    color.lerp(haze,clamp(.435-.19*layer+Math.max(0,s-.15)*.41+(.5-g())*.064,.035,.79))
    for(let pt of [A,B,D]){face.push(pt.x,pt.y,pt.z);colors.push(color.r,color.g,color.b)}
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(face,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide}))
}
export function skyline(world,level){
  const p=palettes[level],bg=group(world),u={}
  for(const k of ['low','mid','high','zen','disk'])u[k]={value:C(p[k])}
  u.sun={value:v(.30,.265,-1).normalize()}
  u.clock={value:0};u.night={value:[0,.53,1][level]}
  const sky=new T.Mesh(new T.SphereGeometry(610,48,20),new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader:fragment,uniforms:u,depthWrite:false,depthTest:false,side:T.BackSide,fog:false
  }))
  sky.frustumCulled=false;sky.renderOrder=-30
  bg.add(sky)
  const chains=[0,1,2].map(i=>ridge(level,i))
  chains.forEach((g,i)=>{bg.add(g);g.renderOrder=-28+i})
  world.background=C(p.low)
  world.fog=new T.FogExp2(p.fog,level===2?.0072:.0067)
  const hemi=new T.HemisphereLight(p.ambient,p.ground,p.skyPower)
  const sun=new T.DirectionalLight(p.key,p.keyPower)
  const rim=new T.DirectionalLight(level!==2?0x9adfff:0x73efea,.62)
  rim.position.set(-30,18,35)
  world.add(hemi,sun,sun.target,rim)
  sun.castShadow=true
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.bias=-.00038;sun.shadow.normalBias=.028
  Object.assign(sun.shadow.camera,{near:1.,far:122,left:-30,right:30,bottom:-29,top:29})
  sun.shadow.camera.updateProjectionMatrix()
  return {sky,sun,hemi,p,rim,chains,update(cam,pos,t){
    u.clock.value=t;bg.position.copy(cam.position)
    chains.forEach((g,i)=>{g.rotation.y=cam.position.z*(i+.5)*.000124+level*1.9})
    sun.position.copy(pos).add(v(35,46,-38))
    sun.target.position.copy(pos).add(v(0,-1,-9))
  }}
}
