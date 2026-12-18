// The upper floor of the sorting office, looking down the valley.
// Leave clear space for both 3.34 m paper wings on the brass turntable.
import * as T from 'three'
import {bake,box,group,rod,pipe,oval,hoop,mesh,patch,light,shadow,TAU,v,instances,palette as p} from './craft.mjs'
import {skyline} from './sky.mjs'
import {cabin} from './lofts.mjs'
import {spruce} from './spruce.mjs'
import {random} from './route.mjs'

const walnut=0x593021,oak=0xa96136,butter=0xe59440,honey=0xffbe59
const rail=0x2e3e47
const foot=-.23,back=-5.84
function disc(g,col,y,r,h,small=r){
  return mesh(g,new T.CylinderGeometry(r,small,h,96),col,0,y,0)
}
function stand(scene){
  const iron=group(scene),base=group(scene)
  disc(iron,0x352022,foot+.028,1.984,.076,2.062)
  disc(iron,rail,foot+.082,1.937,.072,1.973)
  disc(iron,butter,foot+.108,1.957,.018)
  disc(iron,0x131e2c,foot+.131,1.82,.039)
  for(let i=0;i<54;i++){
    const a=i*TAU/54
    const u=group(iron);u.rotation.y=a
    box(u,i%3===0?honey:0x835740,0,-.108,1.882,i%3===0?.018:.012,.013,i%3===0?.108:.054)
    if(i%6===0)rod(u,0xc08a4c,[0,-.174,1.941],[0,-.174,1.996],.023,.022,8)
  }
  bake(iron,false)
  const floor=shadow(scene,5.4,5.4,.83)
  floor.position.y=foot+.013;floor.material.color.set(0x171520)
  disc(base,0x704123,-.051,1.797,.072,1.845)
  disc(base,0xe09a49,-.029,1.822,.017,1.84)
  disc(base,0x664128,-.016,1.78,.021)
  disc(base,0x235d62,-.0085,1.712,.017)
  for(const r of [1.731,1.412,1.382,1.219,.888]){
    const width=r>1.7?.019:r>1.4?.008:.004
    mesh(base,new T.TorusGeometry(r,width,6,100),r<1.4?0x72aca7:0xe7b768,0,.0005,0).rotation.x=Math.PI/2
  }
  for(let i=0;i<24;i++){
    const a=i*TAU/24
    const u=group(base);u.rotation.y=a
    rod(u,0x3c3430,[0,-.01,1.586],[0,.009,1.586],.046,.046,10)
    rod(u,butter,[0,.009,1.586],[0,.018,1.586],.025,.018,6)
    box(u,0x724731,0,.0183,1.586,.026,.005,.006)
    box(u,0x153f47,0,-.002,.995,.007,.005,.758)
    box(u,0x71a4a0,0,.001,1.295,.012,.004,.056)
    if(i%3===0){
      const long=i%6===0?1.144:.909
      patch(u,0xc4904f,[[0,.003,.41],[-.079,.003,.63],[0,.003,long],[.079,.003,.63]],[0,1,2,0,2,3])
      patch(u,0xfde3a2,[[0,.004,.41],[-.079,.004,.63],[0,.004,long]],[0,1,2])
    }
  }
  bake(base,false)
  const contact=shadow(base,1.98,3.04,.71);contact.position.y=.008
  contact.material.color.set(0x0c1f28)
  for(const s of [-1,1]){
    const under=shadow(base,.33,2.14,.763)
    under.position.set(s*.359,.011,.01)
    under.material.color.set(0x0d1119)
  }
  return base
}

