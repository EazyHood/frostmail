// Winter visitors. A flock eats by the wayside until it senses the
// courier. Bank, upstroke and the tail fan have different phases. While
// the birds are down we can read the white flash on the folded wing.
import * as T from 'three'
import {bake,group,mesh,rod,C,TAU} from './craft.mjs'
import {clamp,lerp,ramp,random} from './route.mjs'
import {stops,gap,ground,lake,wrap} from './valley.mjs'
import {tread} from './footpaths.mjs'

const top=0x182338,back=0x3b4f6b,red=0xd83c22,cream=0xffebca,white=C(0xeafbff)
function pattern(){
  const sphere=new T.SphereGeometry(1,10,7)
  function soft(g,col,x,y,z,w,h,d){
    const o=mesh(g,sphere,col,x,y,z)
    o.scale.set(w,h,d)
    return o
  }
  const body=group()
  soft(body,back,0,.027,-.02,.136,.132,.197)
  soft(body,red,0,-.009,.052,.136,.136,.145)
  soft(body,cream,0,-.054,-.084,.096,.074,.117)
  for(let i of [-1,1]){
    const x=i*.052
    rod(body,top,[x,-.061,-.021],[x,-.19,0],.012,.011,5)
    rod(body,top,[x,-.19,-.027],[x,-.19,.057],.012,.01,4)
    rod(body,top,[x,-.19,.007],[x*1.41,-.19,.036],.01,.006,4)
  }
  const head=group()
  soft(head,red,0,-.012,.001,.11,.104,.108)
  soft(head,top,0,.039,.019,.115,.099,.114)
  soft(head,top,0,.004,.089,.087,.058,.048)
  rod(head,0x302331,[0,-.003,.103],[0,-.011,.191],.045,.009,7)
  rod(head,0xeca654,[0,-.016,.126],[0,-.011,.183],.024,.002,6)
  for(let s of [-1,1]){
    soft(head,0x070a15,s*.08,.034,.088,.028,.028,.024)
    soft(head,0xffffff,s*.094,.044,.102,.009,.009,.009)
  }
  const tail=group()
  for(let s of [-1,0,1]){
    soft(tail,s?top:back,s*.044,0,-.113,.038,.012,.146).rotation.y=-s*.142
  }
  soft(tail,0xffffff,0,.017,-.044,.077,.021,.083)
  const wings=[]
  for(let s of [-1,1]){
    const arm=group(),hand=group()
    soft(arm,back,s*.081,0,-.028,.14,.033,.114)
    soft(arm,cream,s*.138,.019,-.03,.019,.014,.093)
    for(let j=0;j<6;j++){
      const pitch=.157+j*.163
      const length=.113+.032*Math.sin(.68*j)
      const feather=soft(hand,j===4?0x516276:top,s*(length*.64-.012*j),-.006*j,.045-j*.033,length,.016,.028)
      feather.rotation.y=s*pitch
    }
    wings.push(arm,hand)
  }
  return [body,head,tail,...wings].map(g=>bake(g).children[0])
}

const home=(x,z,yaw)=>({x,z,y:tread(x,z),yaw})
// A four-metre clear patch keeps take-off and landing off the roofs.
// The player never collides with the birds.
export function flocks(book){
  const rng=random(7028),homes=[]
  const start=(x,z,d,number)=>{
    if(!book.clear(x,z,5.25)||lake(x,z)<1.08)return
    const birds=[]
    for(let i=0;i<number;i++){
      const side=i%2?-1:1
      const h=home(x+side*(.31+rng()*.72),z+i*.61-.67,d+rng()*TAU)
      birds.push({...h,phase:rng()*TAU,size:1.23+.34*rng(),delay:.091*i,face:d+.58*side+.16*rng()})
    }
    homes.push({x,z,birds,d,at:-Infinity,ready:true})
  }
  start(-2.29,201,-1.17,4)
  start(3.54,155,1.47,3)
  start(-3.26,118,-1.22,4)
  for(let s of stops){
    if(!s.id||s.id===6)continue
    for(let j=0;j<16;j++){
      const d=s.face+2.32*j,r=6.16+.71*j
      const x=s.x+r*Math.sin(d),z=s.z+r*Math.cos(d)
      if(!book.clear(x,z,5.25))continue
      start(x,z,d,4);break
    }
  }
  for(let [x,z,d] of [[-104,146,-2.2],[-265,4,.87],[83,-202,2.67],[162,179,2.64],[93,70,-.64]]){
    start(x,z,d,3)
  }
  return homes
}

