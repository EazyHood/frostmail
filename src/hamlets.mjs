import * as T from 'three'
import {windAt} from './runners.mjs'
import {TAU,group,instances,box,bake,rod,patch,v,oval,light,pipe,hoop,C,palette as p} from './craft.mjs'
import {ground,stops,boots,station,gap,vents} from './valley.mjs'
import {random,curve,ramp,lerp} from './route.mjs'
import {cabin,postLamp} from './post.mjs'
import {envelope} from './courier.mjs'
import {blades,tower} from './landmarks.mjs'

const warm=0xffbc5d
function balloon(parent,color){
  const basket=group(parent)
  for(let i=0;i<7;i++){
    const y=.36*i
    rod(basket,i%2?0xc16b32:0xb4622c,[0,y,0],[0,y+.37,0],1.44+.105*i,1.48+.11*i,12)
  }
  for(let j=0;j<4;j++){
    const g=group(basket);g.rotation.y=TAU*.25*j
    box(g,p.rope,0,1,1.806,.21,2.95,.23)
    rod(g,0x6c3827,[0,2.31,1.86],[0,9,4.88],.078)
    oval(g,0xf9d970,1.065,1.52,1.912,.43,.77,.38)
    oval(g,p.red,0,2.34,1.81,.16,.16,.16)
  }
  rod(basket,p.navy,[0,3,0],[0,3.6,0],1.1,1.19,16)
  oval(basket,warm,0,4.1,0,.69,1.21,.66,'light')
  const shapes=[[2.41,6.66],[2.55,7],[3.9,8],[6.3,10.5],[7.6,13.2],[8,16],[7.69,18.78],[6.77,21.0],[5.35,22.85],[3.54,24.16],[1.86,24.85],[.02,25.22]]
  const pos=[],co=[],ids=[]
  const red=C(color),cream=C(0xfff0b9),yellow=C(0xfcad47)
  for(let k=0;k<16;k++){
    const dye=k%2?red:cream
    for(let i=1;i<shapes.length;i++)for(let j=0;j<5;j++){
      const add=(row,column)=>{
        const ang=(k+column/5)*TAU/16,bulge=Math.sin(Math.PI*column/5)
        const [radius,y]=shapes[row],r=radius*(1+.041*bulge)
        pos.push(r*Math.sin(ang),y,r*Math.cos(ang))
        let c=(i===2||i===7?yellow:dye).clone().multiplyScalar(.76+.24*bulge)
        co.push(c.r,c.g,c.b)
      }
      let u=pos.length/3
      add(i-1,j);add(i-1,j+1);add(i,j+1);add(i,j)
      ids.push(u,u+1,u+2,u,u+2,u+3)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.setIndex(ids);g.computeVertexNormals()
  basket.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true})))
  rod(basket,p.red,[0,25,0],[0,25.44,0],1.48,1.35,16)
  bake(basket)
  light(basket,0,4.5,0,6,0xffb736,.5)
  return basket
}
function ferry(parent){
  const root=group(parent),g=group(root)
  box(g,p.berry,0,1.12,0,4.52,2.4,9.7,.85)
  box(g,p.navy,0,1.96,0,4.62,.63,9.85,.24)
  box(g,p.milk,0,2.41,0,4.64,.39,9.82,.19)
  box(g,p.red,0,3.92,-.58,3.7,2.7,4.6,.238)
  box(g,0x17354c,0,4.04,-.58,3.89,1.57,4.67,.08)
  box(g,p.navy,0,5.23,-.58,4.31,.26,5.21,.134)
  box(g,p.snow,0,5.44,-.58,4.35,.24,5.27,.128)
  for(let i=-1;i<2;i++){
    for(let k of [-1,1]){
      box(g,warm,i*1.13,4.08,-.58+k*2.35,.91,1.29,.07,.04,'light')
      box(g,warm,k*1.96,4.08,-.58+i*1.35,.07,1.30,1.12,.03,'light')
      const ring=hoop(g,p.red,k*2.28,2.36,i*2.9,.57,.182)
      ring.rotation.y=Math.PI/2
    }
  }
  rod(g,p.navy,[0,5.3,-.62],[0,9.02,-.62],.13)
  patch(g,p.red,[[0,9,-.62],[2.55,8.68,-.62],[0,8.24,-.62]],[0,1,2,2,1,0])
  bake(g)
  return (on,t)=>{root.rotation.z=on?.04*Math.sin(1.63*t):-.05;root.position.y=on?.15+.15*Math.cos(t*1.63):0}
}
function kiln(parent){
  const g=group(parent)
  rod(g,0x7b4134,[0,-1.5,0],[0,4.7,0],3.19,3.1,15)
  oval(g,0xd06841,0,4.18,0,3.18,2.68,3.18)
  oval(g,p.snow,0,4.65,0,3.26,2.44,3.21)
  rod(g,0x974a39,[0,5,0],[0,11,0],.97,.73,10)
  for(let i=0;i<4;i++)rod(g,p.milk,[0,7+i,0],[0,7.4+i,0],.93-.035*i,.90-.03*i,10)
  rod(g,p.ink,[0,10.78,0],[0,11.45,0],1,.99,12)
  oval(g,p.ink,0,1.02,2.88,1.82,1.88,.47)
  oval(g,0xf76e33,0,1.13,3,1.36,1.47,.46,'light')
  box(g,p.navy,0,.32,3.54,3.63,.67,1.825)
  // Copper croissant on a weather vane
  rod(g,p.ink,[0,11.3,0],[0,13.5,0],.081)
  for(let j=-4;j<=4;j++){
    const t=Math.abs(j)/4,w=1.06-.78*t
    oval(g,j%2?0xdf7523:0xffb13f,j*.666,13.34+1.4*t*t,0,w*.93,w,w).rotation.z=j*.18
  }
  bake(g)
  const glow=light(parent,0,1.78,3.92,7.7,0xff7a29)
  return (on,t)=>{glow.material.opacity=on?.74+.18*Math.sin(6.3*t):.07}
}
function beacon(parent){
  const g=group(parent)
  rod(g,p.milk,[0,-2,0],[0,18,0],3.41,1.77,16)
  for(let j=0;j<4;j++){
    const y=.8+4.4*j,r=3.31-.083*y
    rod(g,p.red,[0,y,0],[0,y+2,0],r,r-.16,16)
  }
  rod(g,p.navy,[0,17.64,0],[0,18.43,0],2.79,2.79,16)
  rod(g,0xffd282,[0,18.47,0],[0,21.38,0],1.93,1.97,16,'light')
  for(let j=0;j<10;j++){
    let x=2.01*Math.sin(j*.2*Math.PI),z=2.01*Math.cos(j*.2*Math.PI)
    rod(g,p.navy,[x,18.44,z],[x,21.39,z],.145)
  }
  rod(g,p.red,[0,21.24,0],[0,24.6,0],2.76,.24,12)
  rod(g,p.snow,[0,21.65,0],[0,24.95,0],2.72,.12,12)
  bake(g)
  const glow=light(parent,0,19.64,2.1,15,0x8affd8)
  let beam=new T.Mesh(new T.CylinderGeometry(15,.46,101,20,1,true),new T.MeshBasicMaterial({color:0xfff3bb,side:T.DoubleSide,opacity:.081,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
  const spin=group(parent,0,19.81,0);spin.add(beam)
  beam.position.set(0,3.75,50.35);beam.rotation.x=Math.PI/2-.075
  return (on,t)=>{spin.visible=on;spin.rotation.y=t*.62;glow.material.opacity=on?.81+.2*Math.cos(t*3.9):.07}
}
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
  for(const [i,co] of [p.red,warm,0x49efa5].entries()){
    rod(g,co,[0,11.86-i*1.64,.71],[0,11.86-i*1.64,.91],.65,.595,19,'light')
  }
  box(g,p.snow,0,13.09,0,2.49,.32,1.52,.13)
  bake(g)
  const signal=group(parent,0,10.12,0)
  box(signal,p.milk,2.88,0,0,5.92,.71,.53,.08)
  box(signal,p.red,4.72,0,0,.93,.76,.57)
  const red=light(parent,0,11.88,1.26,5.86,p.red)
  const green=light(parent,0,8.63,1.26,5.86,0x53ffc2)
  return (on,t)=>{signal.rotation.z=on?.72:.01;red.visible=!on;green.visible=on}
}
function monument(parent,b){
  const root=group(parent,b.x,ground(b.x,b.z)-.12,b.z)
  root.rotation.y=b.id===0?.35:b.d
  if(b.id===0){
    const sail=blades(root)
    return (on,t,reduce)=>{sail.rotation.z=.38+(on?t*(reduce?.072:.81):.1*Math.sin(t*.78))}
  }
  if(b.id===1)return kiln(root)
  if(b.id===2)return ferry(root)
  if(b.id===3)return beacon(root)
  if(b.id===4)return tower(root)
  if(b.id===5){
    const bag=balloon(root,0xdf553d)
    return (on,t)=>{bag.position.y=on?12+6.2*Math.sin(t*.34):1+.41*Math.sin(t*1.3);bag.rotation.z=.045*Math.sin(t*.94)}
  }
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
  let ears=[],paws=[]
  for(const sign of [-1,1]){
    oval(torso,fur,sign*.24,.164,.097,.17,.154,.28)
    const ear=group(head,.194*sign,.237,.008)
    oval(ear,fur,0,.229,0,.124,.375,.102)
    oval(ear,0xf39992,0,.229,.079,.076,.268,.038)
    ears.push(ear)
    oval(head,p.navy,.184*sign,.079,.38,.057,.073,.051)
    oval(head,p.milk,.19*sign,.102,.422,.017,.025,.016,'light')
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
  return (a,t,dance)=>{
    const beat=t*4.91+number
    root.position.y=dance?Math.max(0,Math.sin(beat))*.49:0
    torso.rotation.z=.04*Math.sin(beat*.47)
    const r=root.parent
    root.rotation.y=Math.atan2(a.x-r.position.x,a.z-r.position.z)
    head.rotation.x=.08*Math.sin(beat*.38)-.18*Number(dance)
    ears[0].rotation.z=.163+.138*Math.sin(beat*.64)
    ears[1].rotation.z=-.175-.072*Math.sin(beat*.97)
    paws[1].rotation.x=dance?-1.18+.68*Math.sin(beat*1.93):.15
    paws[1].rotation.z=dance?1.14:0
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
  const chimneys=[],windows=[]
  for(const c of book.cabins.filter(h=>h.owner===s.id)){
    const item=decor[c.style+(c.big?4:0)]
    const q=group(root,c.x,ground(c.x,c.z)-.22,c.z)
    q.rotation.y=c.d
    q.add(item.shell.clone())
    const window=item.inside.clone();q.add(window);windows.push(window)
    const centre=v(item.w*.54,item.chimY+1.4,-item.d*.27).applyAxisAngle(v(0,1,0),c.d)
    centre.add(q.position);chimneys.push(centre)
    if(c.big){
      const label=group(q,0,3.39,item.d+1.08)
      box(label,p.ink,0,0,0,2.23,1.09,.19,.082)
      envelope(label,0,0,.119,1.36);bake(label)
    }
  }
  const towerAnim=monument(root,book.towns[s.id])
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
    root.visible=dist<327
    if(!root.visible)return
    windAt(s.x,s.z,a.airClock,6,wind)
    if(dist<113)wave(t,wind,reduce)
    const ready=alive||s.id===station&&a.next>=station
    towerAnim(ready,t,reduce)
    for(let key of windows)key.visible=alive||s.id===station
    glow.visible=alive||!off;glow.material.opacity=alive?.78:.4+.24*Math.cos(2.8*t)
    for(let o of bulbs)o.visible=alive
    invitation.visible=!alive&&!off
    invitation.position.y=4.23+(reduce?0:.26*Math.sin(t*2.4))
    const scale=1+ramp(dist,17,159)*2.63
    invitation.scale.setScalar(scale);invitation.rotation.y=Math.atan2(a.x-s.x,a.z-s.z)
    inbox.rotation.y=invitation.rotation.y
    mail.visible=dist<67
    if(mail.visible)greet(a,t,alive&&!reduce)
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
  const actors=stops.map(s=>cluster(world,book,s,models))
  const lamppost=postLamp()
  const lamps=[]
  for(const k of [-1,1])for(let i=0;i<9;i++){
    const x=k*7.45,z=108+14.7*i
    lamps.push([x,ground(x,z),z,k===1?Math.PI:0])
  }
  instances(world,lamppost,lamps,true)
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
    const pod=balloon(world,[0xcb5430,0x207c86,0xce4157][i]);pod.scale.setScalar(.67+i*.12)
    balloonFleet.push(pod)
  }
  return (a,t,reduce,paint)=>{
    for(let play of actors)play(a,t,reduce,paint)
    for(const {root,b} of coins){
      const d=gap(b,a)
      root.visible=!a.found.has(b.id)&&d<152
      if(root.visible){
        root.position.y=ground(b.x,b.z)+1.82+.24*Math.sin(2.35*t+b.id)
        root.rotation.y=Math.atan2(a.x-b.x,a.z-b.z)+.42*Math.sin(t*2.21)
        for(let j=0;j<9;j++){
          const u=(.46*t+j/9)%1
          paint.put(b.x+Math.cos(6*u+j)*1.28,root.position.y+u*3.97,b.z+Math.sin(6*u+j)*1.28,.59,saffron,.94*(1-u),1)
        }
      }
    }
    for(const k of kites){
      if(k.by>=0&&!a.active.has(k.by)||gap(k,a)>118)continue
      for(let j=0;j<38;j++){
        const f=(j/38+.43*t)%1,th=f*8.3+j*3.13+t
        const r=2.6+1.7*f
        paint.put(k.x+Math.sin(th)*r,k.y+f*9.14,k.z+Math.cos(th)*r,1.19,j%3?aqua:frost,.8*Math.sin(f*Math.PI),2,th)
      }
    }
    for(const [i,g] of balloonFleet.entries()){
      const yaw=1.22+i*1.984+t*.006
      g.position.set(Math.cos(yaw)*187,52+14*i+4*Math.sin(.32*t+i),Math.sin(yaw)*187)
      g.rotation.z=reduce?0:.037*Math.sin(t*.8+i)+.013*a.breeze.x
      g.rotation.x=reduce?0:-.012*a.breeze.z
    }
  }
}