function jambs(g){
  const r=2.59,high=2.468,z=back
  const out=(i,d,t=0)=>[Math.cos(i)*d,high+Math.sin(i)*d,z+t]
  for(let i=0;i<24;i++){
    const a=i*Math.PI/24,b=(i+1)*Math.PI/24
    const u=out(a,r),w=out(b,r)
    patch(g,i%2?0x693731:0x68332a,[u,[u[0],12,z],[w[0],12,z],w],[0,1,2,0,2,3])
    if(i%3===1)rod(g,0xdb8739,out(b,r+.074,.061),out(b,r+.354,.06),.031,.042,8)
  }
  for(const [d,w,col,st] of [[r+.12,.217,walnut,.04],[r+.288,.022,butter,.149],[r+.151,.121,0x9c4628,.179],[r+.137,.061,0x512d26,.287],[r+.034,.028,0xffbd6d,.145],[r-.031,.059,rail,0]]){
    const line=[[-d,.04,z+st],[-d,high-.54,z+st]]
    for(let i=0;i<=44;i++)line.push(out(Math.PI-i*Math.PI/44,d,st))
    line.push([d,high-.54,z+st],[d,.04,z+st])
    pipe(g,col,line,w,80,8)
  }
  for(const side of [-1,1]){
    box(g,0x50302a,side*(r+5.4),5.72,z-.12,10.81,12,.23)
    box(g,0x42241c,side*2.731,1.386,z+.219,.223,2.31,.23)
    for(const y of [.62,high-.21]){
      box(g,0x794326,side*2.731,y,z+.254,.491,.18,.34,.016)
      box(g,butter,side*2.731,y+.042,z+.254,.532,.048,.378)
    }
    box(g,0x603524,side*5.881,13.66,27.08,.32,28.07,66.58)
  }
  box(g,walnut,0,.07,z,5.64,.72,.58)
  box(g,oak,0,.45,z+.14,5.874,.122,.7,.048)
  box(g,butter,0,.354,z+.436,5.88,.038,.023)
  for(let i=-3;i<=3;i++){
    const x=i*.672,h=Math.sqrt(r*r-x*x)+high
    const w=i%2?.042:.074
    box(g,0x244350,x,(h+.366)/2,z-.043,w,h-.366,.123)
    box(g,butter,x-.018,(h+.366)/2,z+.02,.009,h-.366,.015)
  }
  for(let y of [1.27,high,3.74]){
    const width=y>high?4.52:r*2
    box(g,0x1b303b,0,y,z-.073,width,.063,.15)
    box(g,0xc2865a,0,y+.021,z+.016,width,.015,.019)
  }
  for(let i=0;i<5;i++){
    const h=5.72+i*1.1
    box(g,oak,0,h,z+.025,15,.187,.15)
    box(g,0x965b38,0,h+.07,z+.096,15,.028,.044)
  }
}
function packageBox(g,rng,x,y,z,k,limit=.47){
  const h=Math.min(limit,.192+rng()*.244),w=.351+rng()*.361
  const colour=[0xaa5d39,0xd8904c,0xb34b31,0xffb660,0x527279,0x906145][k%6]
  const pack=group(g,x,y,z)
  pack.rotation.y=rng()*.49-.235
  box(pack,colour,0,h/2,0,w,h,.402,.018)
  box(pack,p.milk,0,h/2,0,w+.004,.015,.407)
  box(pack,k%3?p.berry:p.milk,0,h/2,0,.038,h+.003,.411)
  box(pack,0xffebae,w*.255,h*.654,.204,w*.214,h*.26,.007)
  box(pack,walnut,w*.255,h*.66,.209,w*.154,.01,.005)
  return h
}
function shelves(g,rng,s){
  const x=3.967*s,z=back+.34
  const shelf=group(g,x,-.191,z)
  shelf.rotation.y=-s*.146
  box(shelf,0x291f22,0,1.849,0,1.959,3.678,.381)
  for(let k=-1;k<=1;k++)box(shelf,0x84523b,k*.928,1.84,.131,.091,3.716,.756)
  for(let j=0;j<6;j++){
    const y=j*.714
    box(shelf,j%2?oak:0x88492d,0,y,.147,2.009,.104,.901,.023)
    box(shelf,0xf2b970,0,y+.019,.593,1.997,.019,.024)
    if(j===5)break
    for(const t of [-1,1]){
      if(j===2&&t===s)continue
      const u=t*.463
      let h=packageBox(shelf,rng,u,y+.063,.295,Math.floor(rng()*6))
      if(h<.331&&j!==3)packageBox(shelf,rng,u-.038,y+.063+h,.287,j+(t+1),.58-h)
      box(shelf,0x66432b,u,y,.625,.263,.091,.018)
      box(shelf,0xf8c670,u,y,.636,.198,.051,.011)
    }
  }
  for(let j=0;j<6;j++)box(shelf,0x583120+(j%2?0x180b05:0),0,3.745+j*.29,.272,1.971,.28,.25)
  box(shelf,oak,0,4.21,.54,1.45,.075,.285)
  for(let j=0;j<3;j++){
    const p=group(shelf,(j-1)*.476,4.23,.781)
    p.rotation.z=j*.29-.26
    rod(p,0xcf823f,[0,-.49,0],[0,.39,0],.062,.042,12)
    rod(p,honey,[0,.31,0],[0,.43,0],.051,.05,12)
    if(j===0)box(p,rail,.035,.533,0,.416,.185,.128,.028)
    if(j===1)hoop(p,rail,0,.526,0,.094,.027)
    if(j===2)box(p,0xbbc9d4,0,.522,0,.128,.227,.041,.028)
  }
  for(let j=0;j<2;j++){
    let y=foot
    for(let i=0;i<2+j;i++)y+=packageBox(g,rng,s*(2.97+j*.585),y,-3.84-j*.216,i+j)
  }
}
// The weighing table and the ski bench occupy opposite sides of the
// room. Nothing solid inside the turning circle until the lamp shades.
function worktop(g,scene,s){
  const k=group(g,s*5.387,foot,-1.791)
  k.rotation.y=-s*Math.PI/2
  const light=o=>{o.material.color.set(0x1e1421);return o}
  const smudge=light(shadow(scene,2.39,6.73,.78))
  smudge.position.set(s*5.218,foot+.02,-1.85)
  const toe=light(shadow(scene,3.846,2.98,.74))
  toe.position.set(s*3.65,foot+.017,-4.594)
  const high=1.215
  for(let j=-2;j<=2;j++){
    for(const z of [-.09,.64]){
      box(k,walnut,j*1.211,(high-.066)*.5,z,.124,high-.066,.124)
      box(k,rail,j*1.211,.113,z,.15,.173,.15,.018)
    }
    if(j===2)continue
    const x=j*1.211+.605
    box(k,0x331d1c,x,.703,.183,1.114,.97,.833)
    for(let n=0;n<2+(j&1);n++){
      const h=.975/(2+(j&1)),y=.211+h*(n+.5)
      box(k,n%2?0x803729:0x8f4728,x,y,.62,1.067,h-.031,.22,.019)
      box(k,walnut,x,y,.734,.356,.141,.068,.02)
      box(k,butter,x,y,.776,.263,.062,.044,.008)
      for(const dx of [-.41,.41])rod(k,0xeb9c5d,[x+dx,y,.716],[x+dx,y,.753],.025,.031,6)
    }
  }
  box(k,0xd0834c,0,high-.062,.309,5.092,.115,1.156,.029)
  box(k,walnut,0,high-.09,.886,5.107,.044,.068)
  box(k,0x1a363b,.097,high+.003,.29,2.15,.022,.904,.01)
  // Rolls of blue drafting paper with the crease pattern for a wing.
  const print=group(k,.175,high+.024,.362)
  print.rotation.y=s*.128
  box(print,0x306289,0,0,0,1.536,.02,.644)
  for(let j=0;j<=4;j++){
    box(print,0x4687a4,0,.011,j*.14-.28,1.48,.004,.009)
    const d=j*.257-.51
    box(print,0xdae9d5,d,.016,d*.24,.322,.004,.023).rotation.y=-.474
    box(print,0xdae9d5,d,.018,d*.147-.128,.266,.004,.014).rotation.y=-.119
  }
  for(const x of [-.71,.71]){
    rod(print,p.milk,[x,.039,-.336],[x,.039,.336],.076,.076,12)
    rod(print,walnut,[x,.039,.322],[x,.039,.338],.041,.041,12)
  }
  if(s===1){
    const scale=group(k,-1.539,high,.433)
    rod(scale,0x124850,[0,0,0],[0,.307,0],.373,.207,18)
    rod(scale,oak,[0,.286,0],[0,.514,0],.071,.09)
    rod(scale,butter,[0,.515,0],[0,.594,0],.44,.478,24)
    rod(scale,rail,[0,.189,.17],[0,.189,.383],.226,.183,24)
    rod(scale,p.milk,[0,.189,.381],[0,.189,.395],.15,.15,24)
    rod(scale,p.red,[0,.189,.396],[.071,.27,.396],.017,.005,5)
    packageBox(scale,random(338),0,.599,0,2)
  }else{
    const lathe=group(k,1.667,high,.38)
    for(const y of [.055,.183]){
      box(lathe,0x1e4651,0,y,.023,1.097,.144,.622,.037)
      box(lathe,0xd39a46,0,y+.057,.035,1.12,.022,.66)
    }
    box(lathe,rail,0,.33,0,.49,.278,.29,.037)
    for(const sign of [-1,1]){
      rod(lathe,walnut,[0,.43,0],[sign*.56,.43,0],.062)
      rod(lathe,0x414457,[sign*.34,.43,0],[sign*.52,.43,0],.311,.311,20)
      rod(lathe,0xb6b093,[sign*.36,.43,0],[sign*.5,.43,0],.318,.318,20)
    }
  }
  for(let j=0;j<3;j++){
    const paper=group(k,s*(1.359+j*.345),high,.157+j%2*.3)
    rod(paper,0xffdda2,[0,0,0],[0,.19,0],.128,.128,14)
    rod(paper,[0x8d292d,rail,0xa66726][j],[0,.017,0],[0,.169,0],.134,.134,14)
    rod(paper,0x322826,[0,.188,0],[0,.207,0],.106,.106,14)
    for(const d of [-1,1])rod(paper,d===1?0xdd5629:butter,[0,.195,0],[.089*d,.373+j*.072,0],.021,.015,6)
  }
  // Pegboard and pairs of ash skis above the bench.
  box(k,0x462321,.117,2.521,-.256,4.37,1.951,.167)
  for(let j=0;j<10;j++)box(k,0x672d1e+(j%2)*0x060503,.117,1.651+j*.192,-.154,4.33,.183,.073)
  for(const s of [-1,1]){
    box(k,butter,0,2.522+s*.988,-.129,4.57,.048,.11)
    const ski=group(k,s*1.203,2.55,-.046)
    ski.rotation.z=1.297
    for(const j of [-1,1]){
      const x=j*.126
      box(ski,j===1?0xa23323:0xdba04b,x,0,.002,.218,1.995,.096,.046)
      box(ski,0xffe2a0,x,.119,.046,.041,1.698,.01)
      box(ski,rail,x,.074,.094,.207,.49,.082,.039)
      for(let a=-1;a<=1;a+=2)box(ski,0xad8556,x,a*.157+.072,.14,.216,.067,.031)
    }
  }
}

