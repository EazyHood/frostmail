// Cartography, collision geometry and wayfinding all use the same east/south
// metre grid. North is negative z. Each address sits clear of its porch.
import {plots,tramEnds,roofline} from './lots.mjs'
import {clamp,lerp,curve,ramp,random,rockCrown} from './route.mjs'

export const PI=Math.PI
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const gap=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
export const angle=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
export const point=(x,z)=>({x,z})
export const move=(a,yaw,d)=>point(a.x+d*Math.sin(yaw),a.z-d*Math.cos(yaw))
export const plantingDepth=.16
export const LIMIT=368
export const radius=(x,z)=>Math.sqrt(x*x+z*z)
export const START={x:0,z:221}
export const axle={yaw:.35,h:12.81,z:4.67}
export const stops=[
  {x:0,z:100,face:1.25,color:0xdf5132,name:['Pine Mill','Molino'],owner:'Lin',
    text:['The blades are free! I’m sending a tailwind across the hill.','¡Las aspas ya giran! Te mando viento a favor desde la loma.'],
    benefit:['Tailwind on the hill','Viento a favor en la loma']},
  {x:-211,z:161,face:2.3,color:0xc35133,name:['Sunrise Bakery','Panadería Alba'],owner:'Timo',
    text:['My sourdough survived in a wool sock. Follow the smoke for a lift.','La masa madre sobrevivió en un calcetín de lana. Sigue el humo para volar.'],
    benefit:['Warm air by the chimneys','Aire caliente en las chimeneas']},
  {x:-255,z:-79,face:1.21,color:0x36868a,name:['The Ice Ferry','El embarcadero'],owner:'Sula',
    text:['Your brother skated home. He left a fast line under the ice for you.','Tu hermano volvió patinando. Te dejó una pista rápida bajo el hielo.'],
    benefit:['Slipstream across the ice','Estela veloz en el lago']},
  {x:-44,z:-260,face:.3,color:0x5b6ead,name:['North Signal','Faro Norte'],owner:'Kavi',
    text:['I can see the line from here! I’ll send a green flare to guide you.','¡Veo la vía desde aquí! Lanzaré una señal verde para guiarte.'],
    benefit:['The beacon lights the pass','El faro alumbra el paso']},
  {x:222,z:-151,face:-.98,color:0xa54e5d,name:['Bell Foundry','Fundición'],owner:'Ora',
    text:['Dad got the old bell to sing. Meet us at the station after the last stop.','Papá hizo sonar la vieja campana. Nos vemos en la estación tras la última entrega.'],
    benefit:['The bells are ringing','Repican las campanas']},
  {x:266,z:87,face:-1.55,color:0xd38824,name:['Cloud Camp','Campamento Nube'],owner:'Ivo',
    text:['Six days stuck in a basket. I kept your seat by the fire. Look for my balloon.','Seis días en una cesta. Guardé tu sitio junto al fuego. Busca mi globo.'],
    benefit:['Balloon updrafts','Corrientes del globo']},
  {x:0,z:239,face:3.13,color:0xc84931,name:['Last Station','Estación Sur'],owner:'Noor',
    text:['I saw your red line from the train. Now I know the way home.','Vi tu hilo rojo desde el tren. Ya sé volver a casa.'],
    benefit:['All aboard','Pasajeros al tren']}
].map((p,i)=>({...p,id:i}))
export const station=6
export const boots=[
 [-99,212],[-295,45],[-137,-170],[66,-221],[300,5],[190,177],[14,-18],[165,-87],[-173,34]
].map(([x,z],id)=>({x,z,id}))
// The lake is a true flat surface with a separate, broken shoreline.
export function lake(x,z){
  const a=(x+48)/115,b=(z+35)/105
  return Math.sqrt(a*a+b*b)+.041*Math.sin(x*.068+z*.024)+.028*Math.cos(z*.105)
}
function knoll(x,z,x0,z0,w,h){
  let u=1-((x-x0)**2+(z-z0)**2)/(w*w)
  return u>0?h*u*u:0
}
export function ground(x,z){
  const water=lake(x,z)
  if(water<.985)return 0
  const r=radius(x,z)
  const rolling=9.2+3.6*Math.sin(.019*x+.013*z)+2.9*Math.cos(.029*z-.007*x)+1.75*Math.sin(.045*x-.039*z)+.55*Math.cos(.073*x+.091*z)
  const dunes=knoll(x,z,16,251,137,24)+knoll(x,z,218,-139,146,20)
    +knoll(x,z,-173,196,130,12)+knoll(x,z,-77,-275,145,38)
    +knoll(x,z,-234,-40,122,-4)+knoll(x,z,110,46,110,20)
  let high=rolling+dunes+11*ramp(r,250,388)+.0064*Math.min(67,Math.max(0,r-346))**2
  if(r>LIMIT){
    // Leave the navigable world and the round trips in old saves intact.
    const outer=ramp(r,LIMIT,422)
    const ridge=14*Math.sin(x*.036+z*.023)+9*Math.sin(z*.056-x*.04)+3.3*Math.sin(x*.178+z*.11)
    const gap=ramp(Math.abs(z-rail(x)),6,43)
    high+=outer*(ridge+2.6)*gap-.53*Math.max(0,r-418)
    high+=ramp(r,400,442)*Math.max(0,15+11*Math.sin(x*.04+z*.053))*gap
  }
  return high*ramp(water,.985,1.53)
}
export function houseSite(q){
  const {x,z,d,big=false,style}=q
  const s=Math.sin(d),c=Math.cos(d)
  const centre=ground(x,z),depth=big?3.45:style>=4?3.55:2.73
  function soil(u,w){
    return ground(x+s*(depth+w)+c*u,z+c*(depth+w)-s*u)
  }
  const front=soil(0,1.36)
  // Raise doors on an uphill face. On a downhill face keep the rear
  // wall seated in the bank and give the street a staircase or cellar.
  const rise=Math.max(0,front-centre,.55*(soil(0,.53)-centre))
  return {y:centre+rise-.2,front,depth,rise,soil}
}
export function incline(x,z,h=1.65){
  return [(ground(x+h,z)-ground(x-h,z))/(2*h),(ground(x,z+h)-ground(x,z-h))/(2*h)]
}
export function crossTrack(a,x,z){
  const dx=a.b.x-a.a.x,dz=a.b.z-a.a.z
  const f=clamp(((x-a.a.x)*dx+(z-a.a.z)*dz)/(dx*dx+dz*dz||1),0,1)
  const dx0=x-lerp(a.a.x,a.b.x,f),dz0=z-lerp(a.a.z,a.b.z,f)
  return Math.sqrt(dx0*dx0+dz0*dz0)
}
export const routes=[]
function line(...ids){
  const points=ids.map(i=>typeof i==='number'?stops[i]:point(...i))
  for(let i=1;i<points.length;i++)routes.push({a:points[i-1],b:points[i]})
}
line(6,0,[-52,23],[-36,-120],3)
line(0,[-101,149],1,[-252,32],2,[-164,-172],3,[103,-210],4,[293,-45],5,[163,182],6)
line(2,[-120,-40],[14,-18],[124,-73],4)
line(0,[90,70],[165,53],5)
line(2,[-127,34],0)
line(1,[-99,212],6)
export function trackDistance(x,z){
  let best=999
  for(const a of routes)best=Math.min(best,crossTrack(a,x,z))
  return best
}
export const vents=[{x:17,z:125,by:0},{x:-206,z:147,by:1},{x:-50,z:-230,by:3},
 {x:255,z:68,by:5},{x:94,z:33,by:-1},{x:-139,z:-122,by:-1}]
