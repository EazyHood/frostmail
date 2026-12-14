import {box,rod,oval,pipe,hoop,light,group,bake,TAU,palette as p} from './craft.mjs'
import {at} from './scenery.mjs'
import {envelope} from './courier.mjs'

// Landmarks are tied to the same metre coordinates as the postal run.
export function houseTower(g,h,bell){
  rod(g,0x7b412a,[0,-2,0],[0,h,0],2.99,2.36,12)
  for(let i=0;i<4;i++)rod(g,i===3?p.milk:0x4a2d24,[0,.25*h*i+.6,0],[0,.25*h*i+.81,0],3.04-.155*i,3.05-.155*i,12)
  for(let a=0;a<8;a++){
    const stack=group(g);stack.rotation.y=a*TAU/8
    for(let j=0;j<2;j++){
      const y=h*(.28+j*.38),z=2.93-.26*j
      box(stack,0x3d2c29,0,y,z,1.075,1.63,.17,.065)
      box(stack,0xffc966,0,y,z+.097,.79,1.28,.09,.042,'light')
      box(stack,0x472c20,0,y,z+.162,.069,1.29,.095)
      box(stack,0x472c20,0,y,z+.162,.8,.069,.095)
      box(stack,p.snow,0,y-.811,z+.02,1.29,.129,.42,.053)
    }
  }
  for(let i=0;i<12;i++){
    const a=TAU*i/12,dx=Math.sin(a),dz=Math.cos(a)
    rod(g,0x452e2a,[3*dx,-1,3*dz],[2.39*dx,h,2.39*dz],.121,.092,7)
  }
  rod(g,p.rope,[0,h,0],[0,h+.43,0],3.26,3.21,12)
  rod(g,p.snow,[0,h+.38,0],[0,h+.62,0],3.29,3.23,12)
  if(!bell){
    rod(g,p.berry,[0,h+.51,0],[0,h+3.8,0],3.05,.21,12)
    rod(g,p.snow,[0,h+.79,0],[0,h+4.52,0],3.22,.05,12)
    oval(g,p.sun,0,h+4.48,0,.28,.32,.28,'light')
  }
}
function windmill(world,r){
  const s=r.letters[0].s+33
  const root=group(world,...at(r,s,-16.8,-.67))
  root.rotation.y=.42
  const sail=blades(root)
  return (a,t,reduce)=>{
    root.visible=s>a.s-18&&s<a.s+229
    if(root.visible)sail.rotation.z=.41+t*(reduce?.048:.31)
  }
}
export function blades(root){
  const tower=group(root)
  houseTower(tower,8.6,false)
  rod(tower,p.oak,[0,9.23,1.3],[0,9.23,3.87],.44,.35)
  bake(tower)
  const sail=group(root,0,9.23,3.84)
  for(let j=0;j<4;j++){
    const arm=group(sail);arm.rotation.z=j*TAU/4
    box(arm,p.rope,0,3.47,0,.178,6.95,.24)
    box(arm,0x9c623b,.71,4.45,.03,1.55,4.99,.111)
    box(arm,0xfde9ba,.72,4.43,.099,1.425,4.78,.081)
    for(let i=0;i<7;i++)box(arm,0xb57d51,.677,2.03+i*.78,.164,1.45,.07,.07)
    box(arm,p.red,.721,6.327,.185,1.46,.79,.048)
    box(arm,p.red,.72,2.411,.174,1.44,.325,.051)
    box(arm,p.oak,.763,4.54,.225,.093,4.89,.113)
    oval(arm,p.sun,.71,6.89,.22,.123,.123,.127,'light')
  }
  rod(sail,p.navy,[0,0,-.3],[0,0,.29],.8,.67,12)
  rod(sail,p.sun,[0,0,.22],[0,0,.41],.65,.61,12)
  oval(sail,p.red,0,0,.47,.311,.311,.124)
  bake(sail)
  return sail
}
export function gondola(){
  const car=group()
  box(car,0x782436,0,-3.12,0,3.45,1.04,2.68,.28)
  box(car,p.red,0,-2.98,0,3.64,.93,2.76,.25,'lacquer')
  box(car,p.navy,0,-1.987,0,3.45,1.23,2.62,.246)
  box(car,p.berry,0,-1.35,0,3.74,.298,2.84,.116)
  box(car,p.snow,0,-1.18,0,3.74,.24,2.76,.115)
  for(let sign of [-1,1]){
    for(let i=-1;i<2;i++){
      box(car,0xffca6b,i*1.046,-2.01,sign*1.316,.911,.882,.025,.026,'light')
      box(car,0xffebaa,i*1.046,-1.79,sign*1.334,.875,.107,.043,.025,'light')
    }
    for(let i of [-1,1])box(car,0xffb555,sign*1.721,-1.973,.57*i,.027,.878,.924,.021,'light')
    box(car,p.milk,0,-2.632,sign*1.369,3.29,.127,.036,.012)
    for(let i of [-1,1])oval(car,i===1?p.milk:0xff7b30,sign*1.769,-3.03,i*.71,.09,.16,.14,'light')
    rod(car,p.navy,[0,-.12,0],[sign*.85,-1.25,0],.074)
  }
  envelope(car,0,-3.026,1.38,.911)
  rod(car,p.navy,[-.41,0,0],[.41,0,0],.156,.156)
  return bake(car)
}
function lift(world,r,s,flip){
  const base=group(world)
  const steel=group(base),cable=(u,lane)=>[
    r.center(s)+(u-.5)*63,r.spine(s)+15.2-3.1*u+10.5*(u-.5)**2,
    -s+flip*(u-.5)*33+lane*2.1]
  for(const side of [-1,1]){
    const pts=Array.from({length:41},(_,j)=>cable(j/40,side))
    pipe(steel,p.navy,pts,.058,47,5)
    for(let k of [0,1]){
      const [x,y,z]=cable(k,side)
      const dz=flip*(k-.5)*33+side*2.1
      const h=r.height(s-dz,x-r.center(s-dz))
      for(const sign of [-1,1])rod(steel,0x374856,[x+sign*1.45,h-7,z],[x,y+.15,z],.22,.121)
      box(steel,p.red,x,y,z,2.23,.41,1.05)
      box(steel,p.snow,x,y+.23,z,2.27,.21,1.11)
    }
  }
  bake(steel,false)
  const left=gondola(),right=left.clone()
  base.add(left,right)
  return (a,t,reduce)=>{
    base.visible=s>a.s-35&&s<a.s+189
    if(!base.visible)return
    const u=reduce?.37:.50+.461*Math.sin(.129*(t-(s-107)/19))
    for(const i of [0,1]){
      const car=i===0?left:right
      car.position.set(...cable(i===0?u:1.-u,i===0?-1:1))
      car.rotation.y=-flip*.484
      car.rotation.z=reduce?0:.052*Math.sin(t*1.62+i)
    }
  }
}
function belfry(world,r){
  const s=r.letters.at(-1).s+34.4
  const root=group(world,...at(r,s,-15.8,-.43));root.rotation.y=.32
  const play=tower(root)
  return (a,t,reduce)=>{
    root.visible=s>a.s-36&&s<a.s+271
    if(root.visible)play(a.next===r.letters.length,t,reduce)
  }
}
export function tower(root){
  const base=group(root)
  houseTower(base,12.4,true)
  for(const dx of [-1,1])for(const dz of [-1,1]){
    const x=dx*1.78,z=dz*1.78
    box(base,p.oak,x,15.16,z,.44,4.58,.44)
    box(base,p.milk,x,13.31,z,.50,.33,.5)
    box(base,p.red,x,16.6,z,.57,.33,.57)
  }
  rod(base,p.navy,[0,17.16,0],[0,23.78,0],3.72,.08,8)
  rod(base,p.snow,[0,17.51,0],[0,24.21,0],3.79,.1,8)
  rod(base,p.rope,[0,23.9,0],[0,25.2,0],.097,.087)
  oval(base,p.sun,0,25.28,0,.36,.36,.36,'light')
  for(let i=0;i<12;i++){
    const k=TAU*i/12,x=Math.sin(k),y=Math.cos(k)
    oval(base,0xffb65c,3.28*x,17.18,3.28*y,.136,.128,.136,'light')
  }
  for(let j=0;j<2;j++){
    const side=group(base);side.rotation.y=j*TAU/4
    rod(side,0xffdfa3,[0,9.73,2.45],[0,9.73,2.83],1.66,1.65,36,'light')
    hoop(side,p.berry,0,9.73,2.81,1.675,.171)
    for(let i=0;i<12;i++){
      const tick=group(side,0,9.73,2.91);tick.rotation.z=TAU*i/12
      box(tick,p.ink,0,1.312,0,.109,i%3===0?.47:.25,.12)
    }
    box(side,p.navy,0,10.26,2.97,.125,1.16,.1)
    box(side,p.navy,-.168,10.145,2.99,.16,.81,.107).rotation.z=.37
    oval(side,p.red,0,9.73,3.06,.219,.219,.15)
  }
  bake(base)
  const bell=group(root,0,16.97,0)
  rod(bell,0xf6be42,[0,-2.34,0],[0,-.62,0],1.26,.78,24,'lacquer')
  oval(bell,0xf1b951,0,-.73,0,.81,.71,.81,'lacquer')
  rod(bell,0xd17d28,[0,-2.46,0],[0,-2.09,0],1.54,1.25,24)
  oval(bell,0x743e25,0,-2.571,0,.291,.33,.29)
  bake(bell)
  const shine=light(root,0,15.4,-1.0,8,0xffbc56,.2)
  const lens=light(root,0,25.27,0,5,0xffc63c,.62)
  return (on,t,reduce)=>{
    bell.rotation.z=on&&!reduce?.63*Math.sin(t*4.2):.02
    shine.material.opacity=on?.98:.24
    lens.material.opacity=.56+(on?.33:.082)*Math.sin(t*3)
  }
}
export function landmarks(world,r){
  const scenes=r.level===0?[windmill(world,r)]:r.level===1?[lift(world,r,328,1),lift(world,r,837,-1)]:[belfry(world,r)]
  return (a,t,reduce)=>{for(const scene of scenes)scene(a,t,reduce)}
}