function loftClock(g,scene){
  const hub=group(g,0,6.242,-1.796)
  box(g,0x351b1a,0,21,-6,56,20,.781)
  for(const s of [-1,1]){
    box(g,0x613428,3.815*s,6.358,-2.167,2.889,.328,.491)
    rod(g,oak,[.113*s,8.67,-2.16],[4.71*s,6.272,-2.16],.105,.105,8)
    rod(g,walnut,[0,6.01,-2.16],[0,9.21,-2.16],.143,.143,8)
    for(let i=0;i<9;i++){
      const x=s*(.81+.422*i)
      const y=6.201-.266*Math.sin((i+.58)*.448)
      rod(g,walnut,[x,6.18,-1.971],[x,y,-1.971],.014)
      oval(g,i%2?0xff8843:0xffec9e,x,y,-1.96,.069,.104,.069,'light')
    }
    for(const sign of [-1,1]){
      box(g,rail,s*(3.527+sign*.63),6.259,-2.163,.133,.4,.458)
      rod(g,butter,[s*(3.527+sign*.63),6.246,-1.902],[s*(3.527+sign*.63),6.246,-1.959],.046)
    }
  }
  for(const [r,z,c] of [[.768,0,rail],[.719,.059,butter],[.68,.102,walnut],[.612,.131,0xffdf9a]])
    rod(hub,c,[0,0,z-.071],[0,0,z+.013],r,r,48)
  for(let j=0;j<12;j++){
    const ray=group(hub);ray.rotation.z=j*TAU/12
    box(ray,0x331d23,0,.49,.153,j%3?.031:.067,.119,.011)
  }
  for(const [x,y] of [[-.27,.159],[.371,.249]])rod(hub,rail,[0,0,.16],[x,y,.16],.049,.019,6)
  rod(hub,0xb33223,[0,0,.161],[0,0,.217],.079,.059,10)
  const tick=group(scene,0,6.242,-1.607)
  box(tick,0xc14834,0,.19,0,.019,.741,.014)
  return tick
}

