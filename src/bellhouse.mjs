// Ora's foundry. Four faces of the same clock and one bronze bell.
// Letter delivery advances the valley towards midnight and releases
// the yoke. The mouth, clapper and bell wheel have separate pivots.
import * as T from 'three'
import {group,box,rod,bake,mesh,light,patch,palette as p,TAU} from './craft.mjs'
import {toll} from './peal.mjs'
import {ramp} from './route.mjs'

const rust=0x903c2d,brick=0xbb5030,oak=0x703929,plum=0x3d2a39,cream=0xffdda6
const copper=0x1c6672,iron=0x1b3444,brass=0xda8439,gold=0xffca68
const polar=(a,y,r)=>[Math.sin(a)*r,y,Math.cos(a)*r]
function stone(g,col,base,top,lo,hi=lo,n=8,style='paint'){
  const o=rod(g,col,[0,base,0],[0,top,0],lo,hi,n,style)
  o.rotation.y=Math.PI/n
  return o
}
function sides(parent,number,y,z,fn,rotation=0){
  for(let j=0;j<number;j++){
    const a=TAU*j/number+rotation
    const wall=group(parent,...polar(a,y,z))
    wall.rotation.y=a
    fn(wall,j)
  }
}
function arch(g,y,z,r,w,color,steps=12){
  const point=a=>[r*Math.cos(a),y+r*Math.sin(a),z]
  for(let k=0;k<steps;k++)rod(g,color,point(Math.PI*k/steps),point(Math.PI*(k+1)/steps),w,w,6)
}
function castingDoor(g){
  // A studded door with a fanlight and a working furnace vent above.
  box(g,plum,0,1.089,.057,1.73,2.68,.214)
  box(g,oak,0,1.054,.164,1.352,2.547,.126)
  for(let i=-3;i<=3;i++)box(g,i%2?rust:0x974029,i*.184,1,.238,.172,2.389,.069)
  rod(g,plum,[0,2.24,.11],[0,2.24,.182],.86,.86,24)
  rod(g,0xffa340,[0,2.24,.173],[0,2.24,.215],.693,.677,24,'light')
  for(let i=1;i<6;i++)rod(g,iron,[0,2.252,.283],[.714*Math.cos(i*.524),2.256+.714*Math.sin(i*.524),.283],.034,.03,5)
  box(g,iron,0,2.249,.251,1.67,.169,.115)
  arch(g,2.252,.191,.853,.096,brass)
  for(let s of [-1,1]){
    box(g,brass,s*.852,1.07,.199,.17,2.422,.149)
    for(let i=0;i<2;i++){
      const y=.42+i*1.393
      box(g,iron,s*.464,y,.282,.604,.108,.067)
      box(g,gold,s*.292,y,.328,.068,.074,.041)
    }
    box(g,gold,s*.149,1.16,.306,.076,.224,.076)
  }
  for(let j=0;j<5;j++)box(g,0xffa139,(j-2)*.218,4.038,.114,.128,.68,.103,0,'light')
  box(g,iron,0,4.452,.139,1.38,.121,.154)
  box(g,iron,0,3.63,.139,1.38,.121,.154)
  for(let i=0;i<2;i++)box(g,brass,0,3.889+i*.308,.214,1.15,.053,.065)
}
function clerestory(g){
  box(g,plum,0,2.92,.034,1.42,3.62,.18)
  box(g,0xffab46,0,2.92,.135,1.13,3.26,.103,0,'light')
  for(let k=-1;k<=1;k++)box(g,iron,0,2.92+1.013*k,.247,1.21,.104,.125)
  for(let s of [-1,1]){
    box(g,iron,s*.217,2.92,.242,.071,3.46,.111)
    box(g,brass,s*.684,2.92,.08,.128,3.69,.117)
  }
  box(g,iron,0,1.131,.091,1.629,.203,.393)
  box(g,p.snow,0,1.276,.19,1.635,.138,.3)
  box(g,iron,0,4.757,.124,1.503,.203,.383)
}
function housing(shell){
  stone(shell,0x51353b,-4,1.293,2.961,2.86)
  stone(shell,rust,1.28,6.232,2.86,2.591)
  stone(shell,brick,6.21,11.986,2.583,2.438)
  stone(shell,0x6c3d34,11.879,12.926,2.455,2.897)
  for(const [h,c] of [[.42,brass],[1.12,0x58313a],[4.99,plum],[5.42,brass],[6.33,plum],[6.56,cream],[11.51,iron],[11.81,brass]]){
    const r=h<1.26?3.003:h<5.56?2.876:2.782
    stone(shell,c,h,h+.19,r,r+.057)
    if(c===plum||h===11.81)stone(shell,p.snow,h+.19,h+.267,r+.114,r-.042)
  }
  sides(shell,8,0,2.52,(g,i)=>{
    if(i%2)clerestory(g)
    else castingDoor(g)
    const strut=group(g)
    rod(strut,oak,[1.108,-1.5,.24],[.989,12.031,-.254],.21,.159,7)
    for(let k=0;k<4;k++){
      const n=k-1.5
      const tile=box(g,k%2?copper:gold,n*.423,5.93,-.025,.26,.26,.27)
      tile.rotation.z=Math.PI/4
    }
    for(const s of [-1,1]){
      rod(g,brass,[s*.912,6.691,-.059],[s*.859,11.727,-.149],.059,.052,5)
      rod(g,oak,[s*.18,11.46,-.094],[s*.881,10.22,-.112],.075,.074,5)
    }
    if(i%2){
      box(g,copper,0,9.12,-.113,.828,3.685,.235)
      for(let j=-1;j<=1;j++){
        box(g,brass,0,9.213+j*.881,.024,.546,.559,.087).rotation.z=Math.PI*.25
        box(g,j?rust:0xffc052,0,9.213+j*.881,.092,.389,.389,.064,0,j?'paint':'light').rotation.z=Math.PI*.25
      }
    }
  })
  for(const [y,w,c] of [[12.271,2.83,oak],[12.481,3.02,copper],[12.67,3.155,iron],[12.84,3.162,brass],[12.967,3.183,p.snow]]){
    stone(shell,c,y,y+.182,w)
  }
  sides(shell,8,12.342,2.449,g=>{
    rod(g,plum,[0,-.657,-.182],[0,.269,.431],.13,.184,6)
    box(g,gold,0,-.271,.228,.208,.214,.134).rotation.z=Math.PI/4
  })
}
function faces(g){
  sides(g,4,9.107,2.394,face=>{
    const plate=(r,z,c,style='paint')=>rod(face,c,[0,0,z-.162],[0,0,z],r,r,36,style)
    plate(1.818,.143,plum)
    plate(1.724,.256,brass)
    plate(1.649,.324,iron)
    plate(1.461,.359,0xffdc8c,'light')
    plate(1.11,.39,0xffbc66,'light')
    plate(1.072,.412,0xffd681,'light')
    for(let k=0;k<36;k++){
      const hand=group(face)
      hand.rotation.z=k*TAU/36
      const bold=k%9===0,thin=k%3!==0
      box(hand,plum,0,thin?1.378:bold?1.188:1.284,.422,thin?.041:bold?.137:.09,thin?.093:bold?.482:.271,.064)
      if(!thin)box(hand,gold,0,1.593,.342,.084,.084,.054).rotation.z=Math.PI/4
    }
    for(let k=0;k<8;k++){
      const hand=group(face);hand.rotation.z=k*TAU/8
      box(hand,0xf38a33,0,.734,.446,.236,.236,.027,0,'light').rotation.z=Math.PI/4
    }
    plate(.217,.631,plum);plate(.136,.713,gold)
    arch(face,0,.117,1.836,.099,p.snow,16)
  })
}
// Four identical pairs of wrought iron hands move on a single instanced draw.
function clockwork(root){
  const hands=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x172841}),8)
  root.add(hands);hands.frustumCulled=false;hands.receiveShadow=true
  const pivot=new T.Object3D(),pointer=new T.Object3D()
  pivot.add(pointer)
  let previous=null
  return minutes=>{
    if(minutes===previous)return
    for(let face=0;face<4;face++){
      const angle=face*TAU*.25
      pivot.position.set(...polar(angle,9.107,2.914))
      pivot.rotation.y=angle
      for(const hour of [0,1]){
        const a=-TAU*minutes/(hour?720:60)
        const centre=hour?.269:.454
        pointer.position.set(-Math.sin(a)*centre,Math.cos(a)*centre,.061*hour)
        pointer.scale.set(hour?.163:.107,hour?1.034:1.528,.053)
        pointer.rotation.z=a
        pivot.updateMatrixWorld(true)
        hands.setMatrixAt(face*2+hour,pointer.matrixWorld)
      }
    }
    hands.instanceMatrix.needsUpdate=true
    previous=minutes
  }
}

