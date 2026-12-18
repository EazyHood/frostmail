// Alpine joinery. Postmasters' houses have a pair of bay windows,
// sheltered gallery, watch loft, carved rail and a metal snow guard.
// Rooms start behind dark glass. Warm light is a separate mesh which
// the delivery animation switches on without changing the silhouette.
import {mat,group,box,rod,stone,patch,bake,palette as p} from './craft.mjs'

import {cornice} from './cornice.mjs'

const bulb=i=>mat(i%4?0xffdb8e:0xff6c37,'light')
const paint=[
  [0xc35037,0x187276,0xffdf9c,0xa6342b],
  [0x347f83,0x923b32,0xf7e2b8,0x215766],
  [0xe7a14e,0x446376,0xffedc9,0xb55029],
  [0x835252,0x225875,0xffc593,0x8a303b]
]
const iron=0x274457,oak=0x714332,honey=0xbf7441,snow=0xf0f9ff,beam=0x55302a
function side(g,x,y,z,yaw){
  const frame=group(g,x,y,z)
  frame.rotation.y=yaw
  return frame
}
function pair(structure,rooms,x,y,z,yaw=0){
  return [side(structure,x,y,z,yaw),side(rooms,x,y,z,yaw)]
}

function windowAt(pair,x,y,w,h,trim,hue,blind=false,amber=0xffbb58){
  const [g,on]=pair
  box(g,beam,x,y,0,w+.33,h+.34,.13)
  box(g,trim,x,y,.086,w+.202,h+.216,.122)
  box(g,0x294d66,x,y,.157,w,h,.054)
  box(g,0x718691,x,y+h*.193,.187,w*.976,h*.48,.019)
  box(on,amber,x,y,.212,w,h,.03,0,'light')
  box(on,0xffdc8e,x,y+h*.148,.23,w*.955,h*.526,.014,0,'light')
  box(g,oak,x,y,.245,.064,h+.04,.083)
  box(g,oak,x,y+h*.074,.246,w+.06,.061,.082)
  box(g,beam,x,y-h*.5-.079,.1,w+.44,.12,.39)
  box(g,snow,x,y-h*.5-.036,.22,w+.467,.104,.327)
  if(blind)for(const s of [-1,1]){
    const a=x+s*(w*.5+.331)
    box(g,hue,a,y,.102,.346,h+.212,.117)
    for(let i=0;i<4;i++)box(g,trim,a,y+h*(i/3-.426),.173,.289,.048,.05)
    for(let sign of [-1,1])box(g,beam,a,y+h*.329*sign,.19,.348,.069,.047)
  }
}
function gallery(g,w,y,z,accent,ivory){
  const q=group(g,0,y,z),n=Math.max(2,Math.round(w/.38))
  box(q,beam,0,-.03,.422,2*w+.29,.23,1.09)
  box(q,honey,0,.55,.89,2*w+.11,.153,.15)
  box(q,oak,0,1.022,.89,2*w+.25,.14,.22)
  box(q,snow,0,1.088,.89,2*w+.278,.106,.24)
  for(let j=-n;j<=n;j++){
    let x=j*w/n
    box(q,Math.abs(j)%3?honey:accent,x,.564,.89,.215,.91,.102)
    if(j%3===0)box(q,ivory,x,.646,1.001,.199,.199,.112).rotation.z=Math.PI/4
  }
  for(let s of [-1,1]){
    box(q,beam,s*w,.48,.889,.18,1.29,.196)
    box(q,honey,s*w,.999,.462,.19,.15,.921)
    rod(q,oak,[s*(w-.17),-.92,.006],[s*(w-.17),-.111,.902],.101,.092,5)
    box(q,accent,s*w,.495,.331,.092,.809,.65)
    box(q,ivory,s*w,.52,.304,.134,.112,.638)
  }
}
function snowyGable(g,base,w,d,pitch,fascia,trim,depth=.27){
  const angle=Math.atan(pitch),mid=w*.486,span=w*Math.hypot(1,pitch)
  for(let s of [-1,1]){
    const x=s*mid,y=base+(w-mid)*pitch
    const plank=(col,yy,z,width,height,len,r=0)=>{
      const plank=box(g,col,x,yy,z,width,height,len,r)
      plank.rotation.z=-s*angle
    }
    plank(fascia,y,0,span*1.053,.258,2*d)
    if(w<2)plank(snow,y+.277,0,span*1.071,depth*1.54,2*d+.13,Math.min(.168,depth*.5))
    for(let j of [-1,1]){
      plank(p.rope,y-.114,j*(d-.113),span*1.036,.168,.187)
      plank(trim,y-.11,j*(d-.022),span*1.028,.085,.072)
    }
    // Dark curved gutters catch melt water just below the lip.
    rod(g,iron,[s*w,base-.069,-d-.055],[s*w,base-.069,d+.055],.092,.092,6)
  }
}
function bay(duo,x,y,z,yaw,hue,trim,w){
  const g=side(duo[0],x,y,z,yaw),lit=side(duo[1],x,y,z,yaw)
  box(g,beam,0,0,-.74,w*2,1.51,1.72)
  const p=(x,y)=>[x,y,.121]
  patch(g,hue,[p(-w,.7),p(w,.7),p(0,1.36)],[0,1,2])
  windowAt([group(g,0,0,.111),group(lit,0,0,.111)],0,.02,.898,.961,trim,hue)
  const roof=group(g,0,0,-.871)
  snowyGable(roof,.65,w+.195,1.35,.613,hue,trim,.148)
}
function logs(g,x,z,w){
  // Ends of the cut logs face the track under a lean-to at the back.
  const q=group(g,x,0,z)
  for(let j=0;j<3;j++)for(let i=0;i<6-j;i++){
    const [a,b]=[(i-.5*(5-j))*.29,.36+j*.262]
    const c=.493+.061*Math.cos(a*22+b*7)
    rod(q,(i+j)%2?oak:beam,[a,b,0],[a,b,c],.15,.142,7)
    rod(q,(i+j)%2?0xe8b677:0xcc854b,[a,b,c],[a,b,c+.028],.113,.115,7)
  }
  box(q,beam,0,1.102,.32,w,.097,.769).rotation.x=.168
  box(q,snow,0,1.184,.32,w+.071,.087,.804).rotation.x=.168
}
function entry([g,on],hue,trim){
  box(g,beam,0,1.42,.077,1.57,2.94,.16)
  box(g,hue,0,1.38,.177,1.29,2.687,.087)
  box(g,trim,0,1.99,.241,.94,.98,.091)
  box(g,iron,0,1.99,.295,.84,.88,.063)
  box(on,0xffce6b,0,1.99,.342,.84,.88,.04,0,'light')
  box(g,beam,0,1.99,.378,.053,.88,.063)
  box(g,beam,0,1.99,.378,.84,.056,.063)
  for(let a of [-1,1]){
    box(g,beam,a*.26,.84,.222,.465,.865,.076)
    box(g,hue,a*.26,.84,.272,.366,.76,.08)
    box(g,honey,a*.981,1.454,.829,.13,2.931,.139)
    rod(g,honey,[a*.989,2.28,.806],[a*1.29,2.798,.804],.077,.081,6)
    rod(g,beam,[a*.989,2.1,.806],[a*.989,2.877,.036],.08,.067,6)
  }
  stone(g,p.sun,.516,1.056,.321,.076,.082,.119)
  box(g,iron,0,1.359,.321,1.158,.305,.134)
  box(g,p.sun,0,1.359,.394,1.052,.25,.069)
  box(g,beam,0,1.359,.437,.887,.129,.051)
  box(g,oak,0,.22,.518,2.58,.44,1.071)
  box(g,0x715543,0,-.582,1.171,2.747,1.376,.54)
  box(g,0x81584a,0,.023,1.177,2.82,.376,.547)
  box(g,snow,0,.195,1.231,2.87,.129,.63,.057)
  box(g,iron,0,2.945,.576,2.813,.202,1.435).rotation.x=.174
  box(g,snow,0,3.073,.58,2.888,.237,1.502,.106).rotation.x=.174
}
export function cabin(type=0,chalet=false){
  const shell=group(),inside=group(),duo=[shell,inside]
  const [sideColor,hue,trim,base]=paint[type%4]
  const w=chalet?4.35:3.1,d=chalet?3.45:2.73
  const upper=chalet||type===1||type===3
  const h=chalet?6.36:upper?(type===1?5.56:5.97):3.74
  const pitch=[.75,.582,.891,.71][type],chimY=h+pitch*w
  box(shell,0x5a626d,0,-2.09,0,2*w+.235,5.7,2*d+.18)
  box(shell,sideColor,0,h*.5,0,2*w,h,2*d)
  if(upper){
    box(shell,base,0,(h+3.33)*.5,0,2*w+.044,h-3.33,2*d+.045)
    box(shell,beam,0,3.46,0,2*w+.257,.187,2*d+.26)
    box(shell,trim,0,3.552,0,2*w+.199,.071,2*d+.18)
  }
  for(let y=.85;y<h;y+=.365)box(shell,base,0,y,0,2*w+.084,.036,2*d+.084)
  const eave=w+.626
  snowyGable(shell,h+pitch*(w-eave),eave,d+.825,pitch,iron,trim)
  cornice(shell,h+pitch*(w-eave),eave,d+.825,pitch,{x:w*.54,z:d*.27})
  for(const sign of [-1,1]){
    const end=pair(shell,inside,0,0,sign*d,sign===1?0:Math.PI)
    const [g,on]=end
    patch(g,sideColor,[[-w,h,0],[w,h,0],[0,chimY,0]],[0,1,2])
    box(g,honey,0,h-.021,.064,2*w+.45,.258,.24)
    box(g,trim,0,h+.068,.176,2*w+.335,.064,.063)
    for(const b of [-1,1]){
      const x=b*(w-.057)
      box(g,beam,x,h*.5,.034,.257,h,.26)
      box(g,honey,x,h*.5,.167,.148,h,.052)
      rod(g,oak,[0,chimY,.225],[b*eave,h-pitch*.626,.225],.124,.136,5)
      let a=b*w*(sign<0?.583:.667)
      windowAt(end,a,1.943,1.052,1.326,trim,hue,true)
      if(upper)windowAt(end,b*w*.411,h-1.35,1.077,1.471,trim,hue,true,0xffab4b)
      const level=upper?3.5:.78
      rod(g,honey,[b*(w-.192),level,.082],[b*(w-.97),level+.653,.09],.082,.089,5)
      for(let i=0;i<4;i++){
        const x=b*(.347+i*.572)
        box(g,trim,x,h-.276,.139,.165,.165,.111).rotation.z=.7854
      }
    }
    // Original four-point star motifs over the loft.
    windowAt(end,0,h+.79,.844,.825,trim,hue,false,0xffd890)
    for(const a of [-1,1])box(g,trim,a*1.029,h+.556,.136,.248,.248,.1).rotation.z=.7854
    if(upper&&(chalet||type===1||sign===-1)){
      const wide=chalet&&sign===1?3.49:w*.79
      gallery(g,wide,3.933,.117,hue,trim)
    }
    if(sign===1)entry(end,hue,trim)
    else logs(g,0,.064,2.06)
    const flank=pair(shell,inside,sign*w,0,0,sign*Math.PI/2)
    for(let j of [-1,1]){
      windowAt(flank,d*.51*j,1.865,1.155,1.26,trim,hue,!!chalet,0xffb158)
      if(upper)windowAt(flank,d*.51*j,h-1.353,1.13,1.195,trim,hue,false,0xffca75)
      const a=j*(d-.06)
      rod(flank[0],honey,[a,h-1.02,.16],[a,h-.51,.639],.08,.11,5)
    }
    if(upper&&type!==1)gallery(flank[0],d*.82,3.59,.078,hue,trim)
    if(type!==1||chalet)bay(duo,sign*(w-.016),h+.658,-sign*1.11,sign*Math.PI/2,hue,trim,.917)
    for(let i=-10;i<=10;i++){
      const x=i*(w+.492)/10
      const top=chimY-Math.abs(x)*pitch-.241
      if(i%2===0)rod(g,0xb6ddf3,[x,top,.729],[x,top-.216-.422*(.5+.5*Math.sin(i*12.25+type)),.729],.057,.006,4)
      stone(on,i%4?0xffd89f:0xfa6a2e,x,top+.011,.81,.076,.09,.076).material=bulb(i)
    }
  }
  const cx=w*.54,cz=d*.27
  box(shell,0x8e4a3a,cx,chimY-.551,cz,.792,3.84,.803)
  for(let j=-2;j<=2;j++)box(shell,0xd08a5e,cx,chimY+.516*j,cz,.84,.056,.84)
  box(shell,beam,cx,chimY+1.178,cz,1.074,.269,1.068)
  box(shell,snow,cx,chimY+1.369,cz,1.124,.205,1.116,.083)
  // Bring the flue to the actual exhaust point.
  rod(shell,iron,[cx,chimY+1.22,cz],[cx,chimY+1.62,cz],.317,.284,8)
  bake(shell);bake(inside,false)
  for(const m of inside.children){
    m.material=m.material.clone()
    m.material.color.setRGB(1.8,1.43,1.08)
  }
  return {shell,inside,w,d,h,chimY,cz,mail:[0,1.359,d+.468]}
}
