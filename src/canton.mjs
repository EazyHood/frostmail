// Painted timber upper floors over an ashlar cellar. The roof spreads
// past the front so its scalloped bargeboards pick up the dawn light.
import {group,box,rod,patch,palette as p} from './craft.mjs'
const pine=0x154951,fir=0x113441,iron=0x253749,walnut=0x643129,oak=0xad5831
const lime=0xffdaa2,red=0xad3528,gilt=0xea9c3e
export function sash(g,x,y,z,w=1.5,h=2.27,shutters=true,cream=0xffd986){
  box(g,walnut,x,y,z,w+.33,h+.29,.421)
  box(g,cream,x,y,z+.233,w,h,.071,0,'light')
  box(g,fir,x,y+.19*h,z+.302,w+.031,.117,.081)
  box(g,fir,x,y,z+.309,.122,h,.096)
  box(g,iron,x,y-.552*h,z+.233,w+.58,.266,.612)
  box(g,p.snow,x,y-.552*h+.165,z+.246,w+.72,.12,.631)
  if(shutters)for(const d of [-1,1]){
    const xx=x+d*(.62*w+.241)
    box(g,pine,xx,y,z+.157,.391*w,h+.08,.193).rotation.y=-d*.32
    box(g,gilt,xx,y+.367*h,z+.248,.387*w,.144,.223)
    box(g,gilt,xx,y-.367*h,z+.248,.387*w,.144,.223)
  }
}
export function gable(g,w,d,y,h,coat=red,facade=walnut){
  const slope=Math.hypot(w,h),pitch=Math.atan2(h,w)
  for(const sign of [-1,1]){
    const z=sign*d
    patch(g,facade,[[-w,y,z],[w,y,z],[0,y+h,z]],sign>0?[0,1,2]:[2,1,0])
    for(let j=1;j<=3;j++){
      const r=j*.238,dx=w*r,up=h*(1-r)
      box(g,oak,sign*dx,y+up*.468,d+.091,.22,up,.213)
    }
    box(g,walnut,0,y,z,.21,.283,.98)
    box(g,coat,sign*w*.5,y+h*.5,0,slope+1.785,.47,d*2+2.79).rotation.z=-sign*pitch
    box(g,p.snow,sign*w*.5,y+h*.5+.461,0,slope+1.984,.507,d*2+2.84).rotation.z=-sign*pitch
    for(let i=0;i<2;i++){
      const trim=box(g,i?lime:walnut,sign*w*.5,y+h*.5-(i?.304:.079),d+1.37,slope+1.835,i?.116:.7,.277+i*.067)
      trim.rotation.z=-sign*pitch
    }
    for(let i=0;i<8;i++){
      const t=(i+.81)/8
      const u=t*(w+.834)
      const pt=y+h*(1-u/w)-.55
      rod(g,walnut,[sign*u,pt+.241,d+1.28],[sign*u,pt-.314,d+1.28],.234,.103,5)
      box(g,0xffc661,sign*u,pt-.21,d+1.421,.169,.164,.164,0,'light')
    }
    const n=Math.round(d*2.1)
    for(let j=0;j<n;j++){
      const z=-d+j*2*d/n
      rod(g,p.cloud,[sign*(w+.764),y-.11,z],[sign*(w+.764),y-.545-Math.cos(j*11)**4,z+.006],.171,.026,5)
    }
  }
  box(g,walnut,0,y,d+.291,2*w+.42,.55,.47)
  box(g,gilt,0,y+.279,d+.294,2*w+.62,.095,.535)
  box(g,p.snow,0,y+h+.447,0,1.278,.636,d*2+2.847)
}
export function hearth(g,w,y,d){
  box(g,red,w,y,d,1.66,4.92,1.631)
  for(const k of [-2,0,1])box(g,k===0?iron:walnut,w,y+k*1.82,d,1.877,.302,1.88)
  box(g,iron,w,y+2.58,d,2.23,.466,2.185)
  box(g,p.snow,w,y+2.91,d,2.29,.296,2.291)
}
