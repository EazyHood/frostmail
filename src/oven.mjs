// Timo's circular bakehouse. Small radial bricks wrap the oven wall.
// The opening, hearth and copper weather vane each have their own depth.
import {box,rod,group,oval,stone,patch,bake,TAU,C,light,palette as p} from './craft.mjs'
import {random} from './route.mjs'
const coal=0x253143,stonework=0x825558,copper=0x217674,bronze=0xc46a33
const white=0xffe6ae,oak=0x713d2b,sugar=0xfab646
const warm=C(0xffe7cb)
function oven(g){
  const rnd=random(5298)
  const ring=(c,y,h,r,w=r)=>rod(g,c,[0,y,0],[0,y+h,0],r,w,30)
  ring(coal,-2.91,3.12,3.238,3.143)
  ring(stonework,.186,4.176,3.109,3.094)
  const shades=[0x9c4032,0xb5563f,0xb75e46,0xc35b43,0x90372e]
  const arc=(a,b,r,y)=>[r*Math.sin(a+b),y,r*Math.cos(a+b)]
  for(let j=0;j<11;j++)for(let i=0;i<22;i++){
    const d=(i+(j%2)*.5)*TAU/22
    const c=shades[Math.floor(rnd()*shades.length)]
    const r=3.177+rnd()*.039,width=.139
    const h=.242+j*.356
    const face=(x,y,z)=>arc(d,x*width,r+z,h+y)
    const v=[face(-1,0,0),face(1,0,0),face(1,.322,0),face(-1,.322,0),
      face(-1,.322,-.119),face(1,.322,-.119),face(-1,0,-.119),face(1,0,-.119)]
    patch(g,c,v,[0,1,2,0,2,3,3,2,5,3,5,4,0,3,4,0,4,6,2,1,7,2,7,5])
  }
  for(const [color,y,h,r] of [[coal,.17,.19,3.231],[white,.341,.082,3.222],[coal,3.81,.157,3.246],[copper,3.967,.33,3.351],[p.snow,4.249,.121,3.411]]){
    ring(color,y,h,r)
  }
  // Scallops of snow sit on a tiled copper dome.
  const tiles=[[4.31,3.326],[4.921,3.101],[5.598,2.667],[6.264,2.023],[6.745,1.19],[6.95,.72]]
  for(let i=0;i<tiles.length-1;i++){
    const [y,r]=tiles[i],[Y,R]=tiles[i+1]
    ring(i===0?copper:p.snow,y,Y-y+.002,r,R)
  }
  for(let i=0;i<16;i++){
    const d=TAU*i/16
    const q=group(g)
    q.rotation.y=d
    rod(q,copper,[0,4.33,3.349],[0,5.091,3.099],.064,.071,6)
    stone(q,sugar,0,4.174,3.341,.113,.111,.092)
    oval(q,p.snow,0,4.942,3.084,.611,.114+rnd()*.121,.167)
    if(i>1&&i<15&&!(i%3)){
      box(q,oak,0,2.204,3.111,1.431,1.991,.364,.065)
      box(q,white,0,2.21,3.293,1.269,1.798,.214,.046)
      box(q,0xffc268,0,2.219,3.42,1.074,1.581,.074,.017,'light')
      box(q,copper,0,2.22,3.467,.106,1.751,.08)
      for(let y of [1.965,2.522])box(q,copper,0,y,3.472,1.191,.094,.086)
      box(q,bronze,0,1.29,3.287,1.566,.163,.546)
      box(q,p.snow,0,1.391,3.347,1.542,.087,.578)
      for(let s of [-1,1]){
        box(q,copper,s*.978,2.19,3.071,.58,1.841,.13).rotation.y=.19*s
        for(let j of [-1,1])box(q,oak,s*.979,2.19+j*.683,3.15,.566,.109,.12)
      }
    }
  }
  ring(0x874133,5.991,4.993,1.127,.842)
  for(let i=0;i<4;i++)ring(white,7.068+i*.976,.317,1.098-i*.064)
  ring(coal,10.87,.493,1.078)
  ring(p.snow,11.33,.113,1.026)
  for(const t of [0,.25,.5,.75]){
    const x=.76*Math.cos(TAU*t),z=.76*Math.sin(TAU*t)
    rod(g,coal,[x,11.355,z],[x,12.11,z],.079,.081,6)
  }
  ring(copper,11.994,.418,1.257,.401)
  ring(p.snow,12.164,.258,1.143,.519)
  ring(coal,12.304,1.589,.083)
}
function hearth(g){
  box(g,stonework,0,.102,3.061,3.586,2.955,1.288)
  box(g,coal,0,1.282,3.662,2.76,1.534,.374)
  rod(g,coal,[0,1.892,3.353],[0,1.892,3.838],1.32,1.29,32)
  // Warm bricks frame the recessed fire. Cool slate extends under it.
  for(let i=0;i<13;i++){
    const theta=(i+.5)*Math.PI/13
    const o=group(g,1.516*Math.cos(theta),1.906+1.516*Math.sin(theta),3.391)
    o.rotation.z=theta
    box(o,i%2?0xcb8656:0xe7a965,0,0,0,i===6?.728:.495,.341,1.267,.041)
  }
  for(let s of [-1,1])for(let j=0;j<4;j++){
    box(g,j%2?0xc07141:0xd69966,1.52*s,.729+.325*j,3.384,.492,.31,1.29,.025)
  }
  box(g,coal,0,.53,3.798,3.851,.256,1.311,.061)
  box(g,oak,0,.271,3.716,3.673,.31,1.371)
  for(let j of [-1,1]){
    box(g,oak,j*1.528,-.429,4.157,.31,1.61,.31)
    box(g,coal,j*1.528,.226,4.174,.379,.118,.359)
  }
  for(let j=-4;j<=4;j++){
    const z=j*.293
    rod(g,oak,[z,.792,3.88],[z,.791,4.191],.138,.143,8)
    rod(g,0xd08549,[z,.792,4.191],[z,.791,4.219],.099,.105,8)
    box(g,j%2?0xff6f1a:0xffae21,z,.933,4.05,.211,.167,.211,.034,'light')
  }
  // The little loaves wait on a cooling rack next to the fire.
  for(const s of [-1,1]){
    const rack=group(g)
    rack.rotation.y=s*.984
    for(let k of [-1,1])for(let j of [-1,1]){
      box(rack,oak,k*.916,.081,3.469+j*.386,.125,2.428,.127)
    }
    for(let h of [.23,1.209]){
      box(rack,0xae6637,0,h,3.515,2.149,.137,1.09)
      for(let j of [-1,0,1]){
        const x=j*.641
        oval(rack,0xe08a2c,x,h+.215,3.499,.301,.223,.421)
        for(let k of [-1,0,1]){
          oval(rack,white,x,h+.41-Math.abs(k)*.029,3.502+k*.158,.16,.029,.034).rotation.y=.22
        }
      }
    }
  }
}
function croissant(g){
  for(let j=-4;j<=4;j++){
    const t=Math.abs(j)/4,w=.854-.691*t
    const roll=group(g,j*.598,.941*t*t,0);roll.rotation.z=j*.198
    oval(roll,j%2?0xe78323:0xffb43f,0,0,0,.677,w,w*.922)
    oval(roll,white,.143,.772*w,.044,.137,.227*w,.229*w)
  }
  box(g,sugar,0,-.778,0,4.934,.083,.087)
  stone(g,bronze,2.406,-.761,0,.226,.212,.211)
  box(g,copper,-2.19,-.764,0,.373,.393,.097).rotation.z=Math.PI/4
  bake(g)
}

