// The junior sailing club at Juniper. Yachts have a single tiller
// runner ahead of a pair on a sprung crossbeam. The helmsman and mast
// heel on the cradle, leaving all three edges in contact with the ice.
import * as T from 'three'
import {box,rod,pipe,oval,stone,patch,mesh,hoop,group,bake,C,v,light,palette as p} from './craft.mjs'
import {onCourse,blade,sheeting,iceHeight,berth,mid} from './sailing.mjs'
import {ramp,lerp} from './route.mjs'

const ink=0x173549,oak=0x97502d,wood=0xe59c58,cream=0xffedc7,bronze=0xffad30
const colours=[0xd4321c,0x067687],dark=[0x802b24,0x174353]
const sin=Math.sin,cos=Math.cos
export function slipway(r,{xyz,colors,ids}){
  // Appended to the main sheet so that both channels use a single
  // mirrored scene. The narrow snow bank in between stays intact.
  const start=xyz.length/3,blue=C(0x3485a6),pale=C(0xabecf4),white=C(0xf1faff)
  for(let i=0;i<=208;i++){
    const s=502+i*.78,u=ramp(s,502,514)*ramp(s,664.24,661)
    const w=(9.31+.31*sin(s*.671)+.53*sin(s*.189))*u
    for(let j=0;j<=20;j++){
      const d=(j-10)/10,x=mid+w*d
      const edge=Math.max(1-u,Math.abs(d))
      const tint=blue.clone().lerp(pale,.4+.14*sin(s*.421+x*.615)+.22*cos(x*.418-s*.178))
      tint.lerp(white,ramp(edge,.84,1))
      xyz.push(r.center(s)+x,iceHeight(r,s,x),-s)
      colors.push(tint.r,tint.g,tint.b)
      if(i&&j){
        const k=start+i*21+j
        ids.push(k-22,k-21,k-1,k-1,k-21,k)
      }
    }
  }
}

function sled(stern,i){
  for(const [z,x] of blade){
    const skid=group(stern,x,0,z)
    box(skid,ink,0,.098,0,.144,.166,1.413,.068)
    box(skid,0xd4e1d9,0,.066,0,.158,.076,1.257)
    pipe(skid,wood,[[0,.24,.73],[0,.206,-.323],[0,.249,-.713],[0,.392,-.899],[0,.641,-.91]],.096,9,6)
    box(skid,dark[i],0,.352,.059,.273,.279,.546)
    rod(skid,ink,[0,.35,.049],[0,.735,.053],.083,.091,6)
  }
  for(const z of [1.413,1.92]){
    box(stern,wood,0,.628,z,4.631,.198,.171,.052)
    box(stern,dark[i],0,.619,z,4.693,.109,.185)
    for(const d of [-1,1]){
      rod(stern,ink,[d*2.135,.526,z],[0,.805,-1.943],.039)
      box(stern,bronze,d*2.042,.639,z,.164,.22,.203)
    }
  }
  box(stern,ink,0,.68,-.343,.427,.192,4.88,.061)
  // A planked skiff with a curved bow, continuous sheer and two strakes.
  const outline=[[-3.32,.038,1.59],[-2.381,.55,1.384],[-1.12,.905,1.256],
    [1.491,1.02,1.201],[2.557,.726,1.331]]
  for(const d of [-1,1]){
    const rail=outline.map(([z,x,y])=>[d*x,y,z])
    pipe(stern,wood,rail,.079)
    for(let j=1;j<outline.length;j++){
      const [z0,x0,y0]=outline[j-1],[z1,x1,y1]=outline[j]
      for(const [a,b,hue] of [[0,.357,dark[i]],[.357,.517,cream],[.517,1,colours[i]]]){
        const r=(x,y,z,t)=>[d*x*(.671+.329*t),lerp(.714,y,t),z]
        patch(stern,hue,[r(x0,y0,z0,a),r(x1,y1,z1,a),r(x0,y0,z0,b),r(x1,y1,z1,b)],
          d===1?[0,2,1,2,3,1]:[0,1,2,2,1,3])
      }
      patch(stern,oak,[[0,y0-.032,z0],[0,y1-.032,z1],[d*x0,y0-.032,z0],[d*x1,y1-.032,z1]],
        d===1?[0,1,2,2,1,3]:[0,2,1,2,3,1])
    }
  }
  box(stern,dark[i],0,1.016,2.5,1.427,.64,.128,.052)
  box(stern,cream,0,1.162,2.579,1.394,.108,.079)
  box(stern,wood,0,1.346,2.547,1.554,.136,.155,.052)
  for(const j of [-1,1]){
    rod(stern,bronze,[j*.678,1.249,2.38],[j*.678,1.682,2.38],.065)
    stone(stern,cream,j*.678,1.688,2.38,.12,.18,.12)
  }
  bake(stern)
}

