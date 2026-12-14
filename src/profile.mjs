import {COUNT} from './route.mjs'

export const SAVE='valleypost.frostmail.v2'
export function profile(data={},lang='en',reduce=false){
  const q=data&&typeof data==='object'?data:{}
  const num=(k,l,h,v)=>Number.isInteger(q[k])&&q[k]>=l&&q[k]<=h?q[k]:v
  const flag=(k,v=false)=>typeof q[k]==='boolean'?q[k]:v
  const times=name=>Array.from({length:COUNT},(_,i)=>{
    const t=q.times?.[name]?.[i]
    return Number.isFinite(t)&&t>0&&t<1e7?t:null
  })
  return {
    ghost:flag('ghost',true),guide:flag('guide'),quality:num('quality',0,2,0),reduce:flag('reduce',reduce),mute:flag('mute'),
    music:num('music',0,100,63),fx:num('fx',0,100,85),level:num('level',0,COUNT-1,0),
    lang:/^es/i.test(typeof q.lang==='string'?q.lang:lang)?'es':'en',
    times:{standard:times('standard'),guided:times('guided')}
  }
}
export function record(profile,a){
  const i=a.route.level,group=a.mode,slots=profile.times[group]
  if(!slots||a.phase!=='done'||a.next!==a.route.letters.length||!Number.isFinite(a.time)||a.time<=0)throw new Error('Incomplete route')
  const first=!profile.times.guided[i]&&!profile.times.standard[i]
  const prev=slots[i]
  const faster=prev===null||a.time<prev
  if(faster)slots[i]=a.time
  let next=-1
  for(let k=1;k<COUNT;k++){
    const j=(i+k)%COUNT
    if(!profile.times.guided[j]&&!profile.times.standard[j]){next=j;break}
  }
  const all=first&&next<0
  if(!all&&next<0&&i<COUNT-1)next=i+1
  return {faster,prev,next,all}
}
