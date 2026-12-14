import * as T from 'three'
import {C,v,TAU,group,add,bake,mesh,box,rod,pipe,oval,stone,patch,vertexGeometry,light,instances,shadow,textPlane,palette as p} from './craft.mjs'
import {at,orient} from './scenery.mjs'
import {envelope} from './courier.mjs'
import {random,lerp,clamp,ramp} from './route.mjs'
const walls=[0x9e392a,0x1e5a65,0xb46a32,0x884432]
export function cabin(type=0,chalet=false){
  const frame=group(),shell=group(frame),inside=group(frame)
  const side=walls[type%4],trim=0xffdc9e,slate=0x273e50
  const w=chalet?4.35:3.1,h=chalet?4.15:3.25,d=chalet?3.45:2.73
  const pitch=.67
  box(shell,0x3e5056,0,-.9,0,w*2.05,2.8,d*2.04)
  box(shell,side,0,h*.50,0,w*2,h,d*2)
  for(let x of [-1,1]){
    const L=w+.7
    let beam=box(shell,slate,(L-.22)*.5*x,h+pitch*(w-(L-.22)*.5),0,(L+.36)*Math.hypot(1,pitch),.32,d*2+1.8,.045)
    beam.rotation.z=-x*Math.atan(pitch)
    let cap=box(shell,0xf1f9ff,beam.position.x,beam.position.y+.311,0,(L+.49)*Math.hypot(1,pitch),.427,d*2+1.94,.206)
    cap.rotation.z=beam.rotation.z
    for(let y of [-d,d]){
      box(shell,p.rope,x*(w-.08),h*.5,y,.272,h,.26)
      rod(shell,p.oak,[0,h+pitch*w,y+Math.sign(y)*.68],[x*(w+.69),h-.45,y+Math.sign(y)*.68],.132,.137)
    }
  }
  const face=patch(shell,side,[[-w,h,d],[w,h,d],[0,h+pitch*w,d],[-w,h,-d],[w,h,-d],[0,h+pitch*w,-d]],[0,1,2,3,5,4,0,2,3,3,2,5,1,4,2,2,4,5])
  for(let j=.55;j<h;j+=.39){
    box(shell,0x64372d,0,j,d+.015,w*2,.027,.03)
    for(let x of [-1,1])box(shell,0x64372d,x*w,j,0,.038,.028,d*2)
  }
  for(let x of [-w*.68,w*.68]){
    const z=d+.04
    box(shell,trim,x,1.88,z,1.22,1.51,.194)
    box(inside,0xffc457,x,1.88,z+.11,1.026,1.29,.043,0,'light')
    box(shell,p.rope,x,1.88,z+.154,.065,1.29,.034)
    box(shell,p.rope,x,1.97,z+.154,1.026,.067,.034)
    box(shell,p.milk,x,1.13,z+.061,1.356,.144,.422,.067)
    box(shell,p.snow,x,2.61,z+.067,1.4,.184,.355,.075)
    for(let sign of [-1,1]){
      const xx=sign*w
      for(let j of [-d*.51,d*.51]){
        if(x<0)continue
        box(shell,p.rope,xx,1.72,j,.17,1.36,1.47)
        box(inside,0xffae42,xx+sign*.104,1.72,j,.08,1.17,1.22,0,'light')
        box(shell,p.ink,xx+sign*.15,1.72,j,.065,1.17,.058)
        box(shell,p.ink,xx+sign*.15,1.72,j,.065,.064,1.22)
        box(shell,p.snow,xx+sign*.1,1.08,j,.293,.103,1.59,.049)
      }
    }
  }
  box(shell,p.rope,0,1.37,d+.077,1.44,2.70,.16,.04)
  box(shell,type%2?p.red:p.coat,0,1.325,d+.178,1.21,2.50,.093,.021)
  box(inside,0xffc964,0,1.91,d+.24,.78,.78,.044,0,'light')
  box(shell,p.rope,0,1.91,d+.27,.054,.78,.044)
  box(shell,p.rope,0,1.91,d+.27,.78,.054,.044)
  oval(shell,p.sun,.451,1.347,d+.25,.058,.061,.088)
  box(shell,0x633627,0,.247,d+.59,2.79,.41,1.1)
  box(shell,p.snow,0,.051,d+1.27,3.05,.329,.85,.11)
  for(let x of [-1.19,1.19])rod(shell,p.oak,[x,0,d+.95],[x,2.85,d+.95],.077)
  box(shell,slate,0,2.81,d+.628,2.97,.197,1.54,.056).rotation.x=.142
  box(shell,p.snow,0,2.949,d+.628,3.01,.224,1.59,.111).rotation.x=.142
  const y=h+.66
  box(shell,p.navy,0,y,d+.051,1.229,1.111,.21,.07)
  box(inside,0xffc648,0,y,d+.163,.984,.875,.049,0,'light')
  box(shell,p.rope,0,y,d+.21,.069,.875,.055)
  box(shell,p.rope,0,y,d+.21,.984,.057,.055)
  const chimY=h+pitch*w
  box(shell,p.rope,w*.54,chimY+.02,-d*.27,.786,2.78,.828,.045)
  box(shell,slate,w*.54,chimY+1.34,-d*.27,.96,.25,1.01,.058)
  box(shell,p.snow,w*.54,chimY+1.49,-d*.27,.95,.155,1.01,.064)
  for(let i=-9;i<=9;i++){
    const x=i*(w+.48)/9
    if(i%2===0)rod(shell,0xc8ebfa,[x,chimY-Math.abs(x)*pitch-.11,d+.775],[x,chimY-Math.abs(x)*pitch-.41-(Math.abs(i)%3)*.144,d+.775],.058,.006,4)
    oval(inside,i%3===0?0xff8332:0xffde98,x,chimY-Math.abs(x)*pitch-.18,d+.827,.059,.079,.059,'light')
  }
  bake(shell);bake(inside,false)
  return {shell,inside,w,d,chimY}
}
export function postLamp(){
  const g=group()
  rod(g,p.rope,[0,-.61,0],[0,3.48,0],.094,.074)
  box(g,p.red,0,.73,0,.193,.296,.2)
  box(g,p.milk,0,1.01,0,.196,.222,.206)
  box(g,p.navy,.244,3.31,0,.822,.152,.189)
  rod(g,p.navy,[.51,3.23,0],[.51,3.,0],.032)
  box(g,0xffc64d,.51,2.756,0,.28,.49,.29,.049,'light')
  box(g,p.navy,.51,2.491,0,.345,.085,.355)
  box(g,p.navy,.51,3.013,0,.345,.087,.355)
  box(g,p.snow,.51,3.102,0,.358,.121,.36,.047)
  return bake(g)
}
function fence(root,r,x,start,stop){
  let end=null
  for(let s=start;s<stop;s+=2.66){
    const m=at(r,s,x)
    let q=group(root,...m)
    box(q,0x734534,0,.61,0,.199,1.33,.182,.052)
    box(q,p.snow,0,1.32,0,.25,.167,.246,.07)
    if(end)for(let y of [.39,.93]){
      rod(root,0xa4633e,[end[0],end[1]+y,end[2]],[m[0],m[1]+y,m[2]],.083)
      if(y>.8)rod(root,0xe4f2fd,[end[0],end[1]+y+.08,end[2]],[m[0],m[1]+y+.08,m[2]],.063)
    }
    end=m
  }
}
export function village(world,r){
  const rng=random(r.seed+818),builds=[],smoke=[],pools=[],frames=[]
  const houses=[0,1,2,3].map(i=>cabin(i)),start=cabin(0,true)
  const main=group(world),lamp=postLamp(),wood=group(main)
  function house(s,x,type,scale=1,target=-1,chalet=false){
    const root=group(main,...at(r,s,x,-.35))
    const plan=chalet?start:houses[type]
    root.rotation.y=-Math.sign(x)*(.39+rng()*.32);root.scale.setScalar(scale)
    root.add(plan.shell.clone())
    let windows=plan.inside.clone()
    root.add(windows)
    const lamps=[]
    for(const x of [-plan.w*.68,plan.w*.68]){
      let spr=light(root,x,1.88,plan.d+.267,4.45,0xff9a32,.51)
      lamps.push(spr)
    }
    if(chalet){
      box(root,p.navy,0,3.648,plan.d+.307,4.336,.845,.254,.074)
      box(root,p.milk,0,4.073,plan.d+.315,4.501,.121,.34,.059)
      textPlane(root,'VALLEY POST',3.93,.761,3.627,plan.d+.445,'#ffdc8b','italic 900 90px Parcel')
    }
    root.updateMatrixWorld(true)
    const origin=v(plan.w*.54,plan.chimY+1.54,-plan.d*.27).applyMatrix4(root.matrixWorld)
    smoke.push({origin,target,s})
    const slot={s,root,windows,lamps,target,mail:v(0,1.71,plan.d+.62).applyMatrix4(root.matrixWorld)}
    if(target>=0)builds[target]=slot
    frames.push(slot);return slot
  }
  house(10,12.8,0,.942,-1,true)
  house(22,-14,2,.797)
  house(41,18,1,.801)
  for(const g of r.letters){
    const sign=Math.sign(g.x)
    house(g.s+17.9,sign*(r.width+3.7),(g.id+r.level)%4,1.05,g.id)
    if(!(r.level===0&&g.id===0||r.level===2&&g.id===4))
      house(g.s+31.1,sign*(r.width+7.2),(g.id+1)%4,.75)
    house(g.s+41,sign*(r.width+8.1),(g.id+2)%4,.88)
    fence(wood,r,sign*(r.width+.86),g.s-11,g.s+8)
    fence(wood,r,-sign*(r.width+.86),g.s-5,g.s+23)
  }
  for(let j=0;j<7;j++)house(r.length+5+j*10.7,(j%2?1:-1)*(12.7+3*rng()),j%4,.78+rng()*.38)
  for(let x of [-1,1]){
    fence(wood,r,x*(r.width+.81),-12,27)
    fence(wood,r,x*(r.width+.81),r.length-36,r.length+9)
  }
  bake(wood)
  const positions=[]
  for(let s=-9;s<r.length+18;s+=31.6){
    for(let sign of [-1,1]){
      const [x,y,z]=at(r,s,sign*(r.width+.66))
      positions.push([x,y,z,sign<0?0:Math.PI,1.])
      const glow=light(main,x-sign*.51,y+2.76,z,3.27,0xffbc64,.61)
      pools.push([s,glow])
    }
  }
  instances(main,lamp,positions,true)
  return {builds,smoke,update(a,pending=-1){
    for(let b of frames){
      b.root.visible=b.s>a.s-60&&b.s<a.s+202
      const active=b.target<0||(b.target<a.next&&b.target!==pending)
      b.windows.visible=active
      for(let spr of b.lamps)spr.visible=active
    }
    for(let [s,lamp]of pools)lamp.visible=Math.abs(s-a.s)<99
  }}
}
function gate(parent,r,g){
  let root=group(parent,...at(r,g.s,g.x))
  orient(r,root,g.s,g.x)
  let art=group(root)
  const lights=[],cloth=[]
  for(let d of [-1,1]){
    let x=g.w*d
    rod(art,p.navy,[x,-.41,0],[x,5.58,0],.094,.061,9)
    box(art,p.red,x,1.015,0,.282,2.151,.28,.097)
    for(let i=0;i<4;i++)box(art,p.milk,x,.287+i*.457,0,.288,.14,.286,.038).rotation.z=.16*d
    oval(art,p.sun,x,5.56,0,.158,.169,.158,'light')
    const lamp=light(root,x,5.567,0,2.71,0xffc242,.84)
    lights.push(lamp)
    // Swallowtail pennant with a hand-stitched chevron.
    const flag=group(root,x,5.362,0)
    const pts=[[0,0,0],[1.393*d,-.071,0],[.97*d,-.479,0],[1.26*d,-.931,0],[0,-.814,0]]
    let f=patch(flag,p.red,pts,d>0?[0,2,1,0,4,2,4,3,2]:[0,1,2,0,2,4,4,2,3])
    f.material=f.material.clone();f.material.side=T.DoubleSide
    envelope(flag,.526*d,-.425,.026,.66)
    cloth.push([flag,d])
    let arrow=group(art,x+.045*d,2.561,0)
    for(let side of [-1,1]){
      box(arrow,0xffc140,-d*.36,side*.32,.05,.226,1.03,.19,.049,'light').rotation.z=-d*side*.78
    }
  }
  const top=4.71
  pipe(art,p.ink,[[-g.w,top+.384,0],[0,top,0],[g.w,top+.384,0]],.033)
  for(let i=0;i<=14;i++){
    let u=2*i/14-1
    oval(art,0xffe087,u*g.w,top+.384*u*u-.082,0,.065,.083,.073,'light')
  }
  box(art,p.berry,0,top,.014,2.4,1.485,.214,.142)
  box(art,0xe64c2d,0,top+.045,.127,2.261,1.295,.112,.108)
  envelope(art,0,top+.04,.211,1.53)
  box(art,p.snow,0,top+.739,.011,2.484,.18,.347,.099)
  bake(art)
  let hint=light(root,0,top,.309,4.81,0xffbc57,.42)
  const pad=box(root,0xffbe48,0,.12,0,g.w*2,.076,.372,.031,'light')
  return {root,cloth,lights,hint,pad}
}
export function checkpoints(world,r){
  const arches=r.letters.map(g=>gate(world,r,g))
  const finish=group(world,...at(r,r.length,0))
  orient(r,finish,r.length)
  for(let sign of [-1,1]){
    let x=sign*(r.width-.1)
    rod(finish,p.oak,[x,-.5,0],[x,6.5,0],.142,.116,10)
    oval(finish,p.sun,x,6.5,0,.206,.206,.206,'light')
  }
  box(finish,0x93332b,0,5.488,0,r.width*2-.14,1.642,.182,.067)
  for(let d of [-1,1])for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    for(const face of [-1,1])box(finish,(i+j)%2?p.ink:p.milk,d*(r.width-.48-.52*i),5.99-j*.512,face*.123,.522,.513,.077)
  }
  for(let k=-12;k<=12;k++){
    const x=k*r.width*.081
    rod(finish,p.ink,[x,4.74,0],[x,4.55,0],.024,.023,6)
    oval(finish,k%2?0xffdc7c:0xfff0c1,x,4.52,0,.067,.105,.067,'light')
  }
  box(finish,p.snow,0,6.309,0,r.width*2,.2,.24,.087)
  bake(finish)
  textPlane(finish,'μ VALLEY',8.04,1.47,5.49,.155,'#fff2cb','italic 900 85px Parcel')
  textPlane(finish,'FROSTMAIL',8.04,1.47,5.49,-.155,'#fff2cb','italic 900 85px Parcel').rotation.y=Math.PI
  return (a,t)=>{
    for(let j=0;j<arches.length;j++){
      let g=r.letters[j],m=arches[j],diff=g.s-a.s
      m.root.visible=diff>-22&&diff<209
      if(!m.root.visible)continue
      for(let [flag,d] of m.cloth){
        flag.rotation.y=d*(.31+.128*Math.sin(t*4+g.id))
        flag.rotation.z=.063*Math.cos(t*4.2+2*g.id)*d
      }
      m.hint.visible=j===a.next
      m.pad.visible=j===a.next
      for(let l of m.lights)l.material.opacity=j===a.next?.77+.15*Math.cos(3.1*t):.26
    }
  }
}
