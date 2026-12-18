// Render the sky and three ranges in metres relative to the viewer.
// Shared colour and time uniforms keep the ice, mountain faces and sky
// continuous as each village pushes the hour closer to midnight.
import * as T from 'three'
import {highland} from './highland.mjs'

const granules=`
float grain(vec2 v){
  vec3 p=fract(vec3(v.xyx)*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float hazeNoise(vec2 v){
  vec2 u=fract(v);u=u*u*(3.-2.*u);
  vec2 k=floor(v);
  return mix(mix(grain(k),grain(k+vec2(1,0)),u.x),mix(grain(k+vec2(0,1)),grain(k+vec2(1,1)),u.x),u.y);
}
float fb(vec2 p){
  mat2 r=mat2(1.6,1.2,-1.2,1.6);
  float f=hazeNoise(p)*.551;p=r*p+vec2(53.,72.);
  f+=hazeNoise(p)*.269;p=r*p+vec2(77.,3.);
  f+=hazeNoise(p)*.128;p=r*p+vec2(17.,63.);
  return f+hazeNoise(p)*.052;
}
`
export const heavens=`
varying vec3 viewDir;
uniform vec3 low,mid,high,zen,disk,sun;
uniform float clock,night;
${granules}
float stars(vec2 pt,float phase){
  vec2 cell=floor(pt);
  float seed=grain(cell);
  vec2 centre=fract(pt)-.16-.68*vec2(grain(cell+12.),grain(cell+24.));
  float glow=1.-smoothstep(.018,.127,length(centre));
  if(seed>.995)glow+=exp(-13.*length(centre))*2.+.41*exp(-105.*min(abs(centre.x),abs(centre.y))-4.2*length(centre));
  return glow*step(.957,seed)*(.66+.21*sin(phase+seed*434.));
}
vec3 curtain(float az,float y,float shift){
  float slow=clock*.116+shift;
  float u=az+.034*sin(az*7.-slow)+.28*shift;
  float ridge=.286+.053*sin(4.*u+slow)+.059*sin(7.*u-slow*.74)+.037*sin(13.*u+slow*.73);
  float d=y-ridge-.052*shift;
  float threads=hazeNoise(vec2(153.*u+sin(23.*u+slow)*1.8+d*2.41,slow));
  float twist=.42+.58*hazeNoise(vec2(43.*u+2.74*slow,u));
  float rays=(.61+.64*threads)*twist;
  float beam=smoothstep(-.014,.016,d)*exp(-max(0.,d)*(8.7-3.*threads));
  float edge=exp(-68.*abs(d))*.27;
  vec3 air=mix(vec3(.018,.81,.55),vec3(.37,.143,.87),smoothstep(.018,.162,d));
  return air*(beam+edge)*rays;
}
void main(){
  vec3 d=normalize(viewDir);
  float y=max(0.,d.y);
  float az=atan(d.x,-d.z);
  float ds=length(d-sun);
  float dusk=smoothstep(.49,1.,night);
  float alignment=pow(max(.0,dot(d,sun)),7.);
  vec3 sky=mix(low,mid,smoothstep(.031,.177,y));
  sky=mix(sky,high,smoothstep(.102,.329,y));
  float coolEdge=(1.-alignment)*smoothstep(.01,.227,y)*(1.-dusk);
  sky=mix(sky,high,coolEdge*.45);
  sky=mix(sky,zen,smoothstep(.37,.93,y));
  float band=exp(-10.4*abs(y-.093));
  sky+=mix(vec3(.28,.106,.03),vec3(.032,.17,.184),dusk)*band;
  sky+=disk*alignment*(.11+.15*band)*(1.-.64*dusk);
  // Feathered cirrus and shaded low cloud. Planar projection has no seam
  // when the player loops back south towards the railway.
  if(y>.01){
    vec2 uv=d.xz/(y+.091);
    vec2 drift=vec2(.012,-.006)*clock;
    vec2 curl=vec2(.61,.09)*fb(uv*1.28+drift);
    float nf=fb(uv*vec2(1.75,3.25)+curl+drift);
    float body=smoothstep(.51,.695,nf);
    float fringe=smoothstep(.39,.58,nf)*(1.-smoothstep(.56,.674,nf));
    float fibre=fb(uv*vec2(2.4,13.4)+curl*4.+drift*2.);
    float feather=smoothstep(.43,.715,fibre)*smoothstep(.22,.77,nf);
    float fade=smoothstep(.009,.173,y)*(1.-smoothstep(.59,1.,y));
    vec3 smoke=mix(mix(mid,high,.43),vec3(.064,.127,.226),dusk);
    vec3 lit=mix(vec3(1.14,.569,.312),vec3(.185,.34,.57),dusk);
    vec3 skyMist=mix(lit,smoke,smoothstep(.45,.79,nf+.11*fibre));
    sky=mix(sky,skyMist,fade*(body*.55+feather*.36)*(1.-.63*dusk));
    sky+=disk*(.04+.067*alignment)*fade*fringe*(.33+fibre);
    float apron=smoothstep(.109,.147,y)*(1.-smoothstep(.211,.485,y));
    vec2 strand=uv*vec2(2.6,8.)+curl*.76+drift*.81;
    float bank=fb(strand+vec2(nf*.071,fibre*.76));
    float fine=fb(strand*vec2(2.,3.)+curl*2.);
    float edge=bank+.13*(fine-.46);
    vec3 tint=mix(lit,smoke,smoothstep(.531,.713,edge));
    sky=mix(sky,tint,apron*smoothstep(.559,.654,edge)*(.86-.56*dusk));
    sky+=apron*exp(-61.*abs(edge-.558))*lit*(.15+.117*alignment)*(1.-dusk);
    float appear=smoothstep(.18,.83,night);
    if(appear>0.){
      vec2 chart=vec2(az*70.028,y*85.);
      float stellar=stars(chart,clock*.85)+.33*stars(chart*1.9,clock*.54);
      sky+=vec3(.79,.91,1.)*appear*stellar*smoothstep(.082,.31,y)*(1.-.6*body);
      float galaxy=exp(-6.8*abs(y-.38-.227*sin(2.*az)));
      sky+=vec3(.124,.086,.22)*galaxy*galaxy*fb(chart*.113)*dusk;
    }
    if(dusk>.12){
      vec3 aurora=curtain(az,y,0.)+.48*curtain(az,y,1.);
      sky+=.734*smoothstep(.12,.98,dusk)*aurora*smoothstep(.105,.189,y);
    }
  }
  float diameter=mix(.042,.049,dusk);
  vec3 moon=disk;
  if(ds<.06&&dusk>0.){
    vec2 at=vec2(dot(d-sun,normalize(vec3(-sun.z,0.,sun.x))),d.y-sun.y)/diameter;
    float seas=fb(at*3.);
    float dust=smoothstep(.39,.63,seas);
    float terminator=smoothstep(-.77,.36,at.x-.33*at.y);
    moon=mix(moon,moon*(1.08-.19*dust-.24*terminator),dusk);
  }
  float aura=exp(-ds*7.85)*(.28-.16*dusk)+exp(-ds*24.)*(.91-.57*dusk);
  sky+=disk*aura;
  sky=mix(sky,moon*(1.88-.75*dusk),1.-smoothstep(diameter-.00085,diameter+.00084,ds));
  sky+=disk*(.028+.016*dusk)*exp(-142.*abs(ds-.107))*(.44+.56*dusk);
  sky=mix(low,sky,smoothstep(-.17,.062,d.y));
  sky+=(grain(gl_FragCoord.xy)-.5)*.0037;
  gl_FragColor=vec4(sky,1.);
  #include <colorspace_fragment>
}
`