// A short closed loop. The two endpoints have zero displacement,
// velocity and bank. A quick impulse precedes the first downstroke.
export function arc(a,t){
  const f=clamp(t/5.8,0,1)
  const lift=ramp(t,.093,.41)*(1-ramp(t,5.51,5.8))
  const wing=ramp(t,.042,.24)*(1-ramp(t,5.48,5.79))
  const phase=f*TAU
  const reach=Math.sin(Math.PI*f)
  const h=reach*(9.38+.71*Math.sin(a.phase))
  const bearing=a.face+phase*.653
  const run=reach*8.28*ramp(t,.04,.39)*(1-ramp(t,5.41,5.78))
  const x=a.x+Math.sin(bearing)*run,z=a.z+Math.cos(bearing)*run
  const y=ground(x,z)+lerp(a.y-ground(a.x,a.z),0,lift)+h*lift
  const face=bearing+Math.atan2(1.306*Math.sin(Math.PI*f),Math.cos(Math.PI*f))
  const end=f<.5?a.face:a.face+TAU*.653+Math.PI
  const yaw=lerp(end+wrap(a.yaw-end),face,lift)
  return {x,y,z,yaw,lift,wing}
}

export function birds(parent,book){
  const families=flocks(book)
  const max=families.reduce((n,f)=>n+f.birds.length,0)
  const models=pattern().map(part=>{
    const mesh=new T.InstancedMesh(part.geometry,part.material,max)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.castShadow=true;mesh.receiveShadow=true
    mesh.frustumCulled=false
    parent.add(mesh)
    return mesh
  })
  // One reusable skeleton writes the seven streams of part transforms.
  const bird=group(),neck=group(bird,0,.083,.11),tail=group(bird,0,.006,-.135)
  const rig=[bird,neck,tail]
  for(let s of [-1,1]){
    const elbow=group(bird,s*.098,.051,.017)
    const tip=group(elbow,s*.178,.009,-.019)
    rig.push(elbow,tip)
  }
  function pose(h,elapsed,t,slot){
    const {x,y,z,yaw,lift,wing}=arc(h,elapsed)
    const takeoff=elapsed>-.1&&elapsed<.29
    const tick=t*3.26+h.phase
    const peck=Math.pow(.5+.5*Math.cos(tick*1.45),13)*(1-wing)
    const stroke=TAU*(6.34+.27*Math.sin(h.phase))*elapsed
    const up=Math.sin(stroke),brake=ramp(elapsed,5.19,5.51)*(1-ramp(elapsed,5.51,5.77))
    const downbeat=up*wing
    const legs=takeoff?.075*Math.sin(Math.PI*ramp(elapsed,-.063,.126)):0
    bird.position.set(x,y+h.size*(.193-.018*peck+.034*downbeat-legs),z)
    bird.scale.setScalar(h.size)
    bird.rotation.set(-.24*lift*Math.cos(Math.PI*clamp(elapsed/5.8,0,1))-.34*brake+.411*peck,
      yaw,.39*lift-.081*downbeat,'YXZ')
    neck.rotation.set(.74*peck+.047*Math.cos(tick),.59*Math.sin(tick*.84)*(1-wing),.085*Math.sin(tick*1.3),'YXZ')
    tail.rotation.x=.247+.276*peck-.57*lift+.143*downbeat+.27*brake
    tail.scale.x=1+.37*lift+.61*brake
    for(let j=0;j<2;j++){
      const s=j*2-1,arm=rig[3+2*j],tip=rig[4+2*j]
      arm.rotation.set(.143+.238*Math.sin(stroke+.78)*wing,s*lerp(1.26,.086,wing),
        s*lerp(-.53,.166+.976*up+.377*brake,wing),'YZX')
      tip.rotation.set(-.05,s*(.10+.355*(1-wing)),s*lerp(-.31,.40*Math.sin(stroke-.827),wing),'ZXY')
    }
    bird.updateMatrixWorld(true)
    for(let j=0;j<rig.length;j++)models[j].setMatrixAt(slot,rig[j].matrixWorld)
  }
  return (a,t,reduce,paint)=>{
    let i=0
    for(let f of families){
      const dist=gap(f,a)
      if(dist>29||t<f.at){f.ready=true;if(t<f.at)f.at=-Infinity}
      if(dist>69)continue
      if(!reduce&&f.ready&&a.speed>.66&&dist<9+.27*a.speed&&t-f.at>6.41){
        f.at=t;f.ready=false
      }
      for(let h of f.birds){
        const elapsed=reduce||f.at===-Infinity?-1:t-f.at-h.delay
        if(elapsed>.063&&elapsed<.512&&paint){
          const life=(elapsed-.063)/.449
          paint.put(h.x,h.y+.084+life*.441,h.z,.427+life*.92,white,.45*(1-life),3,h.phase)
        }
        pose(h,elapsed,reduce?0:t,i++)
      }
    }
    for(const obj of models){
      obj.count=i;obj.visible=i>0
      if(i)obj.instanceMatrix.needsUpdate=true
    }
    return i
  }
}
