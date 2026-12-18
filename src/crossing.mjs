// A footbridge for the pack train. It sits high over the exit of
// the third jump. The dusk procession turns up in the ice below it.
import {box,bake,rod,stone,group,light,palette as p,overhead} from './craft.mjs'
import {strata} from './outcrops.mjs'
import {caravan} from './reindeer.mjs'
import {MeshLambertMaterial} from 'three'
import {random} from './route.mjs'
const lead=0x1b2e3c,iron=0x1f4756,bronze=0xbb6435,brick=0x952e22
const pine=0x75382b,cream=0xffe498,ember=0xff9c3a,water=0x2d8086
export const BRIDGE=582
const reach=18.443,deck=13.666,yaw=-.136

function turret(g,sign){
  const bank=group(g,sign*reach,0,0)
  for(const z of [-2.369,2.369]){
    const post=group(bank,0,0,z)
    box(post,lead,0,-6.448,0,2.28,14.145,2.466)
    box(post,brick,0,5.631,0,.893,12.67,.996)
    for(const i of [-1,1]){
      box(post,bronze,i*.448,5.77,0,.166,12.368,1.136)
      rod(post,pine,[i*2.846,-.684,0],[0,-5.346,0],.318,.352,6)
      rod(post,lead,[i*1.49,-.712,0],[0,-6.91,0],.162,.194,6)
    }
    for(const a of [.538,4.18,7.116,9.42]){
      box(post,lead,0,a,0,1.5,.369,1.389)
      box(post,p.snow,0,a+.229,0,1.39,.114,1.377)
    }
    box(post,lead,0,10.113,0,2.437,.483,2.215)
    rod(post,ember,[0,10.303,0],[0,12.697,0],.796,.916,8,'light')
    for(let i of [-1,1])for(let j of [-1,1])box(post,lead,i*.647,11.614,j*.653,.166,2.716,.17)
    for(const y of [10.654,12.186])box(post,bronze,0,y,0,1.896,.124,1.943)
    rod(post,iron,[0,12.586,0],[0,14.98,0],2.16,.146,4)
    rod(post,p.snow,[0,12.989,0],[0,15,0],1.932,.101,4)
    rod(post,bronze,[0,14.499,0],[0,16.487,0],.087,.056,6)
    stone(post,cream,0,16.087,0,.233,.418,.236,'light')
  }
  box(bank,iron,0,6.487,0,1.017,.718,4.91)
  box(bank,bronze,0,7.104,0,1.621,.304,6.215)
  box(bank,p.snow,0,7.39,0,1.655,.267,6.188)
  for(const k of [-1,1])rod(bank,brick,[0,3.527,k*2.31],[0,6.642,0],.262,.188,6)
}
function shelter(g,d){
  // Conceal the wrap inside the two rock galleries. Cut the roof to
  // leave the largest pair of antlers below the eaves.
  const gallery=group(g,24.36*d,0,0)
  gallery.rotation.y=-d*Math.PI/2
  box(gallery,lead,0,2.128,-2.345,6.601,6.216,.813)
  box(gallery,0xff9838,0,2.46,-1.92,4.318,4.936,.131,0,'light')
  for(const k of [-1,1]){
    box(gallery,pine,k*2.96,1.245,-3.547,1.731,9.231,11.676)
    box(gallery,bronze,k*2.23,2.634,2.271,.815,5.268,.614)
    box(gallery,lead,k*2.22,2.734,2.63,.474,5.475,.318)
    box(gallery,water,k*1.92,5.97,-.157,4.526,.548,6.69).rotation.z=-.467*k
    box(gallery,p.snow,k*1.92,6.41,-.157,4.699,.424,6.948).rotation.z=-.467*k
  }
  box(gallery,lead,0,5.317,1.912,6.7,.643,2.147)
  box(gallery,pine,0,5.883,1.621,4.736,1.226,1.96)
  for(const x of [-1,0,1])box(gallery,cream,x,5.814,2.663,.711,.648,.168,0,'light')
}