function pendant(scene,side){
  const support=group(scene,side*2.46,6.163,-2.161)
  const bell=group(support,0,-3.473,0)
  rod(bell,0x281d21,[0,.381,0],[0,3.501,0],.021,.021)
  rod(bell,rail,[0,.213,0],[0,.418,0],.105,.079,16)
  rod(bell,butter,[0,.327,0],[0,.374,0],.112,.108,16)
  rod(bell,0x204b51,[0,.076,0],[0,.293,0],.351,.126,32)
  rod(bell,0xc47a33,[0,.039,0],[0,.108,0],.369,.34,32)
  rod(bell,0xffc174,[0,.031,0],[0,.052,0],.357,.364,32,'light')
  oval(bell,0xffdc8c,0,0,0,.197,.14,.197,'light')
  bake(bell,false)
  light(bell,0,-.021,0,2.38,0xff9941,.68)
  light(bell,0,-.069,.131,.944,0xffcf73,.77)
  const bulb=new T.PointLight(0xff963c,10.7,5.8,1.87)
  bulb.position.set(0,-.165,0);bell.add(bulb)
  return support
}


// Raking light from the arched window reveals the grain on the boards.
// Keep it in room coordinates so it doesn't crawl with the camera.
const lamina=`
  vec2 board=stock.xz;
  float row=floor(.5+board.y/.351);
  float side=abs(board.x);
  float shadow=1.-.43*smoothstep(3.8,6.,side);
  shadow*=.57+.43*smoothstep(-5.51,-3.91,stock.z);
  float farEnd=smoothstep(3.,12.,stock.z);
  shadow*=1.-.81*farEnd;
  float knotX=fract(17.176*fract(.271*row+7.14))*3.87-1.75;
  vec2 burr=vec2(mod(board.x-knotX+2.37,4.74)-2.37,board.y-row*.351);
  float knot=exp(-23.*dot(burr*vec2(.647,2.28),burr*vec2(.647,2.28)));
  float ripple=sin(2.74*board.x+row*8.)+.337*cos(board.x*4.7+row);
  float vein=board.y*88.+.429*ripple+3.2*knot;
  float energy=1.-smoothstep(.42,2.81,fwidth(vein));
  float ink=.056*(sin(vein)+sin(1.78*vein)+.52*cos(.37*vein))*energy;
  float boardFace=1.-smoothstep(.01,.052,abs(stock.y+.23));
  vec3 basis=vec3((1.+ink-.32*knot)*shadow);
  float dist=stock.z+5.8;
  vec2 beam=vec2(board.x+.183*dist,dist*.493-.22);
  float pane=1.-smoothstep(2.19,2.74,length(vec2(beam.x,max(0.,beam.y-2.29))));
  float border=1.-smoothstep(.64,1.12,beam.y*.21-.67);
  float grate=smoothstep(.006,.093,abs(fract(beam.x/.672+.5)-.5)*.672);
  grate*=smoothstep(.01,.134,abs(fract(beam.y/1.226+.5)-.5));
  float foot=1.-smoothstep(.91,1.35,length(board)*.42);
  basis+=pane*border*vec3(.025,.135,.319)*(.38+.62*grate);
  basis*=1.-.49*foot;
  diffuseColor.rgb*=mix(vec3(1.),basis,boardFace);
`
function brushed(room){
  for(const o of room.children){
    if(!o.material.isMeshLambertMaterial)continue
    const m=o.material=o.material.clone()
    m.onBeforeCompile=program=>{
      const label='varying vec3 stock;\n'
      program.vertexShader=label+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstock=position;')
      program.fragmentShader=label+program.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+lamina)
    }
    m.customProgramCacheKey=()=> 'frostmail-loft-1'
  }
}

