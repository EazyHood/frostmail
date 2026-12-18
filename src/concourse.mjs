// Last Station sits on two cantilevered platforms on the far edge of
// the viaduct. Each iron bay is aligned with the local tangent, so the
// viaduct can curve without putting the columns through a passing car.
import {group,box,rod,pipe,patch,oval,stone,instances,bake,palette as p} from './craft.mjs'
import {rail,railY} from './valley.mjs'

const iron=0x243147,copper=0x247077,vermilion=0xa6432b,cream=0xffdb94
const gold=0xf0ab50,ice=0xd0e7f3,lamp=0xffd077
function truss(){
  const g=group()
  const beam=(c,a,b,r=.062)=>rod(g,c,a,b,r,r,6)
  box(g,iron,0,-.594,5.87,9.14,.898,7.27)
  box(g,0x915344,0,.086,5.97,9.12,.751,6.92)
  box(g,ice,0,.417,5.967,9.132,.25,7.113)
  box(g,gold,0,.546,2.985,9.16,.012,.28)
  for(let s of [-1,1]){
    const z=6.59+s*2.79
    box(g,copper,0,7.62,z,9.318,.422,.442)
    box(g,cream,0,7.671,z-.25,9.352,.091,.07)
    box(g,copper,0,8.153+s*.486,z,9.31,.43,1.13)
    box(g,p.snow,0,8.44+s*.48,z,9.366,.224,1.199)
    const q=i=>[4.52*Math.cos(Math.PI*i/16),4.25+3.12*Math.sin(Math.PI*i/16),z]
    const arch=Array.from({length:17},(_,i)=>q(i))
    pipe(g,iron,arch,.174,16,6)
    pipe(g,gold,arch.map(([x,y,z])=>[x,.942*y+.274,z-.027]),.057,16,5)
    for(let j=1;j<16;j+=2){
      const a=q(j)
      beam(copper,a,[a[0],7.51,z],.071)
      if(s<0)stone(g,gold,a[0],a[1],z-.176,.098,.098,.11)
    }
  }
  // Each of the aged glass panes reflects a slightly different sky.
  for(let k=0;k<6;k++){
    const x=(k-2.5)*1.525
    box(g,k%2?0x6eaeb5:0x629ca9,x,8.383,6.585,1.549,.14,5.43).rotation.x=-.172
    beam(copper,[x+.731,7.969,4.14],[x+.731,8.792,9.085],.093)
    box(g,0xc1deeb,x,8.005,4.418,1.54,.14,.553+Math.sin(k)*.164,.031).rotation.x=-.172
  }
  for(let side of [-1,1]){
    const x=4.484*side
    for(let z of [3.8,9.38]){
      rod(g,iron,[x,.5,z],[x,7.83,z],.184,.12,8)
      box(g,vermilion,x,1.02,z,.421,.96,.42)
      for(let t of [1.52,4.28,7.38])box(g,gold,x,t,z,.472,.138,.472)
    }
    beam(iron,[x,-.71,9.19],[x,-3.81,2.51],.214)
    beam(copper,[x,-.88,4.26],[x,-2.16,6.88],.121)
    beam(iron,[x,-.84,6.923],[x,-2.34,5.86],.143)
    beam(iron,[x,6.56,3.8],[x,8.11,9.38],.104)
  }
  for(let i=-3;i<=3;i++){
    const x=i*1.246
    box(g,iron,x,1.41,9.17,.083,1.74,.079)
    if(i%2!==0)box(g,copper,x,1.51,9.17,.21,.21,.115).rotation.z=Math.PI/4
  }
  box(g,iron,0,2.33,9.15,9.37,.132,.14)
  box(g,copper,0,1.16,9.15,9.37,.119,.16)
  // A pear-shaped pendant is deliberately above every carriage roof.
  box(g,iron,0,7,6.528,.073,1.95,.073)
  rod(g,iron,[0,6.186,6.528],[0,6.56,6.528],.798,.144,12)
  rod(g,gold,[0,6.164,6.528],[0,6.21,6.528],.807,.808,12)
  oval(g,lamp,0,6.12,6.528,.521,.445,.521,'light')
  return bake(g,false)
}
function postHall(){
  const g=group()
  box(g,iron,0,-.51,8.699,9.61,1.261,13.381)
  box(g,0x954832,0,3.7,9.11,8.83,8.32,10.58)
  box(g,copper,0,7.72,8.371,10.6,1.29,11.4)
  box(g,cream,0,8.339,8.371,10.72,.216,11.5)
  box(g,p.snow,0,8.556,8.371,10.85,.233,11.62)
  for(let s of [-1,1]){
    for(let k of [1.67,3.49]){
      box(g,iron,s*k,3.611,3.792,1.476,5.156,.266)
      box(g,0xffb75e,s*k,3.629,3.635,1.229,4.711,.139,0,'light')
      box(g,iron,s*k,3.734,3.496,.089,4.923,.123)
      for(let t of [2.55,4.134,5.31])box(g,iron,s*k,t,3.479,1.37,.104,.133)
    }
    box(g,copper,s*4.327,4.33,3.78,.395,9.31,.49)
    box(g,copper,s*4.252,3.934,10.6,.477,7.67,10)
    for(let j of [7.29,9.73,12.17]){
      box(g,iron,s*4.617,4.53,j,.361,5.116,1.88)
      box(g,lamp,s*4.79,4.53,j,.137,4.73,1.453,0,'light')
      box(g,iron,s*4.84,4.53,j,.149,4.83,.137)
      box(g,iron,s*4.84,4.53,j,.176,.133,1.61)
    }
    rod(g,iron,[s*4.02,-1.113,14.5],[s*1.46,-8.23,2.34],.574,.688,6)
    rod(g,copper,[s*3.794,-.953,6.31],[s*2.7,-4.43,8.7],.26,.283,5)
    const gable=group(g,0,0,s===1?2.69:14.012)
    if(s===1)gable.rotation.y=Math.PI
    patch(gable,vermilion,[[-5.19,8.413,0],[5.19,8.413,0],[0,13.11,0]],[0,1,2])
    for(let j of [-1,1]){
      rod(gable,copper,[0,13.079,.08],[j*5.579,8.227,.08],.323,.283)
      rod(gable,cream,[0,12.84,.293],[j*5.369,8.161,.293],.068,.091)
    }
    // Roundel of the valley post, an envelope set into the gable.
    rod(gable,iron,[0,9.82,-.032],[0,9.82,.25],1.87,1.794,24)
    rod(gable,gold,[0,9.82,.22],[0,9.82,.362],1.71,1.624,24)
    rod(gable,copper,[0,9.82,.35],[0,9.82,.439],1.479,1.48,24)
    box(gable,cream,0,9.836,.46,2.07,1.266,.099,.024,'light')
    for(let j of [-1,1])rod(gable,vermilion,[j*1.014,10.39,.533],[0,9.739,.528],.067,.061,6)
    stone(gable,vermilion,0,9.71,.55,.211,.211,.089)
    for(let j of [0,1]){
      box(g,j?p.snow:copper,2.784*s,10.695+j*.302,8.44,7.715,.41-j*.073,12.39+j*.08).rotation.z=-s*.714
    }
  }
  rod(g,gold,[0,12.69,8.43],[0,17.662,8.43],.084,.077,6)
  stone(g,gold,0,17.64,8.43,.185,.244,.185)
  for(let n of [-1,1])patch(g,0xc83421,[[0,17.403,8.43],[3.966,17.095,8.49],[3.213,16.459,8.51],[3.913,15.922,8.49],[0,15.773,8.43]],
    n===1?[0,2,1,0,4,2,2,4,3]:[0,1,2,0,2,4,2,3,4])
  return bake(g,false)
}
function seat(){
  const g=group()
  for(let s of [-1,1]){
    box(g,iron,s*1.455,.966,7.346,.164,.91,.687)
    box(g,iron,s*1.455,1.893,7.618,.149,1.16,.139)
  }
  box(g,vermilion,0,1.44,7.401,3.64,.156,.891)
  for(let y of [1.89,2.217])box(g,vermilion,0,y,7.73,3.74,.264,.172)
  for(let j=0;j<2;j++){
    const x=j*.846-2.81
    box(g,j?0x965033:0xae7435,x,.833+j*.137,6.882,.739,.606+j*.289,.786)
    for(let u of [-1,1])box(g,iron,x+.214*u,.861+j*.153,6.882,.069,.655+j*.32,.812)
    box(g,gold,x,.883,6.412,.307,.246,.071)
  }
  return bake(g,false)
}
export function concourse(world){
  const yaw=x=>-Math.atan((rail(x+1)-rail(x-1))*.5)
  const pose=x=>[x,railY(x),rail(x),yaw(x),1/Math.cos(yaw(x)),1]
  // Centre hall stands directly on the pier at x = -27. Its width
  // replaces one bay and overlaps the neighbouring fascia by 14 cm.
  const hall=postHall()
  const platforms=[-54,-45,-36,-18,-9,0,9,18,27].map(pose)
  for(const [form,poses] of [[truss(),platforms],[hall,[pose(-27)]],[seat(),platforms.filter((_,j)=>j%2===0)]]){
    instances(world,form,poses,false)
  }
}
