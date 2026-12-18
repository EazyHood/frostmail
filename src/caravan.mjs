// The visible hooves and the sound of each contact share the race
// clock. The audio clock only schedules new strikes for playback.
export const herdSize=8
const span=62,speed=2.311
export function gait(n,t){
  const k=.936+.212*(.5+.5*Math.cos(n*17))
  const length=1.513+.16*Math.cos(n*13.641)
  const start=3.83+n*span/herdSize+.454*Math.cos(n*3.72)
  const u=((t*speed+start)%span+span)%span-span*.5
  const d=t*speed/k+n*2.731
  return {k,length,d,u,strike:Math.floor((d/length-.01)*2)}
}
