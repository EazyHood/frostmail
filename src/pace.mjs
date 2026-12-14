// Local time trial. Store a distance-indexed keyframe every two metres.
// Runs with a rewind have no unambiguous time at a given distance, so only
// clean passes are used as opponents. No replay leaves the device.
import {clamp,lerp} from './route.mjs'
const STEP=2
const LIMIT=300000
const round=Math.round
const name=(n,m)=>'valleypost.ghost.v2.'+n+'.'+m
const tuple=a=>[round(1000*a.time),round(100*a.x),round(100*a.jump),round(100*a.dx),round(100*a.lean),
  round(100*a.tuck),round(100*a.spin),round(100*a.flight),round(100*a.boost),round(100*a.speed)]
const maxima=[LIMIT,1200,600,1600,100,100,100,100,100,3300]
export function parseRun(blob,route,mode){
  if(typeof blob!=='string'||blob.length>185000)return null
  let doc
  try{doc=JSON.parse(blob)}catch{return null}
  if(!doc||doc.seed!==route.seed||doc.mode!==mode||doc.length!==route.length)return null
  const f=doc.f
  if(!Array.isArray(f)||f.length!==Math.ceil(route.length/STEP)+1)return null
  let last=-1
  for(const row of f){
    if(!Array.isArray(row)||row.length!==maxima.length||row.some((n,i)=>!Number.isSafeInteger(n)||Math.abs(n)>maxima[i]))return null
    if(row[0]<=last||row[2]<0||row[9]<0)return null
    last=row[0]
  }
  if(f[0][0]!==0||last<route.length/33*1000||doc.ms!==last)return null
  return doc
}
export class Pace{
  constructor(a,store){
    this.route=a.route
    this.mode=a.mode
    this.store=store
    this.key=name(a.route.level,this.mode)
    this.best=null;this.delta=null
    try{this.best=parseRun(store?.getItem(this.key),a.route,this.mode)}catch{}
    this.record=[tuple(a)]
  }
  sample(a){
    if(!this.record)return
    if(a.faults||a.penalty||this.mode!==a.mode||a.usedGuide&&a.mode!=='guided'){this.record=null;return}
    if(this.record.length*STEP<=a.s||a.phase==='done'){
      this.record.push(tuple(a))
    }
  }
  commit(a){
    if(!this.record||a.faults||a.penalty||a.phase!=='done'||!this.store)return false
    const ms=round(a.time*1000)
    if(this.best&&this.best.ms<=ms)return false
    const value=JSON.stringify({seed:this.route.seed,mode:this.mode,length:this.route.length,ms,f:this.record})
    if(!parseRun(value,this.route,this.mode))return false
    try{this.store.setItem(this.key,value);return true}catch{return false}
  }
  compare(a){
    this.delta=null
    if(!this.best||a.mode!==this.mode||a.usedGuide&&a.mode!=='guided')return null
    const f=this.best.f,ms=a.time*1000
    const idx=Math.min(f.length-2,Math.floor(a.s/STEP))
    const s0=idx*STEP,s1=Math.min(s0+STEP,this.route.length)
    this.delta=(ms-lerp(f[idx][0],f[idx+1][0],clamp((a.s-s0)/(s1-s0),0,1)))*.001
    if(ms>this.best.ms)return null
    let lo=0,hi=f.length-1
    while(hi-lo>1){const j=(lo+hi)>>1;if(f[j][0]<=ms)lo=j;else hi=j}
    const before=f[lo],after=f[hi],mix=clamp((ms-before[0])/(after[0]-before[0]),0,1)
    const get=j=>.01*lerp(before[j],after[j],mix)
    const point=lerp(lo*STEP,Math.min(hi*STEP,this.route.length),mix)
    return {s:point,x:get(1),jump:get(2),dx:get(3),lean:get(4),tuck:get(5),
      spin:get(6),flight:get(7),boost:get(8),speed:get(9),rest:0}
  }
}
