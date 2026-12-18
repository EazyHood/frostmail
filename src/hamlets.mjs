import * as T from 'three'
import {Pools,lantern} from './hearth.mjs'
import {windAt} from './runners.mjs'
import {group,instances,box,bake,rod,patch,v,oval,light,pipe,hoop,C,palette as p,shadow} from './craft.mjs'
import {houseSite,ground,stops,boots,station,gap,vents} from './valley.mjs'
import {random,curve,ramp,lerp,clamp} from './route.mjs'
import {birds} from './bullfinches.mjs'
import {stoop} from './stoop.mjs'
import {cabin,postLamp} from './post.mjs'
import {envelope} from './courier.mjs'
import {arrivalAt} from './letter.mjs'
import {shore} from './shore.mjs'
import {remoteVillage} from './parish.mjs'
import {tower} from './bellhouse.mjs'
import {cloudCamp,envelopeBalloon} from './aerostat.mjs'
import {kiln} from './oven.mjs'
import {beacon} from './north.mjs'
import {ferry} from './ferry.mjs'
import {axle} from './rotor.mjs'
import {blades} from './mill.mjs'

const warm=0xffbc5d
function semaphore(parent){
  const g=group(parent)
  for(let sign of [-1,1]){
    box(g,p.rope,sign*.88,6,.0,.44,14,.45)
    for(let i=0;i<6;i++){
      box(g,p.milk,sign*.88,i*2,0,.47,.92,.48)
      box(g,p.navy,0,i*2.05,0,1.91,.147,.23)
    }
  }
  box(g,p.navy,0,10.23,0,2.53,5.63,1.46,.33)
  const lamps=[p.red,warm,0x49efa5].map((col,i)=>{
    const y=11.86-i*1.64
    rod(g,0x142331,[0,y,.705],[0,y,.985],.691,.655,22)
    rod(g,[0x681b1b,0x69461b,0x245650][i],[0,y,.963],[0,y,1.067],.573,.56,22)
    box(g,p.navy,0,y+.656,1.089,1.43,.099,.849,.043)
    box(g,p.milk,0,y+.722,1.03,1.467,.069,.802,.031)
    const lens=group(parent,0,y,1.079)
    rod(lens,col,[0,0,-.042],[0,0,.036],.571,.552,24,'light')
    light(lens,0,0,.227,5.78,col)
    return lens
  })
  box(g,p.snow,0,13.09,0,2.49,.32,1.52,.13)
  bake(g)
  const signal=group(parent,0,10.12,0)
  box(signal,p.milk,2.88,0,0,5.92,.71,.53,.08)
  box(signal,p.red,4.72,0,0,.93,.76,.57)
  // Red while the outposts are waiting, amber when the train is due.
  // The bag hitting the postbox releases the arm and clears the train.
  return (on,t,reduce,a)=>{
    const delivered=a.completed&&(reduce||a.phase!=='festival'||a.ending>=arrivalAt)
    const aspect=delivered?2:on?1:0
    for(let i=0;i<3;i++)lamps[i].visible=i===aspect
    const k=reduce||a.phase!=='festival'?1:ramp(a.ending,arrivalAt,arrivalAt+.65)
    signal.rotation.z=delivered?.01+.71*k:.01
  }
}
function monument(parent,b){
  const root=group(parent,b.x,ground(b.x,b.z)-.12,b.z)
  root.rotation.y=b.id===0?axle.yaw:b.d
  if(b.id===0){
    const sail=blades(root)
    return (on,t,reduce,a)=>{sail.rotation.z=a.wheel}
  }
  if(b.id===1)return kiln(root)
  if(b.id===2)return ferry(root)
  if(b.id===3)return beacon(root)
  if(b.id===4)return tower(root)
  if(b.id===5)return cloudCamp(root,b)
  return semaphore(root)
}
function postbox(g){
  const boxRoot=group(g)
  rod(boxRoot,p.red,[0,-.87,0],[0,1.89,0],.48,.47,12)
  rod(boxRoot,p.berry,[0,-.37,0],[0,.21,0],.67,.64,12)
  rod(boxRoot,p.milk,[0,.32,0],[0,.57,0],.49,.49,12)
  rod(boxRoot,p.berry,[0,1.64,0],[0,1.82,0],.6,.61,12)
  rod(boxRoot,p.red,[0,1.82,0],[0,2.17,0],.61,.036,12)
  box(boxRoot,p.milk,0,1.22,.46,.78,.46,.23,.082)
  box(boxRoot,p.navy,0,1.23,.589,.68,.16,.055,.039)
  envelope(boxRoot,0,.877,.477,.46)
  bake(boxRoot)
  return boxRoot
}
// Snow hares collect the correspondence. Each family wears a distinct scarf.
function hare(parent,number){
  const root=group(parent),torso=group(root),head=group(torso,0,1,0)
  const fur=[0xfff3d4,0xc28147,0xe8e0d2,0xdfad99,0xefe1cd,0x9095a2,0xf6e3c1][number]
  oval(torso,fur,0,.51,0,.386,.515,.38)
  oval(torso,p.milk,0,.543,.14,.308,.353,.27)
  oval(torso,0xffffff,0,.398,-.37,.21,.19,.19)
  const ears=[],paws=[],eyes=[]
  const shade=shadow(parent,1.43,1.19,.58)
  shade.position.y=.05
  for(const sign of [-1,1]){
    oval(torso,fur,sign*.24,.164,.097,.17,.154,.28)
    const ear=group(head,.194*sign,.237,.008)
    oval(ear,fur,0,.229,0,.124,.375,.102)
    oval(ear,0xf39992,0,.229,.079,.076,.268,.038)
    ears.push(ear)
    const eye=group(head,.184*sign,.079,.38)
    oval(eye,p.navy,0,0,0,.057,.073,.051)
    oval(eye,p.milk,.006*sign,.023,.042,.017,.025,.016,'light')
    eyes.push(eye)
    oval(head,0xffb79c,.29*sign,-.029,.312,.067,.041,.043)
    const paw=group(torso,.311*sign,.68,.062)
    oval(paw,fur,.053*sign,-.105,.121,.115,.226,.135)
    paws.push(paw)
  }
  oval(head,fur,0,0,0,.445,.414,.428)
  oval(head,p.milk,0,-.102,.34,.173,.109,.13)
  oval(head,p.berry,0,-.029,.46,.054,.031,.023)
  oval(torso,stops[number].color,0,.8,0,.391,.113,.375)
  box(torso,stops[number].color,.215,.615,.33,.14,.416,.089,.037)
  let at=-500,active=false,turn=0,prior=-1
  return (a,t,alive,reduced)=>{
    const arrived=alive&&!active&&a.last===number&&a.postWait>0
    if(arrived)at=t+arrivalAt
    else if(!alive||prior>t)at=-500
    active=alive
    const d=t-at,dance=!reduced&&alive&&d>-.17&&d<2.83
    const beat=t*(4.28+.123*number)+number,local=t+number*.81
    const r=root.parent
    const target=Math.atan2(a.x-r.position.x,a.z-r.position.z)
    const dt=prior<0?1:Math.max(0,t-prior)
    const angle=Math.atan2(Math.sin(target-turn),Math.cos(target-turn))
    turn=dt>.35?target:turn+clamp(angle,-dt*4.8,dt*4.8)
    prior=t
    const flight=(!reduced&&d>0&&d<.52)?(1-(d/.26-1)**2):0
    const bunched=dance?Math.sin(Math.PI*ramp(d,-.17,.051))+.71*Math.sin(Math.PI*ramp(d,.43,.69)):0
    root.position.y=flight*.444
    torso.scale.set(1+.063*bunched,1-.157*bunched+.05*flight,1+.084*bunched)
    torso.rotation.z=reduced?0:.035*Math.sin(beat*.47)-.113*bunched
    root.rotation.y=turn
    shade.material.opacity=.59-.29*flight
    const blink=ramp(Math.cos(local*(1.57+number*.074)),.996,1)
    for(let eye of eyes)eye.scale.y=Math.max(.074,1-blink-.72*bunched)
    const stretch=(alive&&d<0&&!reduced)?ramp(d,-.72,-.27):0
    head.rotation.x=.045*Math.sin(beat*.38)-.36*stretch-.17*flight+.11*bunched
    head.rotation.y=reduced?0:clamp(angle*.32,-.46,.46)
    head.rotation.z=reduced?0:.081*Math.sin(beat*.314)-.14*stretch
    const follow=dance?-.47*flight+.32*bunched+.23*Math.sin(25*(d-.52))*Math.exp(-6*Math.abs(d-.52)):0
    ears[0].rotation.z=.163+.138*Math.sin(beat*.64)+follow
    ears[1].rotation.z=-.175-.072*Math.sin(beat*.97)-follow
    for(let ear of ears)ear.rotation.x=-.32*flight-.24*stretch
    const wave=dance?ramp(d,.29,.66)*(1-ramp(d,2,2.8)):0
    paws[0].rotation.x=.15-.83*flight
    paws[0].rotation.z=-.72*flight
    paws[1].rotation.x=.15-1.23*wave+.51*wave*Math.sin(beat*2)-.83*flight
    paws[1].rotation.z=1.23*wave+.74*flight
  }
}
function pennants(parent,width,h){
  const ribbon=group(parent)
  const cord=s=>[s,h-1.13*(1-(s/width)**2),0]
  for(const sign of [-1,1]){
    rod(ribbon,p.rope,[sign*width,-1.6,0],[sign*width,h+.41,0],.108)
    oval(ribbon,warm,sign*width,h+.49,0,.21,.241,.21,'light')
    for(let j=0;j<6;j++)box(ribbon,j%2?p.red:p.milk,sign*width,j*.389+.25,0,.223,.346,.22)
  }
  pipe(ribbon,p.rope,Array.from({length:11},(_,i)=>cord(width*(i/5-1))),.038)
  bake(ribbon)
  // Every pennant has a fixed top edge and a trailing, flexible tip.
  // One dynamic strip per village avoids 119 independent objects.
  const geo=new T.BufferGeometry(),xyz=[],color=[],ids=[]
  const flags=[]
  for(let i=-8;i<=8;i++){
    const x=width*i*.108,y=cord(x)[1],tint=C([p.red,p.milk,p.sun,p.coat][(8+i)%4])
    const u=xyz.length/3
    flags.push({x,y,u})
    for(const [dx,dy] of [[-.245,0],[.245,0],[-.121,-.39],[.121,-.39],[.047,-.739]]){
      xyz.push(x+dx,y+dy,0)
      color.push(tint.r,tint.g,tint.b)
    }
    for(const j of [0,2,1,1,2,3,2,4,3])ids.push(j+u)
  }
  const pos=new T.Float32BufferAttribute(xyz,3)
  geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.setIndex(ids);geo.computeVertexNormals()
  const cloth=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  ribbon.add(cloth)
  return (t,wind,reduce)=>{
    const push=wind.x*Math.sin(parent.rotation.y)+wind.z*Math.cos(parent.rotation.y)
    const along=wind.x*Math.cos(parent.rotation.y)-wind.z*Math.sin(parent.rotation.y)
    for(const {x,y,u} of flags){
      const a=.083*push+(reduce?0:.12+.041*wind.surge)*Math.sin(6.5*t+x*.95)
      const b=a+(reduce?0:.096*Math.sin(t*10+x*.75))
      for(let j of [2,3])pos.setXYZ(u+j,x+(j===2?-.121:.121)+along*.008,y-.39*Math.cos(a),.39*Math.sin(a))
      pos.setXYZ(u+4,x+.047+along*.029,y-.39*Math.cos(a)-.349*Math.cos(b),.39*Math.sin(a)+.349*Math.sin(b))
    }
    pos.needsUpdate=true;geo.computeVertexNormals()
  }
}
function cluster(world,book,s,decor){
  const root=group(world)
  const chimneys=[],windows=[],sill=new Pools()
  const lots=book.cabins.filter(h=>h.owner===s.id)
  const far=remoteVillage(world,lots)
  const doors=group(root)
  for(const c of lots){
    const item=decor[c.style+(c.big?4:0)]
    const site=houseSite(c)
    const q=group(root,c.x,site.y,c.z)
    stoop(doors,c,site)
    q.rotation.y=c.d
    sill.windows(item,q)
    q.add(item.shell.clone())
    const window=item.inside.clone();q.add(window);windows.push(window)
    const centre=v(item.w*.54,item.chimY+1.62,item.cz).applyAxisAngle(v(0,1,0),c.d)
    centre.add(q.position);chimneys.push(centre)
    if(c.big){
      const label=group(q,0,4.461,item.d+1.284)
      box(label,p.ink,0,0,0,2.23,1.09,.19,.082)
      envelope(label,0,0,.119,1.36);bake(label)
    }
  }
  bake(doors)
  const warmth=sill.finish(root)
  const outpost=group(world)
  const towerAnim=monument(outpost,book.towns[s.id])
  const post=group(root,s.x,ground(s.x,s.z),s.z)
  const inbox=postbox(post)
  const glow=light(post,0,2.2,0,5.35,warm,.72)
  const invitation=group(post,0,4.65,0)
  box(invitation,p.red,0,0,-.07,2.32,1.53,.295,.155)
  envelope(invitation,0,.04,.143,1.85)
  bake(invitation);light(invitation,0,0,-.19,6.37,0xff8d2f,.45)
  const mail=group(root,s.x+2.15,ground(s.x+2.15,s.z),s.z)
  const greet=hare(mail,s.id)
  const string=group(post);string.rotation.y=s.id===0?.035:s.face
  const wave=pennants(string,8.3,7.15),wind={}
  const bulbs=[]
  for(let i=0;i<7;i++)bulbs.push(light(string,(i-3)*2.22,6.08+.097*(i-3)**2,0,2.32,0xffbb5b,.51))
  return (a,t,reduce,paint)=>{
    const dist=gap(a,s),alive=a.active.has(s.id),off=s.id===station&&a.next<station
    root.visible=dist<316
    far.visible=!root.visible
    if(far.visible)far.material.uniforms.occupied.value=+(alive||s.id===station)
    const ready=alive||s.id===station&&a.next>=station
    towerAnim(ready,t,reduce,a,paint)
    if(!root.visible)return
    windAt(s.x,s.z,a.airClock,6,wind)
    if(dist<113)wave(t,wind,reduce)
    for(let key of windows)key.visible=alive||s.id===station
    warmth(a.night,dist<114&&(alive||s.id===station))
    glow.visible=alive||!off;glow.material.opacity=alive?.78:.4+.24*Math.cos(2.8*t)
    for(let o of bulbs)o.visible=alive
    invitation.visible=!alive&&!off
    invitation.position.y=4.23+(reduce?0:.26*Math.sin(t*2.4))
    const scale=1+ramp(dist,17,159)*2.63
    invitation.scale.setScalar(scale);invitation.rotation.y=Math.atan2(a.x-s.x,a.z-s.z)
    inbox.rotation.y=invitation.rotation.y
    mail.visible=dist<67
    if(mail.visible)greet(a,t,alive,reduce)
    if(alive&&dist<132&&!reduce){
      for(let chimney of chimneys)for(let j=0;j<9;j++){
        const phase=(t*.24+j/9)%1
        paint.put(chimney.x+phase*phase*wind.x*1.74,chimney.y+(6.72+wind.up)*phase,chimney.z+wind.z*1.71*phase*phase+Math.sin(phase*7)*.23,1.36+3*phase,smoke,.48*(1-phase),3)
      }
    }
  }
}
const smoke=C(0xffe9cb),aqua=C(0x5effea),saffron=C(0xffbc39),frost=C(0xe5fcff)
export function neighbourhoods(world,book){
  const models=Array.from({length:8},(_,i)=>cabin(i%4,i>3))
  const inns=shore(world,book,models),flock=birds(world,book)
  const actors=stops.map(s=>cluster(world,book,s,models))
  const lamppost=postLamp()
  const lamps=[],anchors=[],snowLight=new Pools()
  for(const k of [-1,1])for(let i=0;i<9;i++){
    const x=k*7.45,z=108+14.7*i
    lamps.push([x,ground(x,z),z,k===1?Math.PI:0])
    snowLight.light(x-k*.51,z)
    anchors.push(v(x-k*.51,ground(x,z)+2.75,z))
  }
  instances(world,lamppost,lamps,true)
  const near=lantern(world,anchors),casts=snowLight.finish(world)
  const glows=anchors.map(pos=>light(world,pos.x,pos.y,pos.z,4.22,0xffad48,.67))
  const coins=boots.map(b=>{
    const root=group(world,b.x,ground(b.x,b.z)+1.84,b.z)
    hoop(root,0xf09512,0,0,0,1.01,.139,'light')
    hoop(root,0xffe388,0,0,0,.855,.084,'light')
    envelope(root,0,0,0,1.32)
    bake(root);light(root,0,0,0,8.6,0xffb139,.64)
    return {root,b}
  })
  const kites=vents.map(a=>({...a,y:ground(a.x,a.z)}))
  const balloonFleet=[]
  for(let i=0;i<3;i++){
    const pod=envelopeBalloon(world,[0xcb5430,0x207c86,0xce4157][i]);pod.scale.setScalar(.67+i*.12)
    balloonFleet.push(pod)
  }
  return (a,t,reduce,paint)=>{
    inns(a)
    flock(a,t,reduce,paint)
    for(let play of actors)play(a,t,reduce,paint)
    casts(a.night)
    for(let spr of glows){
      const d=gap(spr.position,a)
      spr.visible=d<82
      spr.material.opacity=(.26+.63*a.night)*(1-ramp(d,45,82))
    }
    near(a.x,a.y+1,a.z,a.night)
    for(const {root,b} of coins){
      const d=gap(b,a)
      root.visible=!a.course&&!a.found.has(b.id)&&d<152
      if(root.visible){
        root.position.y=ground(b.x,b.z)+1.82+.24*Math.sin(2.35*t+b.id)
        root.rotation.y=Math.atan2(a.x-b.x,a.z-b.z)+.42*Math.sin(t*2.21)
        for(let j=0;j<9;j++){
          const u=(.46*t+j/9)%1
          paint.put(b.x+Math.cos(6*u+j)*1.28,root.position.y+u*3.97,b.z+Math.sin(6*u+j)*1.28,.59,saffron,.94*(1-u),1)
        }
      }
    }
    if(!a.course)for(const k of kites){
      if(k.by>=0&&!a.active.has(k.by)||gap(k,a)>118)continue
      for(let j=0;j<38;j++){
        const f=(j/38+.43*t)%1,th=f*8.3+j*3.13+t
        const r=2.6+1.7*f
        paint.put(k.x+Math.sin(th)*r,k.y+f*9.14,k.z+Math.cos(th)*r,1.19,j%3?aqua:frost,.8*Math.sin(f*Math.PI),2,th)
      }
    }
    for(const [i,g] of balloonFleet.entries()){
      const yaw=1.22+i*1.984+(reduce?0:t*.006)
      g.position.set(Math.cos(yaw)*187,52+14*i+(reduce?0:4*Math.sin(.32*t+i)),Math.sin(yaw)*187)
      g.rotation.z=reduce?0:.037*Math.sin(t*.8+i)+.013*a.breeze.x
      g.rotation.x=reduce?0:-.012*a.breeze.z
    }
  }
}
