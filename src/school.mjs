import * as T from 'three'
import {group,box,rod,stone,patch,mesh,bake,palette as p} from './craft.mjs'
import {gable} from './canton.mjs'
import {toll} from './peal.mjs'

const red=0xb53824,wine=0x7f2124,slate=0x17354b,cedar=0x853c2a
const lead=0x202a37,ink=0x263f4c,ivory=0xffe6ba,cream=0xffdb87,green=0x126a70,gilt=0xf3ae3f
const w=6.009,d=4.383,h=8.74,rise=3.821
const sill=1.812
function casement(g,on,x,y,z,wide,high){
  box(g,cedar,x,y,z,wide+.479,high+.571,.333)
  box(g,ivory,x,y,z+.17,wide+.382,high+.362,.177)
  box(g,ink,x,y,z+.269,wide,high,.161)
  box(on,cream,x,y,z+.369,wide-.011,high-.011,.073,0,'light')
  for(let a of [-.155,.193])box(g,ivory,x,y+high*a,z+.428,wide+.229,.106,.144)
  box(g,ivory,x,y,z+.438,.098,high,.141)
  box(g,slate,x,y-high*.5-.211,z+.209,wide+.846,.214,.791)
  box(g,p.snow,x,y-high*.5-.065,z+.249,wide+.952,.143,.784)
  box(g,p.snow,x,y+high*.5+.299,z+.197,wide+.657,.189,.638)
}
// This open book is a relief. The two pages have different curves
// and each line of gilt follows the crease all the way to the spine.
function book(g){
  const pivot=group(g,0,h+1.352,d+.505)
  const pt=(t,d,h,z)=>[d*1.582*t,h+.406*Math.sin(t*2.358),z+.177*Math.sin(t*2.976)]
  for(const side of [-1,1]){
    for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6
      const base=h=>[pt(a,side,-.641,h),pt(b,side,-.641,h),pt(a,side,.616,h),pt(b,side,.616,h)]
      patch(pivot,ivory,base(.068),side===1?[0,1,2,1,3,2]:[0,2,1,1,2,3])
      for(const y of [.332,.108,-.109,-.347]){
        if(i>0&&i<5)rod(pivot,gilt,pt(a,side,y,.122),pt(b,side,y,.122),.039,.039,4)
      }
      rod(pivot,green,pt(a,side,-.691,.004),pt(b,side,-.691,.004),.126,.126)
    }
    box(pivot,green,side*1.592,.243,.004,.119,1.473,.149)
  }
  box(pivot,gilt,0,-.044,.028,.124,1.527,.209)
}
function hall(g,on){
  box(g,0x657383,0,-2.426,0,w*2+.239,8.799,d*2+.18)
  box(g,red,0,(h+sill)*.5,0,w*2,h-sill,d*2)
  for(let j=1;j<17;j++)box(g,j%4?wine:cedar,0,sill+.40*j,0,2*w+.046,.047,2*d+.063)
  for(let j of [-1,1]){
    box(g,ivory,0,2.049,j*d,2*w+.273,.442,.328)
    box(g,cedar,j*w,1.878,0,.493,.427,2*d+.37)
    for(let k of [-1,1])box(g,ivory,k*w,h*.586,j*d,.419,h*.825,.436)
    casement(g,on,j*3.723,5.168,d,2.345,3.92)
    for(let k of [-1,1]){
      box(g,green,j*3.723+k*1.819,5.161,d+.195,.726,4.205,.199)
      for(let n of [-1,1])box(g,p.oak,j*3.723+k*1.819,5.161+n*1.476,d+.321,.654,.121,.114)
    }
    const frame=group(g,j*w,0,0),bulbs=group(on,j*w,0,0)
    frame.rotation.y=bulbs.rotation.y=j*Math.PI*.5
    for(let i of [-1,0,1])casement(frame,bulbs,i*2.631,5.161,0,1.701,3.855)
  }
  gable(g,w,d,h,rise,green,wine)
  book(g)
  const flue=w*.54
  box(g,red,flue,10.87,-1.157,1.254,5.67,1.232)
  for(let i=0;i<5;i++)box(g,wine,flue,12.158+.292*i,-1.157,1.325,.088,1.297)
  box(g,slate,flue,13.61,-1.157,1.481,.254,1.446)
  box(g,p.snow,flue,13.785,-1.157,1.553,.139,1.532)
  rod(g,slate,[flue,13.652,-1.157],[flue,14.211,-1.157],.39,.368)
}
function porch(g,on){
  const z=d+.51
  box(g,ivory,0,4.171,d+.26,3.284,4.777,.547)
  box(g,green,0,4.147,z+.119,2.65,4.498,.174)
  for(let j of [-1,1]){
    box(g,slate,.515*j,4.972,z+.328,.823,1.473,.16)
    box(on,p.sun,.515*j,4.972,z+.414,.644,1.332,.065,0,'light')
    box(g,ivory,.515*j,4.972,z+.513,.887,.09,.18)
    box(g,ivory,.515*j,4.972,z+.513,.081,1.352,.19)
    box(g,slate,j*1.776,3.823,z+1.445,.283,4.938,.278)
    box(g,ivory,j*1.779,1.761,z+1.445,.397,.468,.402)
    box(g,ivory,j*1.779,5.81,z+1.445,.387,.327,.396)
    rod(g,gilt,[j*1.77,2.911,z+1.491],[j*1.77,1.132,z+4.113],.091,.091)
    for(let n=0;n<=2;n++){
      const y=.984-n*.486
      rod(g,slate,[j*1.77,y,z+1.538+n*1.263],[j*1.77,2.86-n*.849,z+1.538+n*1.263],.091,.091)
    }
    const slope=j*Math.atan(.471)
    box(g,green,j*1.277,6.665,z+.63,3.032,.332,2.907).rotation.z=-slope
    box(g,p.snow,j*1.277,6.983,z+.635,3.277,.318,2.986).rotation.z=-slope
    rod(g,ivory,[j*2.724,6.033,z+2.077],[0,7.316,z+2.077],.204,.176,5)
  }
  patch(g,red,[[-2.426,6.128,z+1.99],[2.426,6.128,z+1.99],[0,7.197,z+1.99]],[0,1,2])
  for(let i=0;i<8;i++){
    const u=z+.474+i*.46,h=sill-i*.254
    box(g,cedar,0,h-.887,u,3.557,1.766,.567)
    box(g,i>2?p.snow:p.oak,0,h,u,3.652,.089,.577)
  }
  box(g,slate,0,3.321,z+.288,1.635,.639,.347)
  box(g,gilt,0,3.321,z+.478,1.464,.464,.157)
  box(g,ink,0,3.33,z+.607,1.26,.179,.133)
}
function cupola(g){
  const b=group(g,0,12.807,1.678)
  box(b,wine,0,-.904,0,3.862,3.304,3.86)
  for(const y of [.563,4.337]){
    box(b,ivory,0,y,0,4.639,.384,4.623)
    box(b,slate,0,y+.181,0,4.831,.111,4.807)
    box(b,p.snow,0,y+.377,0,4.776,.312,4.737)
  }
  for(let i of [-1,1])for(let j of [-1,1]){
    box(b,ivory,1.646*i,2.52,1.646*j,.364,3.566,.364)
    box(b,red,1.646*i,1.368,1.646*j,.557,.617,.557)
    box(b,gilt,1.646*i,3.919,1.646*j,.592,.292,.597)
  }
  rod(b,green,[0,4.738,0],[0,8.42,0],3.635,.061,4).rotation.y=Math.PI/4
  rod(b,p.snow,[0,5.02,0],[0,8.36,0],3.595,.47,4).rotation.y=Math.PI/4
  rod(b,ink,[0,7.93,0],[0,11.71,0],.091,.061)
  stone(b,gilt,0,11.71,0,.214,.294,.221)
}
function bell(root){
  const ring=group(root,0,16.938,1.678)
  const bronze=group(ring)
  const profile=[[.2,-.103],[.625,-.353],[.72,-.724],[.796,-1.314],[1.092,-1.795],[1.229,-1.999],
    [1.174,-2.152],[.892,-2.127],[.644,-1.361],[.529,-.591],[.079,-.473]].map(([u,v])=>new T.Vector2(u,v)).reverse()
  mesh(bronze,new T.LatheGeometry(profile,24),0xf9ac38,0,0,0,'lacquer')
  for(let y of [-.432,-1.871,-2.092]){
    const r=y===-.432?.751:1.244
    rod(bronze,gilt,[0,y,0],[0,y-.133,0],r,r,16)
  }
  rod(bronze,slate,[0,0,-1.656],[0,0,1.692],.094,.092)
  bake(bronze)
  const tongue=group(ring,0,-.39,0)
  rod(tongue,lead,[0,0,0],[0,-1.84,0],.066,.066,8)
  stone(tongue,lead,0,-1.886,0,.214,.261,.222)
  bake(tongue)
  return pose=>{
    ring.rotation.z=pose.yoke
    tongue.rotation.z=pose.clapper
  }
}

