// The instrument at East Lookout swings on a horizontal trunnion. The
// slit through the hemispherical shutter is wide enough for the finder
// throughout its sweep. Bearings and lower drum stay fixed in the snow.
import {bake,box,group,light,oval,patch,rod,stone,TAU,palette as p} from './craft.mjs'
import {Pools} from './hearth.mjs'
const lapis=0x17324d,lead=0x132838,patina=0x22898f,copper=0xbd7432
const bronze=0x824b32,brass=0xf5bd63,chalk=0xffeab8,brick=0x9e4e38,teal=0x166471
const lamp=0xffad44,glass=0x72e3ff
export const LOOKOUT=156
const radius=7.14,opening=2.17,cap=16.44

function band(g,c,y,h,r,top=r,n=20,style){
  const drum=rod(g,c,[0,y,0],[0,y+h,0],r,top,n,style)
  drum.rotation.y=Math.PI/n
  return drum
}
function meridian(a,r,u){
  return [Math.sin(u)*r,Math.cos(a)*r*Math.cos(u),Math.sin(a)*r*Math.cos(u)]
}
function shutters(g){
  const step=TAU/36,start=Math.asin(opening/radius)
  const latitudes=[start,start+.106,.602,.861,1.12,1.4,Math.PI/2]
  for(const side of [-1,1]){
    for(let i=0;i<18;i++){
      const a=i*step-Math.PI*.5,b=a+step
      for(let j=1;j<latitudes.length;j++){
        const u=latitudes[j-1]*side,w=latitudes[j]*side
        const enamel=[patina,0x25818c,teal,0x337784][(19*i+j*3)%4]
        const snow=(a>-.54&&a<.48&&j<4&&Math.sin(i*21+j)>.03)
        const tile=(r,tint)=>{
          const pts=[meridian(a,r,u),meridian(b,r,u),meridian(b,r,w),meridian(a,r,w)]
          patch(g,tint,pts,side===1?[0,1,2,0,2,3]:[2,1,0,3,2,0])
        }
        tile(radius,enamel)
        if(snow)tile(radius+.052,p.snow)
        if(i%2===0)rod(g,i===8||i===10?brass:lapis,meridian(a,radius,u),meridian(a,radius,w),.074,.075,4)
      }
      const edge=(a,r)=>meridian(a,r,side*start)
      rod(g,lead,edge(a,radius),edge(b,radius),.223,.223,6)
      rod(g,brass,edge(a,radius+.193),edge(b,radius+.193),.103,.103,5)
      if(i%3===1)stone(g,0xffca6a,...edge(a,radius+.27),.151,.151,.151,'light')
    }
    for(const u of [start+.106,.861,1.4]){
      const pts=Array.from({length:19},(_,i)=>meridian((i-9)*step,radius,side*u))
      for(let j=1;j<pts.length;j++)rod(g,bronze,pts[j-1],pts[j],.058,.058,4)
    }
    // The unlit interiors form the two cheeks of the shutter aperture.
    const r=Math.sqrt(radius*radius-opening*opening)
    const edge=[side*opening,0,0]
    for(let i=0;i<18;i++){
      const pt=k=>[edge[0],r*Math.cos((k-9)*step),r*Math.sin((k-9)*step)]
      patch(g,lead,[edge,pt(i),pt(i+1)],side>0?[2,1,0]:[0,1,2])
    }
  }
  for(let k=0;k<8;k++){
    const a=(k-9)*step,b=(k-8)*step
    const pt=(t,s)=>meridian(t,radius+.05,start*s)
    patch(g,k%2?teal:lapis,[pt(a,1),pt(b,1),pt(b,-1),pt(a,-1)],[0,3,2,0,2,1])
  }
  band(g,lead,-.12,.112,radius-.01)
}

