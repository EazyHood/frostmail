import {courses} from './circuit.mjs'
import {clamp,lerp} from './route.mjs'
import {ground,wrap} from './valley.mjs'

const key='valleypost.lights.v1',fps=12
const iso=(i,g)=>key+'.'+courses[i].id+'.'+(g?'assist':'solo')
const within=(n,low,high)=>Number.isSafeInteger(n)&&n>=low&&n<=high
const blank=()=>({ms:0,stars:0,air:0,clean:0})
const entry=(c,row)=>{
  if(!row||!within(row.ms,1000,86400000)||!within(row.stars,1,3))return blank()
  return {ms:row.ms,stars:row.stars,air:within(row.air,0,c.air.length)?row.air:0,
    clean:within(row.clean,0,99999)?row.clean:0}
}
const spot=sled=>[sled.x,sled.z,sled.jump,sled.yaw*10,sled.lean,sled.tuck,sled.speed,sled.fold,
  sled.spin,sled.flight,sled.boost,sled.trackPitch,sled.trackRoll,sled.coil].map(n=>Math.round(n*100))
const bounds=[36950,36950,7000,3150,195,110,4010,110,150,101,101,161,161,110]
export function parseGhost(txt,n,g){
  if(typeof txt!=='string'||txt.length>153600)return null
  try{
    const data=JSON.parse(txt)
    if(!data||data.id!==iso(n,g)||!within(data.ms,1000,180000))return null
    const {frames,splits}=data
    if(!Array.isArray(splits)||splits.length!==courses[n].lights||splits.at(-1)!==data.ms)return null
    for(let i=0;i<splits.length;i++)if(!within(splits[i],(splits[i-1]||0)+1,data.ms))return null
    if(!Array.isArray(frames)||Math.abs(frames.length-(data.ms*.001*fps+1))>1.1)return null
    for(let j=0;j<frames.length;j++){
      const f=frames[j]
      if(!Array.isArray(f)||f.length!==bounds.length||f.some((v,k)=>!within(v,-bounds[k],bounds[k])))return null
      if(f[2]<0||f[6]<0||f[7]<0)return null
      if(j&&Math.hypot(f[0]-frames[j-1][0],f[1]-frames[j-1][1])>550)return null
    }
    return data
  }catch{return null}
}

export class Logbook{
  constructor(storage){
    this.storage=storage
    this.saved=!!storage;this.memory=new Map()
    let base
    try{base=JSON.parse(storage?.getItem(key)||'null')}catch{}
    this.entries=courses.map(c=>[0,1].map(g=>entry(c,base?.runs?.[c.number]?.[g])))
    this.colour=within(base?.colour,0,3)&&this.unlocked(base.colour)?base.colour:0
  }
  unlocked(id){
    return id===0||!!this.entries[id-1]?.some(q=>q.stars>0)
  }
  wear(id){
    if(!within(id,0,3)||!this.unlocked(id))return
    this.colour=id;this.save()
  }
  save(){
    try{
      this.storage.setItem(key,JSON.stringify({runs:this.entries,colour:this.colour}))
      this.saved=true
    }catch{this.saved=false}
  }
  get total(){return this.entries.reduce((s,r)=>s+Math.max(r[0].stars,r[1].stars),0)}
  begin(race){
    const n=race.course.number,g=race.guide,key=iso(n,g)
    let best=this.memory.get(key)
    if(!best){
      try{best=parseGhost(this.storage?.getItem(key),n,g)}catch{}
      if(best)this.memory.set(key,best)
    }
    this.frames=[spot(race.sled)]
    this.best=best;this.delta=null;this.improved=false;this.newColour=false
  }
  sample(race){
    const s=race.seconds*fps
    if(race.misses||s>=180*fps)this.frames=null
    if(this.frames&&this.frames.length<=s+1e-7)this.frames.push(spot(race.sled))
    if(this.best&&race.lit)this.delta=(race.splits.at(-1)-this.best.splits[race.lit-1]/1000)
  }
  commit(race){
    if(!race.finished||race.lit!==race.course.lights)return false
    const n=race.course.number,g=race.guide,r=this.entries[n][+g],key=iso(n,g)
    this.newColour=!this.unlocked(n+1)
    const ms=Math.round(1000*race.time)
    this.improved=!r.ms||ms<r.ms
    r.stars=Math.max(r.stars,race.stars)
    r.air=Math.max(r.air,race.high)
    r.clean=Math.max(r.clean,race.clean)
    if(this.improved)r.ms=ms
    this.save()
    if(!this.frames||race.misses||this.best&&ms>=this.best.ms)return false
    const txt=JSON.stringify({id:key,ms,frames:this.frames,splits:race.splits.map(t=>Math.round(t*1000))})
    const best=parseGhost(txt,n,g)
    if(!best)return false
    this.memory.set(key,best)
    try{this.storage.setItem(key,txt)}catch{this.saved=false}
    return true
  }
  opponent(race){
    // The opponent and split clock both advance by two seconds per miss.
    return race.state==='running'?this.follow(race.seconds+race.penalty):null
  }
  follow(t){
    const b=this.best
    if(!b||t<0||t*1000>=b.ms)return null
    const u=t*fps,k=Math.min(b.frames.length-1,Math.floor(u))
    const a=b.frames[k],c=b.frames[k+1]??a
    const get=j=>.01*lerp(a[j],c[j],clamp(u-k,0,1))
    const x=get(0),z=get(1),jump=get(2),yaw=wrap(a[3]*.001+wrap((c[3]-a[3])*.001)*(u-k))
    const vy=(c[2]-a[2])*.01*fps
    return {x,z,y:ground(x,z)+jump,yaw,jump,lean:get(4),tuck:get(5),speed:get(6),fold:get(7),
      spin:get(8),flight:get(9),boost:get(10),trackPitch:get(11),trackRoll:get(12),coil:get(13),
      vy,pressure:get(6),wingBank:0,braking:0,trim:clamp(.052*vy,-.44,.46)}
  }
}