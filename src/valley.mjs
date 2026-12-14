// Cartography, collision geometry and wayfinding all use the same east/south
// metre grid. North is negative z. Each address sits clear of its porch.
import {clamp,lerp,curve,ramp,random} from './route.mjs'

export const PI=Math.PI
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const gap=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
export const angle=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
export const point=(x,z)=>({x,z})
export const move=(a,yaw,d)=>point(a.x+d*Math.sin(yaw),a.z-d*Math.cos(yaw))
export const LIMIT=368
export const radius=(x,z)=>Math.sqrt(x*x+z*z)
export const START={x:0,z:221}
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
  return (rolling+dunes+11*ramp(r,250,388)+.0064*Math.min(67,Math.max(0,r-346))**2 - .64*Math.max(0,r-418))*ramp(water,.985,1.53)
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
export function boardAt(x,z){
  for(const a of spurs){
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
      this.solid(house,6.5,'house')
      const near=s.id===0?point(15,104):s.id===6?point(20,234):move(s,-s.face+Math.PI+1.32,12.5)
      const mark={...near,id:s.id,d:s.face}
      this.towns.push(mark);this.solid(mark,s.id===0?4.35:3.19,'tower')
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
        this.solid(q,4.9,'house');count++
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
        this[type==='rock'?'boulders':'trees'].push({...a,size,k:i%3,turn:6.28*rng()})
        this.solid(a,(type==='rock'?1.32:.42)*size+.94,type)
      }
    }
    this.routeCache=new Map()
  }
  solid(q,r,kind){
    let id=Math.floor(q.x/24)*100+Math.floor(q.z/24)
    const cell=this.cells.get(id)||[]
    const o={x:q.x,z:q.z,r,kind}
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
  clear(x,z,dist=1.6){
    return radius(x,z)<LIMIT-3&&!this.local(x,z,dist+7).some(b=>(x-b.x)**2+(z-b.z)**2<(dist+b.r)**2)
  }
  visible(a,b,margin=1.7){
    const n=Math.ceil(gap(a,b)/2.1)
    for(let j=1;j<=n;j++){
      if(!this.clear(lerp(a.x,b.x,j/n),lerp(a.z,b.z,j/n),margin))return false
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
        this.routeCache.set(k,this.clear(p.x,p.z,2.18))
      }
      return this.routeCache.get(k)
    }
    const start=key(a.x,a.z)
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
      const u=coord(k)
      if(gap(u,b)<13&&this.visible(u,b,1.6)){terminal=k;break}
      for(const offset of [width,-width,1,-1,width+1,width-1,1-width,-1-width]){
        const v=k+offset
        if(!allowed(v))continue
        const t=coord(v),cost=g+gap(u,t)
        if(cost>=(dist.get(v)??Infinity))continue
        if(!this.clear((u.x+t.x)/2,(u.z+t.z)/2,1.32)&&k!==start)continue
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