function refractor(g){
  const lens=(tint,z,end,r,r2=r,n=20,style)=>rod(g,tint,[0,0,z],[0,0,end],r,r2,n,style)
  lens(lead,-1.1,6.82,1.49,1.28)
  lens(copper,5,11.86,1.351,1.674)
  lens(0xf19a41,8.12,8.331,1.62,1.64,20,'light')
  for(let j=0;j<14;j++){
    const part=group(g)
    part.rotation.z=j*TAU/14
    for(let k=0;k<6;k++)box(part,k===0||k===5?brass:bronze,0,1.451+.034*k,7.19+k*.683,.091,.103,.72)
    stone(part,chalk,0,1.769,11.47,.08,.1,.08)
  }
  for(const z of [6.28,7.12,10.91,11.72]){
    const w=1.552+(z-5)*.059
    lens(lapis,z-.117,z+.247,w)
    lens(0xf9b95a,z-.11,z+.018,w+.065,w+.065,20,'light')
  }
  lens(teal,11.75,12.989,1.959,1.979)
  lens(0xffbd56,12.91,13.18,2.066,2.066,24,'light')
  lens(lead,13.19,13.276,1.776)
  lens(0x104364,13.27,13.315,1.537)
  lens(0x309cba,13.31,13.338,1.344,1.31,24,'light')
  oval(g,0x117f9a,0,0,13.33,1.21,1.21,.177,'glass')
  oval(g,glass,-.426,.48,13.488,.421,.217,.059,'light').rotation.z=.635
  oval(g,0xe2ffff,-.067,.793,13.472,.149,.122,.047,'light')
  // A small parallel sight, mounted beyond the mouth of the shutter.
  for(const z of [7.93,10.21])rod(g,bronze,[0,1.4,z],[0,2.077,z],.17)
  const finder=group(g,0,2.114,7.12)
  rod(finder,patina,[0,0,0],[0,0,4.528],.266,.326,12)
  for(const z of [0,1,3.71,4.33])rod(finder,0xffc261,[0,0,z],[0,0,z+.174],.42,.42,10,'light')
  rod(finder,glass,[0,0,4.52],[0,0,4.57],.264,.264,10,'light')
  bake(g)
  light(g,0,0,13.56,6.4,0x67eaff,.57)
}

