import * as T from 'three'
import {v,TAU,group,bake,box,rod,oval,patch,light,instances,textPlane,palette as p} from './craft.mjs'
import {schoolhouse} from './school.mjs'
import {at,orient} from './scenery.mjs'
import {Pools,lantern} from './hearth.mjs'
import {envelope} from './courier.mjs'
import {random,ramp} from './route.mjs'
import {cabin} from './lofts.mjs'
import {grandstand,gantry,railX} from './welcome.mjs'
export {cabin}
export function postLamp(){
  const g=group()
  rod(g,p.rope,[0,-.61,0],[0,3.48,0],.094,.074)
  box(g,p.red,0,.73,0,.193,.296,.2)
  box(g,p.milk,0,1.01,0,.196,.222,.206)
  const bronze=0x835137
  box(g,p.navy,.317,3.34,0,1.04,.135,.153,.017)
  box(g,p.snow,.317,3.41,0,1.03,.085,.17,.04)
  rod(g,bronze,[0,3.35,0],[0,3.61,0],.14,.106)
  oval(g,p.snow,0,3.62,0,.147,.096,.14)
  rod(g,p.navy,[.51,3.26,0],[.51,3.,0],.037)
  rod(g,p.navy,[.51,2.46,0],[.51,2.55,0],.127,.23,6)
  rod(g,0xffc956,[.51,2.55,0],[.51,2.97,0],.175,.238,6,'light')
  rod(g,p.navy,[.51,2.96,0],[.51,3.07,0],.282,.175,6)
  rod(g,p.snow,[.51,3.006,0],[.51,3.14,0],.275,.071,6)
  for(let i=0;i<6;i++){
    const a=i*TAU/6,s=Math.cos(a),c=Math.sin(a)
    rod(g,p.navy,[.51+.169*s,2.5,.169*c],[.51+.258*s,2.984,.258*c],.017,.022,4)
  }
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
  function house(s,x,plan,scale=1,target=-1,baseY){
    const root=group(main,...at(r,s,x,-.35))
    if(baseY!==undefined)root.position.y=baseY
    const yaw=-Math.sign(x)*(.39+rng()*.32)
    root.rotation.y=plan.yaw??yaw
    root.scale.setScalar(scale)
    const animate=plan.mount?.(root)
    root.add(plan.shell.clone())
    const sill=new Pools(r)
    sill.windows(plan,root)
    const warm=sill.finish(main)
    let windows=plan.inside.clone()
    root.add(windows)
    const lamps=[]
    for(const x of [-plan.w*.68,plan.w*.68]){
      let spr=light(root,x,1.88,plan.d+.267,4.45,0xff9a32,.51)
      lamps.push(spr)
    }
    if(plan===start){
      box(root,p.navy,0,3.648,plan.d+.307,4.336,.845,.254,.074)
      box(root,p.milk,0,4.073,plan.d+.315,4.501,.121,.34,.059)
      textPlane(root,'VALLEY POST',3.93,.761,3.627,plan.d+.445,'#ffdc8b','italic 900 90px Parcel')
    }
    root.updateMatrixWorld(true)
    const origin=v(plan.w*.54,plan.chimY+1.64,plan.cz).applyMatrix4(root.matrixWorld)
    smoke.push({origin,target,s})
    const mail=v(...plan.mail).applyMatrix4(root.matrixWorld)
    const slot={s,root,windows,lamps,target,warm,mail,animate}
    if(target>=0)builds[target]=slot
    frames.push(slot);return slot
  }
  house(10,12.8,start,.942)
  house(22,-14,houses[2],.797)
  house(41,18,houses[1],.801)
  for(const g of r.letters){
    const sign=Math.sign(g.x)
    // Keep the porch downhill of the handoff, including at racing speed.
    const lot=r.plots[g.id],campus=lot===r.school
    const plan=campus?schoolhouse():houses[(g.id+r.level)%4]
    house(lot.s,lot.x,plan,campus?1:1.05,g.id,lot.y)
    if(!lot.tower)house(g.s+(campus?44.8:39.27),sign*(r.width+7.2),houses[(g.id+1)%4],.75)
    house(g.s+(campus?56.6:50.81),sign*(r.width+8.1),houses[(g.id+2)%4],.88)
    fence(wood,r,sign*(r.width+.86),g.s-11,g.s+8)
    fence(wood,r,-sign*(r.width+.86),g.s-5,g.s+23)
  }
  for(let j=0;j<7;j++)house(r.length+5+j*10.7,(j%2?1:-1)*((j<3?22.6:16.2)+3*rng()),houses[j%4],.78+rng()*.38)
  for(let x of [-1,1]){
    fence(wood,r,x*(r.width+.81),-12,27)
    fence(wood,r,x*railX,r.length-36,r.length+29)
  }
  bake(wood)
  const positions=[],snowLight=new Pools(r),anchors=[]
  for(let s=-9;s<r.length+18;s+=31.6){
    for(let sign of [-1,1]){
      // A lamp in a dooryard would cover the letter in the chase view.
      // Those plots have a pair of lights on the house instead.
      if(r.letters.some(g=>sign===Math.sign(g.x)&&s>g.s&&s<g.s+29))continue
      const [x,y,z]=at(r,s,sign*(s>r.length-36?railX+.156:r.width+.66))
      positions.push([x,y,z,sign<0?0:Math.PI,1.])
      const glow=light(main,x-sign*.51,y+2.76,z,3.27,0xffbc64,.61)
      pools.push([s,glow]);anchors.push(glow.position)
      snowLight.light(x-sign*.51,z)
    }
  }
  instances(main,lamp,positions,true)
  const near=lantern(world,anchors),night=r.level/2
  snowLight.finish(main)(night)
  return {builds,smoke,update(a,pending=-1,t=0,reduced=false){
    near(r.center(a.s)+a.x,r.height(a.s,a.x)+a.jump+1,-a.s,night)
    for(let b of frames){
      b.root.visible=b.s>a.s-60&&b.s<a.s+202
      const active=b.target<0||(b.target<a.next&&b.target!==pending)
      if(b.root.visible&&b.animate)b.animate(a,t,reduced)
      b.windows.visible=active
      b.warm(night,active&&Math.abs(b.s-a.s)<76)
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
  for(const j of [-1,1]){
    const joint=[1.423*j,top+.181,-.067]
    rod(art,p.ink,[j*g.w,top+.384,0],joint,.033)
    rod(art,p.ink,joint,[1.229*j,top+.653,0],.033)
  }
  for(let i=0;i<=14;i++){
    let u=2*i/14-1
    const x=u*g.w
    if(Math.abs(x)<1.424)continue
    const f=(Math.abs(x)-1.423)/(g.w-1.423)
    oval(art,0xffe087,x,top+.108+.203*f,-.067*(1-f),.065,.083,.073,'light')
  }
  const hinge=group(root,0,top+.653,0)
  const panel=group(hinge,0,-.653,0)
  box(panel,p.berry,0,0,.014,2.4,1.485,.214,.142)
  box(panel,0xe64c2d,0,.045,.127,2.261,1.295,.112,.108)
  envelope(panel,0,.04,.211,1.53)
  box(panel,p.snow,0,.739,.011,2.484,.18,.347,.099)
  for(const j of [-1,1]){
    rod(art,p.navy,[j*g.w,5.42,0],[j*.931,top+.653,0],.044,.044,6)
    rod(panel,p.sun,[j*.881,.653,0],[j*1.072,.653,0],.149,.149,10)
  }
  bake(hinge)
  bake(art)
  let hint=light(root,0,top,.309,4.81,0xffbc57,.42)
  const pad=box(root,0xffbe48,0,.12,0,g.w*2,.076,.372,.031,'light')
  return {root,cloth,lights,hint,pad,hinge}
}
export function checkpoints(world,r){
  const arches=r.letters.map(g=>gate(world,r,g))
  const finish=gantry(world,r)
  const cheer=grandstand(world,r)
  for(const side of [-1,1]){
    const title=textPlane(finish,'FROSTMAIL',9.15,1.642,5.91,.191*side,'#fff2cb','italic 900 85px Parcel')
    if(side<0)title.rotation.y=Math.PI
  }
  return (a,t,reduce=false)=>{
    cheer(a,t,reduce)
    finish.visible=a.s>r.length-242
    if(reduce)t=0
    for(let j=0;j<arches.length;j++){
      let g=r.letters[j],m=arches[j],diff=g.s-a.s
      m.root.visible=diff>-22&&diff<209
      if(!m.root.visible)continue
      for(let [flag,d] of m.cloth){
        flag.rotation.y=d*(.31+.128*Math.sin(t*4+g.id))
        flag.rotation.z=.063*Math.cos(t*4.2+2*g.id)*d
      }
      // A sprung letter plate clears the lens as the courier passes.
      const done=j<a.next
      const flip=done&&!reduce?ramp(-diff,0,4.91):0
      m.hinge.rotation.x=flip*2.97
      m.hint.visible=j===a.next
      m.pad.visible=j===a.next
      for(let l of m.lights)l.material.opacity=j===a.next?.77+.15*Math.cos(3.1*t):.26
    }
  }
}