function snowyStreet(scene,rng){
  const road=group(scene)
  box(road,0x9eb8da,0,-.296,-31,90,.496,50)
  const trees=[[],[]]
  for(let i=0;i<69;i++){
    const z=-23-rng()*30,x=(rng()-.5)*46
    if(z>-28&&Math.abs(x)<6)continue
    if(Math.abs(x)<3.99&&z>-38)continue
    const k=.95+.88*rng()
    trees[i%2].push([x,-.15,z,i*2.67,k,k+rng()*.62])
  }
  const pines=[[-4.84,-14,.92],[4.93,-11,1.21],[-7.61,-10.62,1.11],[2.77,-22,1.65],[9.84,-15,1.43]]
  for(const [i,[x,z,k]] of pines.entries())trees[i%2].push([x,-.22,z,i,k,k])
  for(let i=0;i<2;i++)instances(scene,spruce(i?74:45,false),trees[i])
  // The lamps in the windows share meshes with the houses on the run.
  for(const [i,x,z,k,r] of [[2,-1.372,-18.45,.796,.14],[1,7.54,-21,.77,-.49],[0,-7.64,-26,.993,.407]]){
    const house=cabin(i)
    for(const set of [house.shell,house.inside]){
      set.position.set(x,0,z);set.scale.setScalar(k);set.rotation.y=r
      for(const part of set.children)part.castShadow=false
      scene.add(set)
    }
    light(scene,x+.19,1.93*k,z+k*3.85,5.9*k,0xffab54,.46)
  }
  for(let s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=s*(1.93+.341*j+.61*rng()),z=-9.2-j*1.18
      oval(road,0xc1d8ea,x,.042,z,.91+.8*rng(),.32+rng()*.32,1.33)
    }
  }
  bake(road,false)
}

