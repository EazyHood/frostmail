// Use a one-pixel readback so a hidden renderer cannot report just CPU
// submission time. Includes GPU synchronisation, NOT browser presentation.
// Never imported by the public entry point.
export function budget(view,advance,paint,label,samples,phone=false){
  const report=document.getElementById('boot')
  report.style.cssText='display:block;top:.5em;left:.5em;right:auto;bottom:auto;background:#102434e3;font:16px Arial;color:white;white-space:pre-wrap;padding:.72em;z-index:100'
  const width=phone?390:1920,height=phone?844:1080
  Object.assign(view.canvas.style,{width:width+'px',height:height+'px'})
  view.resize()
  const renderer=view.renderer,gl=renderer.getContext()
  const pixel=new Uint8Array(4)
  const complete=[],submitted=[],calls=[]
  let lights=0,peak=0
  const long=[]
  const count=Math.max(30,Math.min(180,Number(samples)||80))
  let seed=0
  for(let i=-12;i<count;i++){
    const start=performance.now()
    advance()
    paint()
    const submit=performance.now()
    gl.readPixels(gl.drawingBufferWidth>>1,gl.drawingBufferHeight>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    const end=performance.now()
    if(i<0)continue
    complete.push(end-start)
    submitted.push(submit-start)
    calls.push(view.optic.worldCalls)
    if(end-start>16.667)long.push([i,(end-start).toFixed(1),(submit-start).toFixed(1)])
    peak=Math.max(peak,end-start)
    if(pixel[3])lights++
    seed=(seed+pixel[0]+pixel[1]+pixel[2])%65536
  }
  const summary=a=>{
    a.sort((a,b)=>a-b)
    return [.5,.95,.99].map(p=>a[Math.floor(p*a.length)].toFixed(2)).join(' / ')
  }
  const mode=view.optic.warm?view.optic.samples+'x HDR':'direct'
  report.textContent=[label+' · '+gl.drawingBufferWidth+'×'+gl.drawingBufferHeight+' · '+mode+' · '+count+' frames',
    'Median / p95 / p99 in ms. Excludes presentation.',
    'Submitted '+summary(submitted),
    'Synchronized '+summary(complete)+' · peak '+peak.toFixed(2),
    'Draws '+summary(calls)+' · samples '+lights+' · checksum '+seed,
    'Long/fill/submit '+long.length+' · '+long.slice(0,7).map(l=>l.join('/')).join(' '),
    gl.isContextLost()?'Lost context':'Finished'].join('\n')
}