export const spurs=[
 {x:.2,z:174,dir:0},{x:-103,z:143,dir:-1.74},{x:176,z:178,dir:.85},
 {x:286,z:-41,dir:Math.PI},{x:-135,z:-35,dir:1.68},{x:-198,z:-159,dir:.78},
 {x:36,z:-230,dir:1.19},{x:14,z:43,dir:0}
]
export function boardAt(x,z,boards=spurs){
  for(const a of boards){
    const u=(x-a.x)*Math.sin(a.dir)-(z-a.z)*Math.cos(a.dir)
    if(u< -9||u>.65)continue
    const lateral=(x-a.x)*Math.cos(a.dir)+(z-a.z)*Math.sin(a.dir)
    if(Math.abs(lateral)<3.8)return {...a,u,lateral}
  }
}
export class Valley{
  constructor(){
    this.cells=new Map()
    this.cabins=[];this.trees=[];this.boulders=[];this.towns=[]
    this.piers=[];this.obstacles=[]
    for(const s of stops){
      const house={x:s.x-Math.sin(s.face)*15,z:s.z-Math.cos(s.face)*15,d:s.face,owner:s.id,style:s.id%4,big:true}
      this.cabins.push(house)
      this.solid(house,6.5,'house',houseSite(house).rise+6.36+4.35*[.75,.582,.891,.71][house.style]+1.64)
      const near=s.id===0?point(15,104):s.id===6?point(20,234):move(s,-s.face+Math.PI+1.32,12.5)
      const mark={...near,id:s.id,d:s.face}
      this.towns.push(mark);this.solid(mark,s.id===0?4.35:3.19,s.id===5?'balloon':'tower',[21.1,15.21,9.32,25.89,25.56,26.4,13.22][s.id])
    }
    const rng=random(42023)
    const clear=(a,h)=>radius(a.x,a.z)<LIMIT-8&&lake(a.x,a.z)>1.12&&
      !stops.some(b=>gap(b,a)<h+11.5)&&!boots.some(b=>gap(b,a)<h+6.1)&&
      !vents.some(b=>gap(b,a)<h+9.1)&&!spurs.some(b=>gap(b,a)<h+12.7)&&
      !this.local(a.x,a.z,h+9).some(o=>gap(o,a)<h+o.r)
    // An elevated railway crosses the south. Wide stone arches are rideable.
    for(let x=-324;x<=324;x+=27){
      const z=rail(x)
      if(radius(x,z)>407)continue
      const pier={x,z}
      this.piers.push(pier);this.solid(pier,2.9,'bridge')
    }
    for(const s of stops){
      let count=0
      for(let j=0;j<100&&count<(s.id===6?7:5);j++){
        const q=move(s,rng()*2*PI,20+rng()*36)
        if(!clear(q,8.6)||trackDistance(q.x,q.z)<13)continue
        this.cabins.push({...q,d:Math.atan2(s.x-q.x,s.z-q.z),owner:s.id,style:j%4,big:false})
        this.solid(q,4.9,'house',roofline[j%4]+houseSite(this.cabins.at(-1)).rise);count++
      }
    }
    for(let i=0;i<480;i++){
      const angle=rng()*2*PI,r=Math.sqrt(rng())*(LIMIT+39)
      const x0=Math.sin(angle)*r,z0=Math.cos(angle)*r
      for(let j=0;j<11;j++){
        const a=point(x0+(rng()-.5)*50,z0+(rng()-.5)*50)
        const scale=.78+rng()*1.15
        if(!clear(a,2.85*scale)||trackDistance(a.x,a.z)<6.5+2.35*scale)continue
        const type=rng()<.107?'rock':'pine'
        if(a.z>81&&a.z<253&&Math.abs(a.x)<10)continue
        const size=type==='rock'?scale:scale*.86
        const turn=6.28*rng()
        // Leave a full braking run-out after the mill on the first jump.
        // Keep consuming the original draw so the other districts and
        // the saved paths through them retain the same forest.
        if(a.z>40&&a.z<=81&&Math.abs(a.x)<5)continue
        this[type==='rock'?'boulders':'trees'].push({...a,size,k:i%3,turn})
        this.solid(a,(type==='rock'?1.32:.42)*size+.94,type,type==='rock'?rockCrown*size-plantingDepth:0)
      }
    }
    // Add the waterside lots after planting. Keep the original stream
    // of random numbers and the old forest beyond these foundations.
    this.plots=plots
    const cleared=new Set()
    for(const lot of plots){
      for(const o of this.local(lot.x,lot.z,13)){
        if((o.kind==='pine'||o.kind==='rock')&&gap(o,lot)<lot.r+o.r+1.55)cleared.add(o.x+','+o.z)
      }
      this.solid(lot,lot.r,'house',lot.height+houseSite(lot).rise)
    }
    const clearTree=t=>!cleared.has(t.x+','+t.z)
    this.trees=this.trees.filter(clearTree)
    this.boulders=this.boulders.filter(clearTree)
    this.obstacles=this.obstacles.filter(clearTree)
    for(const [key,cell] of this.cells)this.cells.set(key,cell.filter(clearTree))
    for(const [x,z,top] of tramEnds){
      const a=this.obstacles.find(k=>k.kind==='pine'&&(k.x-x)**2+(k.z-z)**2<1.25)
      if(a)a.height=top+6.6-ground(a.x,a.z)
    }
    // Round endcaps protect the stem and stern of the ice ferry.
    // They must not affect the sequence used to place the forest.
    const dock=this.towns[2]
    for(let sign of [-1,1]){
      const tip=point(dock.x+sign*2.67*Math.sin(dock.d),dock.z+sign*2.67*Math.cos(dock.d))
      this.solid(tip,2.88,'tower',5.86)
    }
    // Keep riders out of the oven shelves and the beacon's iron rail.
    // Low furniture can be cleared in flight, unlike the chimney.
    for(const [id,depth,u,r,h] of [
      [1,0,0,4.35,5.98],[1,3.98,-1.08,1.86,2.3],[1,3.98,1.08,1.86,2.3],
      [3,0,0,4.08,17.9],[3,4.31,-.71,1.57,1.86],[3,4.31,.71,1.57,1.86]
    ]){
      const {x,z,d}=this.towns[id],s=Math.sin(d),c=Math.cos(d)
      this.solid(point(x+depth*s+u*c,z+depth*c-u*s),r,'tower',h)
    }
    // Plan a route around the swept volume of the mill sails. These
    // points are a pilot's margin only. Manual runs use the rotating
    // blades, and rides on the ground can pass beneath a sail.
    this.sails=[]
    const mill=this.towns[0],sn=Math.sin(axle.yaw),cs=Math.cos(axle.yaw)
    for(let q=-9;q<=9;q+=3)this.sails.push(point(mill.x+axle.z*sn+q*cs,mill.z+axle.z*cs-q*sn))
    this.routeCache=new Map()
  }
  solid(q,r,kind,height=0){
    let id=Math.floor(q.x/24)*100+Math.floor(q.z/24)
    const cell=this.cells.get(id)||[]
    const o={x:q.x,z:q.z,r,kind,height}
    cell.push(o);this.cells.set(id,cell);this.obstacles.push(o)
  }
  local(x,z,r=10){
    const a=[]
    for(let i=Math.floor((x-r)/24);i<=Math.floor((x+r)/24);i++){
      for(let j=Math.floor((z-r)/24);j<=Math.floor((z+r)/24);j++){
        const c=this.cells.get(i*100+j)
        if(c)for(let k of c)a.push(k)
      }
    }
    return a
  }
  clear(x,z,dist=1.6,underBasket=false){
    return radius(x,z)<LIMIT-3&&!this.local(x,z,dist+7).some(b=>!(underBasket&&b.kind==='balloon')&&(x-b.x)**2+(z-b.z)**2<(dist+b.r)**2)
  }
  corridor(x,z,margin){
    if(Math.abs(x-15)<20&&Math.abs(z-104)<20){
      for(let s of this.sails)if((x-s.x)**2+(z-s.z)**2<(2+margin)**2)return false
    }
    return this.clear(x,z,margin)
  }
  visible(a,b,margin=1.7){
    const n=Math.ceil(gap(a,b)/2.1)
    for(let j=1;j<=n;j++){
      if(!this.corridor(lerp(a.x,b.x,j/n),lerp(a.z,b.z,j/n),margin))return false
    }
    return true
  }
  // A* on a lazy six-metre lattice. Smoothing only removes bends when
  // the full sled width plus a safety margin clears the shortcut.
  path(a,b){
    if(this.visible(a,b))return [b]
    const width=131,base=65,inc=6
    const key=(x,z)=>(Math.round(x/inc)+base)*width+Math.round(z/inc)+base
    const coord=k=>point((Math.floor(k/width)-base)*inc,(k%width-base)*inc)
    const allowed=k=>{
      if(!this.routeCache.has(k)){
        const p=coord(k)
        this.routeCache.set(k,this.corridor(p.x,p.z,2.18))
      }
      return this.routeCache.get(k)
    }
    const start=key(a.x,a.z)
    // Our snapped start can be inside a building even though the sled
    // is clear. Measure the first edge from the true runner position,
    // and never route back into an obstacle we just swept alongside.
    const neighbours=this.local(a.x,a.z,17)
    const fromRunner=(p)=>{
      for(const o of neighbours){
        const r=(o.kind==='bridge'?3.98:o.r)+1.18
        if(crossTrack({a,b:p},o.x,o.z)<Math.min(r,gap(o,a)-.014))return false
      }
      return true
    }
    let len=0,terminal=-1
    const heap=[],dist=new Map([[start,0]]),anc=new Map()
    const put=(k,g,f)=>{
      let i=len++
      while(i>0){
        const j=(i-1)>>1
        if(heap[j].f<=f)break
        heap[i]=heap[j];i=j
      }
      heap[i]={k,g,f}
    }
    const pop=()=>{
      const top=heap[0],end=heap[--len]
      let i=0
      while(i*2+1<len){
        let j=i*2+1
        if(j+1<len&&heap[j+1].f<heap[j].f)j++
        if(end.f<=heap[j].f)break
        heap[i]=heap[j];i=j
      }
      if(len)heap[i]=end
      return top
    }
    put(start,0,gap(a,b))
    while(len){
      const {k,g}=pop()
      if(dist.get(k)<g)continue
      const u=k===start?a:coord(k)
      if(gap(u,b)<13&&this.visible(u,b,1.6)){terminal=k;break}
      for(const offset of [width,-width,1,-1,width+1,width-1,1-width,-1-width]){
        const v=k+offset
        if(!allowed(v))continue
        const t=coord(v),cost=g+gap(u,t)
        if(cost>=(dist.get(v)??Infinity))continue
        if(k===start?!fromRunner(t):!this.corridor((u.x+t.x)/2,(u.z+t.z)/2,1.32))continue
        dist.set(v,cost);anc.set(v,k);put(v,cost,cost+gap(t,b)*1.045)
      }
    }
    if(terminal<0)return [b]
    const raw=[b]
    while(terminal!==start){raw.push(coord(terminal));terminal=anc.get(terminal)}
    raw.reverse()
    const out=[]
    for(let k=0;k<raw.length;){
      let end=raw.length-1
      while(end>k&&!this.visible(out.at(-1)||a,raw[end],2.08))end--
      out.push(raw[end]);k=end+1
    }
    return out
  }
}
export function rail(x){return 284-11*Math.sin(x*.019)-.00061*x*x}
export function railY(x){return 58+.006*x}
