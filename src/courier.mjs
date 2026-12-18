import * as T from 'three'
import {group,bake,box,oval,rod,pipe,hoop,patch,palette as p,TAU,shadow,light} from './craft.mjs'
import {lerp,clamp,curve,ramp} from './route.mjs'
import {RiderRig,grip} from './rig.mjs'
import {prepareKit} from './tailor.mjs'
import {bentRail} from './bendrail.mjs'
import {lightFigure} from './livery.mjs'
import {finishHead} from './goggles.mjs'

function buildSled(){
  const sled=group()
  for(const sign of [-1,1]){
    const x=sign*.359
    // Bent ash runners, waxed steel soles and a wrapped bronze bow.
    bentRail(sled,x)
    for(const z of [-.75,.01,.69]){
      rod(sled,0x60382b,[x,.1,z+.065],[x,.346,z],.043,.052)
      box(sled,0xe3b056,x,.238,z+.022,.105,.061,.112,.01)
    }
    box(sled,p.red,x,.36,-.016,.11,.10,1.84,.04)
    box(sled,p.berry,x,.123,1.01,.128,.094,.16,.029)
    for(let i=0;i<4;i++)box(sled,p.sun,x,.419,.32+i*.1,.083,.03,.046,.009)
    const hand=grip(sign),h=hand.y,hx=hand.x
    pipe(sled,p.oak,[[x,.475,-1.171],[x,.528,-1.03],[hx,h-.026,-.778],[hx,h,-.7]],.043,13,12)
    rod(sled,p.navy,[hx,h,-.742],[hx,h,-.437],.049,.049,14)
    for(const z of [-.739,-.438]){
      rod(sled,0x633822,[hx,h,z-.021],[hx,h,z+.021],.055,.055,14)
      rod(sled,0xeeb561,[hx,h,z-.013],[hx,h,z+.013],.057,.057,14)
    }
    for(const z of [.69,.01,-.75]){
      oval(sled,0x4c3023,x+sign*.05,.36,z,.019,.034,.034)
      oval(sled,0xdfb45c,x+sign*.067,.36,z,.007,.022,.022)
    }
    rod(sled,0x643720,[x,.492,-1.165],[x,.509,-1.068],.074,.074,16)
    rod(sled,0x804225,[x,.509,-1.092],[x,.516,-1.056],.079,.077,16)
    rod(sled,0xeaa45c,[x,.511,-1.087],[x,.515,-1.068],.082,.081,16)
    // The hinge pin sits below the forearm. A folded paper sail feeds
    // through the two guides on the outside of the sled.
    const pin=sign*.526
    for(const z of [-.217,.219]){
      rod(sled,0x3a4144,[x,.36,z],[pin,.553,z],.028,.034)
      rod(sled,0xd89236,[pin,.559,z-.034],[pin,.559,z+.034],.052,.052,12)
    }
    rod(sled,0x773722,[pin,.558,-.265],[pin,.558,.266],.033)
    box(sled,p.milk,pin,.555,.019,.067,.082,.327,.011)
    box(sled,p.red,pin,.556,.044,.073,.09,.065,.01)
    // A dark spring and a brass cap beneath the bowed seat.
    pipe(sled,0x334556,[[x,.234,.675],[x,.169,.394],[x,.203,.021],[x,.166,-.297],[x,.237,-.71]],.021,17,6)
    rod(sled,0xdaa351,[x,.126,.87],[x,.348,.74],.026)
  }
  for(let i=-2;i<3;i++)box(sled,i%2?0xb26030:0xd18942,.139*i,.337,0,.127,.07,1.77,.021)
  rod(sled,p.oak,[-.365,.39,-.84],[.365,.39,-.84],.043)
  for(const z of [.69,-.68])box(sled,0x5d4131,0,.29,z,.87,.09,.113,.012)
  box(sled,p.berry,0,.394,.21,.73,.082,1.03,.058)
  // The waterproof mail case. Visible from the chase camera.
  box(sled,0xd36c28,0,.57,.733,.72,.335,.347,.058)
  box(sled,0xfaad3c,0,.713,.735,.734,.113,.365,.038)
  box(sled,p.navy,0,.70,.735,.745,.044,.37,.018)
  for(const x of [-.249,.249]){
    box(sled,0x593328,x,.595,.736,.057,.378,.38,.015)
    box(sled,p.milk,x,.655,.929,.078,.078,.021,.01)
  }
  for(const x of [-.249,.249]){
    box(sled,0x51261c,x,.657,.942,.049,.048,.014,.004)
    box(sled,0xd69141,x,.67,.95,.011,.047,.01,.003)
    for(let i=0;i<3;i++)box(sled,0xfac486,x,.474+.04*i,.932,.007,.019,.008)
  }
  box(sled,0x753b28,0,.578,.913,.372,.228,.014,.017)
  envelope(sled,0,.579,.926,.326)
  for(const s of [-1,1]){
    box(sled,p.ink,s*.356,.502,.847,.056,.18,.137,.021)
    box(sled,0xefa53d,s*.369,.542,.868,.032,.048,.078,.009)
    rod(sled,p.red,[s*.359,.108,1.079],[s*.359,.125,1.124],.049)
    rod(sled,0xff7853,[s*.359,.125,1.125],[s*.359,.13,1.132],.034,.034,10,'light')
  }
  bake(sled)
  return sled
}
export function envelope(g,x,y,z,w){
  const face=group(g,x,y,z),h=w*.598
  box(face,0xffedc2,0,0,0,w,h,w*.057,w*.039)
  for(const s of [-1,1]){
    rod(face,p.berry,[s*(w*.45),h*.39,w*.043],[0,-h*.085,w*.05],w*.026)
    rod(face,0xde9563,[s*w*.45,-h*.4,w*.042],[s*w*.135,h*.017,w*.047],w*.013)
  }
  oval(face,p.red,0,-h*.075,w*.055,.073*w,.073*w,.036*w)
  return face
}
function buildHead(torso){
  const head=group(torso,0,.596,-.018)
  oval(head,p.navy,0,.152,-.035,.318,.346,.308)
  // Thermal mask, soft ear pads and amber snow visor.
  const chin=new T.Mesh(new T.SphereGeometry(1,44,28),new T.MeshLambertMaterial({color:p.navy}))
  chin.position.set(0,.028,-.218)
  chin.scale.set(.236,.131,.183)
  head.add(chin)
  for(let j=-1;j<2;j++)box(head,0x4d7880,.056*j,.035,-.402+Math.abs(j)*.006,.021,.060,.012,.008)
  finishHead(head)
  return head
}
function buildBody(frame){
  const torso=group(frame,0,.565,.084)
  const body=group(torso)
  oval(body,p.navy,0,.109,.04,.356,.243,.307)
  for(let i=0;i<4;i++){
    const radius=.327+Math.sin(i*.9)*.034
    oval(body,[0x0b4e63,0x105f74,0x16768a,0x1d8091][i],0,.175+.115*i,0,radius,.165,.292)
  }
  // Cream reflective seam and toggles.
  pipe(body,p.milk,[[0,.13,-.257],[0,.275,-.294],[0,.46,-.29],[0,.56,-.212]],.016,12)
  box(body,0x143f50,0,.402,-.29,.039,.09,.044,.01)
  for(const s of [-1,1]){
    pipe(body,p.rope,[[s*.226,.243,.228],[s*.26,.623,.12],[s*.229,.62,-.159],[s*.166,.275,-.247]],.038,14)
    box(body,p.sun,s*.208,.413,-.236,.082,.071,.071,.016)
  }
  // Waxed-canvas messenger satchel, folded letters and side thermos.
  const bag=group(torso,0,.522,.276)
  const canvas=group(bag,0,-.522,-.276)
  box(canvas,0x7d3e25,0,.334,.305,.573,.463,.237,.079)
  box(canvas,0xb76627,0,.351,.361,.571,.43,.215,.075)
  box(canvas,0xf0a22d,0,.464,.382,.604,.209,.204,.068)
  box(canvas,0x7d3e25,0,.427,.486,.111,.199,.043,.016)
  box(canvas,0xffda74,0,.384,.514,.13,.072,.026,.007)
  for(let s of [-1,1])box(canvas,p.milk,s*.196,.26,.47,.052,.104,.031,.009)
  rod(canvas,0x208188,[.309,.21,.30],[.309,.517,.30],.058)
  rod(canvas,p.milk,[.309,.515,.30],[.309,.58,.30],.051)
  for(let i=0;i<2;i++)box(canvas,0xffefd2,-.116+i*.125,.619,.30,.186,.155,.038,.01).rotation.z=.23-i*.28
  // A rolled seam, a gusset on each side, saddle stitching and buckle.
  pipe(canvas,0x733725,[[-.273,.328,.457],[-.238,.19,.47],[0,.164,.468],[.238,.19,.47],[.273,.328,.457]],.009,22,6)
  for(const s of [-1,1]){
    box(canvas,0x70301c,s*.19,.264,.47,.075,.165,.026,.013)
    box(canvas,0xd78032,s*.19,.274,.488,.055,.151,.024,.008)
    box(canvas,0xffcf70,s*.19,.283,.503,.062,.043,.014,.008)
    box(canvas,0x4f291b,s*.19,.283,.511,.041,.024,.009,.003)
    box(canvas,0xf7b558,s*.19,.29,.517,.008,.024,.009)
    for(let i=0;i<6;i++)box(canvas,0xfee1a3,s*(.087+i*.029),.404,.483,.014,.006,.007)
  }
  box(canvas,0x603224,0,.384,.529,.091,.037,.009,.004)
  box(canvas,p.sun,0,.396,.537,.014,.045,.008)
  pipe(canvas,0x7b3024,[[.278,.269,.38],[.341,.254,.364],[.37,.251,.30],[.318,.249,.237],[.282,.256,.231]],.018,13)
  rod(canvas,0x774027,[.309,.577,.3],[.309,.594,.3],.048)
  for(let s of [-1,1])rod(canvas,0xba492c,[s*.084,.583,.326],[s*.018,.62,.327],.007)
  bake(bag)
  oval(body,p.berry,0,.58,-.005,.355,.135,.353)
  oval(body,p.scarf,0,.636,-.029,.368,.124,.365)
  oval(body,p.red,-.208,.643,.271,.134,.142,.13)
  bake(body)
  const head=buildHead(torso)
  return {torso,head,bag}
}
function scarf(torso){
  const fringe=9,body=45*3
  const g=new T.BufferGeometry(),pos=new Float32Array((body+fringe*6)*3),idx=[],colors=[]
  let color=new T.Color()
  for(let i=0;i<45;i++){
    for(let j=0;j<=2;j++){
      const c=(i>=34&&i<=36)||(i>=39&&i<=40)?p.milk:(j===0?p.berry:p.scarf)
      color.setHex(c);colors.push(color.r,color.g,color.b)
    }
    if(i>0)for(let k=0;k<2;k++){
      const n=i*3+k;idx.push(n-3,n,n-2,n-2,n,n+1)
    }
  }
  for(let k=0;k<fringe;k++){
    const o=body+k*6
    idx.push(o,o+2,o+1,o+1,o+2,o+3,o+2,o+4,o+3,o+3,o+4,o+5)
    const hue=color.setHex(k%4===1?p.milk:k%2?p.berry:p.scarf)
    for(let i=0;i<6;i++)colors.push(hue.r,hue.g,hue.b)
  }
  g.setIndex(idx)
  const pts=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',pts);g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const ribbon=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  ribbon.frustumCulled=false;ribbon.castShadow=true;torso.add(ribbon)
  // Twenty-two inextensible links. Integrate in the torso frame, with a
  // pinned collar and a wake that follows the apparent wind. Interpolate
  // half links for the woven stripes instead of stretching the texture.
  const count=22,step=1.68/count
  const line=Array.from({length:count+1},(_,j)=>new T.Vector3(-.237-.023*j,.643-.011*j,.29+.065*j))
  const prev=line.map(q=>q.clone()),delta=new T.Vector3()
  const bendVec=new T.Vector3(),tangent=new T.Vector3(),ax=new T.Vector3()
  const aim=new T.Vector3(),base=new T.Vector3(),force=new T.Vector3(),unlean=new T.Quaternion()
  let last=-1,debt=0
  const push=(clock,flow,bank,cross,air,dt)=>{
    const w=clamp(flow,0,1.32)
    const damp=Math.exp(-dt*(5.4+w*3.6)),step2=dt*dt
    for(let j=1;j<=count;j++){
      const q=line[j],p=prev[j],u=j/count
      delta.subVectors(q,p).multiplyScalar(damp)
      p.copy(q)
      const phase=clock*(7.1+5.4*w)-u*9.4
      const across=clamp(.11*cross-.71*bank,-1.24,1)
      // The collar moves with the torso. The wind stays in the sled frame.
      force.set(-5.1+across*(5.6+10.7*w)+Math.sin(.79*phase)*6.1*u,
        -10.4+w*12.9+.68*air+Math.sin(phase)*(3.9+u*19.3*w),
        4.6+w*29.3+Math.sin(phase*.67)*4.6)
      delta.addScaledVector(force.applyQuaternion(unlean),step2)
      q.add(delta)
      const guard=Math.max(0,1-1.45*u)
      q.z=Math.max(.295+Math.min(.25,j*.046),q.z)
      q.x=Math.min(q.x,.46-.662*guard)
      q.y=Math.max(q.y,.045-.39*u)
    }
    for(let k=0;k<5;k++){
      for(let j=1;j<=count;j++){
        const head=line[j-1],tail=line[j]
        delta.subVectors(tail,head)
        const length=delta.length()||1
        delta.multiplyScalar((length-step)/length*(j===1?1:.5))
        if(j!==1)head.add(delta)
        tail.sub(delta)
        if(j>1&&j<count){
          bendVec.lerpVectors(head,line[j+1],.5)
          tail.lerp(bendVec,.117)
        }
      }
    }
    for(let j=1;j<=count;j++){
      delta.subVectors(line[j],line[j-1]).normalize().multiplyScalar(step)
      line[j].copy(line[j-1]).add(delta)
    }
  }
  // Indoors the scarf falls over the left corner of the leather mail
  // case. Only the free links past the lid follow the turntable.
  let resting
  function drape(clock,turn){
    if(!resting){
      const path=new T.CatmullRomCurve3([
        [-.237,.643,.29],[-.364,.605,.382],[-.36,.319,.581],[-.31,.123,.722],
        [-.254,.106,.853],[-.266,.035,.983],[-.261,-.179,1.073],[-.201,-.565,1.118]
      ].map(q=>new T.Vector3(...q)))
      resting=path.getSpacedPoints(count)
    }
    for(let i=1;i<=count;i++){
      const loose=ramp(i/count,.59,1)
      const use=delta.subVectors(resting[i],resting[i-1])
      use.x+=loose*(.0025*Math.sin(2.87*clock-i*.153)-.022*turn)
      use.z+=loose*.004*Math.sin(2.09*clock-i*.132)
      line[i].copy(line[i-1]).addScaledVector(use,step/use.length())
    }
  }
  return (clock,flow,bank,cross=0,air=0,turn=null)=>{
    unlean.copy(torso.quaternion).invert()
    // Preserve the velocity stored in the difference between the last two
    // link positions. A short render frame is not a smaller physics step.
    const dt=1/120
    if(turn!==null){drape(clock,turn);debt=0}
    else if(last<0||last>clock||clock-last>.32){
      for(let j=0;j<line.length;j++){
        line[j].set(-.237-.023*j,.643-.011*j,.29+.065*j)
        prev[j].copy(line[j])
      }
      debt=41*dt
    }else debt+=clock-last
    while(debt>=dt-1e-10){
      push(clock-debt,flow,bank,cross,air,dt)
      debt-=dt
    }
    last=clock
    for(let i=0;i<=44;i++){
      const u=i/44,seg=i>>1
      const aa=line[seg],bb=line[Math.min(count,seg+1)]
      base.lerpVectors(aa,bb,(i%2)*.5)
      tangent.subVectors(bb,line[Math.max(0,seg-1)]).normalize()
      const twist=turn===null?.6+.56*Math.sin(7.4*u-clock*(3.6+2.9*flow))+.21*bank:
        .195+.227*Math.sin(u*8.3)+.18*u*Math.sin(2.39*clock-u)
      aim.set(Math.cos(twist),Math.sin(twist),0)
      ax.copy(aim).addScaledVector(tangent,-tangent.dot(aim)).normalize()
      for(let j=-1;j<=1;j++){
        const f=j*(.098-u*.014)
        pts.setXYZ(i*3+j+1,base.x+ax.x*f,base.y+ax.y*f+(j===0?.018:0),base.z+ax.z*f)
      }
    }
    // The little woven tails separate in the slipstream, in the same draw
    // call as the ribbon. Each one is sewn to the moving last link.
    for(let k=0;k<fringe;k++){
      const side=(k+.5)*2/fringe-1
      const length=.074+.053*(.5+.5*Math.sin(k*8.72))
      const flick=turn===null?Math.sin(clock*(8.2+flow*5.6)+k*.82):.13*Math.sin(clock*2.65+k*.37)
      for(let j=0;j<3;j++){
        const u=j*.5,h=u*length
        const y=(.018*(1-Math.abs(side)))+u*u*(.033*flick-.024)
        for(let b=0;b<2;b++){
          const w=side*(.084+.021*u)+(b-.5)*(.015-.006*u)
          pts.setXYZ(body+k*6+2*j+b,base.x+tangent.x*h+ax.x*w,
            base.y+tangent.y*h+ax.y*w+y,base.z+tangent.z*h+ax.z*w+flick*.011*u)
        }
      }
    }
    pts.needsUpdate=true;g.computeVertexNormals()
  }
}
export class Carrier{
  constructor(parent){
    this.root=group(parent)
    this.pivot=group(this.root)
    this.sled=buildSled();this.pivot.add(this.sled)
    const {torso,head,bag}=buildBody(this.pivot)
    this.body=torso;this.head=head;this.bag=bag
    const lens=head.children.find(item=>item.userData.finish==='shield')
    const sky=parent?.userData.sky
    if(sky&&lens){
      const u=lens.material.uniforms
      u.lightAxis=sky.sun;u.dusk=sky.night;u.hour=sky.clock
    }
    this.rig=new RiderRig(this.pivot)
    this.ribbon=scarf(torso)
    lightFigure(this.pivot,this.sled,this.bag)
    this.dye=0
  }
  wear(id){
    if(!Number.isInteger(id)||id<0||id>3||id===this.dye)return
    this.kit??=prepareKit(this.pivot,this.sled)
    this.kit(id);this.dye=id
  }
  pose(a,t,present=false,reduced=false,toss=null){
    const rest=+present
    const energy=lerp(Math.min(1,a.speed/21),.14,rest)
    const bank=lerp(a.lean,Math.sin(t*1.7)*.034,rest)
    const hop=Math.sin(Math.PI*(a.flight||0))
    const motion=reduced?.36:1
    const load=present?0:(a.compression||0)*motion
    const pitch=present?0:(a.headLag||0)*motion
    const rock=present?0:(a.seatRoll||0)*motion
    const brake=present?0:a.braking||0
    const slip=present?0:a.drift||0
    const steer=present?0:a.steering||0
    const tuck=present?0:a.tuck||0
    const ready=present?0:a.jump>0?clamp((-(a.vy??0)-1.5)*.119,0,1)*curve(1-a.jump/4):0
    const edging=a.bite||0,exit=a.carved||0
    const glide=a.fold||0
    const press=present?0:a.coil||0
    const launch=present?0:a.extension||0
    // A quick salute when the menu has been idle for a few seconds, then
    // an occasional glance at the handle straps. Fade out during the start.
    const loop=t%18.17
    const greet=reduced?0:rest*ramp(loop,3.91,4.52)*(1-ramp(loop,5.75,6.27))
    const glance=reduced?0:rest*ramp(loop,10.03,10.72)*(1-ramp(loop,11.59,12.12))
    const smile=Math.max(a.wave||0,greet)
    const nod=((a.wiggle||0)+Math.sin((loop-4.44)*11.07)*greet)*motion
    const turn=toss?.turn||0
    const breath=Math.sin(2.32*t)*motion*(1-energy)
    const lean=bank*(.65+.35*energy)
    const brace=clamp(.63*press+.35*tuck+.48*ready+3.9*load,0,1)
    const gaze=clamp(steer*.55+lean*.67-slip*.4,-1,1)
    const bump=present?0:(a.bumpSpeed||0)*motion
    // The boots and palms stay on the sled. Steering first turns the
    // helmet, then the shoulders, hips and the ends of the scarf.
    this.pivot.rotation.z=lerp(-lean*.024,-lean*.225,hop)+rock*.12
    this.pivot.rotation.y=hop*(a.spin||0)*.58-slip*.07
    this.pivot.rotation.x=(.121*hop-.046*Math.sin((a.flight||0)*TAU))*(1-glide)-load*.088
    this.body.rotation.set(
      clamp(-.146-.129*energy-.172*tuck-.216*press+.112*hop+.116*brake-.91*load-.089*ready+pitch+.092*launch+.012*breath,-.76,-.067),
      -.205*lean-.072*gaze+.066*slip+.042*smile+.38*turn,
      -.293*lean+.64*rock+.043*slip,'YXZ')
    this.body.position.y=clamp(.582-.62*load-.025*tuck-.036*press-.019*ready+.069*launch+.032*hop+.009*breath,.512,.697)
    this.body.rotation.z-=.09*lean*edging
    this.body.position.x=.073*lean-.028*slip+.023*lean*edging
    this.body.position.z=.085-.028*press-.014*brake-.026*launch-.031*lean*lean
    this.head.rotation.x=-.71*this.body.rotation.x+.052*energy+.69*pitch-.079*brake+.021*breath-smile*(.092+nod*.04)
    this.head.rotation.x+=.056*greet-.194*glance
    this.head.rotation.y=lerp(-gaze*.43+smile*(a.victorySide?-.36*a.victorySide:a.x>0?.32:-.32),
      .29+.127*Math.sin(t*.83)*motion+.192*greet-.33*glance,rest)
    this.head.rotation.z=lean*(.172+.08*edging)-.72*rock-.085*greet+.091*glance
    if(toss){
      this.head.rotation.y-=.35*toss.side*toss.weight+.35*turn
      this.head.rotation.x+=.145*toss.snap*toss.weight
    }
    // The satchel hangs by two straps. Its inertia trails the wearer's
    // motion instead of following the torso as a rigid extension.
    this.bag.rotation.set(clamp(.37*pitch-.32*load-.018*bump-.045*hop,-.145,.086),
      -.049*slip+.031*lean,clamp(.78*rock+.111*lean,-.18,.18))
    this.bag.position.y=.522+clamp(.132*load+.010*bump,-.019,.037)
    this.rig.pose(this.body,lean,brace,glide,brake,smile,nod,toss,rest>.5||a.victorySide<0)
    if(this.tail)this.tail.material.opacity=.105+.73*a.boost+.21*press
    if(this.blades)for(let i=0;i<2;i++){
      const u=this.blades[i]
      const on=a.edgeReady||exit>.05
      u.visible=on&&a.jump<.04
      if(u.visible){
        const outer=a.arcSide!==i*2-1?1:.66
        const glow=outer*(a.edgeReady?1:exit)
        u.material.opacity=glow
        u.scale.setScalar(.57+.93*glow)
      }
    }
    const air=lerp(clamp((a.pressure||a.speed)/23,0,1.23),.26+.063*Math.sin(t*1.28),rest)
    this.ribbon(t*(reduced?.46:1),air,lean,(a.crosswind||0)-(a.side||0),(a.windUp||0)-(a.vy||0)*.46,a.turntable??null)
  }
}
export class Courier extends Carrier{
  constructor(parent){
    super(parent)
    this.shadow=shadow(parent,1.86,3.4,.5)
    this.tail=light(this.pivot,0,.53,.981,.435,0xff722d,.12)
    this.blades=[-1,1].map(s=>{
      const point=light(this.pivot,s*.36,.148,1.144,1,0x7fffd3,.85)
      point.material.color.multiplyScalar(3.5)
      point.visible=false
      return point
    })
  }
}