export function kiln(parent){
  const g=group(parent)
  oven(g);hearth(g);bake(g)
  const sign=group(parent,0,13.836,0)
  croissant(sign)
  const flames=[]
  const firelight=light(parent,0,1.691,4.29,6.08,0xff7829,.52)
  for(let i=-4;i<=4;i++){
    const flame=group(parent,i*.237,.951,3.936+Math.sin(i*2.67)*.114)
    for(let j=0;j<2;j++){
      const r=j?.114:.199
      rod(flame,j?0xffe250:0xfb631c,[0,0,.085*j],[.095-.071*j,1.24-.477*j,.122*j],r,.016,7,'light')
      oval(flame,j?0xfff298:0xff761b,0,.209,.043+j*.144,r*1.13,.326,r,'light')
    }
    bake(flame,false);flames.push(flame)
  }
  return (on,t,reduce,a,paint)=>{
    sign.rotation.y=reduce?0:.24*Math.sin(.74*t)+.09*Math.cos(1.71*t)
    const strength=on?1:.58
    firelight.material.opacity=strength*(reduce?.59:.66+.079*Math.sin(t*6.3)+.041*Math.cos(9*t))
    for(let i=0;i<flames.length;i++){
      const f=flames[i],h=1.279-.137*Math.abs(i-4)
      f.scale.y=h*strength*(reduce?1:1+.181*Math.sin(8.1*t+i*1.7)+.114*Math.cos(t*12.4-i))
      f.rotation.z=reduce?0:.211*Math.sin(5.41*t+i)
    }
    const v=parent.position
    if(!on||reduce||Math.hypot(a.x-v.x,a.z-v.z)>151)return
    for(let j=0;j<21;j++){
      const u=(t*.284+j/21)%1
      const k=u*u
      paint.put(v.x+k*a.breeze.x*2.46+Math.sin(j)*.38,v.y+11.66+u*11.131,
        v.z+k*a.breeze.z*2.46+Math.cos(j)*.39,.981+4.11*u,warm,.61*(1-u),3)
    }
  }
}