function lantern(g){
  // Oak arcade. Paired crown braces leave an unobstructed path for the lip.
  sides(g,4,13.076,2.516,post=>{
    box(post,oak,0,2.115,0,.429,4.392,.45)
    box(post,copper,0,.581,0,.582,1.152,.58)
    for(const y of [.248,.956,1.293,3.336,4.034]){
      box(post,y===1.293?cream:brass,0,y,0,.584,.153,.592)
    }
  },Math.PI*.25)
  sides(g,4,13.1,1.786,w=>{
    for(const s of [-1,1]){
      rod(w,brass,[1.829*s,2.83,0],[.849*s,3.962,0],.104,.124,7)
      rod(w,oak,[1.829*s,3.248,.122],[1.117*s,3.979,.146],.116,.142,8)
      box(w,iron,1.786*s,1.99,.237,.171,1.151,.062)
    }
    box(w,oak,0,4.046,0,3.993,.307,.352)
    box(w,iron,0,.375,.079,3.381,.067,.078)
    for(let i=-2;i<=2;i++)box(w,gold,i*.548,.213,.076,.069,.417,.076)
  })
  for(const [y,h,base,top,col] of [
    [17.191,.21,3.172,3.349,plum],[17.4,.202,3.47,3.533,brass],
    [17.602,.628,3.613,2.527,copper],[17.931,.601,3.201,2.078,p.snow],
    [18.475,1.862,2.118,1.159,0x22606b],[18.932,1.611,1.988,1.261,p.snow],
    [20.49,.221,1.26,1.151,iron],[20.71,.94,.948,.936,0xffbd5d],
    [21.65,.184,1.022,1.332,brass],[21.831,2.087,1.376,.139,copper],
    [22.256,1.749,1.226,.119,p.snow],[23.98,1.41,.076,.076,brass]
  ])stone(g,col,y,y+h,base,top,8,y===20.71?'light':'paint')
  sides(g,8,20.711,.91,frame=>box(frame,iron,0,.47,0,.131,1.06,.154))
  sides(g,8,17.214,2.878,frame=>{
    box(frame,0xffbc60,0,-.058,0,.233,.316,.206,0,'light')
    box(frame,iron,0,-.229,0,.26,.063,.24)
    for(const s of [-1,1])box(frame,iron,s*.098,-.041,.093,.043,.322,.049)
  })
  // The arrow on the ridge carries a tiny sealed envelope.
  const fin=group(g,0,24.842,0);fin.rotation.y=-.56
  box(fin,brass,0,0,0,2.103,.089,.128)
  patch(fin,brass,[[1.478,0,0],[.798,.304,0],[.881,-.334,0]],[0,1,2,2,1,0])
  box(fin,copper,-.831,.044,0,.997,.662,.113)
  for(const s of [-1,1])for(const side of [-1,1]){
    rod(fin,gold,[-.831,0,s*.057],[-.831+.46*side,.321,s*.057],.061,.041,5)
  }
  box(fin,0xffc14e,0,.557,0,.314,.314,.261,0,'light').rotation.z=.785
}