// The snow line is determined by steepness and elevation. Light grazes
// individual spurs around a peak while neighbouring gullies stay in shade.
const mountainVertex=`
varying vec3 here,facet,rockPos;
varying vec2 ridge;
attribute vec2 slope;
void main(){
  here=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
  facet=mat3(modelMatrix)*normal;
  rockPos=position;
  ridge=slope;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const mountainFragment=`
uniform vec3 low,mid,high,disk,sun;
uniform float layer,night,clock;
varying vec3 here,facet,rockPos;
varying vec2 ridge;
${granules}
void main(){
  vec3 ray=normalize(here);
  vec3 face=normalize(cross(dFdx(here),dFdy(here)));
  if(dot(face,ray)>0.)face=-face;
  vec3 g=normalize(facet);
  if(dot(g,ray)>0.)g=-g;
  vec3 n=normalize(mix(g,face,.36));
  float y=ray.y;
  float elevation=ridge.x;
  float basin=ridge.y;
  vec2 uv=vec2(atan(rockPos.x,-rockPos.z)*38.1972,rockPos.y*.074);
  float drift=hazeNoise(uv*.66);
  vec2 tilted=uv+vec2(.32*uv.y+.71*drift,.54*drift);
  float strata=hazeNoise(tilted*vec2(2.61,7.96));
  tilted.x+=.28*(hazeNoise(tilted*2.117)-.5)+.13*strata;
  tilted.y+=.48*drift+.081*hazeNoise(tilted*vec2(.93,6.4));
  float fracture=fb(tilted*vec2(1.84,.98)+.15*strata);
  float fine=hazeNoise(tilted*vec2(4.81,4.11)+.4*fracture);
  float corrugation=.53*fracture+.17*strata+.3*fine;
  float frost=smoothstep(-.051,.153,elevation+.064*basin-.019*layer);
  float steep=.568-.21*frost;
  float fall=n.y+(fracture-.5)*.63+.22*(strata-.5)+.18*(basin-.5);
  float snowline=smoothstep(steep-.063,steep+.094,fall);
  snowline=max(snowline,.72*smoothstep(.205,.30,elevation+.06*fracture));
  float shine=dot(n,normalize(vec3(sun.x*2.64,.53,sun.z*.58)));
  float sunward=pow(max(0.,dot(sun,ray)),3.);
  float east=clamp(.33+.46*n.x+.52*n.y-.54*n.z,.0,1.);
  float warm=smoothstep(-.162,.511,shine+.075*east+.52*(corrugation-.5)+.39*(basin-.5));
  float dusk=smoothstep(.51,1.,night);
  vec3 stone=mix(vec3(.114,.128,.236),vec3(.019,.045,.111),night);
  vec3 shadow=mix(vec3(.139,.207,.461),vec3(.052,.134,.254),night);
  vec3 sunrock=mix(vec3(.43,.23,.23),vec3(.067,.191,.273),night);
  vec3 crown=mix(vec3(1.21,.738,.553),vec3(.29,.503,.77),dusk);
  vec3 snow=mix(shadow,crown,warm*.97);
  vec3 rock=mix(stone,sunrock,warm);
  vec3 slate=mix(rock,snow,snowline);
  slate*=.59+.17*east+.34*basin+(.64-.33*snowline)*(corrugation-.45);
  float sill=1.-smoothstep(.017,.119,y);
  float trees=smoothstep(.39,.57,fine*.43+fracture*.57+strata*.15);
  slate=mix(slate,mix(stone,shadow,.31),sill*smoothstep(.8,1.93,layer)*(.29+trees*.37));
  float mist=1.-smoothstep(-.062,.159,y);
  float farRidge=1.-layer*.5;
  float valley=exp(-abs(y-.061-.031*drift)*24.);
  float breathe=clamp(.084+.242*farRidge+mist*.365+sunward*.058,.0,.785);
  vec3 haze=mix(mix(mid,low,.57),high,.34+.21*(1.-sunward));
  haze=mix(haze,vec3(.5,.51,.78),.16*(1.-dusk));
  vec3 result=mix(slate,haze,breathe);
  if(valley>.13){
    vec2 bank=rockPos.xz*.019+vec2(.029,-.021)*clock+drift*.62;
    float veil=smoothstep(.22,.72,hazeNoise(bank));
    float depth=max(0.,.75+.14*layer-.28*basin);
    result=mix(result,mix(low,high,.3),veil*valley*depth*.43);
  }
  result+=disk*sunward*sunward*(.035+mist*.12)*(1.-.64*dusk);
  result+=vec3(.052,.079,.107)*exp(-abs(y-.016)*27.)*dusk;
  gl_FragColor=vec4(result,1.);
  #include <colorspace_fragment>
}`
export function range(uniform,level,layer){
  const {xyz,slope,ids,N,L}=highland(level,layer)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
  geometry.setAttribute('slope',new T.BufferAttribute(slope,2))
  geometry.setIndex(new T.BufferAttribute(ids,1));geometry.computeVertexNormals()
  const n=geometry.attributes.normal
  const v=new T.Vector3(),w=new T.Vector3()
  for(let j=0;j<=L;j++){
    const last=N*(L+1)+j
    v.fromBufferAttribute(n,j).add(w.fromBufferAttribute(n,last)).normalize()
    n.setXYZ(j,v.x,v.y,v.z)
    n.setXYZ(last,v.x,v.y,v.z)
  }
  const mat=new T.ShaderMaterial({uniforms:{...uniform,layer:{value:layer}},
    vertexShader:mountainVertex,fragmentShader:mountainFragment,depthWrite:false,depthTest:false,side:T.DoubleSide})
  return new T.Mesh(geometry,mat)
}
