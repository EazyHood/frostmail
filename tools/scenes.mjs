import {ground,rail,railY} from '../src/valley.mjs'
import {Roam} from '../src/weave.mjs'
import {Outlook} from '../src/outlook.mjs'
import {Ride} from '../src/ride.mjs'
import {Alpine} from '../src/view.mjs'
import {Score} from '../src/sound.mjs'
import {profile} from '../src/profile.mjs'
import {copy,hud} from '../src/ui.mjs'
import {timecode} from '../src/route.mjs'

const q=new URLSearchParams(location.search)
const el=id=>document.getElementById(id)
async function checkSound(){
  const report=el('boot')
  report.innerHTML='<h3>Offline audio</h3>'
  for(let i=0;i<3;i++){
    const duration=17,sr=44100
    const test=new OfflineAudioContext(2,sr*duration,sr)
    const mixer=new Score(profile())
    mixer.create(test)
    mixer.change('ride',i)
    const step=60/([116,126,139][i]*3)
    for(let n=0;n*step<duration-1.55;n++)mixer.playBeat(n,n*step+.02,step)
    const seq=['tick','stamp','post','boost','lift','unfold','villageBell','whistle','finish','land','seal','available','waiting','impact','reset','go','graze','tap']
    let pending=[]
    for(const [j,k] of seq.entries()){
      pending.push(test.suspend(.67+j*.83).then(()=>{
        mixer.hit(k,{chain:6,bullseye:true,flair:.45})
        mixer.tick({phase:'go',speed:27,skid:.84,terrain:'ice',boost:.15})
        return test.resume()
      }))
    }
    const result=await test.startRendering()
    await Promise.all(pending)
    let max=0,energy=0,above=0,diff=0
    const l=result.getChannelData(0),r=result.getChannelData(1)
    for(let n=0;n<l.length;n++){
      for(let y of [r[n],l[n]]){
        max=Math.max(Math.abs(y),max);energy+=y*y;above+=+(Math.abs(y)>=1)
      }
      diff+=Math.abs(r[n]-l[n])
    }
    const db=x=>(20*Math.log10(x)).toFixed(2)
    report.insertAdjacentHTML('beforeend','<p>Level '+i+' · '+db(max)+' dB peak, '+db(Math.sqrt(energy/l.length/2))+' dB RMS, '+above+' clipped, '+db(diff/l.length)+' dB width.</p>')
  }
  report.insertAdjacentHTML('beforeend','<b>Finished</b>')
}
async function run(){
  if(q.has('mix')){await checkSound();return}
  await document.fonts.load('italic 900 74px Parcel')
  const level=Number(q.get('level')||0)
  const rider=new Ride(level,'guided'),c=copy('en')
  const view=new Alpine(el('slope'))
  if(q.has('valley')){
    const a=new Roam(null,true)
    const start=performance.now()
    const lens=new Outlook(view,a)
    const d=Number(q.get('valley'))
    if(q.has('frames')){
      const frames=clampFrames(q.get('frames'))
      if(q.has('lite'))view.renderer.shadowMap.enabled=false
      if(q.has('across'))a.suggest(true)
      for(let i=0;i<Math.min(d*120,18000);i++){
        a.step(1/120,{tuck:true,post:a.distance<14})
        a.events.length=0
      }
      const opt=q.has('reduced')
      const hud=el('ui')
      el('boot').remove()
      const stats=document.createElement('div')
      stats.style.cssText='position:absolute;bottom:5%;left:3%;background:#122e42;color:#fff;padding:.55em;font:700 14px Post;white-space:pre-line'
      hud.appendChild(stats)
      const step=1/120
      const periods=[]
      let warmup=0,previous=0,index=0
      const loop=t=>{
        if(!previous)previous=t-16.67
        const delta=t-previous
        previous=t
        for(let i=0;i<4;i++){
          a.step(step,{tuck:true,post:a.distance<14})
          for(let e of a.events.splice(0))lens.event(e,a,opt)
        }
        lens.draw(a,1/30,opt)
        if(warmup<45)warmup++
        else{
          periods.push(delta)
          index++
          if(index%30===0||index===frames){
            const p=[...periods].sort((u,v)=>u-v)
            const q=percent=>p[Math.floor(percent*p.length)].toFixed(2)
            stats.textContent=[index+' frames · '+(1000*p.length/p.reduce((u,v)=>u+v,0)).toFixed(1)+' fps',
              'ms · p50 '+q(.5)+' · p95 '+q(.95)+' · p99 '+q(.99),
              el('slope').width+'×'+el('slope').height+' · '+view.renderer.info.render.calls+' calls · '+a.terrain+(index===frames?' · Done':'')].join('\n')
          }
        }
        if(index<frames)requestAnimationFrame(loop)
      }
      function clampFrames(str){return Math.max(90,Math.min(Number(str)||540,1500))}
      requestAnimationFrame(loop);return
    }
    let ticks=0
    for(;ticks<Math.min(600,d)*120;ticks++){
      a.step(1/120,{tuck:true,post:a.distance<14})
      for(const e of a.events.splice(0)){
        if(d-ticks/120<1.3)lens.event(e,a,false)
      }
    }
    if(q.has('span')){
      const x=Number(q.get('span')),z=rail(0)+Number(q.get('beyond')||8)
      const y=railY(0)-Number(q.get('drop')||12)
      Object.assign(a,{x,z,y,jump:y-ground(x,z),yaw:Math.PI,glider:1,fold:1,flight:.6,at:42,speed:18})
      a.found=new Set([0,1,2,3,4,5,6,7,8])
    }
    lens.clock=d
    lens.draw(a,.01,false)
    el('boot').remove()
    if(q.has('stats'))el('ui').innerHTML='<div style="position:absolute;top:5%;background:#103a44;padding:5px 9px">Roll '+a.next+' · '+Math.round(performance.now()-start)+' ms · '+view.renderer.info.render.calls+' calls · '+Math.round(view.renderer.info.render.triangles/1000)+'k</div>'
    return
  }
  const dist=Number(q.get('metres')||118)
  view.setup(rider.route);rider.start()
  const dt=1/120
  const main=el('ui')
  let ticks=0
  const events=[]
  while(rider.s<dist&&rider.phase!=='done'&&ticks<24000){
    rider.step(dt,{post:rider.distance<22,tuck:q.has('boost')})
    for(const e of rider.events.splice(0))events.push([ticks,e])
    ticks++

  }
  view.clock=rider.time
  for(const [time,e] of events){
    if(ticks-time<45)view.event(e,rider)
  }
  if(q.has('finish'))view.finishAt=view.clock-Number(q.get('finish'))
  if(q.has('hud')){
    main.innerHTML=hud(c,{guide:false},rider.route)
    el('brief').remove()
    el('chrono').textContent=timecode(rider.time)
    el('speed').textContent=Math.round(rider.speed*3.6)
    el('mail').textContent=rider.next
    el('num').textContent=rider.picked.size
    el('grip').textContent=rider.terrain+' · μ '+rider.mu
    el('toName').textContent=rider.gate?.place[0]||'Finish'
    el('metres').textContent=Math.round((rider.gate?.s||rider.route.length)-rider.s)+' m'
    el('power').style.transform='scaleX('+rider.charge+')'
    el('pin').style.left=(100*rider.s/rider.route.length)+'%'
    el('doneLine').style.transform='scaleX('+(rider.s/rider.route.length)+')'
    document.querySelectorAll('.milestone').forEach((m,i)=>m.classList.toggle('passed',i<rider.next))
  }
  const draw=()=>{view.resize();view.render(rider,.016,0,false)}
  window.addEventListener('resize',draw)
  for(let i=0;i<3;i++)draw()
  if(q.has('camera')){
    const img=new Image()
    img.alt='Frostmail · '+rider.route.title[0]+' · '+rider.s.toFixed(0)+'m'
    img.src=view.photograph(rider,Number(q.get('camera')))
    await img.decode()
    document.body.replaceChildren(img)
    document.body.style.cssText='display:block;margin:0;width:1600px;height:900px;overflow:visible;background:#ffeedd;'
    document.documentElement.style.cssText='display:block;margin:0;width:1600px;height:900px;overflow:visible;'
    img.style.cssText='display:block;width:1600px;height:900px;position:relative;'
  }
  el('boot')?.classList.add('hidden')
  document.title='Route '+level+' · '+rider.s.toFixed(1)+' m'
}
run().catch(e=>el('boot').textContent=e.message)