function yard(scene,rng){
  snowyStreet(scene,rng)
  const g=group(scene)
  for(let i=-7;i<=7;i++){
    const t=group(g,i*1.91,.14,-8.036)
    rod(t,0x382e38,[0,0,0],[0,1.012,0],.08,.08)
    box(t,0x342b37,0,.7,0,1.936,.17,.085)
    box(t,0xd9f2ff,0,.805,0,1.926,.058,.125)
    if(i%2)box(t,0xffc36b,0,1,.025,.204,.213,.177,0,'light')
    box(t,0xc7daed,0,1.132,0,.301,.086,.285,.03)
  }
  bake(g,false)
  // Each flake stays outside the glass. A shallow tilt keeps the
  // flakes in the shaft of light, clear of the inspection camera.
  const xyz=new Float32Array(3*270)
  for(let k=0;k<xyz.length;k+=3){
    xyz[k]=(rng()-.5)*13;xyz[k+1]=rng()*8;xyz[k+2]=-6.2-rng()*4
  }
  const snow=new T.BufferGeometry()
  const pos=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
  snow.setAttribute('position',pos)
  const fall=new T.Points(snow,new T.PointsMaterial({color:0xd6f7ff,size:.048,opacity:.89,transparent:true,depthWrite:false}))
  scene.add(fall)
  return dt=>{
    if(!dt)return
    for(let j=0;j<xyz.length;j+=3){
      xyz[j]+=.09*dt
      xyz[j+1]-=dt*(.617+.117*(j%7))
      if(xyz[j+1]<-.01)xyz[j+1]=8
      if(xyz[j]>6.52)xyz[j]=-6.52
    }
    pos.needsUpdate=true
  }
}
export function postLoft(scene){
  const rng=random(1789)
  const sky=skyline(scene,2)
  sky.hemi.intensity=1.41
  sky.hemi.color.set(0xb6ccee)
  sky.hemi.groundColor.set(0xeca686)
  sky.sun.intensity=2.96
  Object.assign(sky.sun.shadow.camera,{left:-5.8,right:5.8,top:4.4,bottom:-4.4})
  sky.sun.shadow.normalBias=.007
  sky.sun.shadow.camera.updateProjectionMatrix()
  sky.rim.color.set(0xffd6ab);sky.rim.position.set(-4.92,3.31,4.38);sky.rim.intensity=1.97
  const room=group(scene)
  jambs(room)
  const clock=loftClock(room,scene)
  for(const s of [-1,1]){
    shelves(room,rng,s);worktop(room,scene,s)
  }
  box(room,0x221622,0,foot-.181,16,80,.221,145)
  for(let i=-17;i<166;i++){
    const z=i*.351
    const col=[0x984e2e,0x883f27,0x824533,0x72402b,0x7e3c20][(i+20)%5]
    box(room,col,0,foot-.088,z,23,.174,.345,i<32?.011:0)
    if(i>32)continue
    for(let x=-5.7;x<6;x+=2.01){
      const u=x+.287*(Math.abs(i)%4)
      box(room,0x3d2b2a,u,foot,z,.012,.008,.34)
      for(const s of [-1,1])rod(room,0x473331,[u+.073,foot-.013,z+s*.106],[u+.073,foot+.005,z+s*.106],.014,.014,6)
    }
  }
  box(room,0x6f3825,0,6.271,-2.163,11.94,.372,.365,.039)
  for(const s of [-1,1]){
    rod(room,walnut,[s*3.646,6.27,-2.163],[s*5.811,2.05,-2.163],.218,.218,6)
    for(const z of [-4.717,.996,4.431]){
      box(room,0x793c27,s*5.436,3.25,z,.35,6.887,.355,.04)
      box(room,0x382125,s*5.436,1.52,z,.38,.128,.4)
    }
  }
  bake(room,false)
  brushed(room)
  const lanterns=[-1,1].map(s=>pendant(scene,s))
  const wheel=stand(scene),fall=yard(scene,rng)
  const behind=v(0,1.17,9)
  return {wheel,animate(cam,t,dt,turn,reduce){
    sky.update(cam,behind,t)
    clock.rotation.z=-TAU*(.421+Math.floor(t)/60)
    wheel.rotation.y=turn
    fall(reduce?0:dt)
    for(const [i,q] of lanterns.entries())q.rotation.z=reduce?0:.019*Math.sin(t*2.23+i*2.31)
  }}
}
