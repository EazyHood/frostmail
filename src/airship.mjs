// The northern postal dirigible pivots about its bow coupling. The field
// of the compass and the folded envelope are stitched into the gores.
import * as T from 'three'
import {C,group,mesh,bake,patch,box,oval,rod,light,TAU,vertexGeometry,palette as p,overhead} from './craft.mjs'
import {vanes} from './alpine.mjs'
import {Pools} from './hearth.mjs'
import {lerp,ramp} from './route.mjs'

export const hangarAt=1164
const red=0xbd302c,slate=0x152945,copper=0xc06c39,gold=0xffb653,lightbulb=0xffe0a3
const brass=0xffbc49
const hull=[
  [-24,.251],[-23.67,1.411],[-22.85,2.816],[-21.55,4.241],
  [-19.87,5.471],[-17.61,6.495],[-14.5,7.34],[-12.9,7.555],
  [-11.42,7.716],[-8.62,7.856],[-4.4,7.92],[0,7.802],[5.51,7.369],
  [9.512,6.67],[12.1,6.026],[13.73,5.539],[15.698,4.841],
  [18.733,3.686],[20.931,2.716],[22.726,1.599],[24.33,.448]]
function beam(x){
  for(let i=1;i<hull.length;i++)if(x<=hull[i][0]){
    const [x0,r]=hull[i-1],[end,r1]=hull[i]
    return lerp(r,r1,(x-x0)/(end-x0))
  }
  return hull.at(-1)[1]
}
function shipSkin(parent){
  const iron=0x283453,blue=0x306986,canvas=0xffdfaa
  const pts=[],nrm=[],rgba=[],tris=[]
  const n=24
  for(let i=0;i<hull.length-1;i++){
    const [start,r]=hull[i],[end,h]=hull[i+1]
    const trim=i===3||i===6||i===14||i===18
    const band=i===2||i===7||i===15||i===16
    const grad=(h-r)/(end-start)
    for(let k=0;k<n;k++){
      const bottom=Math.sin((k+.5)*TAU/n)
      const paint=C(trim?0xefad54:band?red:bottom<-.53?iron:bottom<-.255?blue:canvas)
      const ix=pts.length/3
      for(let j=0;j<2;j++)for(let m=0;m<=3;m++){
        const theta=(k+m/3)*TAU/n
        const sine=Math.sin(theta),cos=Math.cos(theta)
        const center=m===1||m===2
        const radius=(j?h:r)*(center?1.011:1)
        const tilt=theta+(m-1.5)*.031
        const ni=Math.hypot(1,grad)
        const l=(center?.97:.76)*(1+.053*Math.cos(2.7*k))*(1+Math.min(0,sine)*.34)
        pts.push(j?end:start,sine*radius,cos*radius)
        nrm.push(-grad/ni,Math.sin(tilt)/ni,Math.cos(tilt)/ni)
        rgba.push(l*paint.r,l*paint.g,l*paint.b)
      }
      for(let j=0;j<3;j++){
        const a=ix+j
        tris.push(a,a+4,a+1,a+1,a+4,a+5)
      }
    }
  }
  const skin=mesh(parent,vertexGeometry(pts,nrm,rgba,tris),0xffffff)
  skin.material=new T.MeshPhongMaterial({vertexColors:true,specular:0x8e856c,shininess:24,emissive:0x42200d})
  // Interior gas lamps transmit amber through the linen. The painted
  // dark fields and the seams remain opaque in the same moonlight.
  skin.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb*vec3(.47,.274,.108);
    `)
  }
  for(let k=1;k<hull.length-1;k++){
    const [x,r]=hull[k]
    const lit=[4,7,8,14,15,17].includes(k)
    const ring=new T.TorusGeometry(r+.052,lit?.083:.054,6,48)
    mesh(parent,ring,lit?0xffac4a:copper,x,0,0,lit?'light':'paint').rotation.y=Math.PI/2
  }
  for(let j=0;j<24;j++){
    const theta=j*TAU/n
    const point=([x,r])=>[x,(r+.015)*Math.sin(theta),(r+.015)*Math.cos(theta)]
    for(let i=1;i<hull.length;i++){
      const seam=j===22||j===14
      rod(parent,seam?gold:0x6c4131,point(hull[i-1]),point(hull[i]),seam?.078:.037,seam?.082:.036,5,seam?'light':'paint')
    }
  }
  for(let sign of [-1,1]){
    const crest=group(parent)
    // Every corner lies on the envelope curve. Divide long ribbons
    // lengthwise so there are no floating graphics at grazing angles.
    function mark(c,x,y,x1,y1,w,style='paint',offset=.184){
      const length=Math.hypot(x1-x,y1-y)
      const steps=Math.ceil(length/.76)
      const dy=(x1-x)*w*.5/length,dx=(y-y1)*w*.5/length
      const points=[],ids=[],cuts=Math.ceil(w/.62)
      for(let k=0;k<=steps;k++){
        const t=k/steps
        for(let b=0;b<=cuts;b++){
          const d=2*b/cuts-1
          const u=lerp(x,x1,t)+dx*d,v=lerp(y,y1,t)+dy*d
          const r=beam(u)+offset
          points.push([u,v,sign*Math.sqrt(r*r-v*v)])
          if(k&&b){
            const j=points.length-1
            ids.push(j-cuts-2,j-1,j,j,j-cuts-1,j-cuts-2)
          }
        }
      }
      patch(crest,c,points,sign>0?ids:ids.reverse(),style)
    }
    mark(slate,-5.3,.61,2.75,.61,4.84)
    mark(0xfef3c5,-4.9,.61,2.35,.61,4.219,'light',.273)
    for(const side of [-1,1]){
      mark(red,-1.27,.13,-1.27+side*3.585,2.63,.283,'paint',.33)
      for(let i=0;i<3;i++){
        const y=1.677-i*1.113
        mark(0x932234,-1.27+side*4.27,y,-1.27+side*(9.144-i*1.019),y+.879,.756)
        mark(brass,-1.27+side*4.27,y+.395,-1.27+side*(9.144-i*1.019),y+1.266,.092,'light')
      }
    }
    oval(crest,red,-1.27,.069,sign*(beam(-1.27)+.352),.622,.622,.173)
    for(let i=0;i<17;i++){
      const x=(i-8)*1.564
      const a=-.713,r=beam(x)+.17
      oval(crest,lightbulb,x,Math.sin(a)*r,Math.cos(a)*r*sign,.114,.113,.124,'light')
    }
  }
}

function tail(body){
  const flange=[[12.41,3.49],[18.9,9.354],[21.82,9.354],[22.91,1.16]]
  for(let j=0;j<4;j++){
    const fin=group(body)
    fin.rotation.x=j*TAU/4
    for(const sign of [-1,1]){
      const edge=(c,points,shift=.19,mode='paint')=>patch(fin,c,points.map(([x,y])=>[x,y,sign*shift]),sign===-1?[0,1,2,2,3,0]:[2,1,0,0,3,2],mode)
      edge(red,flange)
      edge(p.milk,[[15.43,6.025],[16.92,7.381],[22.08,7.381],[22.3,6.025]],.203)
      edge(slate,[[17.622,8.122],[18.92,9.282],[21.79,9.282],[21.968,8.122]],.205)
      edge(brass,[[17.537,7.99],[17.622,8.122],[21.968,8.122],[22,7.99]],.209,'light')
    }
    for(let k=0;k<4;k++){
      rod(fin,copper,[...flange[k],0],[...flange[(k+1)%4],0],.195,.198,7)
    }
    oval(fin,0xff6041,21.78,9.404,0,.196,.164,.204,'light')
  }
}

function gondola(body,rig){
  const house=group(body,-2.71,-10.187,0)
  box(house,slate,0,-.69,0,11.83,1.33,3.785,.382)
  box(house,red,0,-.573,0,12.015,.881,3.864,.23)
  box(house,slate,0,.639,0,11.764,1.676,3.5,.34)
  box(house,copper,0,1.59,0,12.43,.378,4.02,.153)
  box(house,brass,0,-.105,0,12.019,.128,3.884,.061,'light')
  for(const d of [-1,1]){
    box(house,lightbulb,d*5.894,.599,0,.091,1.194,2.953,.04,'light')
    for(let i=-1;i<=1;i++)box(house,slate,d*5.959,.599,i*.849,.131,1.347,.126)
    for(let i=-5;i<=5;i++){
      const x=i*.981
      box(house,(i+5)%4?0xffcd76:0xff913b,x,.635,d*1.75,.829,1.218,.09,.043,'light')
      box(house,slate,x,.897,d*1.807,.88,.091,.1)
      box(house,copper,x,-.612,d*1.946,.179,.189,.093).rotation.z=.785
    }
    for(let i=-1;i<=1;i++){
      const low=[i*5.342,1.52,d*1.865]
      for(const hand of [-1,1]){
        rod(house,slate,low,[i*5.341+hand*2.56,5.732,d*5.359],.069,.061,6)
      }
    }
    const x=3.443
    rod(house,copper,[x-2.7,.842,d*1.704],[x,.19,d*4.227],.127)
    rod(house,slate,[x+1.18,-.849,d*1.704],[x,.08,d*4.227],.125)
    rod(house,slate,[x-1.14,.193,d*4.31],[x+1.133,.193,d*4.31],.621,.387,10)
    rod(house,brass,[x-1.173,.193,d*4.31],[x-.971,.193,d*4.31],.636,.612,10)
    const rotor=group(rig,x-2.71-1.398,-9.994,d*4.31)
    rod(rotor,copper,[-.326,0,0],[.421,0,0],.177,.352,9)
    for(let j=0;j<3;j++){
      const blade=group(rotor)
      blade.rotation.x=j*TAU/3
      oval(blade,slate,0,1.026,0,.076,1.082,.211).rotation.y=.4
      oval(blade,0xffe691,0,1.934,0,.073,.222,.104,'light')
    }
    bake(rotor,false)
  }
  for(let j=-1;j<=1;j+=2)rod(house,copper,[-4.55,-1.511,j*1.78],[4.55,-1.511,j*1.78],.109)
  rod(house,copper,[-4.24,-1.264,0],[-4.24,-1.846,0],.44,.748,10)
  oval(house,lightbulb,-4.24,-1.852,0,.663,.314,.66,'light')
}

function mast(root){
  const high=23.4
  const shaft=group(root)
  for(let j=0;j<4;j++){
    const face=group(shaft)
    face.rotation.y=j*TAU/4
    const rail=(k,d)=>[d*(3.77-.53*k),k*4.3-6,3.77-.53*k]
    for(let k=0;k<6;k++){
      rod(face,slate,rail(k,1),rail(k+1,1),.296,.244,7)
      rod(face,red,rail(k,-1),rail(k+1,1),.133,.113,5)
      rod(face,red,rail(k,1),rail(k+1,-1),.133,.113,5)
      rod(face,copper,rail(k,-1),rail(k,1),.185,.185,6)
    }
    box(face,lightbulb,0,18.957,1.919,3.22,2.15,.16,0,'light')
    for(let i=-2;i<=2;i++)box(face,slate,i*.807,19,2.054,.149,2.213,.184)
    box(face,red,0,16.892,2.237,4.56,1.221,.163)
    box(face,p.milk,0,16.832,2.289,4.61,.174,.142)
    rod(face,slate,[1.849,20.307,1.849],[.348,high,.34],.134,.159,7)
  }
  box(shaft,slate,0,18.611,0,3.669,3.92,3.669)
  for(const y of [16.178,17.623,20.156]){
    box(shaft,slate,0,y,0,5.178,.37,5.178)
    box(shaft,p.snow,0,y+.21,0,5.275,.23,5.275)
  }
  rod(shaft,red,[0,20.167,0],[0,high+.469,0],.664,.436,9)
  rod(shaft,brass,[0,high-.726,0],[0,high-.568,0],.574,.578,9,'light')
  bake(shaft)
  light(root,0,18.913,2.429,6.812,0xffb74b,.55)
  return high
}

function searchlight(mount){
  const root=group(mount,-6.95,-12.05,0)
  const geom=new T.ConeGeometry(4.95,17.9,26,1,true)
  geom.translate(0,-8.95,0)
  const material=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 path;
      void main(){path=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 path;
      void main(){
        float glow=.134*path.y*path.y+.021*path.y;
        gl_FragColor=vec4(1.,.793,.41,glow);
        #include <colorspace_fragment>
      }`
  })
  root.add(new T.Mesh(geom,material))
  light(root,0,-.17,0,3.99,0xffca61,.79)
  return root
}
export function dirigible(world,r){
  // The mooring mast has a fixed coupling. Roll, yaw and pitch all use
  // that joint rather than the centre of the hull.
  const yard=hangar(world,r)
  const west=-25.32
  const site=overhead(world,hangarAt-24,hangarAt+24,r.center(hangarAt)+west,r.height(hangarAt,west)-2.91,-hangarAt)
  const mastTop=mast(site),swivel=group(site,0,mastTop,0)
  const craft=group(swivel,24.72,0,0),shell=group(craft)
  shipSkin(shell)
  const linen=shell.children[0]
  shell.remove(linen);craft.add(linen)
  tail(shell)
  rod(shell,copper,[-24.722,0,0],[-23.91,0,0],.248,.496,9)
  const props=group(craft)
  gondola(shell,props)
  bake(shell)
  const cone=searchlight(craft)
  const spot=new T.SpotLight(0xffc375,0,32,.266,.62,1.56)
  // Keep the light count stable over the whole descent. This avoids
  // shader recompilation as the mast comes into view.
  world.add(spot,spot.target)
  const warm=light(craft,-4.05,-10.162,2.006,10.61,0xffb34b,.46)
  light(craft,21.65,9.32,0,2.667,0xff3724,.66)
  return (a,time,reduce)=>{
    yard(a,time,reduce)
    const d=hangarAt-a.s
    site.visible=d>-61&&d<302
    if(!site.visible){spot.intensity=0;return}
    const t=reduce?0:time
    swivel.rotation.set(.054*Math.sin(.862*t),.317+.102*Math.cos(.423*t),.012+.047*Math.cos(.76*t+.691),'YZX')
    cone.rotation.z=.296*Math.cos(t*.843+.72)
    cone.rotation.x=.396*Math.sin(t*.672+.33)
    cone.getWorldPosition(spot.position)
    spot.target.position.set(0,-18,0).applyMatrix4(cone.matrixWorld)
    spot.intensity=127*ramp(d,176,86)*ramp(d,-56,-30)
    warm.material.opacity=(.433+.045*Math.sin(t*3.51))*ramp(d,183,69)
    for(const [i,prop] of props.children.entries())prop.rotation.x=(i?1:-1)*t*11.23+i*1.1
  }
}

