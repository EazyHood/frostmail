// The line disappears into cut stone portals beyond the sled boundary.
// Recessed side walls hide the vehicles before the rolling stock recycles.
import {v,group,box,bake,patch,rod,oval,palette as p} from './craft.mjs'
import {rail,railY,LIMIT} from './valley.mjs'
import {strata} from './outcrops.mjs'
import {random} from './route.mjs'

function watch(portal,side){
  const tower=group(portal,1.52,11,7.17*side)
  const turret=(c,y,to,w,d=w,style)=>rod(tower,c,[0,y,0],[0,to,0],w,d,8,style)
  turret(0x924837,-1.5,3.12,2.68,2.28)
  turret(0x503339,3,3.7,2.82,3.06)
  turret(p.snow,3.69,4,3.11,3.04)
  turret(0xfab957,4,6.31,2.25,2.25,'light')
  for(let j=0;j<8;j++){
    const bay=group(tower)
    bay.rotation.y=j*Math.PI/4
    box(bay,p.navy,0,5.05,2.24,.192,2.5,.231)
    box(bay,p.navy,0,4.75,2.21,1.77,.112,.132).rotation.y=.13
  }
  turret(0x155463,6.1,6.55,2.74,3.42)
  turret(0x254257,6.49,11.9,3.49,.31)
  turret(p.snow,6.8,11.93,3.42,.33)
  turret(0xc3883d,11.9,14.67,.21,.08)
  oval(tower,0xffbd54,0,12.26,0,.48,.6,.48,'light')
  box(tower,p.berry,-1.36,14.01,0,2.78,1.06,.12)
  box(tower,p.milk,-.99,14.01,0,.28,1.06,.14)
}

function massif(portal,side,rng){
  const {slab,grove,finish}=strata(portal,rng)
  const spur=side>0?-1:1
  // No broad rock crosses the bore until well behind its dark back wall.
  slab(54,25,0,16,27,-66,6,-2,.08)
  slab(68,38,-spur*12,14,16,-66,2,7,.7)
  slab(23,17,1,11,14,10,0,0,.04)
  for(let sign of [-1,1]){
    const along=sign===spur
    const bend=along?15:0
    for(let k=0;k<6;k++){
      const z=sign*(18+8.02*k)
      const x=17+bend+(along?4:-2)*k
      const cap=9+rng()*14+Math.sin(.98*k)*9-2.7*k
      slab(x,cap,z,10+rng()*4,7.9,-65,-6,sign*7,.16*sign)
      slab(x-11,cap*.51-4-rng()*6,z+3*sign,6.65,7.97,-61,-9,sign*3,.15)
      const shelf=cap*.28-rng()*11-12
      slab(x-16,shelf,z+2*sign,6.54,8.75,-56,-6,sign*2,.08)
      if(k!==0&&k!==3)slab(x+13,cap+10,z,11,9.52,-64,-2,7*sign,-.28)
      for(let j=0;j<3;j++){
        grove(x-3+rng()*6,cap+1.08,z+sign*(2.38*j-3),8+rng()*7)
        grove(x-17+2*Math.sin(k*7+j),shelf+1.31,z+sign*(3.34*j-1),9+4*Math.cos(k*5+j*12.1))
      }
    }
    slab(6,1,sign*14,7,6,-57,-4,2*sign,.06)
    slab(4,-8,sign*11.4,8,7,-59,-2,sign,.26)
    // A flared abutment continues the masonry below the deck.
    for(let j=0;j<7;j++){
      const r=j*.185
      box(portal,j%2?0x84504a:0x734649,-.71-r*.54,6.13-4.63*j,sign*8.034,2.31+r,4.798,3.63+r)
      box(portal,0xa7654d,-.74-r*.55,8.25-4.63*j,sign*8.036,2.69+r,.53,3.92+r)
      box(portal,p.snow,-.82-r*.55,8.55-4.63*j,sign*8.035,2.61+r,.25,4.03+r)
    }
    for(let j=0;j<15;j++){
      const z=sign*(4.43+j*.448)
      rod(portal,0xb5dcef,[-1.55,9.51,z],[-1.55,9.1-2.31*rng()**2,z],.053+rng()*.147,.018,5)
    }
  }
  finish()
  watch(portal,spur)
}

export function tunnel(world,x){
  const side=Math.sign(x)
  const portal=group(world,x,railY(x),rail(x))
  const tangent=(rail(x+2)-rail(x-2))*.25
  portal.rotation.y=-Math.atan(tangent)+(side<0?Math.PI:0)
  const rng=random(7339+x)
  const cord=0xa36650
  const dark=0x232339
  box(portal,0x111326,31.6,4,0,1,10,11)
  box(portal,0x2e303c,16,-.53,0,33,1,7.9)
  box(portal,0x5a3d44,15.97,9.5,0,33,3,24)
  box(portal,p.snow,13.43,11.632,0,29.9,1.35,26,.47)
  box(portal,0x714638,8,-6.4,0,17,12,23)
  box(portal,0x594040,9,-31,0,18,42,18)
  for(let sign of [-1,1]){
    box(portal,dark,16,4.22,sign*8.157,33,9.5,9.18)
    box(portal,0x8c4e42,8,4,sign*8,17,8,8.98)
    for(let j=0;j<5;j++)box(portal,cord,-.72,.43+j*.935,3.99*sign,1.19,.901,1.05,.042)
    box(portal,0x512f33,-.76,3.84,sign*5.865,1.22,1.87,.158)
    oval(portal,0xffc25a,-1.47,3.91,sign*5.865,.135,.418,.338,'light')
  }
  const both=(a,b,c,d,col)=>patch(portal,col,[a,b,c,d,d,c,b,a],[0,1,2,2,3,0,4,5,6,6,7,4])
  for(let j=0;j<21;j++){
    const arc=(u,d,r)=>[d,4.6+Math.sin(u*Math.PI/21)*r,Math.cos(u*Math.PI/21)*r]
    const a=arc(j,-1.04,3.52),b=arc(j+1,-1.04,3.52)
    both(a,b,arc(j+1,-1.04,4.55),arc(j,-1.04,4.55),j%2?0xb6734f:0x955439)
    both(a,b,arc(j+1,14.7,3.52),arc(j,14.7,3.52),dark)
    const c=arc(j,-.49,4.27),d=arc(j+1,-.49,4.27)
    both(c,d,[-.49,9.3,d[2]],[-.49,9.3,c[2]],0x7f473c)
    rod(portal,0xffeecc,arc(j,-1.17,4.47),arc(j+1,-1.17,4.47),.087)
  }
  massif(portal,side,rng)
  for(let i=0;i<2;i++)box(portal,i?p.snow:cord,-1,9.4+i*.29,0,1.26,.35,23.7)
  bake(portal,false)
  portal.updateMatrix()
  const tmp=v(),inverse=portal.matrix.clone().invert()
  for(const piece of portal.children){
    const pos=piece.geometry.attributes.position
    for(let i=0;i<pos.count;i++){
      tmp.fromBufferAttribute(pos,i).applyMatrix4(portal.matrix)
      const distance=Math.hypot(tmp.x,tmp.z)
      if(distance>=LIMIT+8)continue
      const f=(LIMIT+8)/distance
      tmp.x*=f;tmp.z*=f
      tmp.applyMatrix4(inverse)
      pos.setXYZ(i,tmp.x,tmp.y,tmp.z)
    }
    piece.geometry.computeVertexNormals()
  }
  return portal
}
