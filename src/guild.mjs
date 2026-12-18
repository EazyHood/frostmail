// The Bellmakers' guild keeps the road clock. An orrery above the arch
// follows the swinging weights in the paired lantern towers.
import {group,bake,patch,box,rod,light,stone,TAU,mesh,v,overhead} from './craft.mjs'
import {Pools} from './hearth.mjs'
import {ramp} from './route.mjs'
import * as T from 'three'

const eave=0x113249,red=0x903d35,brick=0xb05b45,plum=0x54313c
const gold=0xd78735,amber=0xffac3e,linen=0xffe1af,frost=0xe2edff
const verdigris=0x226375,copper=0x26828a
export const GUILD=842

function ring(g,color,x,y,z,r,w,style,steps=32){
  return mesh(g,new T.TorusGeometry(r,w,5,steps),color,x,y,z,style)
}
function dial(g,color,x,y,z,r,w,style,n=32){
  return rod(g,color,[x,y,z-w],[x,y,z],r,r,n,style)
}
function pointOn(a,r,z){return [r*Math.sin(a),r*Math.cos(a),z]}
function star(g,x,y,z,r,tint=0xffba51,n=4){
  const art=group(g,x,y,z)
  for(let j=0;j<n;j++){
    const a=j*TAU/n
    const pts=[[0,0,.17*r],pointOn(a-.44*TAU/n,r*.234,0),pointOn(a,r,0),pointOn(a+.44*TAU/n,r*.234,0)]
    patch(art,tint,pts,[0,2,1,0,3,2],'light')
  }
}
function flare(g,x,y,z,w){
  box(g,plum,x,y,z,.41*w,1.41*w,.41*w)
  rod(g,0xffcf76,[x,y-.48*w,z],[x,y+.49*w,z],.421*w,.544*w,6,'light')
  rod(g,gold,[x,y+.45*w,z],[x,y+.93*w,z],.61*w,.148*w,6)
}
function drum(g,col,a,b,lo,hi=lo,n=8,style){
  const part=rod(g,col,[0,a,0],[0,b,0],lo,hi,n,style)
  part.rotation.y=Math.PI/n
  return part
}
function story(g,y,r,h,n,lamp){
  drum(g,eave,y,y+h,r,r,n)
  for(let j=0;j<n;j++){
    const face=group(g,0,y)
    face.rotation.y=j*TAU/n
    const d=r*Math.cos(Math.PI/n)
    const w=2*Math.sin(Math.PI/n)*r
    box(face,lamp,0,h*.5,d+.018,w*.78,h*.823,.079,0,'light')
    box(face,plum,0,h*.671,d+.069,w*.85,h*.08,.158)
    box(face,eave,0,h*.47,d+.091,w*.073,h*.924,.16)
    box(face,gold,w*.483,h*.5,d+.029,w*.084,h,.257)
  }
}
function finial(g,h,r){
  drum(g,eave,h,h+.29,r,r+.09)
  drum(g,frost,h+.3,h+.59,r+.14,r-.08)
  drum(g,verdigris,h+.53,h+r*.83,r,r*.37)
  drum(g,copper,h+r*.83,h+r*1.71,r*.37,r*.071)
  for(let i=0;i<8;i++){
    const a=(i+.5)*TAU/8
    const pt=(y,w)=>[w*Math.cos(a),y,w*Math.sin(a)]
    rod(g,gold,pt(h+.56,r),pt(h+r*.83,r*.37),r*.029,r*.026,5)
    rod(g,gold,pt(h+r*.83,r*.37),pt(h+r*1.71,.05*r),r*.026,r*.019,5)
  }
  const top=h+r*1.74
  drum(g,gold,top-.43,top+2.8,r*.051,.057)
  stone(g,gold,0,top+.17,0,r*.152,r*.165,r*.152)
  star(g,0,top+2.26,.08,.877,0xffd176)
}
function turret(parent,sign){
  const g=group(parent,sign*18.23,0,0)
  drum(g,plum,-12,5.81,6.74,6.24)
  drum(g,brick,5.8,21.31,6.21,5.86)
  for(let i=0;i<8;i++){
    const side=group(g)
    side.rotation.y=i*TAU/8
    const x=2.28
    box(side,red,x,12,5.417,.927,25.6,.936)
    box(side,gold,x,13.6,5.936,.26,20.88,.24)
    for(let k=0;k<3;k++){
      const y=3.53+5.48*k
      box(side,eave,0,y+.515,5.86,2.656,3.51,.255)
      dial(side,eave,0,y+2.15,5.994,1.338,.253,null,16)
      box(side,k===0?amber:linen,0,y+.46,6.03,2.227,3.153,.126,0,'light')
      dial(side,linen,0,y+2.04,6.13,1.114,.111,'light',16)
      for(let j of [-1,1])box(side,eave,j*.379,y+.927,6.185,.137,4.224,.089)
      box(side,plum,0,y+1.93,6.201,2.532,.154,.156)
      box(side,plum,0,y-1.166,6.19,3.22,.27,.62)
      box(side,frost,0,y-.977,6.226,3.37,.175,.611)
    }
  }
  drum(g,plum,18.14,18.86,6.42,7.215)
  drum(g,gold,18.86,19.42,7.24)
  drum(g,frost,19.42,19.91,7.33,7.07)
  story(g,19.91,5.66,5,8,0xffc657)
  drum(g,verdigris,24.8,28.6,7.037,3.48)
  drum(g,frost,26.81,28.8,5.6,3.68)
  story(g,28.77,3.205,4.504,8,0xffe591)
  finial(g,33.062,4.17)
}
function arch(g){
  const divisions=36
  // Points follow one ellipse from right springer to left springer.
  const pnt=(j,dist,z)=>{
    const a=j*Math.PI/divisions
    return [(13.4+dist)*Math.cos(a),4.67+(10.1+dist)*Math.sin(a),z]
  }
  function strip(a,b,c,d,tint){
    patch(g,tint,[a,b,c,d,d,c,b,a],[0,1,2,2,3,0,4,5,6,6,7,4])
  }
  for(let j=0;j<divisions;j++){
    const a=pnt(j,0,5.318),b=pnt(j+1,0,5.318)
    strip(a,b,pnt(j+1,0,-5.339),pnt(j,0,-5.339),j%2?plum:red)
    for(const d of [-1,1]){
      const z=d*5.26
      strip(pnt(j,0,z),pnt(j+1,0,z),[b[0],22,z],[a[0],22,z],brick)
      strip(pnt(j+.038,0,z+.135*d),pnt(j+.963,0,z+.135*d),pnt(j+.963,2.26,z+.135*d),pnt(j+.038,2.26,z+.135*d),j%2?0xc98155:0x9a5839)
      for(const [r,color] of [[.061,gold],[1.98,plum],[2.27,frost]]){
        rod(g,color,pnt(j,r,z+.21*d),pnt(j+1,r,z+.21*d),.14,.14,5)
      }
      if(j%3===1){
        const [x,y]=pnt(j+.5,1.02,z)
        dial(g,plum,x,y,z+.423*d,.48,.23,null,8)
        dial(g,linen,x,y,z+.545*d,.316,.23,'light',8)
      }
    }
    for(const d of [-1,1])rod(g,0xffc773,pnt(j,-.038,d*3.631),pnt(j+1,-.038,d*3.631),.085,.085,5,'light')
  }
  box(g,plum,0,22.34,0,31.32,.877,11.89)
  box(g,frost,0,22.91,0,31.54,.434,12.22)
  for(const side of [-1,1]){
    for(const x of [-11,-9,-7,7,9,11]){
      box(g,plum,x,19.7,5.385*side,1.872,3.72,.32)
      box(g,0xffcf82,x,19.7,5.544*side,1.39,3.262,.21,0,'light')
      box(g,plum,x,19.7,5.69*side,.139,3.358,.201)
      box(g,plum,x,19.776,5.679*side,1.683,.211,.222)
      flare(g,x,23.81,5.52*side,.961)
    }
  }
}
function orrery(parent){
  const housing=group(parent,0,21.79,5.58)
  dial(housing,eave,0,0,.34,6.78,7.49,null,48)
  dial(housing,brick,0,0,.51,6.71,.253)
  ring(housing,gold,0,0,.68,6.525,.189,'paint',60)
  dial(housing,eave,0,0,.74,6.24,.304,null,48)
  dial(housing,0xffce82,0,0,.82,4.95,.164,'light',48)
  ring(housing,plum,0,0,.89,4.81,.192)
  for(let j=0;j<60;j++){
    const spoke=group(housing)
    spoke.rotation.z=TAU*j/60
    const hour=j%5===0
    box(spoke,hour?linen:gold,0,5.52,.794,hour?.316:.144,hour?1.038:.446,.252,0,hour?'light':'paint')
    if(j%10===0)star(spoke,0,5.49,1.048,.631,amber)
    if(j>=12)continue
    rod(spoke,plum,[0,0,.997],[0,4.89,.997],.16,.091,5)
    ring(spoke,plum,0,3.529,.944,.885,.082,'paint',16)
  }
  ring(housing,plum,0,0,1.12,2.384,.19)
  dial(housing,verdigris,0,0,1.16,2.37,.331)
  for(const d of [-1,1]){
    rod(housing,gold,[d*3.57,3.7,0],[d*3.57,7.81,0],.333,.17,6)
    flare(housing,d*3.57,7.79,0,.924)
    for(let j=0;j<3;j++){
      const x=d*(6.2+j*.12),y=1.84+j*.863
      const end=10.7+j*.719
      const pts=[[x,y,0],[d*end,y+1.21+j*.231,0],[d*(end-1.44),y+.076,0],[x,y-.6,0]]
      patch(housing,amber,pts, d>0?[0,2,1,0,3,2]:[0,1,2,0,2,3],'light')
    }
  }
  bake(housing)
  const sun=group(parent,0,21.79,7.121)
  star(sun,0,0,.082,2.354,amber,10)
  dial(sun,gold,0,0,.327,1.09,.32,null,16)
  dial(sun,linen,0,0,.439,.829,.133,'light',16)
  bake(sun)
  const track=group(parent,0,21.79,7.89)
  // The small sun, a brass planet and its moon orbit a common hub.
  ring(track,gold,0,0,0,3.445,.152,'paint',44)
  rod(track,plum,[0,0,0],[0,4.375,0],.21,.102,6)
  dial(track,plum,0,3.491,.36,.873,.611)
  dial(track,0xffe8ad,0,3.491,.389,.646,.352,'light',16)
  dial(track,eave,.283,3.67,.431,.558,.225,'paint',16)
  star(track,0,-3.445,.3,1.398,0xff674a,5)
  bake(track)
  const gears=[]
  for(const sign of [-1,1]){
    const wheel=group(parent,sign*9.068,15.55,6.189)
    ring(wheel,gold,0,0,0,2.22,.32)
    ring(wheel,0xffb548,0,0,.215,2.125,.083,'light')
    for(let i=0;i<18;i++){
      const spoke=group(wheel)
      spoke.rotation.z=i*TAU/18
      box(spoke,gold,0,2.442,0,.552,.727,.355)
      if(i%3===0)box(spoke,gold,0,.984,0,.32,2.14,.371)
    }
    dial(wheel,eave,0,0,.336,.844,.714,null,12)
    star(wheel,0,0,.476,.71)
    gears.push(bake(wheel))
  }
  const weights=[]
  for(const d of [-1,1]){
    const pivot=group(parent,18.23*d,18.2,7.633)
    dial(pivot,plum,0,0,.081,.837,2.317,'paint',12)
    for(let k of [-1,1])rod(pivot,gold,[.28*k,0,.126],[.37*k,-9.8,.126],.138,.174,6)
    dial(pivot,plum,0,-10.08,.336,1.86,.85,null,24)
    ring(pivot,gold,0,-10.08,.426,1.622,.215)
    star(pivot,0,-10.08,.698,1.56,amber,8)
    dial(pivot,linen,0,-10.08,1.14,.49,.577,'light',16)
    weights.push(bake(pivot))
  }
  const glow=light(parent,0,21.79,8.8,21,0xffab54,.337)
  return (t,reduce,live)=>{
    // A ten-metre pendulum. Gravity sets the half-period, with one
    // release of the escape wheel at either end of the swing.
    const beat=t*Math.sqrt(9.81/10.08)
    const tooth=(beat+Math.PI*.5)/Math.PI
    const tick=Math.floor(tooth)+ramp(tooth%1,.82,.997)
    const phase=reduce?.239:t*.157
    sun.rotation.z=phase*1.41
    track.rotation.z=-phase-.631
    for(const [j,gear] of gears.entries()){
      const d=j?1:-1
      gear.rotation.z=reduce?.641:d*(phase*2.86+tick*TAU/18)
      weights[j].rotation.z=reduce?d*.21:d*.287*Math.sin(beat)
    }
    glow.material.opacity=.121+live*(.32+(reduce?0:.051*Math.sin(t*1.12)))
  }
}
export function guild(world,r){
  const x=r.center(GUILD),y=r.spine(GUILD)
  const hall=overhead(world,GUILD-13,GUILD+13,x,y,-GUILD)
  hall.rotation.y=-Math.atan((r.center(GUILD+2)-r.center(GUILD-2))*.25)
  const shell=group(hall)
  for(const sign of [-1,1])turret(shell,sign)
  arch(shell)
  bake(shell)
  const run=orrery(hall)
  const pools=new Pools(r)
  hall.updateMatrixWorld(true)
  for(const sign of [-1,1]){
    for(const offset of [-.74,0,.74]){
      const yaw=-sign*Math.PI/2+offset
      const loc=v(sign*18.23+6.14*Math.sin(yaw),0,6.14*Math.cos(yaw)).applyMatrix4(hall.matrixWorld)
      pools.patch(loc.x,loc.z,yaw+hall.rotation.y,3.14,6.08,1)
      pools.light(loc.x,loc.z,4.81)
    }
  }
  const project=pools.finish(world)
  return (a,t,reduce)=>{
    hall.visible=a.s>GUILD-291&&a.s<GUILD+52
    project(.79,hall.visible)
    if(hall.visible)run(t,reduce,ramp(a.s,GUILD-197,GUILD-91))
  }
}
