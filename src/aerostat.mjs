// The Cloud Camp mail balloon. Each painted gore swells separately
// between ropes. The burner under the skirt lights the fabric from within.
import * as T from 'three'
import {TAU,group,box,mesh,bake,rod,patch,oval,light,C,palette as p,vertexGeometry} from './craft.mjs'
import {gores,ascent,liftHeight} from './float.mjs'
import {ramp} from './route.mjs'
import {gap,ground,incline} from './valley.mjs'

const cork=0xbe6d32,leather=0x723529,gold=0xf4af44,fret=0x854123,keel=0x123248
const amber=C(0xffb734),ice=C(0xd4e7fa),hot=C(0xffec95)
const around=(a,r,y)=>[r*Math.sin(a),y,r*Math.cos(a)]
const ring=(g,col,y,r,thick,n=16)=>{
  for(let j=0;j<n;j++)rod(g,col,around(TAU*j/n,r,y),around(TAU*(j+1)/n,r,y),thick,thick,5)
}
function basket(g){
  // Willow wales threaded over upright canes and wrapped in hide.
  rod(g,leather,[0,-.1,0],[0,2.31,0],1.43,1.838,16)
  for(let i=0;i<20;i++){
    const y=.109*i+.032,r=1.468+i*.021
    rod(g,[0xc47134,0xe19743,0xcc7a32,0xefa756][i%4],[0,y,0],[0,y+.093,0],r,r+.025,16)
  }
  for(let i=0;i<16;i++){
    const a=i*TAU/16
    rod(g,i%2?cork:fret,around(a,1.427,-.136),around(a,1.877,2.246),.052,.058,5)
  }
  for(const [y,r,c,w] of [[.026,1.463,leather,.098],[.168,1.503,gold,.055],[1.842,1.88,cork,.074],
    [2.032,1.927,0x123e49,.158],[2.189,1.915,gold,.046],[2.317,1.943,leather,.117]]){
    ring(g,c,y,r,w)
  }
  for(let j=0;j<8;j++){
    const side=group(g)
    side.rotation.y=j*TAU/8
    box(side,leather,0,1.041,1.661,.167,2.559,.164).rotation.x=.191
    box(side,gold,0,1.805,1.918,.243,.306,.11,.035)
    box(side,leather,0,1.805,1.986,.152,.22,.08,.016)
    if(j%2){
      rod(side,keel,[0,2.324,1.942],[0,4.52,1.349],.064,.064,7)
      rod(side,gold,[0,2.285,1.947],[0,2.611,1.868],.103,.076,8)
      for(let s of [-1,1])rod(side,leather,[.055*s,2.239,1.946],[1.93*s,9.139,4.73],.048,.041,6)
      // Tied canvas ballast, complete with cord and a fold at the neck.
      for(let s of [-1,1])rod(side,p.rope,[s*.11,2.252,1.96],[0,1.476,2.033],.037,.032,5)
      oval(side,0xe7bc7b,0,.866,2.01,.284,.521,.281)
      rod(side,0xe8a756,[0,1.21,2.031],[0,1.457,2.031],.207,.061,8)
      rod(side,0x964326,[0,1.407,2.031],[0,1.506,2.031],.105,.132,7)
      rod(side,0xf8d78a,[0,1.526,2.031],[0,1.63,2.031],.079,.174,8)
    }else{
      const plate=group(side,0,1.084,1.815)
      plate.rotation.x=.173
      box(plate,keel,0,.02,0,1.24,.93,.19,.077)
      box(plate,gold,0,.015,.101,1.054,.716,.053,.035)
      box(plate,p.milk,0,.015,.13,.937,.609,.027)
      for(let s of [-1,1]){
        rod(plate,leather,[s*.446,.291,.152],[0,-.046,.152],.029,.026,5)
        rod(plate,0xde9752,[s*.446,-.281,.153],[s*.105,.012,.153],.02,.021,5)
      }
      oval(plate,p.red,0,-.049,.159,.112,.112,.048)
    }
  }
  // Burners nest between the iron frames, clear of the gondola.
  ring(g,keel,4.469,1.427,.083,8)
  ring(g,gold,4.598,1.436,.044,8)
  for(const s of [-1,1]){
    box(g,keel,0,4.417,s*.472,2.65,.145,.076)
    const x=s*.435
    rod(g,keel,[x,3.997,0],[x,4.44,0],.234,.371,12)
    for(let k=0;k<4;k++)rod(g,k%2?gold:0x683122,[x,4.268+.112*k,0],[x,4.353+.112*k,0],.396,.396,12)
    rod(g,0xffbc40,[x,4.68,0],[x,4.731,0],.349,.31,12,'light')
  }
}
function fabric(g,color,rich){
  const xyz=[],rgb=[],ids=[]
  const tint=C(color),cream=C(0xffedbf),saffron=C(0xffb12e)
  const midnight=C(0x204657)
  const point=(k,w,j,gain=0)=>{
    const [radius,y]=gores[j]
    return around((k+w)*TAU/16,radius*(1+.041*Math.sin(Math.PI*w))+gain,y)
  }
  for(let k=0;k<16;k++){
    const dye=k%2?tint:cream
    const n=rich?6:3
    for(let i=1;i<gores.length;i++)for(let j=0;j<n;j++){
      const h=xyz.length/3
      const add=(row,column)=>{
        xyz.push(...point(k,column/n,row))
        const base=(i===1||i===10)?midnight:(i===2||i===7)?saffron:dye
        const x=Math.sin(Math.PI*column/n)
        const gain=(.77+.278*x)*(.82+.18*ramp(row,1,5))
        rgb.push(base.r*gain,base.g*gain,base.b*gain)
      }
      add(i-1,j);add(i-1,j+1);add(i,j+1);add(i,j)
      ids.push(h,h+1,h+2,h,h+2,h+3)
    }
    if(rich){
      for(let j=1;j<gores.length-1;j++){
        const a=point(k,0,j-1,.015),b=point(k,0,j,.015)
        rod(g,k%2?0x9c5240:0xc17342,a,b,.038,.041,5)
      }
      if(k%2){
        const dot=point(k,.5,5,.114)
        // Eight compass roses sewn into the red panels.
        for(let i=0;i<8;i++){
          const corner=j=>{
            const a=TAU*j/8,x=j%2?.29:.947,y=j%2?.382:1.732
            return around((k+.5)*TAU/16+Math.sin(a)*x/8,8.372-.114*Math.abs(Math.cos(a)*y),16+Math.cos(a)*y)
          }
          const start=xyz.length/3
          xyz.push(...dot,...corner(i),...corner(i+1))
          const c=i%2?cream:saffron
          rgb.push(...c.toArray(),...c.toArray(),...c.toArray())
          ids.push(start,start+2,start+1)
        }
      }
    }
  }
  mesh(g,vertexGeometry(xyz,null,rgb,ids),0xffffff)
  rod(g,gold,[0,25,0],[0,25.32,0],1.55,1.174,16)
  rod(g,keel,[0,25.31,0],[0,25.462,0],1.221,.577,16)
  if(rich){
    ring(g,gold,6.67,2.421,.076)
    for(let j=0;j<16;j++){
      const a=j*TAU/16,b=(j+1)*TAU/16
      const pts=[around(a,2.4,6.68),around((a+b)*.5,2.36,6.02),around(b,2.4,6.68)]
      patch(g,j%2?0xc24232:0xf9c266,pts,[0,1,2,2,1,0])
      oval(g,0xffc24e,...around((a+b)*.5,2.36,6.017),.079,.094,.079,'light')
    }
  }
}

