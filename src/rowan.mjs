// The valley has two deciduous species. White birch along the water,
// mountain ash carrying the red berries that the winter birds feed on.
// Both levels of detail follow exactly the same fork points.
import * as T from 'three'
import {group,C,TAU,vertexGeometry} from './craft.mjs'
import {random} from './route.mjs'

export function groveType(x,z,k){
  // Don't consume any draws from the course or collision generator.
  const n=Math.sin(.062*x+.031*z)+Math.cos(.087*z-.073*x)
  const v=Math.abs(Math.sin(x*174.97-z*39.32)*2834.78)%1
  if(v>.151+.095*n)return k
  return n>1.04||v<.069?4:5
}

export function rowan(birch=false,near=true){
  const rng=random(birch?253:617)
  const xyz=[],ink=[],ids=[]
  const snow=C(0xfff9ef),blue=C(0x96bada),rose=C(0xda3318),rust=C(0x941b14)
  const bark=C(birch?0xdddacf:0x694138),shade=C(birch?0x837772:0x321f29)
  const twig=C(birch?0x694d47:0x61342b)
  const v=(x,y,z)=>new T.Vector3(x,y,z)
  const vertex=(q,c)=>{
    xyz.push(q.x,q.y,q.z)
    ink.push(c.r,c.g,c.b)
    return xyz.length/3-1
  }
  const facet=(a,b,c,d)=>ids.push(a,b,c,a,c,d)
  const move=(a,r,phi,y)=>v(a.x+r*Math.sin(phi),a.y+y,a.z+r*Math.cos(phi))
  function stem(a,b,r,s,c,horizontal=false,drift=0){
    const along=b.clone().sub(a).normalize()
    const across=v(0,1,0).cross(along)
    if(across.lengthSq()<1e-7)across.set(1,0,0)
    across.normalize()
    const up=along.clone().cross(across)
    const n=near?(r>.112?7:4):3
    const collar=(o,width,i)=>{
      const angle=i*TAU/n
      const p=o.clone().addScaledVector(up,Math.cos(angle)*width).addScaledVector(across,Math.sin(angle)*width)
      return vertex(p,i===0?c:i===n-1||i===1?c:shade)
    }
    const l=[],t=[]
    for(let i=0;i<n;i++){l.push(collar(a,r,i));t.push(collar(b,s,i))}
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      facet(l[i],t[i],t[j],l[j])
    }
    // The lee side catches a lopsided ribbon of snow with an icy lip.
    // It partly caps the branch and narrows with its supporting wood.
    if(horizontal){
      const last=[]
      for(let i=0;i<=(near?3:1);i++){
        const f=i/(near?3:1),sag=Math.sin(f*Math.PI),w=(r*(1-f)+s*f)*1.289+.065
        const centre=a.clone().lerp(b,f).addScaledVector(up,w*.62)
        const lo=vertex(centre.clone().addScaledVector(across,-w*(1+drift)),blue)
        const hi=vertex(centre.clone().addScaledVector(up,w*(.73+sag*.63)),snow)
        const edge=vertex(centre.clone().addScaledVector(across,w*.913),blue)
        if(i){
          facet(last[0],lo,hi,last[1]);facet(last[1],hi,edge,last[2])
          if(near)facet(last[2],edge,lo,last[0])
        }
        if(i===0||f===1)ids.push(lo,edge,hi)
        last[0]=lo;last[1]=hi;last[2]=edge
      }
    }
  }
  function fruit(o,r){
    const cap=vertex(o.clone().add(v(0,r*.83,0)),rose),point=vertex(o.clone().add(v(0,-r*1.37,0)),rust)
    const ring=[0,1,2,3].map(i=>vertex(move(o,r,i*TAU/4,0),i===2?rust:rose))
    for(let j=0;j<4;j++)ids.push(cap,ring[j],ring[(j+1)%4],point,ring[(j+1)%4],ring[j])
  }
  const H=birch?6.62:5.37
  const trunk=t=>v((Math.sin(t*7.6)-t*.89)*.123,t*H,Math.sin(4.52*t)*.139)
  let base=trunk(-.164)
  for(let j=0;j<=11;j++){
    const t=j/11,top=trunk(t)
    const d=.19-.155*t
    stem(base,top,d+(j?.0155:.13),d,t>.85?twig:bark)
    if(near&&birch&&j>0&&j<9){
      for(let k=0;k<3;k++){
        const a=k*2+j*3.754
        const p=base.clone().lerp(top,.291*(k+1))
        const z=(f,h)=>vertex(move(p,d+.023,a+f,h),twig)
        ids.push(z(-.74,-.024),z(.74,0),z(.22,.051))
      }
    }
    base=top
    if(j<3)continue
    const phi=j*2.397+rng()*.4
    const w=(1.964-.78*t)*(birch?.904:1),height=(1.53-t)*(.97+.44*rng())
    const elbow=move(top,w*.42,phi,height*.437)
    const crown=move(elbow,w*.72,phi+.14,height*.427)
    const tip=move(crown,w*.173,phi-.047,height*.718)
    stem(top,elbow,d*.79,d*.609,bark,true,rng()*.26)
    stem(elbow,crown,d*.628,.037,twig,true,rng()*.24)
    stem(crown,tip,.049,.012,twig)
    for(const side of [-1,1]){
      const yaw=phi+side*(.76+rng()*.55)
      const h=.47+rng()*.31
      const middle=move(elbow,w*.474,yaw,h)
      const fork=move(middle,.31,yaw-.239*side,.67)
      stem(elbow,middle,d*.448,.028,twig,true,side*.189)
      if(near){
        stem(middle,fork,.036,.012,twig)
        stem(middle,move(middle,.481,yaw+.84*side,.401),.027,.011,twig)
        stem(crown,move(crown,.458,yaw,.608),.031,.012,twig)
        if(birch){
          const hanging=move(middle,.34,yaw,-.614)
          stem(middle,hanging,.022,.009,twig)
          stem(hanging,move(hanging,.131,yaw,-.257),.009,.006,twig)
        }
      }
      if(!birch){
        const cluster=move(middle,.043,yaw,-.079)
        fruit(cluster,near?.093:.149)
        if(near){
          fruit(move(cluster,.105,yaw+.4,-.062),.072)
          fruit(move(cluster,.081,yaw-1.8,-.081),.064)
          fruit(move(tip,.028,yaw,-.065),.056)
        }
      }
    }
  }
  const root=group()
  const mesh=new T.Mesh(vertexGeometry(xyz,null,ink,ids),
    new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  root.add(mesh)
  return root
}
