import {test} from 'node:test'
import {copy} from '../src/ui.mjs'
import {title,prose} from '../src/atlas.mjs'
import assert from 'node:assert/strict'
import {Roam,bag} from '../src/weave.mjs'
import {Valley,stops,gap,angle,START,boots,point} from '../src/valley.mjs'
const dt=1/120,world=new Valley()
function ride(){
  const game=new Roam(null,true,world)
  for(let t=0;t<220*120&&!game.completed;t++)game.step(dt,{tuck:true,post:game.distance<=13})
  assert.equal(game.next,7)
  game.phase='go'
  return game
}
test('Recover the nine letters under the aurora, a real save between every find',()=>{
  let game=ride()
  const frozen=game.clock
  while(!game.gilded){
    let before=game.found.size
    assert.ok(game.destination&&!game.found.has(game.star))
    for(let t=0;t<62*120&&game.found.size===before;t++){
      game.step(dt,{tuck:true,post:!!game.canReach&&t%20===0})
    }
    assert.ok(game.found.size>before,'lost gold '+game.star+' @ '+Math.floor(game.distance)+' m '+[game.x,game.z])
    assert.equal(game.clock,frozen)
    game=new Roam(JSON.parse(JSON.stringify(game.snapshot())),true,world)
    assert.equal(game.completed,true)
  }
  assert.equal(game.goal,null)
  assert.equal(game.star,null)
  assert.equal(game.found.size,9)
  assert.ok(game.skyride)
  assert.ok(!game.takeoff)
  for(let t=0;t<15*120;t++){
    game.step(dt,{tuck:true,post:game.takeoff})
    if(game.events.some(e=>e.kind==='soar'))break
  }
  assert.ok(game.events.some(e=>e.kind==='soar'))
  assert.ok(game.glider)
  const reboot=game.replay()
  assert.equal(reboot.next,0);assert.equal(reboot.gilded,true);assert.equal(reboot.skyride,false)
  reboot.speed=12;reboot.step(dt,{post:true})
  assert.equal(reboot.glider,0)
  assert.equal(reboot.stats.guidedBest,frozen)
})
test('Every gold point is selectable, including after reloading and returning to station',()=>{
  const game=ride()
  for(let p of boots)if(!game.found.has(p.id)){
    game.seek(p.id)
    const copy=new Roam(game.snapshot(),true,world)
    copy.reset()
    assert.equal(copy.star,p.id);assert.equal(copy.destination,p)
    for(let i=0;i<65*120&&!copy.found.has(p.id);i++){
      if(copy.star!==p.id)copy.seek(p.id)
      copy.step(dt,{tuck:true,post:!!copy.canReach&&i%20===0})
    }
    assert.ok(copy.found.has(p.id),p.id+' is out of reach')
  }
})
test('Corrupt coordinates cannot silently coerce into a valid save',()=>{
  let game=ride()
  for(const loc of [['0','-56'],[0,null],{0:10,1:13},[1,1,1],[1.2,4],null]){
    const data=game.snapshot()
    data.legs[0].path[1]=loc
    assert.equal(bag(data).legs.length,0)
    data.loc=loc
    assert.equal(new Roam(data,false,world).next,0)
  }
})

test('the title distinguishes lost letters from lantern stars, waits for the station and keeps Sunwings on a saved ride',()=>{
  const data=ride().snapshot()
  const all=boots.map(b=>b.id)
  for(const lang of ['en','es']){
    const p={lang},c=copy(lang),v=prose(p)
    function front(data,stars=9){
      const {legs,found,stats}=bag(data)
      return title(c,p,{next:legs.length,completed:legs.length===stops.length,found:found.size,stats,stars})
    }
    const some=front({...data,found:[...all.slice(0,-1),1,1,'8',-4,72]})
    assert.ok(some.includes(v.homecoming))
    assert.ok(!some.includes(v.runway))
    const delivered=front({...data,found:all},0)
    assert.ok(delivered.includes(v.sunride)&&delivered.includes(v.runway))
    assert.ok(!delivered.includes(v.homecoming))
    assert.ok(front({...data,found:all,legs:[]}).includes(v.story))
    assert.equal(bag({v:2,found:all}).found.size,0)
  }
})