// Barrel-vaulted overnight sorting hall. Amber fanlights are backed by
// individual panes, rafters and the sliding pair of corrugated doors.
function hangar(world,r){
  const {s,x,y,yaw}=r.apron
  const building=overhead(world,s-24,s+24,x,y,-s)
  const field=group(building)
  building.rotation.y=yaw
  const n=28,w=9.81,h=7.92,d=13.45
  const top=(i,z,offset=0)=>{
    const a=Math.PI*i/n
    return [(w+offset)*Math.cos(a),h+(6.79+offset)*Math.sin(a),z]
  }
  const iron=0x19374e,green=0x367978,brick=0x864539
  box(field,brick,0,.358,0,19.52,14.9,d*2)
  box(field,iron,0,h,0,20.47,.421,28.284)
  for(let i=0;i<n;i++){
    const sheet=i<5||i>=n-5?green:p.snow
    const roof=[top(i,-d-.49,.21),top(i,d+.49,.21),top(i+1,d+.49,.21),top(i+1,-d-.49,.21)]
    patch(field,sheet,roof,[0,2,1,0,3,2])
    patch(field,0xffbc5e,[[0,h,d],top(i,d),top(i+1,d)],[0,1,2],'light')
    patch(field,brick,[[0,h,-d],top(i,-d),top(i+1,-d)],[2,1,0])
    if(!(i%2))rod(field,slate,[0,h,d+.16],top(i,d+.16),.122,.091,6)
    for(let z of [-d-.53,d+.53]){
      rod(field,iron,top(i,z),top(i+1,z),.322,.324,7)
      if(z>0){
        rod(field,gold,top(i,z+.207,-.342),top(i+1,z+.207,-.342),.062,.062,5,'light')
        rod(field,copper,top(i,z,-1.956),top(i+1,z,-1.956),.121,.12,6)
      }
    }
    for(let z=-12;z<13;z+=4)rod(field,iron,top(i,z,.213),top(i+1,z,.213),.085,.085,5)
  }
  const rails=group(field,0,h,d+.42)
  box(rails,iron,0,.027,0,20.352,.523,.782)
  box(rails,p.snow,0,.319,0,20.38,.21,.855)
  for(const sign of [-1,1]){
    const a=group(field,4.165*sign,0,d+.336)
    box(a,slate,0,3.64,0,8.24,7.76,.51)
    for(let j=-5;j<=5;j++){
      const x=.703*j
      box(a,j%2?green:0x2e6166,x,3.57,.276,.689,7.361,.171)
      box(a,0xffd37d,x,5.856,.38,.609,1.113,.081,0,'light')
    }
    for(let j=0;j<2;j++){
      const slat=box(a,copper,0,2.61,.413,8.777,.262,.139)
      slat.rotation.z=(j?1:-1)*.546
    }
    box(a,p.milk,0,4.898,.41,7.854,.132,.138)
    box(a,lightbulb,-sign*4.077,3.64,.231,.064,7.63,.026,0,'light')
    const wall=group(field,sign*9.74,0,0)
    wall.rotation.y=sign*Math.PI/2
    for(let k=-4;k<=4;k++){
      const x=k*2.916
      box(wall,iron,x,4.786,.064,2.472,3.67,.392)
      box(wall,k%3?0xffaf41:0xffdf76,x,4.836,.293,2.183,3.326,.128,0,'light')
      for(let l of [-1,1]){
        box(wall,iron,x+.365*l,4.85,.383,.107,3.5,.098)
        box(wall,iron,x,4.85+.532*l,.379,2.393,.114,.096)
      }
      box(wall,copper,x,2.836,.381,2.77,.263,.68)
      box(wall,p.snow,x,2.983,.438,2.846,.177,.691)
      box(wall,iron,x+1.45,2.36,.224,.344,10.928,.471)
    }
  }
  rod(field,red,[0,h+.506,d+.785],[0,h+.506,d+1.112],1.688,1.68,20)
  for(let j=-1;j<2;j++){
    box(field,lightbulb,j*.649,h+.506,d+1.124,.294,1.395,.091,0,'light').rotation.z=-.349
  }
  for(let i=0;i<3;i++){
    const cargo=group(field,-6.346+(i===1?1.66:i===2?.39:0),.691+(i===2?1.338:0),16.12)
    cargo.rotation.y=i*.16-.27
    box(cargo,p.oak,0,0,0,1.463,1.27,1.492)
    for(const d of [-1,1]){
      box(cargo,p.rope,d*.502,0,0,.093,1.329,1.536)
      box(cargo,p.milk,0,.542*d,0,1.588,.116,1.531)
    }
    box(cargo,red,0,.049,.766,.731,.471,.081)
    for(let d of [-1,1])rod(cargo,p.milk,[d*.364,.257,.812],[0,.026,.812],.039)
    box(cargo,p.snow,0,.69,0,1.548,.145,1.583,.067)
  }
  for(const j of [-1,1])for(const z of [15.094,18.21,21.384]){
    const x=j*7.33
    rod(field,iron,[x,-.461,z],[x,.702,z],.139,.106)
    rod(field,0xffa744,[x,.702,z],[x,.989,z],.188,.154,7,'light')
  }
  // Three windsocks share the same gust field as the steering model.
  const posts=[]
  building.updateMatrixWorld(true)
  for(let j=-1;j<=1;j++){
    const z=13*j
    rod(field,iron,[-9.885,7.536,z],[-9.885,12.381,z],.133,.089,7)
    oval(field,0xff5d36,-9.885,12.113,z,.143,.166,.143,'light')
    const a=new T.Vector3(-9.885,12.298,z).applyMatrix4(building.matrixWorld)
    posts.push({x:a.x,y:a.y,z:a.z})
  }
  bake(field)
  const flags=group(world),wind=vanes(flags,posts)
  const yard=new Pools(r)
  for(let j=-1;j<=1;j++){
    const pos=new T.Vector3(-10.118,0,j*7.15).applyMatrix4(building.matrixWorld)
    yard.patch(pos.x,pos.z,building.rotation.y-Math.PI/2,2.985,6.135,1)
    yard.light(pos.x,pos.z,6.811)
  }
  yard.patch(x+18*Math.sin(yaw),-s+18*Math.cos(yaw),yaw,7.15,6.6,0)
  const warm=yard.finish(world)
  return (a,t,reduced)=>{
    const d=s-a.s
    building.visible=d<247&&d>-38
    flags.visible=d<165&&d>-28
    if(flags.visible)wind({airClock:reduced?0:t,x:r.center(a.s)+a.x,z:-a.s},reduced)
    warm(.79,building.visible)
  }
}
