import {Roam} from '../src/weave.mjs'
import {stops,Valley,angle,gap} from '../src/valley.mjs'
const valley=new Valley()
let failed=0
const from=Number(process.argv[2]??-1),to=Number(process.argv[3]??-1)
for(const a of stops)for(const b of stops){
 if(a===b||from>=0&&from!==a.id||to>=0&&to!==b.id)continue
 const model=new Roam(null,true,valley)
 Object.assign(model,{x:a.x,z:a.z,yaw:angle(a,b),ink:[{x:a.x,z:a.z}]})
 if(b.id===6)model.active=new Set([0,1,2,3,4,5])
 if(b.id===6)model.legs=stops.slice(0,6).map(q=>({id:q.id,path:[],time:0}))
 model.select(b.id)
 let knocks=0,maxJump=0
 for(let i=0;i<120*85;i++){
    model.step(1/120,{tuck:true})
    for(let e of model.events.splice(0)){if(e.kind==='impact')knocks++}
    maxJump=Math.max(maxJump,model.jump)
    if(from>=0&&to>=0&&i%120===0)console.log(i/120,...[model.x,model.z,model.speed,model.yaw,model.jump,model.distance,model.path[0]?.x,model.path[0]?.z].map(v=>v?.toFixed?.(1)))
    if(gap(model,b)<19&&model.jump<7){
      if(from>=0||i/120>gap(a,b)/10+9||knocks>3)console.log('arrival',a.id,b.id,i/120,knocks,maxJump.toFixed(1))
      break
    }
    if(i===120*85-1){console.log('STRANDED',a.id,b.id,knocks,gap(model,b).toFixed(1));failed++}
 }
}
console.log('Failed connections',failed)
process.exitCode=failed?1:0
