// Laminated ash, bent in a jig. The section has a pale cap, two arrises
// and a replaceable blued shoe. Its widest part is 120 mm. The bottom
// of the steel sits 29 mm below the frame datum on the straight run.
import * as T from 'three'
import {v,C,rod,oval,vertexGeometry,mesh} from './craft.mjs'
const mould=[
  [1.08,.103],[.93,.075],[.737,.057],[.47,.053],[.04,.053],[-.44,.053],
  [-.653,.055],[-.801,.063],[-.972,.092],[-1.095,.125],[-1.206,.174],
  [-1.274,.241],[-1.303,.324],[-1.284,.411],[-1.233,.47],[-1.155,.498],
  [-1.066,.494],[-.96,.458],[-.832,.404]
]
const section=[
  [-.04,.066,0xe9a051],[.04,.066,0xc37942],[.054,.059,0x693621],[.06,.045,0xc37942],
  [.06,.032,0xe9a051],[.06,.021,0x693621],[.06,-.035,0x60382b],[.054,-.049,0x693621],
  [.041,-.057,0x335364],[.037,-.073,0xa3cee2],[.029,-.082,0x4a5967],[-.029,-.082,0xa3cee2],
  [-.037,-.073,0x335364],[-.041,-.057,0x693621],[-.054,-.049,0x60382b],[-.06,-.035,0x693621],
  [-.06,.021,0xe9a051],[-.06,.032,0xc37942],[-.06,.045,0x693621],[-.054,.059,0xc37942]
]
export function bentRail(frame,x){
  const path=new T.CatmullRomCurve3(mould.map(([z,y])=>v(x,y,z)))
  const sample=q=>{
    const t=q/(mould.length-1),p=path.getPoint(t),dir=path.getTangent(t)
    return (u,w)=>[x+u,p.y-dir.z*w,p.z+dir.y*w]
  }
  // Use separate vertices along the ridges, continuous normals around
  // the curl. Preserve each narrow inlay through the colour bake.
  const xyz=[],tints=[],ids=[]
  const stations=[]
  for(let j=0;j<mould.length-1;j++){
    const steps=j<7?3:7
    for(let b=0;b<steps;b++)stations.push(j+b/steps)
  }
  stations.push(mould.length-1)
  const grid=stations.map(k=>sample(k))
  const count=section.length
  for(let i=0;i<count;i++){
    const [u,w,pigment]=section[i],[b,d]=section[(i+1)%count]
    const tone=C(pigment)
    for(let j=0;j<grid.length;j++){
      const place=grid[j],k=xyz.length/3
      xyz.push(...place(u,w),...place(b,d))
      tints.push(tone.r,tone.g,tone.b,tone.r,tone.g,tone.b)
      if(j)ids.push(k-2,k-1,k,k-1,k+1,k)
    }
  }
  for(const row of [0,grid.length-1]){
    const offset=xyz.length/3
    for(const [x,y] of section){
      xyz.push(...grid[row](x,y));tints.push(.117,.039,.012)
    }
    for(let i=1;i<count-1;i++)ids.push(...(row?[offset,offset+i,offset+i+1]:[offset,offset+i+1,offset+i]))
  }
  const g=vertexGeometry(xyz,null,tints,ids)
  mesh(frame,g,0xffffff)
  const s=Math.sign(x)
  for(const j of [1.85,3.7,5.39,6.54,9.16,11,12.43,13.95]){
    const at=sample(j)
    rod(frame,0x804225,at(.058*s,-.007),at(.064*s,-.007),.019,.018,14)
    oval(frame,0xeaa45c,...at(.064*s,-.007),.006,.011,.011)
  }
  for(const j of [14.65,15.11,15.57]){
    const a=sample(j-.111),b=sample(j+.111)
    // Short bands are proud of both faces of the laminate.
    rod(frame,0x804225,a(0,-.003),b(0,-.003),.079,.079,18)
    const c=sample(j-.084),d=sample(j+.084)
    rod(frame,0xeaa45c,c(0,-.003),d(0,-.003),.081,.081,18)
  }
  return g
}
