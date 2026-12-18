// Each route is an overlay on the original winter valley. Coordinates are
// the centres of the lanterns in metres, not samples of a saved playthrough.
// Gold lights need a hop. The snowplough only clears trees and loose rocks
// near a run. The station, houses, piers and the story save stay untouched.
import {angle,crossTrack,gap,ground,spurs,Valley,wrap} from './valley.mjs'
import {clamp,lerp} from './route.mjs'
const cards=[
  {id:'ferry',number:0,name:['Ferry Lights','Luces del lago'],night:.85,par:25,
   story:['The ice ferry lost its bearings. Leave a circle of lights for Sula.','Sula perdió el rumbo en el lago helado. Enciende un círculo de luces para guiarla.'],
   answer:['From out here your tracks look like a wedding ring. I can see the pier again.','Desde aquí tu huella parece un anillo de boda. Ya veo el muelle.'],from:'Sula',
   dye:['Kingfisher','Martín pescador'],hue:'#159eaa',
   width:8.35,air:[2,6],points:[[-120,7],[-69,16],[-15,12],[25,-16],[31,-62],[0,-105],
     [-53,-114],[-101,-99],[-128,-68],[-125,-22],[-106,7]]},
  {id:'mill',number:1,name:['Mill Drop','Bajada del molino'],night:.57,par:30,
   story:['Lin has flour for the north. Take the mill ramp and light the road to the signal.','Lin lleva harina al norte. Sal por la rampa del molino y alumbra el camino hasta el faro.'],
   answer:['That speck above the sails was you? The north road is open again.','¿Eras tú ese puntito sobre las aspas? Ya se puede viajar al norte.'],from:'Lin',
   dye:['Marigold','Caléndula'],hue:'#f39235',
   width:7.31,air:[6,10],points:[[0,227],[0,184],[0,141],[-2,100],[-3,61],[-18,19],
      [-49,-25],[-99,-68],[-131,-109],[-144,-163],[-106,-197],[-56,-194],[-30,-234]]},
  {id:'arch',number:2,name:['Under the Express','Bajo el expreso'],night:1,par:28,
   story:['The driver can barely see the signal. Thread three arches and relight the railway.','El maquinista apenas ve la señal. Cruza tres arcos y vuelve a iluminar la vía.'],
   answer:['I heard the train answer you. Two short whistles and one long.','Oí al tren responderte. Dos silbidos cortos y uno largo.'],from:'Noor',
   dye:['Cherry blossom','Flor de cerezo'],hue:'#da6298',
   width:7.47,air:[1,6,11],points:[[-188,237],[-142,258],[-104,254],[-83,269],[-67.5,291],[-56,315],[-28,333],
     [17,328],[54,310],[67.5,270],[85,244],[118,236],[136,238],[148.5,267],[133,313]]}
]
export const courses=cards.map(card=>{
  let s=0
  const line=card.points.map(([x,z],i)=>({x,z,i,y:ground(x,z),high:card.air.includes(i)}))
  const paths=[]
  for(let i=0;i<line.length;i++){
    const p=line[i],prev=line[i-1],next=line[i+1]
    const start=prev?angle(prev,p):angle(p,next),end=next?angle(p,next):start
    const yaw=start+.5*wrap(end-start)
    p.dir=yaw;p.out=end;p.bend=wrap(end-start)
    p.nx=Math.sin(yaw);p.nz=-Math.cos(yaw)
    const arch=card.number===2&&[4,9,13].includes(i)
    p.w=arch?6.7:card.number===1&&i===3?6.1:card.width
    if(prev){
      const d=gap(prev,p)
      paths.push({a:prev,b:p,d,yaw:start})
      s+=d
    }
    p.s=s
  }
  return {...card,line,paths,length:s,lights:line.length-1}
})

export function plough(course){
  const book=new Valley()
  const middle=(o,w)=>course.paths.some(path=>crossTrack(path,o.x,o.z)<w)
  const keep=o=>!middle(o,course.width+6)
  book.trees=book.trees.filter(keep)
  book.boulders=book.boulders.filter(keep)
  book.obstacles=book.obstacles.filter(o=>!['pine','rock'].includes(o.kind)||keep(o))
  book.cells.clear()
  const obstacles=book.obstacles
  book.obstacles=[]
  for(const b of obstacles)book.solid(b,b.r,b.kind,b.height)
  book.boards=course.number===1?spurs.slice(0,1):[]
  return book
}

export const nearSide=(p,a)=>(a.x-p.x)*p.nx+(a.z-p.z)*p.nz
export const alongBar=(p,a)=>(p.x-a.x)*p.nz+(a.z-p.z)*p.nx
export function gatePass(p,before,now){
  const from=nearSide(p,before),to=nearSide(p,now)
  if(from>0||to<0||from===to)return null
  // Intersect the swept runner centre with the gate plane. A near miss
  // never turns into a pickup just because the next timestep was inside.
  const u=clamp(from/(from-to),0,1)
  const x=lerp(before.x,now.x,u),z=lerp(before.z,now.z,u)
  const h=Math.max(0,lerp(before.y,now.y,u)-ground(x,z))
  const offset=alongBar(p,{x,z})
  return {x,z,offset,h,clear:Math.abs(offset)<=p.w,high:p.high&&h>=.42}
}

export function assist(course,p,a){
  const d=gap(a,p),q=course.line[p.i+1]
  const ahead=q?clamp(1-d/22,0,1):0
  const x=p.x+ahead*10*Math.sin(p.out),z=p.z-ahead*10*Math.cos(p.out)
  const slip=Math.atan2(a.side,Math.max(a.speed,5))
  const delta=wrap(angle(a,{x,z})-a.yaw)
  const steering=clamp(2.5*delta-1.74*slip-.147*a.turnRate,-1,1)
  const bend=clamp(Math.abs(p.bend),0,1)
  return {steer:a.manualFlight?.198*steering:steering,limit:27.3-bend*6.7*clamp((50-d)/26,0,1)}
}