// The flag is sewn to its halyard at the first edge. Bend the mesh
// along its chord, shortening the projection as it billows.
function swallowtail(root){
  const xyz=[],colors=[],ids=[]
  const dark=new T.Color(wine),hot=new T.Color(0xee4022),white=new T.Color(0xffeeb7)
  const n=18,m=5
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    xyz.push(0,0,0)
    const tint=i===2||i===3||j===0||j===m?white:i>15?dark:hot
    colors.push(tint.r,tint.g,tint.b)
    if(i&&j){
      const a=i*(m+1)+j
      ids.push(a-m-2,a-1,a,a-m-2,a,a-m-1)
    }
  }
  const geo=new T.BufferGeometry()
  const pos=new T.Float32BufferAttribute(xyz,3)
  geo.setAttribute('position',pos)
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(ids)
  const cloth=mesh(root,geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),0,24.161,1.678)
  cloth.frustumCulled=false
  return t=>{
    for(let i=0;i<=n;i++){
      const u=i/n
      const z=u*(.393*Math.sin(7.664*u-6.311*t)+.113*Math.sin(14.1*u-9*t))
      const lift=u*(.214*Math.cos(4.23*u-5.5*t)-.266)
      for(let j=0;j<=m;j++){
        const h=j/m,notch=(1-Math.abs(h*2-1))*1.21*u**5
        pos.setXYZ(i*(m+1)+j,3.973*u-notch-z*z*.82,lift-1.894*h,z+h*u*.164)
      }
    }
    geo.computeVertexNormals()
    pos.needsUpdate=true
  }
}
export function schoolhouse(){
  const shell=group(),inside=group()
  hall(shell,inside);porch(shell,inside);cupola(shell)
  bake(shell);bake(inside,false)
  function mount(root){
    const ring=bell(root),flag=swallowtail(root)
    let started
    return (a,t,reduced)=>{
      const ready=a.next>1||a.next===1&&a.prepared>0
      if(!ready)started=undefined
      if(ready&&(started===undefined||started>t))started=t
      ring(toll(ready?t-started:0,reduced))
      flag(reduced?0:t)
    }
  }
  return {shell,inside,w,d,h,chimY:12.571,cz:-1.157,yaw:-.583,mail:[0,3.33,d+1.186],mount}
}