function portico(g){
  // The door faces back up the hill. Carry the steps down through the
  // skirt of the snow so that the bottom tread has a soft edge.
  const porch=group(g)
  porch.rotation.y=-1.284
  for(let j=0;j<7;j++){
    const h=1.326-j*.236,z=8.532+j*.419
    box(porch,bronze,0,h-1.37,z,4.104,2.77,.641)
    box(porch,p.cloud,0,h,z,4.211,.117,.608)
  }
  box(porch,copper,0,2.718,8.616,3.64,3.399,1.192)
  box(porch,lead,0,2.727,9.223,3.01,2.904,.062)
  for(const d of [-1,1]){
    const x=d*.716
    box(porch,teal,x,2.739,9.311,1.332,2.736,.113)
    box(porch,0xffbe60,x,3.247,9.38,1.097,1.195,.069,0,'light')
    box(porch,bronze,x,3.22,9.467,.083,1.353,.138)
    box(porch,bronze,x,3.221,9.462,1.15,.143,.191)
    box(porch,brass,d*.177,2.498,9.42,.09,.503,.086)
    rod(porch,patina,[1.931*d,.236,10.838],[1.931*d,1.42,10.838],.103)
    rod(porch,copper,[1.931*d,1.347,10.838],[1.931*d,2.296,9.171],.091)
    rod(porch,patina,[1.931*d,.756,9.184],[1.931*d,4.092,9.184],.149)
    rod(porch,lamp,[1.931*d,2.851,9.184],[1.931*d,3.47,9.184],.264,.32,6,'light')
    rod(porch,bronze,[1.931*d,3.464,9.184],[1.931*d,3.842,9.184],.413,.057,6)
  }
  box(porch,patina,0,4.209,8.906,5.034,.356,2.391)
  box(porch,p.snow,0,4.418,8.879,5.117,.243,2.473)
  for(let j=-1;j<=1;j++){
    const a=group(g)
    a.rotation.y=-.392+j*.391
    box(a,bronze,0,2.732,8.631,1.673,2.123,.253)
    box(a,0xf68737,0,2.793,8.773,1.214,1.717,.124,0,'light')
    box(a,lead,0,2.716,8.93,.128,1.916,.21)
    box(a,lead,0,3.061,8.901,1.409,.141,.14)
    box(a,p.snow,0,1.848,8.716,1.86,.187,.828)
  }
}
function gallery(g,windows,pos){
  portico(g)
  const n=16,r=7.53,d=r*Math.cos(Math.PI/n)
  for(const [c,y,h,w,top] of [[lapis,-11,15.39,8.73],[p.snow,4.38,.31,8.97,8.7],
    [brick,4.65,5.94,8.08],[copper,4.84,.19,8.37],[bronze,9.12,.5,8.53],
    [lead,9.56,.49,9],[p.snow,9.99,.315,9.03,8.77],[lapis,10.21,3.93,r],
    [bronze,14.12,.51,7.984],[patina,14.55,1.07,8.4,7.1],[brass,15.52,.26,7.679],
    [p.snow,15.78,.284,7.72,7.339],[lapis,16,.443,7.23]])band(g,c,y,h,w,top,n)
  for(let i=0;i<n;i++){
    const f=group(g)
    f.rotation.y=i*TAU/n
    const lit=i%5!==1
    box(f,lead,0,7.063,7.973,1.971,3.67,.227)
    box(f,lit?lamp:teal,0,7.05,8.11,1.432,3.101,.088,0,lit?'light':'paint')
    box(f,lapis,0,7.03,8.194,.113,3.22,.19)
    box(f,lapis,0,7.697,8.218,1.68,.174,.14)
    box(f,p.snow,0,5.311,8.173,2.14,.163,.724)
    box(f,bronze,1.49,6.43,7.972,.29,5.899,.57)
    box(f,lit?0xffd179:lamp,0,12.195,d+.04,2.32,3.179,.08,0,'light')
    for(const x of [-1,1]){
      box(f,lapis,x*.543,12.153,d+.113,.124,3.379,.147)
      box(f,patina,x*1.31,12.181,d+.129,.347,3.845,.317)
    }
    box(f,lead,0,12.932,d+.133,2.554,.168,.162)
    for(const h of [10.653,11.468])box(f,copper,0,h,8.681,3.58,.113,.142)
    for(const x of [-1.709,-.853,0,.851])box(f,lead,x,10.896,8.674,.085,1.25,.094)
    if(i%2===0){
      box(f,brass,-1.632,11.212,8.686,.177,2.184,.184)
      stone(f,chalk,-1.632,12.272,8.686,.287,.481,.277,'light')
    }
    if(!lit||i<10&&i>1)continue
    const a=f.rotation.y
    windows.patch(pos.x+8.19*Math.sin(a),pos.z+8.19*Math.cos(a),a,1.887,6.92,1)
  }
  bake(g)
}

export function telescopePose(t,reduced){
  if(reduced)return {yaw:-.925,elevation:.46}
  return {yaw:-1.049+.234*Math.sin(t*.681+.793),elevation:.524+.12*Math.sin(.633*t+1.3)}
}
export function observatory(world,r){
  const s=LOOKOUT
  const root=group(world,r.center(s)+22.11,r.spine(s)+.5,-s)
  const pools=new Pools(r)
  gallery(group(root),pools,root.position)
  const turntable=group(root,0,cap,0)
  const roof=group(turntable)
  shutters(roof)
  bake(roof)
  const instrument=group(turntable)
  refractor(instrument)
  light(root,-9.12,3.24,2.75,6.1,0xff9222,.583)
  pools.light(root.position.x-10.023,root.position.z+2.823,4.431)
  const glow=light(root,-5.066,12.12,6.957,14.6,0xff9a3f,.363)
  const lightGround=pools.finish(world)
  return (a,t,reduced)=>{
    const d=s-a.s
    root.visible=d<255&&d>-52
    lightGround(.837,root.visible)
    if(!root.visible)return
    const pose=telescopePose(t,reduced)
    turntable.rotation.y=pose.yaw
    instrument.rotation.x=-pose.elevation
    glow.visible=d<128&&d>-8
  }
}