// Artwork is laid out in metres on the *cut* of the sail. A narrow
// reinforcing strip follows the luff and the seams cross the gores.
function canvas(i){
  const sheet=document.createElement('canvas')
  sheet.width=512;sheet.height=768
  const g=sheet.getContext('2d')
  g.scale(512/6.3,768/9.45)
  const lacquer=i?'#057e94':'#d93621',plum=i?'#105164':'#981f2a'
  g.fillStyle='#fff5ce';g.fillRect(0,0,6.3,9.45)
  g.fillStyle=lacquer;g.fillRect(0,0,6.3,3.314)
  g.fillStyle=plum;g.fillRect(0,3.1,6.3,.177)
  for(const [y,h,c] of [[6.06,.157,'#eea63b'],[6.5,2.95,lacquer],[8.43,1.02,plum],[8.816,.269,'#ffab30']]){
    g.beginPath();g.moveTo(0,y);g.lineTo(6.3,y-.546)
    g.lineTo(6.3,y+h-.546);g.lineTo(0,y+h);g.fillStyle=c;g.fill()
  }
  g.fillStyle='#ffbb32';g.beginPath();g.arc(1.71,4.57,.949,0,Math.PI*2);g.fill()
  g.fillStyle=lacquer;g.beginPath();g.moveTo(.221,4.158)
  g.quadraticCurveTo(1.031,4.028,1.702,4.576)
  g.quadraticCurveTo(2.226,4.014,3.133,3.95)
  g.quadraticCurveTo(2.227,4.476,1.718,5.241)
  g.quadraticCurveTo(1.167,4.591,.221,4.158);g.fill()
  g.fillStyle='#72302044';g.fillRect(.123,0,.041,9.45)
  for(let j=0;j<15;j++){
    const y=j*.683
    g.fillStyle='#fff6cf44';g.fillRect(0,y,6.3,.017)
    g.fillStyle='#69311939';g.fillRect(0,y+.022,6.3,.023)
    g.fillStyle=plum;g.fillRect(0,y-.011,.156,.083)
  }
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const cloth=new T.MeshLambertMaterial({map,side:T.DoubleSide})
  return cloth
}