function linework(g){
  box(g,pine,0,-.643,0,49.14,.946,4.21)
  box(g,p.snow,0,-.112,0,49.04,.225,4.31)
  for(const z of [-1,1]){
    const b=z*2.147
    box(g,brick,0,-.446,b,46.81,.524,.35)
    box(g,lead,0,-1.835,b,44.661,.318,.427)
    const cable=x=>[x,3.924+5.97*(x/reach)**2,b]
    for(let i=-10;i<10;i++){
      const x=i*reach/10,y=x+reach/10,h=(x+y)*.5
      rod(g,lead,[h,-1.863,b],[x,-.396,b],.127,.159,5)
      rod(g,lead,[h,-1.863,b],[y,-.396,b],.127,.159,5)
      rod(g,bronze,cable(x),cable(y),.128,.128,7)
      if(i%2===0)rod(g,lead,cable(x),[x,-1.93,b],.068,.063,5)
      const [u,v,w]=cable(h)
      stone(g,i%2?0xff9448:0xffdb70,u,v,w,.175,.161,.177,'light')
      rod(g,iron,[x,.71,b],[y,.71,b],.043,.043,5)
      rod(g,iron,[x,-.108,b],[x,.922,b],.076,.065,5)
      if(i%4===0){
        rod(g,bronze,[x,-1.873,b],[x,-2.729,b],.073,.073,5)
        rod(g,cream,[x,-3.684,b],[x,-2.731,b],.303,.473,8,'light')
        rod(g,water,[x,-2.818,b],[x,-2.406,b],.732,.061,6)
        rod(g,bronze,[x,-3.913,b],[x,-3.696,b],.197,.452,7)
      }
    }
    for(const k of [-1,1]){
      rod(g,lead,cable(k*reach),[26*k,2.881,b],.146,.145,6)
      rod(g,bronze,[18.48*k,.323,b],[22.69*k,.317,b],.119,.119,6)
    }
  }
  for(let i=-10;i<=10;i++)box(g,lead,i*1.844,-1.429,0,.236,.76,4.133)
}
function banks(root,material){
  const rng=random(73181)
  const stonework=strata(root,rng)
  for(const d of [-1,1]){
    for(let i=0;i<10;i++){
      const z=-26.64+i*5.9
      const k=1-Math.abs(i-4.56)/7
      const y=3.21+6.43*k+7.76*rng()
      const x=d*(29.81+4.09*rng())
      stonework.slab(x,y,z,8.165,6.624,-18,1.06*d,-.517,-.143*d)
      if(i%2)stonework.grove(x-d,y+2.933,z,7.045+rng()*6.717)
      if(Math.abs(z)>5.7){
        const inner=d*(18.24+1.991*rng())
        const h=2.193+6.988*rng()-Math.abs(z)*.374
        stonework.slab(inner,h,z,3.634,4.69,-17,1.196*d,1.386,-.261*d)
        if(z>0)stonework.grove(inner,h+1.056,z-1.427,5.53+rng()*2.176)
      }
    }
    stonework.slab(19.377*d,-1.356,0,4.041,4.51,-17,1.22*d)
  }
  // A weathered second tier catches the light lower down where
  // the main abutments would otherwise read as two flat walls.
  for(let d of [-1,1])for(let j=0;j<28;j++){
    const along=j*2.456-34.3
    const shore=15.014+Math.abs(along)*.127+1.268*rng()
    const h=-5.481+Math.sin(along*.34+d*3)*1.968+4.94*rng()-.18*Math.abs(along)
    const w=1.24+.636*rng()
    stonework.slab(d*shore,h,along,w,2.174,-18,d*.95,-.516,.324*d)
    if(j%2===0&&Math.abs(along)>4.116){
      const v=shore+.75,h2=h+4.258*rng()
      if(j%4===2)stonework.grove(d*v,h2+1.17,along,3.094+2.613*rng())
      stonework.slab(d*v,h2,along,w,2.682,-13.75,d*.634,.916,-.454*d)
    }
  }
  const bluffs=stonework.finish()
  bluffs.material=material||new MeshLambertMaterial({vertexColors:true})
  bluffs.castShadow=false
}
export function overpass(world,r){
  const root=overhead(world,BRIDGE-43,BRIDGE+43,r.center(BRIDGE),r.spine(BRIDGE)+deck,-BRIDGE)
  root.rotation.y=yaw
  const structure=group(root)
  banks(root,world.userData.cliffMaterial)
  linework(structure)
  for(const sign of [-1,1]){
    turret(structure,sign)
    shelter(structure,sign)
  }
  bake(structure,false)
  for(const x of [-reach,reach])light(root,x,11.346,3.122,12.413,0xff953e,.5)
  for(let x of [-7.377,0,7.377])light(root,x,-3.43,2.563,6.971,0xffb442,.461)
  const team=group(root),drive=caravan(team)
  return (a,t,reduced)=>{
    const d=BRIDGE-a.s
    root.visible=d<248&&d>-61
    team.visible=d<148&&d>-21
    if(team.visible)drive(a.elapsed??t,reduced)
  }
}
