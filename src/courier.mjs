import * as T from 'three'
import {group,bake,box,oval,rod,pipe,hoop,patch,palette as p,TAU,shadow,light} from './craft.mjs'
import {lerp,clamp} from './route.mjs'

function buildSled(){
  const sled=group()
  for(const sign of [-1,1]){
    const x=sign*.359
    // Bent ash runners, waxed steel soles and a wrapped bronze bow.
    const runner=[[x,.1,1.08],[x,.066,.81],[x,.058,-.79],[x,.135,-1.135],[x,.30,-1.31],[x,.48,-1.235],[x,.50,-1.08],[x,.40,-.83]]
    pipe(sled,0x693621,runner,.068,30,8)
    pipe(sled,0xe9a051,runner.map(([u,v,w])=>[u,v+.035,w]),.041,30,7)
    pipe(sled,0x335364,runner.slice(0,5).map(([u,v,w])=>[u,v-.042,w]),.029,24,6)
    for(const z of [-.75,.01,.69]){
      rod(sled,0x60382b,[x,.1,z+.065],[x,.346,z],.043,.052)
      box(sled,0xe3b056,x,.238,z+.022,.105,.061,.112,.01)
    }
    box(sled,p.red,x,.36,-.016,.11,.10,1.84,.04)
    box(sled,p.berry,x,.123,1.01,.128,.094,.16,.029)
    for(let i=0;i<4;i++)box(sled,p.sun,x,.419,.32+i*.1,.083,.03,.046,.009)
    rod(sled,p.oak,[x,.48,-1.16],[x*.86,.65,-.7],.042)
    rod(sled,p.navy,[x*.86,.65,-.7],[x*.90,.66,-.48],.052)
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
  envelope(sled,0,.579,.919,.326)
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
  oval(head,0xc9764b,0,.072,-.163,.239,.224,.182)
  // Thermal mask, soft ear pads and amber snow visor.
  oval(head,p.trim,0,.017,-.194,.242,.151,.186)
  oval(head,p.navy,0,.019,-.226,.224,.121,.174)
  for(let j=-1;j<2;j++)box(head,0x4d7880,.056*j,.029,-.399+Math.abs(j)*.01,.021,.060,.012,.008)
  oval(head,0xc7341f,0,.244,.008,.358,.338,.368,'lacquer')
  oval(head,p.coral,0,.317,-.006,.348,.271,.351,'lacquer')
  box(head,p.red,0,.329,-.21,.687,.092,.445,.045,'lacquer').rotation.x=-.04
  // A cream stripe runs over the helmet.
  for(let s of [-1,1]){
    const pts=[]
    for(let j=0;j<=16;j++){
      const t=j/16*Math.PI
      pts.push([s*.046,.293+.282*Math.sin(t),-.007+.354*Math.cos(t)])
    }
    pipe(head,p.milk,pts,.023,28,6)
    oval(head,p.navy,s*.318,.126,.006,.075,.153,.126)
    oval(head,p.berry,s*.357,.133,.018,.067,.125,.107)
    oval(head,p.milk,s*.417,.142,.015,.016,.061,.057)
    box(head,p.ink,s*.318,.216,-.124,.059,.083,.33,.023)
    box(head,p.sun,s*.345,.216,-.079,.025,.089,.045,.009)
  }
  oval(head,p.ink,0,.189,-.26,.331,.162,.142)
  oval(head,0xf9ce84,0,.195,-.276,.322,.146,.136)
  oval(head,0x462834,0,.194,-.291,.314,.137,.132,'glass')
  oval(head,0xb35128,0,.173,-.308,.30,.112,.119,'glass')
  oval(head,0xf18e2f,0,.14,-.321,.267,.075,.103,'glass')
  for(const i of [-1,1]){
    box(head,0xffe8b8,i*.14,.232,-.409,.095,.021,.015,.007,'light').rotation.z=i*.14-.24
    box(head,0xffb03e,i*.212,.22,-.39,.025,.017,.016,.007,'light').rotation.z=-.21
  }
  box(head,p.ink,0,.235,.348,.27,.089,.047,.021)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const z=.082*j-.04,y=.438-.016*j
      box(head,0x91272b,.291*s,y,z,.024,.017,.044,.008).rotation.z=-s*.38
    }
    oval(head,p.ink,s*.365,.216,-.081,.012,.014,.014)
  }
  for(let i=-1;i<2;i++)box(head,0xf2bc50,i*.054,.236,.375,.029,.035,.012,.006)
  bake(head)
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
  box(body,0x7d3e25,0,.334,.305,.573,.463,.237,.079)
  box(body,0xb76627,0,.351,.361,.571,.43,.215,.075)
  box(body,0xf0a22d,0,.464,.382,.604,.209,.204,.068)
  box(body,0x7d3e25,0,.427,.486,.111,.199,.043,.016)
  box(body,0xffda74,0,.384,.514,.13,.072,.026,.007)
  for(let s of [-1,1])box(body,p.milk,s*.196,.26,.47,.052,.104,.031,.009)
  rod(body,0x208188,[.309,.21,.30],[.309,.517,.30],.058)
  rod(body,p.milk,[.309,.515,.30],[.309,.58,.30],.051)
  for(let i=0;i<2;i++)box(body,0xffefd2,-.116+i*.125,.619,.30,.186,.155,.038,.01).rotation.z=.23-i*.28
  oval(body,p.berry,0,.58,-.005,.355,.135,.353)
  oval(body,p.scarf,0,.636,-.029,.368,.124,.365)
  oval(body,p.red,-.208,.643,.271,.134,.142,.13)
  bake(body)
  const head=buildHead(torso)
  return {torso,head}
}
function legs(frame){
  const legs=group(frame)
  for(const s of [-1,1]){
    const x=s*.218
    rod(legs,p.navy,[x,.562,.059],[x*1.12,.703,-.36],.159,.134,12)
    oval(legs,p.navy,x*1.12,.69,-.372,.142,.151,.142)
    rod(legs,p.ink,[x*1.12,.671,-.37],[x,.485,-.69],.121,.098,12)
    box(legs,0x462d26,x,.477,-.715,.229,.218,.41,.075).rotation.x=-.15
    box(legs,p.ink,x,.387,-.717,.233,.071,.43,.026)
    for(let i=0;i<2;i++)box(legs,p.sun,x,.561,-.702-.095*i,.2,.033,.043,.018)
  }
  bake(legs)
}
function arm(torso,s){
  const shoulder=group(torso,s*.282,.482,-.052)
  rod(shoulder,p.coat,[0,0,0],[s*.121,-.205,-.185],.131,.114,12)
  oval(shoulder,0x248698,.02*s,0,-.014,.146,.143,.146)
  oval(shoulder,p.coat,s*.121,-.205,-.185,.116,.115,.118)
  rod(shoulder,p.coat,[s*.121,-.204,-.18],[s*.066,-.232,-.404],.116,.09,12)
  rod(shoulder,p.milk,[s*.115,-.208,-.247],[s*.102,-.217,-.294],.118,.114,12)
  oval(shoulder,p.navy,s*.064,-.232,-.444,.107,.095,.127)
  oval(shoulder,p.navy,s*.009,-.179,-.441,.054,.058,.079)
  if(s===-1){
    oval(shoulder,p.sun,-.148,.004,-.026,.023,.079,.079)
    const badge=envelope(shoulder,-.172,.004,-.026,.116)
    badge.rotation.y=-Math.PI*.5
  }
  bake(shoulder)
  return shoulder
}
function scarf(torso){
  const g=new T.BufferGeometry(),pos=new Float32Array(45*3*3),idx=[],colors=[]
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
  g.setIndex(idx)
  const pts=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',pts);g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const ribbon=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  ribbon.frustumCulled=false;ribbon.castShadow=true;torso.add(ribbon)
  return (clock,wind,bend)=>{
    for(let i=0;i<=44;i++){
      const u=i/44,osc=clock*10-8*u
      const x=-.225-.53*u-.54*bend*u*u+Math.sin(osc*.74)*u*.16
      const y=.651+u*(.49*wind+.075)-u*u*.36+(.04+.085*u)*Math.sin(osc)*u
      const z=.30+u*(1.14+.43*wind)
      const a=.7*Math.sin(u*9-clock*7)+.52
      for(let j=-1;j<=1;j++){
        const f=j*(.095-u*.018)
        pts.setXYZ(i*3+j+1,x+Math.cos(a)*f,y+Math.sin(a)*f+(j===0?.024:0),z)
      }
    }
    pts.needsUpdate=true;g.computeVertexNormals()
  }
}
// A soft, cool bounce from the snow fills the shadows. Only the figure
// gets the warm grazing light, to keep the silhouette clear at speed.
function lightFigure(root){
  const paints=new Map()
  root.traverse(mesh=>{
    const shared=mesh.material
    if(!mesh.isMesh||!shared||(!shared.isMeshLambertMaterial&&!shared.isMeshPhongMaterial))return
    if(!paints.has(shared)){
      const m=shared.clone()
      m.onBeforeCompile=program=>{
        program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>',`
          float edge=1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
          float facing=clamp(dot(normal,normalize(vec3(.54,.67,-.55)))*.85+.35,0.,1.);
          vec3 sunset=mix(vec3(.16,.36,.48),vec3(1.,.62,.32),facing);
          float fibre=.4*pow(edge,2.9)*(.53+.47*facing);
          outgoingLight+=diffuseColor.rgb*vec3(.19,.22,.24)+fibre*sunset;
          #include <opaque_fragment>`)
      }
      m.customProgramCacheKey=()=> 'frostmail-parka-v2'
      paints.set(shared,m)
    }
    mesh.material=paints.get(shared)
  })
}
export class Courier{
  constructor(parent){
    this.root=group(parent)
    this.pivot=group(this.root)
    this.sled=buildSled();this.pivot.add(this.sled)
    legs(this.pivot)
    const {torso,head}=buildBody(this.pivot)
    this.body=torso;this.head=head
    this.arms=[arm(torso,-1),arm(torso,1)]
    this.ribbon=scarf(torso)
    lightFigure(this.pivot)
    this.shadow=shadow(parent,1.86,3.4,.5)
    this.tail=light(this.pivot,0,.53,.965,.48,0xff722d,.12)
  }
  pose(a,t,present=false,reduced=false){
    const energy=present?.14:Math.min(1,a.speed/21)
    const bank=present?Math.sin(t*1.7)*.034:a.lean
    const hop=Math.sin(Math.PI*a.flight)
    const crunch=Math.sin(a.rest*Math.PI*4)
    const bounce=.018*Math.sin(t*(present?2.2:14))*(reduced?.15:1)
    this.pivot.rotation.z=-bank*(.17+.38*hop)
    this.pivot.rotation.y=hop*a.spin*1.03
    this.pivot.rotation.x=.148*hop-.081*Math.sin(a.flight*TAU)
    this.body.rotation.z=-.31*bank
    this.body.rotation.x=-.14-.18*energy-.22*a.tuck+.12*hop+.13*crunch
    this.body.position.y=.565-.074*crunch-.045*a.tuck+bounce
    this.head.rotation.x=.06+.16*energy+.11*a.tuck+Math.sin(t*2.31)*.037
    this.head.rotation.y=present?.255+.12*Math.sin(t*.81):-bank*.37
    this.head.rotation.z=bank*.11
    for(let i=0;i<2;i++){
      const arm=this.arms[i],d=i*2-1
      arm.rotation.x=-.21*energy+.2*bank*d-.33*hop
      arm.rotation.z=d*(.13+.14*bank*d+.98*hop)
      arm.rotation.y=-.17*d+.15*bank
    }
    if(a.wave){
      this.arms[1].rotation.x+=a.wave*1.67
      this.arms[1].rotation.z+=a.wave*(-.49+.24*a.wiggle)
      this.arms[1].rotation.y-=a.wave*.31
      this.head.rotation.y+=a.wave*(a.x>0?.25:-.25)
      this.head.rotation.x-=a.wave*(.084+a.wiggle*.035)
    }
    this.tail.material.opacity=.12+.74*a.boost
    this.ribbon(t*(reduced?.36:1),energy,bank)
  }
}
