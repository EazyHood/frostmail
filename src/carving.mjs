import {clamp} from './route.mjs'

// Plant the outside runner, roll up on its edge and straighten. A held
// stop still wins. A switchback must load the new runner from scratch.
const ready=.32,over=.89
export function resetCut(a){
  a.plant=0;a.arcSide=0;a.carved=0;a.bite=0;a.edgeReady=false
}
export function edging(a,dt,steer,brake,hold=false){
  a.carved=Math.max(0,a.carved-dt*1.66)
  const turn=Math.abs(steer)>.39?Math.sign(steer):0
  const poor=a.jump>.001||hold||a.speed<7||a.knock>0
  if(poor){
    resetCut(a)
    return
  }
  if(brake){
    a.carved=0
    if(turn&&turn!==a.arcSide){a.plant=0;a.arcSide=turn}
    a.plant=turn?a.plant+dt:Math.max(0,a.plant-dt*2.7)
    a.edgeReady=a.plant>=ready&&a.plant<=over
  }else{
    if(a.edgeReady&&(!turn||turn===a.arcSide)){
      a.carved=1
      a.emit?.('carve',{sign:a.arcSide,surface:a.terrain,speed:a.speed})
    }
    a.edgeReady=false;a.plant=0
  }
  const focus=clamp(a.plant/ready,0,1)*(1-clamp((a.plant-over)/.29,0,1))
  a.bite+=(focus-a.bite)*(1-Math.exp(-dt*(brake?14:9)))
}

// The edge redirects a fraction of the sliding momentum into the exit
// line. It cannot add speed. Cap normal acceleration to avoid snap turns.
export function straighten(speed,side,cut,dt){
  if(cut<=0||speed<1.1)return [speed,side]
  const rate=Math.min(29*dt,Math.abs(side)*(1-Math.exp(-dt*13.7*cut)))
  const next=side-Math.sign(side)*rate
  const saved=Math.max(0,(side-next)*(side+next))*.76
  return [Math.sqrt(speed*speed+saved),next]
}
