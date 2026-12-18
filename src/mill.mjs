// A working gristmill. Four sails are lashed to wooden spars, each
// fabric panel cut to the twist of the spar and bowed between battens.
import {box,rod,patch,group,stone,bake,TAU,palette as p} from './craft.mjs'
import {axle} from './rotor.mjs'
const blue=0x23485c,oak=0x723e26,tan=0xc26e35,clay=0xb03f2f,ivory=0xffdd98
const snow=0xf4faff,copper=0x257478,gold=0xffbb47,brick=0x934234
function round(parent,paint,b,t,r,R=r,sides=20,style='paint'){
  return rod(parent,paint,[0,b,0],[0,t,0],r,R,sides,style)
}
function veranda(q,y,r){
  const n=16
  round(q,oak,y-.25,y,r-.21,r,n)
  round(q,snow,y,y+.19,r+.03,r-.06,n)
  const pt=(i,r,h)=>[r*Math.sin(i*TAU/n),y+h,r*Math.cos(i*TAU/n)]
  for(let i=0;i<n;i++){
    rod(q,tan,pt(i,r-.15,-.18),pt(i,r-.15,1.46),.089,.074,5)
    rod(q,oak,pt(i,r-1.21,-1.69),pt(i,r-.21,-.13),.123,.092,5)
    rod(q,oak,pt(i,r-.15,1.32),pt(i+1,r-.15,1.32),.096,.096,5)
    rod(q,snow,pt(i,r-.15,1.414),pt(i+1,r-.15,1.414),.063,.063,5)
    rod(q,clay,pt(i,r-.15,.24),pt(i+1,r-.15,1.31),.063,.063,5)
    rod(q,clay,pt(i,r-.15,1.31),pt(i+1,r-.15,.24),.063,.063,5)
    stone(q,gold,...pt(i,r-.15,1.51),.121,.176,.121)
  }
}
function mason(g){
  round(g,0x595568,-2,1.09,3.99,3.63,16)
  round(g,0xc87141,1.08,5.36,3.626,3.21,16)
  round(g,ivory,5.36,11.65,3.21,2.42,16)
  for(let [h,r,col] of [[1.13,3.78,oak],[4.5,3.43,brick],[5.22,3.42,blue],[8.862,2.903,clay],[10.74,2.64,tan],[11.29,2.6,oak]])
    round(g,col,h-.126,h+.114,r,r-.042,16)
  veranda(g,5.33,4.15)
  for(let j=0;j<8;j++){
    const q=group(g)
    q.rotation.y=j*TAU/8
    for(let i=0;i<2;i++){
      const y=i?7.32:2.92,z=i?2.985:3.464
      if(j===7&&!i){
        box(q,oak,0,1.778,z,1.91,3.71,.429)
        box(q,copper,0,1.67,z+.26,1.59,3.47,.169)
        for(const s of [-1,1])box(q,tan,.679*s,1.73,z+.319,.112,3.49,.112)
        box(q,snow,0,3.73,z+.17,2.17,.236,.88)
        box(q,oak,0,.327,z+.23,2.027,.636,.845)
        continue
      }
      box(q,brick,0,y,z,1.078,1.762,.163)
      box(q,0xffb246,0,y,z+.094,.824,1.51,.069,0,'light')
      box(q,oak,0,y,z+.144,.067,1.54,.073)
      box(q,oak,0,y+.059,z+.144,.82,.077,.073)
      box(q,blue,0,y-.829,z+.052,1.31,.139,.469)
      box(q,snow,0,y-.766,z+.089,1.295,.112,.445)
      for(let s of [-1,1]){
        box(q,copper,s*.731,y,z-.03,.263,1.662,.152)
        for(let a of [-1,1])box(q,ivory,s*.731,y+.51*a,z+.045,.232,.081,.044)
      }
      rod(q,oak,[1.18-i*.076,y-2.04,z-.137],[1.08-i*.051,y+1.75,z-.514],.094,.072,5)
    }
    box(q,clay,0,9.94,2.723,.671,.683,.143).rotation.z=Math.PI/4
    box(q,ivory,0,9.94,2.82,.349,.349,.128).rotation.z=Math.PI/4
  }
  round(g,blue,11.55,11.95,3.13,3.31,16)
  round(g,snow,11.91,12.18,3.39,3.29,16)
  round(g,copper,12.14,13.51,3.16,2.86,16)
  round(g,clay,13.43,13.78,3.26,3.35,16)
  round(g,snow,13.67,13.98,3.48,3.42,16)
  round(g,clay,13.91,15.48,3.36,1.95,16)
  round(g,snow,14.56,15.81,2.858,1.91,16)
  round(g,snow,15.8,16.56,1.94,.91,16)
  round(g,blue,16.55,16.91,1.07,1.03,10)
  round(g,0xffbe62,16.86,17.89,.73,.68,10,'light')
  for(let i=0;i<6;i++){
    const x=.72*Math.sin(i*TAU/6),z=.72*Math.cos(i*TAU/6)
    rod(g,blue,[x,16.85,z],[x,17.92,z],.086,.066,5)
  }
  round(g,copper,17.81,18.96,1.18,.097,10)
  round(g,oak,18.86,20.48,.07,.05,6)
  stone(g,gold,0,19.19,0,.223,.253,.223)
  const ribbon=[[0,20.32,0],[-1.72,20.13,.13],[-1.18,19.95,.15],[-1.65,19.72,.16],[0,19.68,0]]
  patch(g,p.red,ribbon,[0,1,2,0,2,4,4,2,3,2,1,0,4,2,0,3,2,4])
  rod(g,oak,[0,12.81,2],[0,12.81,4.71],.49,.35,12)
}
function section(q){
  const xy=(a,b)=>{
    const u=a/3,v=b/8
    const y=2.26+v*6.91
    const x=.026+(1.529+.73*v)*u-.35*v
    const z=.414*u*(.93-v*2)-.11*Math.sin(u*Math.PI)+.07*Math.sin(b*Math.PI/8)
    return [x,y,z]
  }
  rod(q,oak,[.06,0,0],xy(0,8),.218,.119,8)
  // Back and front use separate normals and opposite winding.
  for(let i=0;i<3;i++){
    rod(q,tan,xy(i+1,0),xy(i+1,8),.052,.043,5)
    for(let j=0;j<8;j++){
      const rect=[xy(i,j),xy(i+1,j),xy(i+1,j+1),xy(i,j+1)]
      const color=j===7||j===1?clay:j===6?gold:i===1?0xffdc9d:0xffedc4
      patch(q,color,[...rect,...rect],[0,1,2,0,2,3,6,5,4,7,6,4])
    }
  }
  for(let j=0;j<=8;j++){
    const [x,y,z]=xy(3,j)
    rod(q,oak,xy(0,j),[x+.11,y,z],.061,.046,6)
    if(j%2===0)stone(q,j===8?gold:tan,x+.11,y,z,.108,.109,.12)
  }
  rod(q,p.rope,[0,.56,0],xy(3,0),.041,.043,5)
  rod(q,p.rope,[0,.48,0],xy(3,8),.033,.035,5)
}
export function blades(root){
  const base=group(root)
  mason(base);bake(base)
  const sail=group(root,0,axle.h,axle.z)
  for(let i=0;i<4;i++){
    const q=group(sail)
    q.rotation.z=i*TAU/4
    section(q)
  }
  for(let [col,z,r,d] of [[blue,.06,.968,.582],[gold,.37,.82,.148],[clay,.49,.686,.174],[ivory,.63,.295,.16]])
    rod(sail,col,[0,0,z-d*.5],[0,0,z+d*.5],r,r*.96,16)
  for(let j=0;j<8;j++){
    const u=j*TAU/8
    stone(sail,gold,.52*Math.sin(u),.52*Math.cos(u),.599,.081,.091,.068)
  }
  bake(sail)
  return sail
}