function catRig(root,i){
  const spars=group(root),boom=group(root)
  rod(spars,ink,[0,.85,0],[0,10.99,0],.137,.073,9)
  rod(spars,bronze,[0,10.3,0],[0,11.1,0],.097,.084,9)
  stone(spars,cream,0,11.11,0,.181,.177,.181)
  for(const d of [-1,1]){
    rod(spars,ink,[0,9.805,0],[d*.74,.05,1.28],.03,.029,5)
    rod(spars,cream,[0,8.44,0],[d*.74,-.024,-1.45],.022,.018,5)
  }
  rod(boom,wood,[0,.99,0],[-6.29,1.42,0],.081,.056,6)
  rod(boom,cream,[-6.29,1.42,0],[0,10.38,0],.031,.027,5)
  rod(boom,ink,[0,.4,0],[-2.45,1.146,0],.043,.034,5)
  for(let j=0;j<8;j++)rod(spars,wood,[0,1+j*1.28,0],[0,1.109+j*1.28,0],.152,.146,7)
  bake(boom);bake(spars)
  // u is the chord; f is elevation along the mast. Pin all three
  // edges of the curved cloth to their spars and the leech line.
  const n=16,m=23,uv=[],indices=[],geo=new T.BufferGeometry()
  const pos=new T.Float32BufferAttribute(new Float32Array((n+1)*(m+1)*3),3)
  for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
    const f=j/m,d=(1-f)*k/n
    uv.push(d,f+.046*d)
    if(j&&k){
      const a=j*(n+1)+k
      indices.push(a-n-2,a-1,a-n-1,a-n-1,a-1,a)
    }
  }
  geo.setIndex(indices);geo.setAttribute('position',pos)
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  pos.setUsage(T.DynamicDrawUsage)
  geo.boundingSphere=new T.Sphere(v(-3.18,5.48,0),6.441)
  mesh(boom,geo,canvas(i))
  const pennant=group(root,0,10.958,0)
  const flag=[[0,0,0],[-2.672,-.196,0],[-2.08,-.469,0],[-2.55,-.878,0],[0,-.762,0]]
  const order=[0,2,1,0,4,2,4,3,2]
  patch(pennant,colours[1-i],flag,order)
  patch(pennant,colours[1-i],flag,order.slice().reverse())
  bake(pennant)
  return (t,wind,speed,moor)=>{
    // Sheet in under the boathouse before the clew reaches the columns.
    const trim=sheeting(wind,speed,moor)
    boom.rotation.y=trim;pennant.rotation.y=trim+.247+.213*sin(t*5.82)
    pennant.rotation.z=sin(t*6.618)*.096
    for(let j=0;j<=m;j++){
      const f=j/m,push=(.764+.122*wind+.011*speed)*sin(f*Math.PI)
      for(let k=0;k<=n;k++){
        const u=k/n,d=(1-f)*u
        const belly=push*sin(u*Math.PI)*(.89-f*.552)
        pos.setXYZ(j*(n+1)+k,-6.29*d,.997+9.382*f+.429*d,belly)
      }
    }
    pos.needsUpdate=true;geo.computeVertexNormals()
  }
}
function helmsman(root,i){
  const coat=i?0xe35623:0x0d687d
  const hip=group(root,0,1.317,1.33),body=group(hip),head=group(hip,0,.688,-.065)
  const ears=[]
  oval(body,coat,0,.269,0,.496,.53,.439)
  oval(body,p.milk,0,.079,.415,.203,.19,.178)
  oval(body,bronze,0,.641,0,.465,.153,.449)
  for(const s of [-1,1]){
    const ear=group(head,s*.236,.774,.031)
    oval(ear,cream,0,.473,0,.176,.562,.183)
    oval(ear,0xee9d7b,0,.499,-.115,.113,.412,.117)
    ear.rotation.z=-s*.274
    bake(ear);ears.push(ear)
    rod(body,coat,[s*.324,.465,-.165],[s*.473,.302,-.689],.183,.158)
    oval(body,cream,s*.419,.314,-.766,.163,.167,.211)
    rod(body,oak,[0,.151,-.697],[s*.459,.32,-.789],.047)
    rod(body,ink,[0,.146,-.667],[0,-.067,-1.02],.058)
  }
  oval(head,cream,0,.433,0,.542,.526,.527)
  oval(head,coat,0,.671,.028,.555,.396,.539)
  oval(head,ink,0,.528,0,.568,.148,.553)
  for(let s of [-1,1]){
    const eye=group(head,s*.23,.499,-.459)
    eye.rotation.y=-s*.267
    oval(eye,wood,0,0,0,.269,.221,.126)
    oval(eye,0x153852,0,0,-.043,.237,.176,.129)
    oval(eye,0xbae7fc,-.05,.041,-.174,.072,.043,.017)
    oval(head,p.milk,s*.136,.242,-.493,.163,.121,.103)
  }
  stone(head,ink,0,.271,-.578,.098,.079,.082)
  bake(body)
  // Separate articulated ears from the goggles and cap.
  const face=group(head)
  for(const part of [...head.children])if(part!==face&&!ears.includes(part))face.add(part)
  bake(face)
  return (age,wind,speed,look)=>{
    hip.rotation.z=.217*wind+.091
    hip.rotation.x=-.018*speed
    head.rotation.y=.16*sin(age*2.4)+look*1.64
    head.rotation.x=.04+.065*sin(age*3.6)
    for(let n=0;n<2;n++)ears[n].rotation.x=.141+.019*speed+.098*wind+.05*sin(age*6.3+n)
  }
}
function ship(root,r,index){
  const craft=group(root),skate=group(craft),mast=group(craft,0,1.346,-.986)
  sled(skate,index)
  const sail=catRig(mast,index),sailor=helmsman(craft,index)
  // The runners leave two very thin wakes. Their length is proportional
  // to speed; the skates do not kick up spray while moored or at rest.
  const wake=group(craft,0,.143,1.91)
  for(const side of [-1,1]){
    const x=side*2.137
    for(let n=0;n<6;n++){
      const d=n*.585
      stone(wake,n%2?p.snow:0x9cd5ea,x+side*.064*d,.014+.029*d,d,.039+.013*d,.054,.341)
    }
  }
  bake(wake,false)
  return (a,t,reduce)=>{
    const elapsed=reduce?1.38:(a.sailing||0)
    const h=onCourse(r,index,elapsed),d=h.s-a.s
    craft.visible=d<171&&d>-19
    if(!craft.visible)return
    craft.position.set(h.east,h.y,-h.s)
    craft.rotation.set(h.pitch,h.yaw,h.roll,'YXZ')
    const time=reduce?index*2.53:t+index*2.53
    const wind=.63*sin(time*2.273)+.26*sin(time*4.061)
    mast.rotation.z=(.068+.078*wind+.002*h.speed)*ramp(h.s,648,622)
    sail(time,wind,h.speed,ramp(h.s,604,634))
    sailor(time,wind,h.speed,ramp(d,61,15))
    wake.visible=!reduce&&h.speed>2
    wake.scale.z=h.speed/13
  }
}