function fireLight(body,heat){
  const paint=body.children.find(child=>child.material?.isMeshLambertMaterial)
  const material=paint.material=paint.material.clone()
  material.onBeforeCompile=shader=>{
    shader.uniforms.heat=heat
    shader.vertexShader='varying float hotSpot;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      hotSpot=(1.-smoothstep(5.,17.,position.y))*smoothstep(1.,4.,position.y);`)
    shader.fragmentShader='varying float hotSpot; uniform float heat;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float burn=heat*hotSpot;
      outgoingLight+=burn*(vec3(.12,.039,.006)+diffuseColor.rgb*vec3(.56,.216,.035));
      #include <opaque_fragment>`)
  }
  material.customProgramCacheKey=()=> 'frostmail-burner'
}

export function envelopeBalloon(parent,color){
  const g=group(parent)
  fabric(g,color,false)
  rod(g,leather,[0,0,0],[0,2.43,0],1.45,1.858,12)
  rod(g,gold,[0,2.33,0],[0,2.54,0],1.937,1.916,12)
  for(let j=0;j<4;j++){
    const angle=TAU*j/4
    rod(g,leather,around(angle,1.863,2.317),around(angle,4.61,9.1),.083,.068,5)
  }
  oval(g,0xffc048,0,4.45,0,.442,1.11,.462,'light')
  bake(g,false)
  light(g,0,4.5,0,7,0xffa346,.79)
  return g
}
export function cloudCamp(parent,point){
  const g=group(parent)
  basket(g)
  fabric(g,0xce3b30,true)
  bake(g)
  const heat={value:0}
  fireLight(g,heat)
  const glow=light(g,0,5.33,0,7,0xffad41,.67)
  const flames=[]
  for(const s of [-1,1]){
    const flame=group(g,s*.435,4.685,0)
    rod(flame,0xfc9338,[0,.04,0],[0,.63,0],.251,.359,9,'light')
    rod(flame,0xffcd4c,[0,.611,0],[.079*s,1.628,0],.361,.021,9,'light')
    oval(flame,0xfff3ae,0,.457,0,.31,.521,.31,'light')
    flames.push(bake(flame,false))
  }
  const floor=ground(point.x,point.z)
  const [sx,sz]=incline(point.x,point.z,2)
  // The empty cradle is flush with the snow. The same track can be
  // skied after take-off, even after restoring a game under the balloon.
  const pad=group(parent,0,.141,0)
  pad.rotation.order='YXZ'
  pad.rotation.z=Math.atan(sx*Math.cos(point.d)-sz*Math.sin(point.d))
  pad.rotation.x=-Math.atan(sx*Math.sin(point.d)+sz*Math.cos(point.d))
  for(let j=-4;j<=4;j++){
    const w=2*Math.sqrt(2.375**2-(j*.49)**2)
    box(pad,j%3?0x75432c:0x905137,0,-.151,j*.49,w,.404,.476)
    box(pad,0xe2f5fa,0,.049,j*.49,w,.057,.143)
  }
  ring(pad,p.navy,.067,2.421,.079)
  for(let j=0;j<12;j++){
    const a=j*TAU/12
    box(pad,0xffbc42,...around(a,2.341,.122),.194,.083,.19,0,'light')
  }
  bake(pad,false)
  const straps=group(parent)
  for(let j=0;j<4;j++){
    const a=j*TAU/4+Math.PI/4
    const toe=around(a,2.144,.21)
    const top=around(a,1.514,.908)
    rod(straps,gold,toe,top,.061,.046,6)
    rod(straps,keel,around(a,2.257,.11),around(a,1.592,.743),.086,.089,5)
  }
  bake(straps)
  const pool=light(parent,0,.85,0,6,0xff9542,.33)
  return (on,t,reduce,a,paint)=>{
    const d=gap(a,point),age=ascent(a),h=liftHeight(a)
    const up=ramp(age,.17,1.12)*(1-ramp(age,4.3,7.12))
    const puff=on?Math.pow(.5+.5*Math.cos(a.airClock*1.23),5):.09
    const spark=reduce?0:.046*Math.sin(16*t)+.021*Math.sin(33.05*t)
    heat.value=Math.min(1.15,.296+.69*up+(reduce?0:.48*puff)+spark)
    straps.scale.y=(h/.79)*(1-ramp(age,.05,.53))
    straps.visible=straps.scale.y>.04
    g.position.y=h+.12
    g.rotation.z=reduce?0:.013*Math.sin(a.airClock*.79)*ramp(age,.68,4)
    g.rotation.y=reduce?0:.19*Math.sin(a.airClock*.53)
    glow.material.opacity=.41+.493*heat.value
    pool.material.opacity=(1-ramp(h,.88,5))*.43*heat.value
    for(const [i,flame] of flames.entries()){
      flame.scale.y=.516+.781*heat.value+(i?1:-1)*spark
      flame.rotation.z=reduce?0:spark*1.07
    }
    if(reduce||!paint||d>92)return
    if(age>0&&age<3.2){
      for(let j=0;j<36;j++){
        const u=(age-j*.022)*.469
        if(u<=0||u>=1)continue
        const angle=2.399*j,r=2.14+(j%4+3)*u
        const x=point.x+Math.sin(angle)*r,z=point.z+Math.cos(angle)*r
        const y=Math.max(floor-.15,ground(x,z))+.16+Math.sin(u*Math.PI)*(.61+j%5*.23)
        paint.put(x,y,z,.718+u*1.832,ice,.81*(1-u),3,angle+u*3)
      }
    }
    for(let j=0;j<11;j++){
      const u=(j/11+t*.855)%1,angle=2.4*j+u,r=.49+.88*u
      const x=point.x+Math.sin(angle)*r,z=point.z+Math.cos(angle)*r
      paint.put(x,floor+h+4.823+u*2.06,z,.034+heat.value*.091,j%2?amber:hot,.997*(1-u),1)
    }
  }
}
