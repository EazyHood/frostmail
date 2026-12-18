import {Turntable} from '../src/turntable.mjs'
import {budget} from './budget.mjs'
import {expose,preset} from '../src/stills.mjs'
import {tailor} from './tailor.mjs'
import {LanternRun} from '../src/lamps.mjs'
import * as night from '../src/nightshift.mjs'
import {Beacons} from '../src/beacons.mjs'
import {approach} from '../src/press.mjs'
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
// Bake the actual lantern HUD into a QA still with its local typefaces.
// This runs only in the standalone proof build, after a real timed run.
async function cockpit(canvas){
  const {width,height}=canvas
  const image=new Image(),xml=new XMLSerializer()
  const graphic=document.createElementNS('http://www.w3.org/2000/svg','svg')
  graphic.setAttribute('width',width)
  graphic.setAttribute('height',height)
  const sheet=document.querySelector('style').cloneNode(true)
  const overlay=document.createElementNS(graphic.namespaceURI,'foreignObject')
  overlay.setAttribute('width',width)
  overlay.setAttribute('height',height)
  const game=document.createElement('div')
  game.id='game'
  game.style.cssText='color:var(--milk);font:500 16px/1.4 Post,system-ui,sans-serif;'
  game.append(sheet,el('ui').cloneNode(true))
  overlay.append(game);graphic.append(overlay)
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml.serializeToString(graphic))
  await image.decode()
  canvas.getContext('2d').drawImage(image,0,0)
}
// A contact sheet uses the live scene, the real chase lens or one of
// the four in-game cameras. The HTML release has no scene selector.
async function plate(world,rider){
  if(!q.has('plate'))return
  const base=world.base||world
  const canvas=document.createElement('canvas')
  const key=q.get('plate').replace(/[^a-z0-9-]/gi,'').slice(0,35)||'photograph'
  if(q.has('lens')){
    const k=preset(Math.max(0,Math.min(3,Number(q.get('lens'))||0)),rider.jump)
    for(const attr of ['roll','orbit','lift','zoom','blur']){
      if(q.has(attr))k[attr]=+q.get(attr)
    }
    expose(world,rider,k,canvas,1920)
  }else{
    if(base.canvas.width!==1920||base.canvas.height!==1080){
      base.renderer.setDrawingBufferSize(1920,1080,1)
      base.camera.aspect=16/9;base.camera.updateProjectionMatrix()
      base.optic.draw(base.scene,base.camera,rider,true,true)
    }
    canvas.width=1920;canvas.height=1080
    canvas.getContext('2d',{alpha:false}).drawImage(base.canvas,0,0)
  }
  if(q.has('hud')&&q.has('lantern')&&!q.has('lens'))await cockpit(canvas)
  const jpg=await new Promise(done=>canvas.toBlob(done,'image/jpeg',.975))
  if(!jpg||jpg.size<23000)throw Error('Empty proof')
  const link=document.createElement('a')
  link.download='Frostmail-proof-'+key+'.jpg'
  link.textContent='Save frame · '+key
  link.href=URL.createObjectURL(jpg)
  link.style.cssText='position:absolute;right:1em;bottom:1em;background:#11273c;color:white;padding:.6em;font:15px Post;z-index:99'
  canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain'
  canvas.setAttribute('aria-label',key)
  el('boot').remove()
  document.body.replaceChildren(canvas,link)
}
async function checkSound(){
  const report=el('boot')
  report.innerHTML='<h3>Offline audio</h3>'
  for(let i=0;i<3;i++){
    const duration=29,sr=44100
    const test=new OfflineAudioContext(2,sr*duration,sr)
    const pref=profile(i===2?{music:100,fx:100}:{})
    const mixer=new Score(pref)
    mixer.create(test)
    mixer.change('ride',i)
    const seq=['tick','stamp','post','boost','lift','unfold',i===1?'foundry':'villageBell','stamp','seal','available','waiting','impact','reset','go','graze','tap','burner']
    let j=0
    const run=new Roam(null,false)
    run.speed=19
    let counts=[0,0,0]
    for(let n=0;n<(duration-1.32)*60;n++){
      const t=n/60
      if(t<3.3){
        for(let sub=0;sub<2;sub++)run.step(1/120,{tuck:true,pump:t<.46||(t>=1.633&&t<=1.94)})
        for(const e of run.events.splice(0)){
          mixer.hit(e.kind,e,t+.003)
          counts[0]+=+(e.kind==='pop')
          counts[1]+=+(e.kind==='land')
          counts[2]+=+(e.kind==='land'&&e.timed)
        }
        mixer.mixAt(run,t)
      }else if(t<18){
        if(t>=3.76+j*.83&&j<seq.length){
          mixer.hit(seq[j++],{chain:6,bullseye:true,flair:.45,school:i===0,duration:.37},t+.003)
        }
        mixer.mixAt({phase:'go',route:{level:i},s:(i===2?1171:i===1?(t<10?328:524):(t<10?558:279))+(t-(i!==2&&t<10?6.8:13.23))*27,x:1,sailing:t-3.1,speed:27,skid:.54+.5*Math.sin(4*t),terrain:i===0?'pack':i===1?'powder':'ice',
          jump:t>6.3&&t<9.84?2:0,fold:t>6.3&&t<9.84?.95:0,hang:.24,vy:-1,lean:Math.sin(t),crosswind:5,boost:.15},t)
      }else{
        if(n===18*60){
          mixer.scene='home';mixer.step=0;mixer.due=t+.07
          for(const evt of ['post','finish',i===2?'answer':'whistle'])mixer.hit(evt,{bullseye:true,toss:true},t+.004)
        }
        mixer.mixAt({phase:t<27.21?'festival':'rest',ending:t-18},t)
      }
    }
    const result=await test.startRendering()
    let max=0,energy=0,above=0,diff=0
    const l=result.getChannelData(0),r=result.getChannelData(1)
    for(let n=0;n<l.length;n++){
      for(let y of [r[n],l[n]]){
        max=Math.max(Math.abs(y),max);energy+=y*y;above+=+(Math.abs(y)>=1)
      }
      diff+=Math.abs(r[n]-l[n])
    }
    const db=x=>(20*Math.log10(x)).toFixed(2)
    report.insertAdjacentHTML('beforeend','<p>Level '+i+' · '+db(max)+' dB peak, '+db(Math.sqrt(energy/l.length/2))+' dB RMS, '+above+' clipped, '+db(diff/l.length)+' dB width. Pop / land / clean '+counts.join('/')+'.</p>')
  }
  report.insertAdjacentHTML('beforeend','<b>Finished</b>')
}
async function run(){
  if(q.has('tailor')){tailor(el('slope'));return}
  if(q.has('mix')){await checkSound();return}
  await document.fonts.load('italic 900 74px Parcel')
  const level=Number(q.get('level')||0)
  const rider=new Ride(level,'guided'),c=copy('en')
  const view=new Alpine(el('slope'))
  if(q.has('direct'))view.optic.enabled=false
  if(q.has('lite'))view.renderer.shadowMap.enabled=false
  if(q.has('cycles')){
    const start=performance.now()
    const report=el('boot')
    const r=view.renderer,gl=r.getContext()
    const pixel=new Uint8Array(4)
    const stats=()=>[r.info.memory.geometries,r.info.memory.textures,r.info.programs.length].join('/')
    view.setup(rider.route)
    const home=()=>{
      view.render(rider,.033,1,false)
      gl.readPixels(5,7,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    }
    home()
    const cycles=Math.min(16,Number(q.get('cycles'))||3)
    const read=['Room cycles. Geo / textures / programs · warm '+stats()]
    for(let n=0;n<cycles;n++){
      const t=performance.now()
      const w=new Turntable(n%2===1)
      w.select(n%5);w.rider.wear(n%4)
      const build=performance.now()-t
      w.paint(view,1/60,false)
      gl.readPixels(5,7,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      const size=stats(),show=performance.now()-t
      w.dispose()
      home()
      read.push(n+' · '+size+' → '+stats()+' · '+[build,show,performance.now()-t-show].map(v=>v.toFixed(0)).join('/')+' ms')
    }
    read.push((gl.isContextLost()?'Lost context':'Finished')+' · '+Math.round(performance.now()-start)+' ms')
    report.textContent=read.join(' | ')
    return
  }
  if(q.has('workshop')){
    const rig=new Turntable(q.has('gold'))
    const reduced=q.has('reduced')
    rig.rider.wear(Number(q.get('dye')||0))
    rig.select(Number(q.get('workshop')))
    if(q.has('turn'))rig.turn=Number(q.get('turn'))*Math.PI/180
    if(q.has('elevation'))rig.tilt=Number(q.get('elevation'))*Math.PI/180
    const ticks=Math.floor(Number(q.get('tick')||0))
    const mask=q.has('inset')?{w:.97,h:.694,x:0,y:.045}:undefined
    for(let i=0;i<ticks;i++)rig.display(1/60,view.aspect,reduced,mask)
    const expose=()=>{
      view.resize()
      view.camera=rig.display(1/60,view.aspect,reduced,mask)
      view.scene=rig.scene
      rig.reflect(view)
      view.optic.draw(rig.scene,view.camera,rig.state,reduced,true)
    }
    if(q.has('synced')){
      rig.spin=true
      return budget(view,()=>{},()=>rig.paint(view,1/60,reduced,mask),'Workshop',q.get('synced'),q.has('phone'))
    }
    if(q.has('plate')){
      expose()
      return plate(view,rig.state)
    }
    el('boot').remove()
    window.addEventListener('resize',expose)
    expose()
    document.title='Workshop · '+rig.part
    return
  }
  if(q.has('synced')){
    const valley=q.has('valley'),air=q.has('cross'),calm=q.has('reduced')
    const a=valley?new Roam(null,true):rider
    let target=valley?Number(q.get('valley')):Number(q.get('metres'))
    if(!valley){view.setup(a.route);a.start()}
    if(valley&&air)a.select(2)
    const lens=valley?new Outlook(view,a):view
    let tick=0
    function step(){
      tick++
      a.step(1/120,{tuck:valley||q.has('boost'),post:a.distance<(valley?14:22)})
      if(valley&&air&&a.next===1&&a.goal!==5)a.select(5)
      for(const e of a.events.splice(0))lens.event(e,a,calm)
    }
    while(tick<19000&&a.phase==='go'&&(valley?tick<target*120:a.s<target)){
      step();lens.clock=tick/120
    }
    budget(view,()=>{for(let j=0;j<4;j++)step()},
      ()=>valley?lens.draw(a,1/30,calm):view.render(a,1/30,0,calm),
      (valley?'Valley ':'Pass '+level+' ')+target,q.get('synced'),q.has('narrow'))
    return
  }
  if(q.has('lantern')){
    const race=new LanternRun(Number(q.get('lantern')),true)
    const a=race.sled,lens=new Outlook(view,a)
    lens.beacons=new Beacons(lens.scene,race)
    const calm=q.has('reduced')
    const prefs=profile({lang:'en',guide:true,reduce:calm,ghost:false})
    let meter
    if(q.has('hud')){
      el('ui').innerHTML=night.hud(c,prefs,race)
      meter=Object.fromEntries([...el('ui').querySelectorAll('[id]')].map(n=>[n.id,n]))
    }
    const until=Math.max(0,Math.round(Number(q.get('t')||0)*120))
    let hold=false,catchAt=0
    const entry=Math.max(0,until-172)
    race.start()
    for(let i=0;i<until;i++){
      if(race.cue==='hold')hold=true
      if(race.cue==='release'||!race.target?.high)hold=false
      if(a.jump>.001&&approach(a,true)>.17&&!catchAt)catchAt=i
      if(!a.jump)catchAt=0
      const steer=q.has('miss')&&i<.9*120?1:0
      race.step(1/120,{tuck:!q.has('slow'),steer,pump:!q.has('flat')&&(hold||!!(catchAt&&i-catchAt>13))})
      if(i===entry)lens.clock=i/120
      for(const e of a.events.splice(0))if(i>=entry){
        lens.event(e,a,calm)
        if(meter)night.message(meter,prefs,race,e)
      }
      if(i>=entry&&((i-entry)%4===3||i===until-1))lens.draw(a,((i-entry)%4+1)/120,calm)
    }
    if(!until)lens.draw(a,0,calm)
    if(meter)night.refresh(meter,c,prefs,race,{delta:null},false)
    if(q.has('plate'))return plate(lens,a)
    document.title=race.course.name[0]+' · '+race.lit+'/'+race.course.lights+' · '+race.state
    el('boot').remove()
    return
  }
  if(q.has('greeting')){
    const t=Number(q.get('greeting'))
    view.setup(rider.route)
    view.clock=t
    view.render(rider,0,1,q.has('reduced'))
    if(q.has('plate'))return plate(view,rider)
    el('boot').remove()
    return
  }
  if(q.has('valley')){
    const a=new Roam(null,true)
    if(q.has('cross'))a.select(2)
    const start=performance.now()
    const lens=new Outlook(view,a)
    const d=Number(q.get('valley'))
    // Free-look photographs use the same yaw and boom limits as dragging.
    if(q.has('look'))lens.cameraYaw=Number(q.get('look'))*Math.PI/180
    if(q.has('tilt'))lens.cameraPitch=Math.max(-.63,Math.min(.71,Number(q.get('tilt'))))
    if(q.has('across'))a.suggest(true)
    if(q.has('frames')){
      const frames=clampFrames(q.get('frames'))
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
      const cpu=[]
      let warmup=0,previous=0,index=0
      const loop=()=>{
        const t=performance.now()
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
          cpu.push(performance.now()-t)
          periods.push(delta)
          index++
          if(index%30===0||index===frames){
            const p=[...periods].sort((u,v)=>u-v)
            const q=percent=>p[Math.floor(percent*p.length)].toFixed(2)
            stats.textContent=[index+' frames · '+(1000*p.length/p.reduce((u,v)=>u+v,0)).toFixed(1)+' fps',
              'ms · p50 '+q(.5)+' · p95 '+q(.95)+' · p99 '+q(.99)+' · worst '+q(.99999),
              'CPU p95 '+[...cpu].sort((u,v)=>u-v)[Math.floor(cpu.length*.95)].toFixed(2)+' ms',
              el('slope').width+'×'+el('slope').height+' · '+view.optic.worldCalls+' calls · '+(view.optic.warm?view.optic.samples+'x HDR':'direct')+' · '+a.terrain+(index===frames?' · Done':'')].join('\n')
          }
        }
        if(index<frames)requestAnimationFrame(loop)
      }
      function clampFrames(str){return Math.max(90,Math.min(Number(str)||540,1500))}
      requestAnimationFrame(loop);return
    }
    const stopAt=Math.round(Math.min(600,d)*120),rolling=q.has('motion')
    const entry=rolling?Math.max(0,stopAt-180):stopAt
    const low=q.has('reduced')
    for(let ticks=0;ticks<stopAt;ticks++){
      const sec=ticks/120
      const pump=q.has('pop')&&((sec>=+q.get('pop')-.46&&sec<+q.get('pop'))||(sec>=+q.get('pop')+.91&&sec<+q.get('pop')+1.23))
      const brake=q.has('brake')&&sec>=+q.get('brake')
      const steer=q.has('turn')&&sec>=+q.get('turn')?(Number(q.get('sign'))||1):0
      a.step(1/120,{tuck:!brake,post:a.distance<(a.goal===5&&q.has('early')?25.85:14),pump,brake,steer})
      if(q.has('cross')&&a.next===1&&a.goal!==5)a.select(5)
      if(ticks===entry)lens.clock=sec
      for(const e of a.events.splice(0)){
        if(ticks>=entry)lens.event(e,a,low)
      }
      if(ticks>=entry&&((ticks+1-entry)%4===0||ticks===stopAt-1)){
        lens.draw(a,((ticks-entry)%4+1)/120,low)
      }
    }
    if(q.has('span')){
      const x=Number(q.get('span')),z=rail(0)+Number(q.get('beyond')||8)
      const y=railY(0)-Number(q.get('drop')||12)
      Object.assign(a,{x,z,y,jump:y-ground(x,z),yaw:Math.PI,glider:1,fold:1,flight:.6,at:42,speed:18})
      a.found=new Set([0,1,2,3,4,5,6,7,8])
    }
    if(!rolling||!stopAt||q.has('span')){
      lens.clock=d
      lens.draw(a,0,low)
    }
    if(q.has('plate'))return plate(lens,a)
    if(q.has('camera')){
      const picture=new Image()
      picture.alt='Frostmail · The Red Line · '+d+'s'
      picture.src=lens.photograph(a,Number(q.get('camera')))
      await picture.decode()
      document.body.replaceChildren(picture)
      document.documentElement.style.cssText='display:block;width:1600px;height:900px;overflow:visible'
      document.body.style.cssText='display:block;width:1600px;height:900px;overflow:visible'
      document.title=picture.alt
      return
    }
    el('boot').remove()
    if(q.has('stats'))el('ui').innerHTML='<div style="position:absolute;top:5%;background:#103a44;padding:5px 9px">Roll '+a.next+' · '+Math.round(performance.now()-start)+' ms · '+view.optic.worldCalls+' calls · '+Math.round((view.optic.worldTriangles||view.renderer.info.render.triangles)/1000)+'k · '+(view.optic.warm?view.optic.samples+'x HDR':'direct')+'</div>'
    return
  }
  const dist=Number(q.get('metres')||118)
  view.setup(rider.route);rider.start()
  const dt=1/120
  const main=el('ui')
  let ticks=0
  const events=[]
  const hop=a=>q.has('hop')&&a.s>a.route.length-24&&a.s<a.route.length-Number(q.get('hop'))
  while(rider.s<dist&&rider.phase!=='done'&&ticks<24000){
    rider.step(dt,{post:rider.distance<22,tuck:q.has('boost'),pump:hop(rider)})
    for(const e of rider.events.splice(0))events.push([ticks,e])
    ticks++

  }
  if(q.has('motion')){
    const run=new Ride(level,'guided')
    run.start()
    const start=Math.max(0,ticks-168)
    view.clock=start/120
    for(let i=0;i<ticks;i++){
      run.step(dt,{post:run.distance<22,tuck:q.has('boost'),pump:hop(run)})
      for(let e of run.events.splice(0))if(i>=start)view.event(e,run)
      if(i>=start&&((i-start)%4===3||i===ticks-1))view.render(run,((i-start)%4+1)/120)
    }
  }
  view.clock=rider.time
  if(!q.has('motion'))for(const [time,e] of events){
    if(ticks-time<45)view.event(e,rider)
  }
  if(q.has('edge'))rider.x=Number(q.get('edge'))
  if(q.has('slide'))rider.dx=Number(q.get('slide'))
  if(q.has('finish')){
    const sec=Math.min(3,Number(q.get('finish')))
    view.finishAt=view.clock
    for(let i=0;i<Math.floor(sec*30);i++)view.render(rider,1/30,0,q.has('still'))
  }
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
  const draw=()=>{view.resize();view.render(rider,.016,0,q.has('still'))}
  window.addEventListener('resize',draw)
  if(!q.has('motion')||!ticks)draw()
  if(q.has('plate'))return plate(view,rider)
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
  el('boot')?.remove()
  document.title='Route '+level+' · '+rider.s.toFixed(1)+' m'
}
run().catch(e=>el('boot').textContent=e.message)