function emblem(face){
  const disc=group(face,0,15.16,0)
  rod(disc,ink,[0,0,-.148],[0,0,.088],2.542,2.542,28)
  hoop(disc,bronze,0,0,.105,2.412,.094)
  hoop(disc,wood,0,0,.116,1.904,.043)
  for(let j=0;j<16;j++){
    const marker=group(disc)
    marker.rotation.z=j*Math.PI/8
    box(marker,cream,0,2.138,.109,.084,j%2?.177:.313,.104)
  }
  // Compass card with one vermilion point and seven ivory ones.
  for(let j=0;j<8;j++){
    const ray=group(disc)
    ray.rotation.z=j*Math.PI/4+.337
    const tip=[0,j%2?1.184:2.142,.182],base=[0,0,.296]
    patch(ray,j?cream:0xf75426,[base,[.34,.367,.179],tip],[0,1,2])
    patch(ray,j?wood:colours[0],[base,tip,[-.34,.367,.179]],[0,1,2])
  }
  stone(disc,bronze,0,0,.322,.334,.334,.114)
}
function dock(parent,r){
  const s=berth+.363,heading=-Math.atan(.192)
  const building=group(parent,r.center(s)+23.547,r.spine(s)+.811,-s)
  building.rotation.y=heading
  const art=group(building,0,1.114,0),w=11.74,d=10.32,h=14.883
  const pine=0x126468,honey=0xe9a655,sea=0x084455
  for(const side of [-1,1]){
    // Open truss sides. West light gets as far as the runners.
    const x=w*side
    for(let j=-2;j<=2;j++){
      const z=j*d/2
      box(art,sea,x,4.431,z,.546,20.622,.553)
      box(art,cream,x,4.608,z,.607,.564,.643)
      box(art,0x734330,x,1.301,z,.858,5.748,.854)
      box(art,bronze,x,4.253,z,.713,.267,.68)
      for(const k of [-1,1]){
        if(k>0)rod(art,oak,[x,h-4.939,z],[x-2.27*side,h-.411,z],.259,.203,6)
        if(Math.abs(j+k)<=2)rod(art,honey,[x,h-4.66,z],[x,h-1.714,z+k*2.563],.156)
      }
    }
    box(art,oak,x,5.023,0,.541,.404,2*d+.874)
    box(art,p.snow,x,5.342,0,.635,.267,2*d+.884)
    box(art,pine,x,13.066,0,.634,3.132,2*d+.881)
    for(let j=-7;j<=7;j++)box(art,0xffca6f,x+side*.345,12.853,j*1.29,.155,1.726,1.079,0,'light')
    box(art,cream,x,11.624,0,.81,.28,2*d+1.101)
    for(let j=-3;j<=3;j++)box(art,honey,x+side*.513,12.848,j*2.58,.174,1.941,.089)
    const slope=Math.atan(.481)
    for(const [height,thick,depth,colour] of [[17.267,.893,22.341,sea],[17.936,.647,22.858,p.snow]]){
      box(art,colour,side*6.532,height,0,14.619,thick,depth).rotation.z=-side*slope
    }
    for(let j=-7;j<=7;j++){
      const run=group(art,side*13.541,14.35,1.377*j)
      rod(run,sea,[0,0,0],[-side*2.1,.993,0],.22,.22,4)
      rod(run,0xcce9ee,[0,.11,0],[0,-.382-.857*Math.abs(sin(14*j)),0],.124,.026,5)
    }
    for(const z of [-d,d]){
      const face=group(art,0,0,z)
      patch(face,pine,[[0,20.6,0],[side*w,14.13,0],[0,14.13,0]],
        z*side>0?[0,2,1]:[0,1,2])
      rod(face,honey,[side*13.018,13.85,.587],[0,20.184,.587],.298,.299)
      rod(face,cream,[side*13.111,14.193,.711],[0,20.531,.711],.159,.187)
      for(let j=0;j<9;j++){
        const x=2.456+.902*j,u=x+.796
        const high=q=>19.74-.481*q
        const pts=[[x*side,14.703,.271],[u*side,14.703,.271],
          [x*side,high(x),.271],[u*side,high(u),.271]]
        patch(face,j%4?0xffc271:0xffda82,pts,side>0?[0,1,2,1,3,2]:[0,2,1,1,2,3],'light')
        if(j<7)box(face,sea,side*(x+.402),15.373,.356,.806,.072,.121)
      }
      box(face,oak,side*w*.5,h-.384,.333,w+.121,.638,.67)
    }
    rod(art,bronze,[side*w,10.128,d+.03],[side*w,18.19,d+.03],.107,.102)
    stone(art,cream,side*w,18.251,d+.03,.192,.292,.192)
    const flag=group(art,side*w,17.933,d+.03)
    const xyz=[[0,0,0],[3.116*side,-.067,.047],[2.145*side,-.887,.019],[2.909*side,-1.672,.341],[0,-1.624,0]]
    patch(flag,0xcf371e,xyz,side<0?[0,1,2,0,2,4,4,2,3]:[0,2,1,0,4,2,4,3,2])
    box(flag,cream,side*.346,-.795,.038,.163,1.601,.124)
    {
      const z=d+.876
      rod(art,ink,[x,10.124,z],[x,11.702,z],.429,.494,7)
      rod(art,0xffc771,[x,10.344,z+.08],[x,11.472,z+.08],.389,.426,7,'light')
    }
    light(building,x,12.04,d+.93,6.4,0xffb449,.52)
  }
  box(art,sea,0,4.25,-d,2*w,20.28,.675)
  for(let j=-6;j<=6;j++){
    const x=j*1.641
    box(art,0x254152,x,8.854,-d+.478,1.573,4.752,.397)
    for(const k of [-1,1]){
      box(art,j%4?0xffcb77:0xe69149,x+.342*k,8.854,-d+.71,.608,4.303,.092,0,'light')
      box(art,ink,x,8.854+k*.734,-d+.85,1.444,.112,.151)
    }
    box(art,j%2?oak:pine,x,2.317,-d+.583,1.497,7.934,.451)
    box(art,honey,x,5.747,-d+.737,1.592,.312,.343)
    if(j%2){
      rod(art,honey,[x-.77,-1.287,-d+1],[x+.77,5.676,-d+1],.089)
      rod(art,honey,[x+.77,-1.287,-d+1],[x-.77,5.676,-d+1],.089)
    }
  }
  for(const hz of [4.314,6.329,11.582,12.281])box(art,hz>11?oak:cream,0,hz,-d+.882,2*w,.211,.36)
  for(const k of [-1,1]){
    const x=k*3.714
    hoop(art,cream,x,3.22,-d+1.146,1.018,.266)
    for(let n=0;n<4;n++){
      const q=n*Math.PI/2
      box(art,colours[0],x+cos(q),3.22+sin(q),-d+1.137,.599,.421,.591,.092).rotation.z=q
    }
  }
  // Side planking, light-filled clerestory and signal poles at the ramp.
  for(let k of [-1,1])for(let j=-2;j<2;j++){
    const x=k*w,z=(j+.5)*d/2
    box(art,oak,x,3.38,z,.182,2.883,d*.5)
    for(let n=0;n<5;n++)box(art,wood,x,2.28+n*.547,z,.24,.073,d*.5)
    for(const h of [5.827,9.784,11.262])box(art,wood,x,h,z,.274,.134,d*.5)
    for(let e of [-1,1])rod(art,cream,[x,5.685,z+e*2.41],[x,9.781,z-e*2.41],.095)
  }
  box(art,sea,0,14.367,d,2*w+1.62,1.086,1.212)
  box(art,cream,0,13.789,d,2*w+1.834,.238,1.353)
  emblem(group(art,0,0,d+1.337))
  // The ridge is capped with a little slotted lantern tower.
  box(art,ink,0,20.063,0,4.028,2.441,4.033)
  for(const j of [-1,1]){
    for(let k=-1;k<=1;k++){
      box(art,0xffdf8a,j*1.793,21.593,k, .33,1.916,.917,0,'light')
      box(art,0xffdf8a,k,21.593,j*1.793, .917,1.916,.33,0,'light')
    }
    for(const k of [-1,1])box(art,sea,j*1.784,21.598,1.784*k,.349,2.215,.349)
    box(art,cream,0,21.573+j,0,4.513,.245,4.476)
  }
  rod(art,sea,[0,22.676,0],[0,25.368,0],3.777,.331,4).rotation.y=Math.PI/4
  rod(art,p.snow,[0,23.01,0],[0,25.674,0],3.754,.347,4).rotation.y=Math.PI/4
  rod(art,oak,[0,24.766,0],[0,27.088,0],.141,.096,7)
  stone(art,bronze,0,27.116,0,.292,.363,.292)
  bake(art)
  return building
}
export function boatworks(world,r){
  const sailing=group(world)
  const heat=[ship(sailing,r,0),ship(sailing,r,1)]
  const yard=dock(world,r)
  return (a,t,reduce)=>{
    sailing.visible=a.s>334&&a.s<676
    yard.visible=a.s>390&&a.s<703
    if(sailing.visible)for(const trim of heat)trim(a,t,reduce)
  }
}