function chime(root){
  const g=group(root,0,16.981,0)
  // Bronze casting, open on the inside with a dark recessed mouth.
  const pieces=group(g)
  const rows=[[.406,-.218],[.679,-.477],[.836,-.772],[.901,-1.355],
    [1.079,-1.83],[1.318,-2.156],[1.446,-2.238],[1.467,-2.406],
    [1.197,-2.409],[.88,-2.043],[.68,-1.135],[.291,-.53]]
  const profile=rows.map(([x,y])=>new T.Vector2(x,y))
  const geometry=new T.LatheGeometry(profile.reverse(),36)
  mesh(pieces,geometry,0xf7a843,0,0,0,'lacquer')
  for(const [y,r] of [[-.705,.816],[-1.488,.972],[-2.05,1.256],[-2.344,1.466]]){
    rod(pieces,brass,[0,y-.041,0],[0,y+.051,0],r+.034,r+.026,32)
  }
  box(pieces,oak,0,-.115,0,.61,.34,3.497)
  box(pieces,gold,0,-.27,0,.573,.304,.917)
  sides(pieces,8,-1.131,.86,d=>{
    box(d,0xaa5734,0,0,.041,.273,.271,.066).rotation.z=Math.PI/4
    box(d,gold,0,0,.077,.159,.156,.067).rotation.z=Math.PI/4
  })
  for(let s of [-1,1]){
    rod(pieces,iron,[0,0,s*1.37],[0,0,s*2.134],.157,.154,12)
    box(pieces,brass,0,-.122,s*1.194,.709,.406,.151)
  }
  bake(pieces)
  const tongue=group(g,0,-.421,0)
  rod(tongue,iron,[0,0,0],[0,-2.23,0],.084,.116,9)
  for(const [y,w] of [[-2.079,.257],[-2.411,.114]])stone(tongue,plum,y-.125,y+.165,w,w*.83,12)
  bake(tongue)
  return q=>{
    g.rotation.z=q.yoke
    tongue.rotation.z=q.clapper
  }
}
export function tower(root){
  const shell=group(root)
  housing(shell);faces(shell);lantern(shell)
  bake(shell)
  const move=clockwork(root)
  const ring=chime(root)
  const bloom=light(root,0,15.621,-.233,7,0xffac4e,.29)
  const lamp=light(root,0,21.134,0,5.3,0xffb143,.51)
  let started=null
  return (on,t,reduce,a)=>{
    if(!on)started=null
    if(on&&started===null)started=t
    const delivery=a?.legs?.find(row=>row.id===4)
    const dt=delivery?a.airClock-delivery.time:on?t-started:0
    const swing=toll(dt,reduce)
    ring(swing)
    const done=a?a.night:on?ramp(dt,0,1.22):.743
    move(609+111*done)
    bloom.material.opacity=on?.39+.47*Math.abs(swing.yoke):.18
    lamp.material.opacity=on?.75:.34
  }
}
