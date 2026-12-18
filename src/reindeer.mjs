// The winter mail caravan. All members on the bridge share the same
// speed. Stride, phase, height, head movement and saddle load differ.
// In local coordinates forward is +X and the deck is Y=0.
import {SphereGeometry,Object3D,InstancedMesh,DynamicDrawUsage} from 'three'
import {mesh,group,box,rod,stone,TAU,bake,palette as p} from './craft.mjs'
import {curve} from './route.mjs'
import {gait,herdSize} from './caravan.mjs'

const hoof=0x30212a,fur=0xb16842,cocoa=0x70352e,cream=0xfff4cc,cap=0xd69f66
const leather=0x51262d,bronze=0x8a4d21,gold=0xffb438,coat=0xc93a25
function models(){
  const sphere=new SphereGeometry(1,10,7)
  function curveAt(g,tone,x,y,z,w,h,d,a=0){
    const m=mesh(g,sphere,tone,x,y,z)
    m.scale.set(w,h,d);m.rotation.z=a
    return m
  }
  const body=group(),head=group(),thigh=group(),shin=group(),ankle=group(),toe=group()
  // A rounded barrel with high withers and a deep, pale winter ruff.
  curveAt(body,fur,-.02,.012,0,.843,.346,.293)
  curveAt(body,cream,-.061,-.074,0,.729,.289,.267)
  curveAt(body,cocoa,-.074,.205,0,.796,.193,.261)
  curveAt(body,fur,-.592,.042,0,.371,.393,.327)
  curveAt(body,cream,-.803,-.029,0,.201,.263,.295)
  curveAt(body,cream,-.972,.137,0,.227,.093,.091,.455)
  curveAt(body,fur,.598,.039,0,.382,.473,.332)
  curveAt(body,cream,.827,.251,0,.293,.553,.293,.094)
  for(let d of [-1,1]){
    curveAt(body,cocoa,.58,-.009,d*.154,.246,.387,.178,.17)
    curveAt(body,fur,-.568,-.067,d*.178,.231,.294,.172,-.29)
    const saddle=group(body,-.07,.04,d*.32)
    saddle.rotation.x=.116*d
    box(saddle,coat,0,.039,0,.635,.551,.171,.033)
    box(saddle,p.berry,0,-.025,.078*d,.544,.35,.059)
    box(saddle,p.milk,0,.178,.093*d,.583,.204,.074)
    box(saddle,leather,0,.034,.154*d,.091,.382,.045)
    box(saddle,gold,0,.025,.182*d,.097,.083,.036,0,'light')
  }
  curveAt(body,coat,-.082,.254,0,.368,.154,.411)
  rod(body,leather,[-.34,.431,0],[.191,.431,0],.162,.162,8)
  for(const x of [-.23,.103])box(body,p.oak,x,.501,0,.044,.223,.293,.02)
  // Antlers grow from a single beam on each side. The tines are
  // swept forward, clear of the ears and of the next animal's pack.
  curveAt(head,fur,.113,.274,0,.227,.443,.202,-.343)
  curveAt(head,cream,.226,.209,0,.192,.39,.207,-.18)
  curveAt(head,coat,.171,.374,0,.233,.083,.214,-.382)
  curveAt(head,cap,.307,.612,0,.286,.231,.217,-.257)
  curveAt(head,cream,.483,.504,0,.244,.115,.131,-.413)
  curveAt(head,cocoa,.487,.567,0,.231,.099,.137,-.468)
  curveAt(head,hoof,.681,.453,0,.057,.071,.114)
  for(let d of [-1,1]){
    curveAt(head,hoof,.399,.639,.188*d,.048,.048,.029)
    const ear=curveAt(head,fur,.151,.699,.203*d,.169,.068,.066,-.734)
    ear.rotation.y=.51*d
    const beam=(a,b,r,w=r)=>rod(head,0xefa95a,a,b,r,w,6,'light')
    const pt=(x,y,z)=>[x,y,d*z]
    const arc=[pt(.251,.766,.119),pt(.147,.913,.24),pt(-.164,1.089,.342),
      pt(-.383,1.31,.36),pt(-.292,1.528,.319)]
    for(let i=1;i<arc.length;i++)beam(arc[i-1],arc[i],.059-i*.006,.055-i*.008)
    beam(arc[1],pt(.449,1.024,.292),.046,.031)
    beam(pt(.449,1.024,.292),pt(.52,1.16,.253),.031,.009)
    beam(arc[2],pt(-.119,1.376,.297),.044,.023)
    beam(arc[3],pt(-.58,1.373,.256),.038,.012)
    beam(arc[3],pt(-.463,1.618,.448),.034,.011)
    stone(head,0xffe7a4,.221,.333,.207*d,.05,.074,.052,'light')
  }
  rod(head,leather,[.368,.325,0],[.449,.148,0],.028)
  rod(head,0xffc253,[.469,.008,0],[.456,.154,0],.119,.072,8,'light')
  rod(head,bronze,[.469,.022,0],[.469,.058,0],.133,.125,8)
  // The three limb sections are unit-length along local Y. Each
  // matrix maps the ends to the solved joint positions in world space.
  rod(thigh,fur,[0,0,0],[0,1,0],.142,.081,7)
  curveAt(thigh,fur,0,.058,0,.169,.302,.127)
  curveAt(thigh,cocoa,0,.96,0,.086,.143,.089)
  rod(shin,cocoa,[0,0,0],[0,1,0],.077,.045,7)
  curveAt(shin,cream,0,.962,0,.067,.13,.057)
  rod(ankle,cocoa,[0,0,0],[0,1,0],.051,.036,7)
  rod(ankle,cream,[0,.657,0],[0,1,0],.053,.048,7)
  curveAt(toe,hoof,.024,.064,0,.105,.064,.064,-.27)
  return [body,head,thigh,shin,ankle,toe].map(part=>bake(part,false))
}
const stance=.53
export function paceAt(distance,length){
  const q=distance/length-Math.floor(distance/length)
  // The hoof is planted during stance. On the upswing, a cubic
  // recovers the full stride with matching speed at both transitions.
  const swing=Math.max(0,(q-stance)/(1-stance))
  const x=length*(.5*stance-q+curve(swing))
  return {x,h:.318*Math.sin(Math.PI*swing)**2}
}
const walk=[
  [-.566,.187,-.51],[-.566,-.187,-.01],[.576,.181,-.06],[.576,-.181,-.56]
]
function partBatch(g,model,n){
  const parts=model.children.map(m=>{
    const batch=new InstancedMesh(m.geometry,m.material,n)
    batch.instanceMatrix.setUsage(DynamicDrawUsage)
    batch.frustumCulled=false
    g.add(batch)
    return batch
  })
  let count=0
  const transform=new Object3D()
  return {
    put(x,y,z,a,h,w,turn=0){
      transform.position.set(x,y,z);transform.rotation.set(0,turn,a,'YZX')
      transform.scale.set(w,h,w)
      transform.updateMatrix()
      for(const m of parts)m.setMatrixAt(count,transform.matrix)
      count++
    },
    finish(){
      for(const m of parts){m.count=count;m.instanceMatrix.needsUpdate=true}
      count=0
    }
  }
}
// Solve each folded knee or hock on its anatomical side of the ray
// from elbow to hoof. The two diagonal pairs trot half a stride apart.
export function joints(i,distance,length,height){
  const [x,z,phase]=walk[i],front=x>0
  const {x:travel,h}=paceAt(distance+length*phase,length)
  const angle=(front?-.318:.411)+.549*travel+(front?1:-1)*h*.436
  const femur=front?.465:.53
  const x1=x+femur*Math.sin(angle),y1=height-femur*Math.cos(angle)
  const x3=x+travel+(front?.025:-.064)
  const y3=h+.104
  const dx=x3-x1,dy=y3-y1,bend=front?1:-1
  const upper=front?.485:.474,lower=.524
  const d=Math.hypot(dx,dy)
  const along=(upper*upper-lower*lower+d*d)/(2*d)
  const out=bend*Math.sqrt(Math.max(0,upper*upper-along*along))
  return {z,h,points:[[x,height],[x1,y1],[x1+(along*dx-out*dy)/d,y1+(along*dy+out*dx)/d],[x3,y3]]}
}
export function caravan(g){
  const batches=models().map((model,i)=>partBatch(g,model,i<2?herdSize:4*herdSize))
  const [body,head,thigh,shin,ankle,toe]=batches
  return (time,reduce)=>{
    const t=reduce?0:time
    for(let n=0;n<herdSize;n++){
      const {k,length,u,d}=gait(n,t)
      const phase=TAU*d/length
      const height=1.332+.042*Math.cos(2*phase+.104)
      const z=.27*Math.sin(n*14.527)
      body.put(u,height*k,z,.021*Math.sin(phase),k,k)
      const look=.119*(1+Math.cos(.741*t+n))+.075*Math.sin(phase-.33)
      head.put(u+.713*k,(height+.256)*k,z,.057*Math.sin(2*phase-.63)+.079*Math.sin(t*1.73+n),k,k,-look)
      for(let i=0;i<4;i++){
        const {points,z:side,h}=joints(i,d,length,height)
        const offset=z+side*k
        for(let j=0;j<3;j++){
          const [x,y]=points[j],[a,b]=points[j+1],dx=a-x,dy=b-y
          const part=j===0?thigh:j===1?shin:ankle
          part.put(u+x*k,y*k,offset,Math.atan2(-dx,dy),k*Math.hypot(dx,dy),k)
        }
        toe.put(u+points[3][0]*k,h*k,offset,-h*.647,k,k)
      }
    }
    for(const batch of batches)batch.finish()
  }
}
