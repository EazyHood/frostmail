// Slower than the unit suite. Exercise the actual 120 Hz model and
// collision map with every route a player can put on the letter board.
// node tools/delivery-check.mjs [reach | mixed] [first letters] [reset]
import {Roam} from '../src/weave.mjs'
import {Valley} from '../src/valley.mjs'
import {random} from '../src/route.mjs'

const book=new Valley(),dt=1/120
const threshold=process.argv[2]||'mixed',prefix=process.argv[3]||''
const reload=process.argv[4]==='reset'
const failures=[],bumps=new Set(),missed=new Map()
let count=0,slow=0,cross=0,pieces=0,hitCount=0
const hits=new Map()
function run(order){
  if(!order.join('').startsWith(prefix))return
  const key=order.join('')
  const rng=random(1+Number(key))
  let a=new Roam(null,true,book),last=6,events=0
  ++count
  for(let id of [...order,6]){
    a.select(id)
    const d=threshold==='mixed'?9.72+rng()*16:Number(threshold)
    const leg=last+'>'+id
    const start=a.clock
    let time=0
    while(a.next<piecesFor(id,order)&&time<70){
      a.step(dt,{tuck:true,post:a.distance<d})
      time+=dt
      for(const e of a.events.splice(0)){
        if(e.kind==='impact'){
          const kind=[leg,e.material,a.jump>.01?'air':'snow'].join(':')
          const group=hits.get(kind)||[]
          group.push([key,+time.toFixed(2),+a.x.toFixed(2),+a.z.toFixed(2),+a.jump.toFixed(1),+a.distance.toFixed(1),+(17*e.force).toFixed(1)])
          hits.set(kind,group)
          ++hitCount
          bumps.add(leg)
          events++
        }
      }
    }
    ++pieces
    if(time>=70){
      const error={order:key,leg,reach:+d.toFixed(2),at:[a.x,a.z].map(v=>+v.toFixed(2)),
        speed:+a.speed.toFixed(3),next:a.path.slice(0,2).map(p=>[p.x,p.z]),events}
      failures.push(error)
      if(!missed.has(leg))console.log(error)
      missed.set(leg,(missed.get(leg)||0)+1)
      return
    }
    if(a.clock-start>slow)slow=a.clock-start
    if(reload&&id!==6)a=new Roam(a.snapshot(),true,book)
    last=id
  }
  if(!a.completed)throw new Error(key)
  if(events)++cross
}
function piecesFor(id,order){return id===6?7:order.indexOf(id)+1}
function all(before,choices){
  if(!choices.length)return run(before)
  for(let id of choices)all([...before,id],choices.filter(n=>n!==id))
}
all([],[0,1,2,3,4,5])
if(process.argv.includes('audit')){
  for(const [kind,rows] of [...hits].sort((a,b)=>b[1].length-a[1].length))
    console.log(kind,rows.length,rows[0].join(' '))
}
console.log({threshold,reload,count,pieces,slow,cross,hitCount,contacts:[...bumps],failures:failures.length,missed})
if(failures.length||!count)process.exitCode=1
