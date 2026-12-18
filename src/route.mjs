// A route is measured in metres along the fall line. Lateral positions
// are offsets in the tangent frame, so art and physics share one terrain.
export const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
export const lerp=(a,b,t)=>a+(b-a)*t
export const curve=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export const ramp=(x,a,b)=>curve((x-a)/(b-a))
export function random(seed) {
  return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed)
    t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}
// Physical crown of the baked, snow-capped boulder, in model metres.
// The ice cap drives this height. Check both rock meshes in test/clearance.
export const rockCrown=1.30648637
export const hazardScale=.91
export const SURFACES = {
  pack:{mu:.048,grip:1.0,brake:9.2,slide:3.55},
  ice:{mu:.016,grip:.47,brake:5.8,slide:1.06},
  powder:{mu:.162,grip:.77,brake:10.8,slide:4.4},
  slush:{mu:.095,grip:.86,brake:9.5,slide:3.1}
}
const chapters=[
  {seed:472, length:785, width:9, pace:0, slope:.142, turn:1,
    title:['Juniper Pass','Paso Enebro'], weather:['First light','Amanecer'],
    places:[['Pine Mill','Molino'],['Hill School','Escuela'],['Juniper Lodge','Posada Enebro']],
    note:['The mill is turning again. Your letter was the first one through the pass in six days.',
          'El molino vuelve a girar. Tu carta fue la primera en cruzar el paso en seis días.'],
    gates:[[166,-3.3,3.9],[417,4.5,3.7],[701,-3.6,3.7]],
    ice:[[223,302,-2.6,6.4],[521,600,2.1,7.2]],
    jumps:[[323,1.0,3.5],[588,-2.7,3.5]],
    hazards:[[108,5,'pine'],[231,5,'rock'],[298,-6.6,'pine'],[359,-4,'rock'],[481,-4.4,'pine'],
      [519,6.3,'rock'],[564,-6.7,'pine'],[632,3.8,'pine'],[658,6.1,'rock']],
    medals:[34.2,46,68]},
  {seed:36044,length:1090,width:8.95,pace:1,slope:.158,turn:1.14,
    title:['Glacier Mail','Correo Glaciar'],weather:['Blue hour','Hora azul'],
    places:[['Old Ferry','Antiguo ferry'],['Cable House','Teleférico'],['Signal Point','Estación'],['Lake Hotel','Hotel del Lago']],
    note:['All four windows are lit. There’s a seat on the last cable car for you.',
          'Las cuatro ventanas están encendidas. Te guardamos un sitio en el último teleférico.'],
    gates:[[168,4.8,3.28],[385,-4.7,3.2],[660,4.3,3.2],[1000,-4.5,3.1]],
    ice:[[45,116,1,8.2],[205,332,0,9],[468,573,-2.4,7],[716,856,0,9],[905,966,-4.2,5]],
    jumps:[[257,-2.7,3.1],[488,3.4,3.15],[785,3,3.0],[922,-2,3.2]],
    hazards:[[72,-5,'pine'],[117,-1.7,'rock'],[216,6.1,'rock'],[242,3.5,'pine'],[313,-6.3,'pine'],
      [346,2.1,'rock'],[437,-4.4,'pine'],[462,6.4,'pine'],[528,-4,'rock'],[579,4.9,'rock'],
      [613,-2.2,'pine'],[715,-6,'rock'],[738,2,'pine'],[809,-3,'pine'],[865,4,'rock'],
      [882,-6.4,'pine'],[949,3.1,'pine']],
    medals:[45.5,61,84]},
  {seed:900112,length:1410,width:8.7,pace:2,slope:.165,turn:1.27,
    title:['Northern Bell','Campana Boreal'],weather:['Aurora','Aurora'],
    places:[['East Lookout','Mirador'],['The Bakery','Panadería'],['Bellmakers','Campaneros'],['Winter Inn','Hostal de Invierno'],['North Tower','Torre Norte']],
    note:['The last bell rang at midnight. The road is still buried, but everyone knows they’re coming home.',
          'La última campana sonó a medianoche. El camino sigue nevado, pero todos saben que vuelven a casa.'],
    gates:[[177,-4.8,3.0],[420,4.6,2.95],[690,-4.9,2.85],[967,4.75,2.8],[1310,-4.7,2.8]],
    ice:[[68,158,0,8.5],[245,365,-1,8.0],[481,595,2,7],[612,670,-4.3,4.5],
      [758,876,-.1,9.1],[911,974,4.6,4.55],[1040,1167,.5,8.6],[1212,1285,-.7,8.2]],
    jumps:[[99,-3.9,2.9],[281,2.7,2.7],[533,-2.1,3.4],[798,1.2,3.0],[1107,2.7,2.65],[1215,-2.5,2.85]],
    hazards:[[65,3,'rock'],[135,2.4,'pine'],[217,-2,'pine'],[237,6.1,'rock'],[279,-4.6,'pine'],
      [322,5.5,'rock'],[369,-1.5,'pine'],[457,-5.5,'rock'],[476,3.7,'pine'],[506,-6.2,'rock'],
      [557,4.4,'pine'],[590,-4.7,'rock'],[633,1.2,'pine'],[744,-6.2,'pine'],[763,5.1,'rock'],
      [813,-4,'rock'],[862,3.9,'pine'],[879,-6.2,'pine'],[915,-2.2,'rock'],[1012,5.4,'pine'],
      [1053,-1,'rock'],[1102,-4.6,'pine'],[1149,5.3,'pine'],[1173,-5.9,'rock'],
      [1217,4,'rock'],[1263,1.8,'pine']],
    medals:[56.85,78,105]}
]
// A spatial mask follows the cut of each roof. Use the position of a
// flake for weather and the rider's position for the sound of the room.
export function shelter(level,s,x=0){
  if(level===0)return .77*ramp(s,80,85)*ramp(s,94,89)
  if(level===2)return ramp(s,833,839)*ramp(s,851,845)
  if(level===1){
    const d=s-.167*x
    return ramp(d,510,517)*ramp(d,537,529)
  }
  return 0
}
export function makeRoute(level) {
  const r={...chapters[level],level}
  const S=t=>Math.sin(t)
  r.center=s=>r.turn*(11.5*S(.0103*s+.4*level)+4.2*S(.021*s+.9*level)+1.15*S(.0402*s))
  r.spine=s=>-s*r.slope + 1.25*S(.028*s+.6*level)+.37*S(.070*s+.41)
  r.bank=s=>.045*S(.021*s+level*.8)+.023*S(.061*s+.2)
  if(level===0){
    const s=r.gates[1][0]+30.184
    r.school={s,x:19.472,y:r.spine(s)+2.424}
  }
  if(level===2){
    const s=1206.4,yaw=-.124
    r.apron={s,x:r.center(s)+24.13,y:r.spine(s)+7.42,yaw,
      cos:Math.cos(yaw),sin:Math.sin(yaw)}
  }
  // The porches sit on small level plots cut into the two banks.
  // Lay them out here so the grade and the buildings share a datum.
  r.plots=r.gates.map(([gate,x],i)=>{
    if(!level&&i===1)return r.school
    const tower=(!level&&i===0)||(level===2&&i===4)
    const s=gate+(tower?23.17:27.36),side=Math.sign(x)
    const grade=r.spine(s-3)+r.bank(s-3)*side*12.22
    return {s,x:side*(r.width+6.82),y:grade+1.28,tower}
  })
  r.height=(s,x)=>{
    const b=Math.max(0,Math.abs(x)-r.width+1.1)
    const side=Math.min(b,42)
    const rise=ramp(Math.abs(x),11,25)
    const flank=.016*side*side*(1+.45*S(s*.032+Math.sign(x)*1.9)+.17*S(s*.106+1.1*x))
    // Outside the navigable deck the woods open onto long, frost-worn
    // shoulders. Keep the short bumps below the local sampling interval.
    const bluff=.009*side*side*(1+.61*S(s*.032+Math.sign(x)*1.9)+.16*S(s*.087+.24*x))
    const wall=lerp(flank,bluff,rise)
    const y=r.spine(s)+r.bank(s)*x+.005*x*x+.044*S(.16*s+.6*x)+wall
    if(level===2&&s>1165&&s<1233&&x>11.65){
      // Bench cut for the airfield. Keep the road and both powder
      // shoulders untouched, and keep snow below the sliding doors.
      const pad=r.apron,dx=r.center(s)+x-pad.x,dz=pad.s-s
      const across=dx*pad.cos-dz*pad.sin,along=dx*pad.sin+dz*pad.cos
      const cut=ramp(x,11.65,15.1)*ramp(across,-15,-10.61)*ramp(across,15.91,10.59)
        *ramp(along,-23,-14.1)*ramp(along,34,22)
      const apron=pad.y+.049*Math.sin(across*.91+along*.64)+.084*Math.max(0,along-16)
      return lerp(y,apron,cut)
    }
    if(r.school&&x>11.594&&Math.abs(s-r.school.s)<25){
      // Schoolyard. The landing of the front steps meets the snow.
      const grade=r.school.y-.034+.021*S(x*2+s*.443)
      const offset=s-r.school.s
      const mix=ramp(offset,-24,-11)*ramp(offset,13,6)*ramp(x,11.594,14.571)*ramp(x,34,27.535)
      return lerp(y,grade,mix)
    }
    if(Math.abs(x)>11.61&&Math.abs(x)<25.974){
      for(const lot of r.plots){
        if(lot===r.school||lot.x*x<0||Math.abs(s-lot.s)>=11)continue
        const mix=ramp(Math.abs(s-lot.s),11,5.21)*ramp(Math.abs(x),11.61,13.45)*ramp(Math.abs(x),25.974,20.27)
        return lerp(y,lot.y+.042+.016*S(s*1.62+x*.481),mix)
      }
    }
    // Sailing lane. Leave the full skiable strip (and its derivatives)
    // alone and carry a gentle crossfall into the yachts' runners.
    if(!level&&s>487&&s<690&&x>11.66&&x<46){
      const cut=ramp(s,487,505)*ramp(s,690,666)*ramp(x,11.66,14.74)*ramp(x,46,32)
      const lane=r.spine(s)+.722+.014*(x-15)+.04*S(s*.166+x*.125)
      return lerp(y,lane,cut)
    }
    if(level===0&&x< -11.75&&s>251&&s<304){
      // Cut the wheel pit into the bank above the first frozen reach.
      // The race, the powder shoulder and its derivatives stay unchanged.
      const cut=ramp(-x,11.75,15.1)*ramp(-x,38,28.4)*ramp(s,251,273)*ramp(s,304,290)
      return lerp(y,Math.min(y,r.spine(293)+4.63-.081*(x+22)),cut)
    }
    return y
  }
  r.slopeAt=(s,x)=>(r.height(s-1,x)-r.height(s+1,x))*.5
  r.fields=r.ice.map(([s,end,x,w])=>({s,end,x,w}))
  r.letters=r.gates.map(([s,x,w],id)=>({s,x,w,id,place:r.places[id]}))
  r.rocks=r.hazards.map(([s,x,type],id)=>({s,x,type,id,radius:type==='rock'?1.45:1.16}))
  r.kickers=r.jumps.map(([s,x,w],id)=>({s,x,w,id}))
  r.iceWidth=(s,f)=>f.w*(.23+.77*Math.pow(Math.max(0,Math.sin(Math.PI*(s-f.s)/(f.end-f.s))),.38))
  r.iceCenter=(s,f)=>f.x+.4*S(s*.107)+.22*S(s*.22)
  r.onIce=(s,x)=>r.fields.some(f=>s>=f.s&&s<=f.end&&Math.abs(x-r.iceCenter(s,f))<r.iceWidth(s,f))
  r.surface=(s,x)=>Math.abs(x)>r.width-.55?'powder':r.onIce(s,x)?'ice':'pack'
  r.rise=(s,x,k)=>.66*curve((s-k.s+9)/9)*(1-ramp(Math.abs(x-k.x),k.w-.44,k.w+.1))
  r.takeoff=(s,x)=>{for(const k of r.kickers){if(s>=k.s-9&&s<=k.s&&Math.abs(k.x-x)<=k.w+.1)return r.rise(s,x,k)}return 0}
  // A ribbon of postage marks bends through the negative space in each pass.
  const way=[
    [0,0],
    ...r.letters.flatMap(g=>[[g.s-50,g.x*.89],[g.s,g.x]]),
    ...r.kickers.map(j=>[j.s,j.x]),
    ...r.rocks.map(k=>[k.s,k.x<0?clamp(1.6-k.x*.38,1.8,4):clamp(-1.6-k.x*.38,-4,-1.8)]),
    [r.length,0]
  ].sort((a,b)=>a[0]-b[0])
  r.hint=s=>{
    let i=1
    while(i+1<way.length&&s>way[i][0])i++
    let [a,u]=way[i-1],[b,v]=way[i]
    return lerp(u,v,ramp(s,a,b))
  }
  r.stamps=[]
  for (let s=33;s<r.length-25;s+=16.3){
    if(r.letters.some(g=>Math.abs(g.s-s)<15))continue
    const x=r.hint(s)
    if(r.rocks.some(o=>Math.abs(o.s-s)<10&&Math.abs(o.x-x)<2.4))continue
    const j=r.kickers.find(k=>s-k.s>=0&&s-k.s<25)
    const h=j?1.45*Math.sin((s-j.s)*Math.PI/25)+.62:0
    r.stamps.push({s,x,h,id:r.stamps.length})
  }
  return r
}
export const COUNT=chapters.length
export const badge=(r,time)=>time<=r.medals[0]?3:time<=r.medals[1]?2:1
export function timecode(t) {
  let v=Math.max(0,Math.round(t*100+1e-8))
  return String(Math.floor(v/6000)).padStart(2,'0')+':'+String(Math.floor(v/100)%60).padStart(2,'0')+'.'+String(v%100).padStart(2,'0')
}
