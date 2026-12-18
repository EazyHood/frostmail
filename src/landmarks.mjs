import {box,rod,oval,group,bake,palette as p} from './craft.mjs'
import {at} from './scenery.mjs'
import {blades} from './mill.mjs'
import {envelope} from './courier.mjs'

import {overpass} from './crossing.mjs'
import {constellations} from './stars.mjs'
import {observatory} from './observatory.mjs'
import {dirigible} from './airship.mjs'
import {boatworks} from './yachts.mjs'
import {headMill} from './flume.mjs'
import {guild} from './guild.mjs'
import {glacierPass} from './icefall.mjs'
import {highLine} from './highline.mjs'
import {tower} from './bellhouse.mjs'

function windmill(world,r){
  const s=r.letters[0].s+33
  const root=group(world,...at(r,s,-16.8,-.67))
  root.rotation.y=.42
  const sail=blades(root)
  return (a,t,reduce)=>{
    root.visible=s>a.s-18&&s<a.s+229
    if(root.visible)sail.rotation.z=.41+t*(reduce?.048:.31)
  }
}
export function gondola(){
  const car=group()
  box(car,0x782436,0,-3.12,0,3.45,1.04,2.68,.28)
  box(car,p.red,0,-2.98,0,3.64,.93,2.76,.25,'lacquer')
  box(car,p.navy,0,-1.987,0,3.45,1.23,2.62,.246)
  box(car,p.berry,0,-1.35,0,3.74,.298,2.84,.116)
  box(car,p.snow,0,-1.18,0,3.74,.24,2.76,.115)
  for(let sign of [-1,1]){
    for(let i=-1;i<2;i++){
      box(car,0xffca6b,i*1.046,-2.01,sign*1.316,.911,.882,.025,.026,'light')
      box(car,0xffebaa,i*1.046,-1.79,sign*1.334,.875,.107,.043,.025,'light')
    }
    for(let i of [-1,1])box(car,0xffb555,sign*1.721,-1.973,.57*i,.027,.878,.924,.021,'light')
    box(car,p.milk,0,-2.632,sign*1.369,3.29,.127,.036,.012)
    for(let i of [-1,1])oval(car,i===1?p.milk:0xff7b30,sign*1.769,-3.03,i*.71,.09,.16,.14,'light')
    rod(car,p.navy,[0,-.12,0],[sign*.85,-1.25,0],.074)
  }
  envelope(car,0,-3.026,1.38,.911)
  rod(car,p.navy,[-.41,0,0],[.41,0,0],.156,.156)
  return bake(car)
}
function belfry(world,r){
  const s=r.letters.at(-1).s+34.4
  const root=group(world,...at(r,s,-15.8,-.43));root.rotation.y=.32
  const play=tower(root)
  return (a,t,reduce)=>{
    root.visible=s>a.s-36&&s<a.s+271
    if(root.visible)play(a.next===r.letters.length,t,reduce)
  }
}
export function landmarks(world,r){
  const scenes=r.level===0?[windmill(world,r),headMill(world,r),boatworks(world,r)]:r.level===1?[glacierPass(world,r),highLine(world,r,328,1,gondola),highLine(world,r,837,-1,gondola)]:[belfry(world,r),observatory(world,r),constellations(world,r),overpass(world,r),guild(world,r),dirigible(world,r)]
  return (a,t,reduce)=>{for(const scene of scenes)scene(a,t,reduce)}
}
