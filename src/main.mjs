import {workshop} from './workshop.mjs'
import {Glance} from './glance.mjs'
import {darkroom,postcard} from './darkroom.mjs'
import {resetCut} from './carving.mjs'
import {LanternRun} from './lamps.mjs'
import {Playback,RunTape,hz} from './replay.mjs'
import {controls,readout,nextStar} from './screening.mjs'
import {Logbook} from './logbook.mjs'
import {Beacons} from './beacons.mjs'
import * as night from './nightshift.mjs'
import {curtain} from './finale.mjs'
import {cancelPress} from './press.mjs'
import {gauge} from './landing.mjs'
import {Outlook} from './outlook.mjs'
import {Roam,bag,SAVE_WORLD} from './weave.mjs'
import {stops} from './valley.mjs'
import * as atlas from './atlas.mjs'
import {Alpine} from './view.mjs'
import {victoryTime} from './finish.mjs'
import {Pace} from './pace.mjs'
import {Ride,REACH} from './ride.mjs'
import {COUNT,clamp,curve,timecode} from './route.mjs'
import {Score} from './sound.mjs'
import {profile,record,SAVE} from './profile.mjs'
import * as ui from './ui.mjs'

const el=id=>document.getElementById(id)
const screen=el('ui'),dialog=el('dialog'),boot=el('boot'),canvas=el('slope')
const fallback=matchMedia('(prefers-reduced-motion:reduce)').matches
let saved=true,prepared,storage,pace,cameraIndex=0,studio=null,bench=null
let dispatch,landscape,adventure=true,worldData,roamAnnouncement=0,rideSave=0,arrived=false
let relay,tape,film
const lighting=()=>stage==='lamps'||stage==='lit'
const wild=()=>stage==='roam'||stage==='evening'||lighting()
const musicLevel=()=>lighting()?relay.course.number:wild()?Math.min(2,Math.floor(dispatch.next/2)):pref.level
function valSave(){
  if(!dispatch||dispatch.course)return
  worldData=dispatch.snapshot()
  try{storage.setItem(SAVE_WORLD,JSON.stringify(worldData))}catch{saved=false}
}
try{storage=window.localStorage;prepared=JSON.parse(storage.getItem(SAVE))}catch{saved=false}
try{worldData=JSON.parse(storage.getItem(SAVE_WORLD))}catch{}
const pref=profile(prepared,navigator.language,fallback)
const register=new Logbook(storage)
const audio=new Score(pref)
let c=ui.copy(pref.lang)
let stage='home',ride,view,results,modal=[],timer=0,count=0,transition=0,freeze=false,accum=0,prev=0
let lastToast=0,priority=0,meter,firstPaint=true,mustRedraw=true,blockUntil=0
let mailTap=false,gamepadState=[],focusMode=false,tilt=0,lowFrames=0,goodFrames=0
const taps=new Map()
const glance=new Glance()
const flying=new Map(),keys=new Set(),drive=new Set()
const actionKeys=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyA','KeyD','KeyW','KeyS','KeyX','Space','ShiftLeft','ShiftRight'])
const use=s=>ui.local(c,s)
function speak(label){el('announce').textContent=label}
function syncLang(){
  c=ui.copy(pref.lang)
  document.documentElement.lang=pref.lang
  document.documentElement.classList.toggle('reduce',pref.reduce)
  document.title='Frostmail · '+c.studio
}
function save(){
  try{localStorage.setItem(SAVE,JSON.stringify(pref));saved=true}
  catch{saved=false}
}
function clearInput(){
  if(stage==='lamps')tape?.interrupt()
  if(!film)cancelPress(wild()?dispatch:ride)
  const a=wild()?dispatch:ride
  if(!film&&a&&a.plant)resetCut(a)
  if(dispatch)dispatch.intent=null
  if(glance.pointer&&canvas.hasPointerCapture(glance.pointer.id))canvas.releasePointerCapture(glance.pointer.id)
  glance.clear()
  mailTap=false;flying.clear();keys.clear();drive.clear();taps.clear()
  document.querySelectorAll('[data-drive].active').forEach(n=>n.classList.remove('active'))
}
function tabs(){
  return Array.from((dialog.open?dialog:screen).querySelectorAll('button:not([disabled]),input,summary')).filter(el=>el.offsetWidth>0)
}
function aim(name){
  const all=tabs()
  const b=all.find(i=>i.dataset.act===name)||all.find(i=>i.classList.contains('primary'))||all[0]
  if(b)b.focus({preventScroll:true})
}
function mount(){
  syncLang()
  if(wild())landscape.rider.wear(register.colour)
  else view.rider.wear(register.colour)
  if(stage==='home'){
    speak('')
    const {legs,stats,found}=bag(worldData)
    screen.innerHTML=adventure?atlas.title(c,pref,{next:legs.length,stats,found:found.size,completed:legs.length===stops.length,stars:register.total}):atlas.foldback(ui.home(c,pref,ride.route),pref)
  }
  else if(stage==='lamps'){
    screen.innerHTML=night.hud(c,pref,relay)
    meter=Object.fromEntries([...screen.querySelectorAll('[id]')].map(n=>[n.id,n]))
    night.refresh(meter,c,pref,relay,register,gamepadState.length>0)
  }
  else if(film){screen.innerHTML=controls(c,pref,film);readout(screen,film,pref)}
  else if(stage==='lit')screen.innerHTML=night.receipt(c,pref,relay,register)
  else if(stage==='roam'){
    screen.innerHTML=atlas.cockpit(c,pref,dispatch)
    meter=Object.fromEntries([...screen.querySelectorAll('[id]')].map(n=>[n.id,n]))
    atlas.refresh(meter,c,pref,dispatch)
  }
  else if(stage==='evening')screen.innerHTML=atlas.evening(c,pref,dispatch)
  else if(stage==='results')screen.innerHTML=ui.letter(c,pref,ride,results)
  else {
    screen.innerHTML=ui.hud(c,pref,ride.route)
    meter=Object.fromEntries([...screen.querySelectorAll('[id]')].map(n=>[n.id,n]))
    meter.marks=screen.querySelectorAll('.milestone')
    meter.brief.style.opacity=stage==='arming'?1:0
    meter.brief.setAttribute('aria-hidden',stage!=='arming')
    meter.lastMail=-1;meter.lastNum=-1
    priority=0;lastToast=0
  }
  if(focusMode&&['home','results','evening','lit'].includes(stage))aim()
  mustRedraw=true
}
function shutWorkshop(){
  if(!bench)return
  bench.close();bench=null;mustRedraw=true
}
function form(action){
  shutWorkshop()
  if(action==='shed'){
    bench=workshop(dialog,c,pref,view,register,audio,bag(worldData).found.size===9)
    if(!dialog.open)dialog.showModal()
    aim('close')
    return
  }
  if(studio){studio.close();studio=null;mustRedraw=true}
  let title,content
  const wildSheet=action==='lanterns'?night.board(c,pref,register):
    action==='lightHelp'?night.details(c,pref):
    lighting()&&action==='pause'?night.paused(c,pref,relay):
    wild()&&!lighting()?atlas.sheets(action,c,pref,dispatch):null
  if(wildSheet)[title,content]=wildSheet
  else if(action==='camera'){title=c.snapshot;content=postcard(c,film?film.race.sled:wild()?dispatch:ride,view.optic.support&&view.optic.enabled&&view.renderer.shadowMap.enabled)}
  else if(action==='help'){title=c.practice;content=ui.help(c,pref)}
  else if(action==='credits'){title=c.license;content=ui.credits(c)}
  else if(action==='pause'){title=c.paused;content=ui.paused(c,pref,ride.route)}
  else if(action==='settings'){title=c.settings;content=ui.settings(c,pref,saved,!!document.fullscreenElement,!lighting())}
  else return
  dialog.innerHTML=ui.sheet(c,title,content)
  dialog.querySelector('h2').id='dialogTitle'
  if(action==='camera'){
    studio=darkroom(dialog,c,film?film.race.sled:wild()?dispatch:ride,wild()?landscape:view,cameraIndex,n=>cameraIndex=n)
  }
  if(action==='credits')el('licenses').textContent=el('copyright').content.textContent
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  if(focusMode)aim(action==='camera'?'cam'+cameraIndex:action==='pause'?'resume':action==='settings'?'sound':action==='lanterns'?'lamp0':'close')
}
function push(name){
  if(modal.at(-1)===name)return
  clearInput()
  modal.push(name)
  if(stage!=='home'||name==='pause')audio.change('pause',musicLevel())
  form(name)
}
function closeAll(){
  shutWorkshop()
  if(studio){studio.close();studio=null}
  modal.length=0
  if(dialog.open)dialog.close()
  // A native dialog restores its opener. During a ride that can turn
  // the next press of Space into another click on the pause button.
  if(['play','arming','roam','lamps'].includes(stage)&&!film)canvas.focus({preventScroll:true})
  clearInput()
  mustRedraw=true;prev=performance.now()
}
function pop(){
  if(!modal.length)return
  const from=modal.pop()
  if(modal.length)form(modal.at(-1))
  else{
    closeAll()
    if(stage==='play'||stage==='arming'||stage==='roam'||stage==='lamps')audio.change('continue',musicLevel())
    if(focusMode&&(film||['home','evening','lit','results'].includes(stage)))aim(from==='shed'?'shed':film?'plateFilm':undefined)
  }
}
function pause(){
  if(film){
    if(film.playing)unroll('rollFilm')
    return
  }
  if(dialog.open||!['play','arming','roam','lamps'].includes(stage))return
  if(stage==='roam')valSave()
  push('pause')
}
function detail(){
  const quality=pref.quality
  view.resolution=quality===2?.65:quality===1?1:matchMedia('(pointer:coarse)').matches?.84:1
  view.renderer.shadowMap.enabled=quality!==2
  view.optic.enabled=quality===1||quality===0&&!matchMedia('(pointer:coarse)').matches
  view.resize()
  lowFrames=goodFrames=0;mustRedraw=true
}
function choose(n,where='home'){
  if(!view)return
  closeAll()
  if(wild()){valSave();dispatch=null;landscape=null;relay=null;tape=null;film=null}
  stage=where;timer=0;count=0;accum=0;transition=0
  pref.level=((n%COUNT)+COUNT)%COUNT
  ride=new Ride(pref.level,pref.guide?'guided':'standard')
  ride.usedGuide=pref.guide
  pace=new Pace(ride,storage)
  view.setup(ride.route)
  audio.change(stage==='home'?'home':'ride',pref.level)
  mount();save()
  if(stage==='arming'){
    speak(c.ready+' · '+use(ride.route.title))
    document.activeElement?.blur()
    countdown(0)
  }
  prev=performance.now()
}
function explore(fresh=false){
  closeAll()
  const book=dispatch?.world
  dispatch=fresh&&dispatch?dispatch.replay():new Roam(worldData,pref.guide,book)
  if(!landscape)landscape=new Outlook(view,dispatch)
  else {landscape.used=false;landscape.clock=0;landscape.fx.cue({kind:'return'},dispatch,0,pref.reduce)}
  landscape.resetLens?.()
  stage='roam';timer=0;accum=0;rideSave=0;arrived=false;roamAnnouncement=0
  mount();valSave();detail()
  audio.change('ride',musicLevel());audio.hit('go')
  document.activeElement?.blur();prev=performance.now()
}
function race(which){
  closeAll()
  const reuse=!!(lighting()&&relay.course.number===which&&landscape)
  relay=new LanternRun(which,pref.guide,reuse?dispatch.world:null)
  dispatch=relay.sled
  if(reuse){
    landscape.beacons.run=relay
    landscape.clock=0;landscape.event({kind:'return'},dispatch,pref.reduce)
  }else{
    landscape=new Outlook(view,dispatch)
    landscape.beacons=new Beacons(landscape.scene,relay)
  }
  tape=new RunTape(relay)
  register.begin(relay)
  stage='lamps';timer=0;accum=0;count=0;transition=0
  mount();detail()
  audio.change('ride',musicLevel())
  document.activeElement?.blur()
  speak(use(relay.course.name)+' · '+use(relay.course.story))
  updateLights(0)
  prev=performance.now()
}
function signalLight(e){
  const r=relay,a=r.sled
  landscape.event(e,a,pref.reduce)
  const line=night.message(meter,pref,r,e)
  if(line)speak(line)
  if(e.kind==='light'){
    audio.hit('stamp',{chain:e.i})
    if(e.high)audio.hit('villageBell')
  }else if(e.kind==='glory'){
    register.commit(r);clearInput()
    if(r.course.id==='arch')audio.hit('answer')
    audio.hit('finish');audio.change('finish',musicLevel())
  }else if(e.kind==='land')audio.hit('land',{...e,flair:a.fold})
  else if(e.kind==='jump'){audio.hit('lift');if(a.glider)audio.hit('unfold')}
  else if(e.kind==='return')audio.hit('reset')
  else if(e.kind==='miss'&&e.reason!=='hit')audio.hit('impact',{force:.46})
  else if(['impact','pop','go','carve'].includes(e.kind))audio.hit(e.kind,e)
}
function updateLights(dt){
  const r=relay
  timer+=dt
  if(r.state==='ready'){
    const n=Math.max(0,3-Math.floor(timer/.8))
    if(count!==n||!meter.count.textContent){
      count=n
      meter.count.textContent=n?String(n):c.go
      if(n)audio.hit('tick')
      flash(meter.count,'pop')
    }
    if(n>0)return
    tape.offset=landscape.clock
    r.start();timer=0;accum=0
  }
  const u=input()
  accum+=dt
  while(accum>=1/120){
    const sample=!r.finished
    tape.sample(u)
    r.step(1/120,u)
    if(sample)register.sample(r)
    accum-=1/120
    for(const e of r.sled.events.splice(0))signalLight(e)
    tape.after(r)
    if(r.state==='done'){
      stage='lit';clearInput();mount();break
    }
  }
}
function updateRoam(dt){
  const a=dispatch
  timer+=dt
  const u=input()
  if(u.brake)a.power=false
  const v=atlas.prose(pref)
  const notice=(t,x='',d)=>{atlas.bulletin(meter,t,x,a,d);speak(t+' '+x)}
  accum+=dt
  while(accum>=1/120){
    u.post=mailTap;mailTap=false
    a.step(1/120,u)
    accum-=1/120
    for(const e of a.events.splice(0)){
      landscape.event(e,a,pref.reduce)
      if(e.kind==='deliver'){
        valSave()
        const addr=stops[e.place]
        notice((e.air?v.air:e.perfect?v.perfect:v.done)+' · '+addr.owner,use(addr.benefit),3.25)
        audio.hit('post',{bullseye:e.perfect||e.air,toss:true})
        if(e.place===4)audio.hit('foundry')
        if(e.place===5)audio.hit('burner')
        if(audio.level!==musicLevel())audio.change('ride',musicLevel())
        valSave();roamAnnouncement=a.at+4.1
      }else if(e.kind==='rosette'){
        notice(v.badge,v.pilot,3.4);audio.hit('stamp',{chain:7});audio.hit('villageBell');valSave();roamAnnouncement=a.at+3.6
      }else if(e.kind==='finish'){
        audio.hit('finish');audio.hit('whistle');audio.change('home',2)
        valSave()
      }else if(e.kind==='find'){
        if(e.crown){notice(v.crown,a.completed?v.ready:v.treasure,5);audio.hit('finish');roamAnnouncement=a.at+5}
        else {
          notice(v.found+' · '+a.found.size+'/9',a.found.size%3===0?v.book:v.finds,2.68)
          audio.hit('stamp',{chain:a.found.size});roamAnnouncement=a.at+2.9
        }
        valSave()
      }else if(['jump','vent','knot','soar'].includes(e.kind)){
        if(e.kind==='knot'||roamAnnouncement<a.at)notice(e.kind==='knot'?v.knot:a.glider?(a.gilded?v.crown:v.loop):v.kick,e.kind==='knot'?v.gliding:'',1.65)
        audio.hit('lift');if(a.glider)audio.hit('unfold')
      }else if(e.kind==='pop'||e.kind==='carve'){
        audio.hit(e.kind,e)
      }else if(e.kind==='land'){
        audio.hit('land',{...e,flair:a.fold})
        if(e.wing&&roamAnnouncement<a.at&&e.metres>26&&a.offering===null)notice(Math.round(e.metres)+' m',v.land,1.38)
      }else if(e.kind==='impact'){
        audio.hit('impact',e)
        if(roamAnnouncement<a.at&&a.speed<4&&!a.guide)notice(v.bump,'',1.22)
      }else if(e.kind==='edge'){notice(v.edge);audio.hit('reset')}
      else if(e.kind==='return'){notice(v.returned);audio.hit('reset');valSave()}
      else if(e.kind==='closer')notice(a.skyride?v.crown:a.completed?v.found:v.miss,a.skyride?v.ready:a.completed?Math.round(a.distance)+' m':'',1.41)
    }
  }
  if(a.at-rideSave>=1.35){rideSave=a.at;valSave()}
  const near=a.offering!==null
  if(!near&&a.next===1&&!a.coached&&!a.airmail&&!a.stats.rosette&&a.at>roamAnnouncement+.56&&a.distance>86&&a.moving){
    a.coached=true;notice(v.weaveTitle,v.lesson,3.2)
    roamAnnouncement=a.at+3.4
  }
  if(near&&!arrived){audio.hit('available');speak(v.now+' · '+use(stops[a.offering].name))}
  if(near&&meter.news.firstElementChild.textContent===v.miss)meter.news.classList.remove('appear')
  arrived=near
  if(a.phase==='festival'&&a.ending>=(pref.reduce?3.1:curtain)){stage='evening';dispatch.phase='rest';clearInput();valSave();mount()}
}
// The real finish card stays alive while the camera follows a second
// rider. Only the world mesh and the renderer are shared with the run.
function seekFilm(tick){
  const f=film
  f.playing=false;mustRedraw=true
  audio.change('pause',musicLevel())
  landscape.clock=f.tape.offset
  landscape.event({kind:'return'},f.race.sled,pref.reduce)
  f.seek(tick,(e,at,a)=>{
    if(e.kind==='light')landscape.beacons.light(e,f.tape.offset+at)
    if(e.kind==='return')landscape.beacons.light(e,f.tape.offset+at)
  })
  landscape.clock=f.tape.offset+f.time
  readout(screen,f,pref)
}
function unroll(name){
  const f=film
  if(name==='watch'&&!f&&stage==='lit'&&tape?.done){
    film=new Playback(tape)
    film.endClock=landscape.clock
    film.endCamera=cameraIndex
    landscape.beacons.run=film.race
    landscape.opponent=null
    landscape.clock=tape.offset
    landscape.event({kind:'return'},film.race.sled,pref.reduce)
    audio.change('ride',musicLevel())
    prev=performance.now();mount()
    if(focusMode)aim('rollFilm')
    return true
  }
  if(!f||dialog.open)return false
  if(name==='dismissFilm'){
    landscape.beacons.run=relay
    landscape.clock=f.endClock
    cameraIndex=f.endCamera
    landscape.replayLens=0
    landscape.event({kind:'return'},dispatch,pref.reduce)
    film=null;prev=performance.now();audio.change('finish',musicLevel());mount()
    if(focusMode)aim('watch')
    return true
  }
  if(name==='rollFilm'){
    if(f.frame===f.total)seekFilm(0)
    f.playing=!f.playing
    prev=performance.now()
    audio.change(f.playing?'continue':'pause',musicLevel())
  }else if(name==='speedFilm'){
    f.speed=f.speed===2?.25:f.speed*2
  }else if(name==='jumpFilm'){
    seekFilm(nextStar(f))
  }else if(name==='viewFilm'){
    f.view=(f.view+1)%4
    landscape.replayLens=f.view
    mustRedraw=true
  }else if(name==='plateFilm'){
    f.playing=false;readout(screen,f,pref)
    cameraIndex=f.view
    push('camera');return true
  }else return false
  readout(screen,f,pref)
  return true
}
function screenFilm(dt,delta){
  const f=film
  if(dialog.open||!f.playing&&!mustRedraw)return
  if(f.playing)adaptive(delta)
  const was=f.playing
  const elapsed=f.update(dt,(e,at,a)=>{
    landscape.clock=f.tape.offset+at
    landscape.event(e,a,pref.reduce)
    if(e.kind==='glory'&&a.course.id==='arch')audio.hit('answer')
    if(e.kind==='light')audio.hit(e.high?'villageBell':'stamp',{chain:e.i})
    if(e.kind==='land'||e.kind==='carve'||e.kind==='pop')audio.hit(e.kind,e)
  })
  if(was&&!f.playing)audio.change('pause',musicLevel())
  const a=f.race.sled
  if(f.playing)audio.tick(a)
  landscape.clock=f.tape.offset+f.time-elapsed
  landscape.draw(a,elapsed,pref.reduce,!f.playing)
  readout(screen,f,pref);mustRedraw=false
}

function act(name){
  if(!view||!name)return
  if(bench&&name!=='close'){bench.act(name);return}
  if(name==='shed'&&stage==='home'){push(name);return}
  if(unroll(name))return
  if(name==='lanterns'||name==='lightHelp'){push(name);return}
  if(name==='lightMap'){adventure=true;choose(pref.level);push('lanterns');return}
  if(/^lamp[0-2]$/.test(name)){race(Number(name.at(-1)));return}
  if(name==='backLight'&&stage==='lamps'){
    tape.interrupt(true);relay.fail('reset');closeAll();audio.change('continue',musicLevel());return
  }
  if(/^wear[0-3]$/.test(name)){
    const id=Number(name.at(-1))
    register.wear(id);mount()
    if(dialog.open)form(modal.at(-1))
    if(focusMode)aim(name)
    if(register.colour===id)audio.hit('stamp',{chain:id+1})
    return
  }
  if(name==='explore'&&stage==='home'){explore();return}
  if(name==='trials'||name==='valleyFront'){
    adventure=name==='valleyFront'
    choose(pref.level)
    if(focusMode)aim(adventure?'explore':'ride')
    return
  }
  if(wild()){
    if(name==='fresh'){explore(true);return}
    if(name==='skipScene'&&dispatch.phase==='festival'){dispatch.ending=curtain;return}
    if(name==='keep'){
      stage='roam';dispatch.phase='go';dispatch.power=false;dispatch.ending=0;dispatch.wave=0;dispatch.wiggle=0
      clearInput();mount();audio.change('ride',musicLevel());return
    }
    if(name==='cruise'){dispatch.power=!dispatch.power;return}
    if(name==='resetHere'){dispatch.reset();closeAll();audio.change('continue',musicLevel());return}
    if(['guidebook','atlas','album','restartRound'].includes(name)){push(name);return}
    if(name==='airmail'&&dispatch.next<6){
      dispatch.suggest(!dispatch.airmail)
      valSave();form('atlas')
      dialog.querySelector('[data-act="airmail"]')?.focus({preventScroll:true})
      return
    }
    if(name.startsWith('seek')&&dispatch.completed){
      const id=Number(name.slice(4))
      if(dispatch.seek(id)){
        closeAll();valSave();audio.change('continue',musicLevel())
        atlas.bulletin(meter,atlas.prose(pref).found+' '+(id+1),atlas.prose(pref).close,dispatch,1.51)
      }
      return
    }
    if(name.startsWith('pick')){
      const id=Number(name.slice(4))
      if(dispatch.available(id)){
        dispatch.airmail=false;dispatch.revision++;dispatch.select(id);closeAll();valSave();audio.change('continue',musicLevel())
        atlas.bulletin(meter,use(stops[id].name),atlas.prose(pref).close,dispatch,1.6)
        speak(use(stops[id].name))
      }
      return
    }
    if(name==='postNow'){if(stage==='roam'&&!dialog.open)mailTap=true;return}
  }
  if(name==='postNow'){
    if(stage==='play'&&!dialog.open&&!ride.prepared)mailTap=true
    return
  }
  if(name==='pause'){pause();return}
  if(['help','credits','settings'].includes(name)){push(name);return}
  if(name==='camera'&&modal.at(-1)==='pause'){push('camera');return}
  if(modal.at(-1)==='camera'){
    if(/^cam[0-3]$/.test(name)){studio.select(Number(name.at(-1)));if(focusMode)aim(name);return}
    if(name==='zero'){studio.reset();return}
    if(name==='print'){studio.download();return}
  }
  if(name==='resume'||name==='close'){pop();return}
  if(name==='home'){choose(pref.level);return}
  if(name==='retry'||name==='ride'){choose(pref.level,'arming');return}
  if(name==='advance'&&results.next>=0){choose(results.next,'arming');return}
  if(name==='prev'||name==='next'){
    if(stage==='home'&&adventure){act('trials');return}
    choose(pref.level+(name==='prev'?-1:1));speak(use(ride.route.title))
    if(focusMode)aim(name)
    return
  }
  if(name==='lang')pref.lang=pref.lang==='es'?'en':'es'
  else if(name==='sound')pref.mute=!pref.mute
  else if(name==='guide'){
    if(lighting())return
    pref.guide=!pref.guide
    if(wild()){
      dispatch.guide=pref.guide
      if(pref.guide)dispatch.select(dispatch.goal)
    }
    if(stage==='play'||stage==='arming'){
      ride.mode=pref.guide?'guided':'standard'
      ride.usedGuide||=pref.guide
    }
  }
  else if(name==='ghost')pref.ghost=!pref.ghost
  else if(name==='reduce'){pref.reduce=!pref.reduce;view.jolt=0}
  else if(name==='fullscreen'){
    const request=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
    request?.catch(()=>{})
    return
  }else if(/^quality[012]$/.test(name)){pref.quality=Number(name.at(-1));detail()}
  else return
  save();audio.adjust();mount()
  if(dialog.open)form(modal.at(-1))
  if(focusMode)aim(name)
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]')
  if(!b||b.disabled)return
  audio.enable();act(b.dataset.act)
  if(!['retry','ride','advance','postNow'].includes(b.dataset.act))audio.hit('tap')
})
screen.addEventListener('input',e=>{
  if(film&&e.target.id==='shuttle')seekFilm(Number(e.target.value))
})
dialog.addEventListener('cancel',e=>{e.preventDefault();pop()})
dialog.addEventListener('input',e=>{
 const k=e.target.dataset.change
 if(['music','fx'].includes(k)){
    pref[k]=clamp(Number(e.target.value),0,100)
    e.target.nextElementSibling.value=pref[k]
    save();audio.adjust()
 }
})
dialog.addEventListener('change',()=>audio.hit('stamp',{chain:1}))
document.addEventListener('fullscreenchange',()=>{if(modal.at(-1)==='settings')form('settings')})
document.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch')document.body.classList.add('touch')
  focusMode=false;audio.enable()
  const pad=e.target.closest('button[data-drive]')
  if(dialog.open)return
  if(!pad){
    if(stage==='roam'&&dispatch.phase==='go'&&e.button===0&&e.target.closest('#game')&&
       !e.target.closest('button,a,input,summary')&&glance.down(e.pointerId,e.clientX,e.clientY,innerWidth,innerHeight)){
      e.preventDefault()
      canvas.setPointerCapture(e.pointerId)
    }
    return
  }
  e.preventDefault();pad.setPointerCapture(e.pointerId)
  flying.set(e.pointerId,pad);pad.classList.add('active')
  const token=pad.dataset.drive
  taps.set(token,performance.now()+(['brake','boost'].includes(token)?166:96))
  if(token==='right')taps.delete('left')
  if(token==='left')taps.delete('right')
})
document.addEventListener('pointermove',e=>glance.move(e.pointerId,e.clientX,e.clientY))
function release(e){
  glance.up(e.pointerId)
  const button=flying.get(e.pointerId)
  if(button&&e.type!=='pointerup'&&button.dataset.drive==='pump'){
    if(stage==='lamps')tape?.cancelJump()
    taps.delete('pump');cancelPress(wild()?dispatch:ride)
  }
  if(button){flying.delete(e.pointerId);if(![...flying.values()].includes(button))button.classList.remove('active')}
}
for(const kind of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(kind,release)
document.addEventListener('contextmenu',e=>{if(e.target.closest('#game')&&e.target.id!=='printCopy')e.preventDefault()})
function stepFocus(delta){
  const group=tabs()
  if(!group.length)return
  const cur=group.indexOf(document.activeElement)
  const j=cur===-1?0:(cur+delta+group.length)%group.length
  group[j].focus({preventScroll:false})
}
window.addEventListener('keydown',e=>{
  if(!view||e.metaKey||e.ctrlKey||e.altKey)return
  const k=e.code,enter=k==='Enter'||k==='NumpadEnter'
  if(!e.repeat)audio.enable()
  if(k==='Tab')focusMode=true
  if(dialog.open){
    if(bench){bench.key(e);return}
    if(modal.at(-1)==='camera'&&!e.target.matches?.('input')&&(k==='ArrowLeft'||k==='ArrowRight')){
      e.preventDefault()
      if(!e.repeat){focusMode=true;act('cam'+(cameraIndex+(k==='ArrowLeft'?3:1))%4)}
    }
    if(k==='KeyQ'&&modal.at(-1)==='atlas'&&!e.repeat){e.preventDefault();pop()}
    if(k==='KeyP'&&modal.at(-1)==='pause'&&!e.repeat){e.preventDefault();pop()}
    return
  }
  if(film){
    if(k==='Escape'||k==='KeyP'||k==='KeyC'||k==='KeyF'||k==='KeyJ'||k==='KeyV'||k==='Space'&&!(e.target instanceof HTMLButtonElement)){
      e.preventDefault()
      if(!e.repeat)unroll(k==='Escape'?'dismissFilm':k==='KeyC'?'viewFilm':k==='KeyF'?'plateFilm':k==='KeyJ'?'jumpFilm':k==='KeyV'?'speedFilm':'rollFilm')
    }else if((k==='ArrowLeft'||k==='ArrowRight')&&e.target.id!=='shuttle'){
      e.preventDefault();seekFilm(film.frame+(k==='ArrowLeft'?-hz:hz))
    }
    return
  }
  if(k==='Escape'||k==='KeyP'){if(!e.repeat)pause();e.preventDefault();return}
  if(k==='KeyM'&&!e.repeat){e.preventDefault();act('sound');return}
  if((enter||k==='Space')&&focusMode&&e.target instanceof HTMLButtonElement&&e.target.dataset.act)return
  if(stage==='roam'){
    if(k==='KeyV'&&dispatch.phase==='go'){keys.add(k);e.preventDefault();return}
    if(dispatch.phase==='festival'&&enter){e.preventDefault();act('skipScene');return}
    if((k==='KeyQ'||k==='KeyC'||k==='KeyH')&&!e.repeat){
      e.preventDefault();act(k==='KeyC'?'cruise':k==='KeyQ'?'atlas':'guidebook');return
    }
    if(k==='KeyE'||enter){e.preventDefault();if(!e.repeat)mailTap=true;return}
  }
  if(stage==='home'&&k==='KeyI'&&!e.repeat){e.preventDefault();focusMode=true;act('shed');return}
  if(stage==='home'&&k==='KeyL'&&!e.repeat){e.preventDefault();focusMode=true;act('lanterns');return}
  if(stage==='lit'){
    if((enter||k==='Space')&&!(document.activeElement instanceof HTMLButtonElement)){
      e.preventDefault()
      if(!e.repeat)act(relay.course.number===2?'lightMap':'lamp'+(relay.course.number+1))
    }
    return
  }
  if(stage==='evening'){
    if((enter||k==='Space')&&!(document.activeElement instanceof HTMLButtonElement)){e.preventDefault();if(!e.repeat)act('keep')}
    return
  }
  if(stage==='finish'&&enter&&timer>.46){e.preventDefault();timer=3;return}
  if(stage==='home'||stage==='results'){
    if(stage==='home'&&(k==='ArrowLeft'||k==='ArrowRight')){
      e.preventDefault()
      if(!e.repeat)act(k==='ArrowLeft'?'prev':'next')
    }else if((enter||k==='Space')&&!(document.activeElement instanceof HTMLButtonElement)){
      e.preventDefault()
      if(!e.repeat)act(stage==='home'?adventure?'explore':'ride':results.next<0?'home':'advance')
    }
    return
  }
  if((k==='KeyE'||enter)&&stage==='play'){
    e.preventDefault()
    if(!e.repeat)mailTap=true
    return
  }
  if(actionKeys.has(k)){
    if(k==='KeyX'&&!e.repeat)taps.set('pump',performance.now()+69)
    e.preventDefault();keys.add(k)
  }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
function controller(dt){
  drive.clear();tilt=0;glance.stick(0,0)
  let g
  try{g=navigator.getGamepads?.()?.find?.(x=>x&&x.connected)}catch{return}
  if(!g){gamepadState=[];return}
  const held=g.buttons.map(b=>b.pressed||b.value>.55)
  const edge=i=>held[i]&&!gamepadState[i]
  const menu=dialog.open||stage==='home'||stage==='results'||stage==='evening'||stage==='lit'
  if(held.some(Boolean)){focusMode=true;if(!audio.live)audio.enable()}
  if(menu){
    if(bench&&g.mapping==='standard')bench.stick(g.axes[0],g.axes[1],dt)
    if(film&&!dialog.open&&(edge(1)||edge(9)||edge(3)||edge(2)))unroll(edge(1)?'dismissFilm':edge(3)?'viewFilm':edge(2)?'jumpFilm':'rollFilm')
    else if(edge(9)&&dialog.open&&modal.at(-1)==='pause')pop()
    else if(edge(1)&&dialog.open)pop()
    else if(edge(0)||edge(9)){
      if(!tabs().includes(document.activeElement))aim(dialog.open?'resume':stage==='home'&&adventure?'explore':stage==='evening'?'keep':'ride')
      document.activeElement?.click()
    }else if(edge(12)||edge(13))stepFocus(edge(12)?-1:1)
    else if(edge(14)||edge(15)){
      if(stage==='home'&&!dialog.open){act(edge(14)?'prev':'next');aim('ride')}
      else if(bench)bench.act(edge(14)?'turnL':'turnR')
      else if(document.activeElement?.matches('input[type=range]')){
        const el=document.activeElement;el.value=Number(el.value)+(edge(14)?-5:5);el.dispatchEvent(new Event('input',{bubbles:true}))
      }else stepFocus(edge(14)?-1:1)
    }else if(edge(3)&&stage==='home'&&!dialog.open)act('guide')
  }else{
    if(edge(9))pause()
    if(stage==='roam'&&edge(3))act('atlas')
    if(stage==='roam'&&g.mapping==='standard')glance.stick(g.axes[2],g.axes[3])
    const x=g.axes[0]||0
    tilt=Math.sign(x)*clamp((Math.abs(x)-.15)/.8,0,1)
    if(held[14])tilt=-1
    if(held[15])tilt=1
    if(edge(2))mailTap=true
    if(held[5])drive.add('pump')
    if(held[0]||held[7])drive.add('boost')
    if(held[1]||held[6])drive.add('brake')
  }
  gamepadState=held
}
function input(){
  for(const control of flying.values())drive.add(control.dataset.drive)
  for(const [key,until] of taps){
    if(until>performance.now())drive.add(key)
    else taps.delete(key)
  }
  const l=keys.has('ArrowLeft')||keys.has('KeyA')||drive.has('left')
  const r=keys.has('ArrowRight')||keys.has('KeyD')||drive.has('right')
  const tuck=keys.has('KeyW')||keys.has('ArrowUp')||keys.has('ShiftLeft')||keys.has('ShiftRight')||drive.has('boost')
  const brake=keys.has('Space')||keys.has('KeyS')||keys.has('ArrowDown')||drive.has('brake')
  const pump=keys.has('KeyX')||drive.has('pump')
  return {steer:l||r?(+r)-(+l):tilt,tuck,brake,pump}
}
function flash(node,cls){
  node.classList.remove(cls)
  void node.offsetWidth
  node.classList.add(cls)
}
function countdown(dt){
  timer+=dt
  const n=Math.max(0,3-Math.floor(timer/.64))
  if(count!==n){
    count=n
    meter.count.textContent=n?String(n):c.go
    if(n)audio.hit('tick')
    flash(meter.count,'pop')
  }
  transition=1-curve(timer/1.49)
  if(!n){
    transition=0;stage='play';ride.start()
    meter.brief.style.opacity=0;meter.brief.setAttribute('aria-hidden','true')
    timer=0;accum=0;prev=performance.now()
  }
}
function message(text,sub='',rank=1,gold=false,delay=1.08){
  if(priority>rank&&timer<lastToast)return
  priority=rank;lastToast=timer+delay
  meter.toast.firstElementChild.textContent=text
  meter.toast.lastElementChild.textContent=sub
  meter.toast.classList.toggle('special',gold)
  flash(meter.toast,'show')
}
function pulse(e){
  audio.hit(e.kind,e)
  view.event(e,ride,pref.reduce)
  if(e.kind==='impact'){
    let msg=e.reason==='late'?c.unstamped:e.reason==='skip'?c.skip:c.impact
    const fine=e.reason==='hit'?1.8:2.8
    meter.impact.querySelector('b').textContent=msg
    meter.impact.querySelector('span').textContent='+'+fine.toFixed(1)+' s'
    meter.impact.classList.add('show')
    meter.toast.classList.remove('show')
    speak(msg)
    priority=10;lastToast=timer+1.25
  }else if(e.kind==='available'){
    speak(c.sealKey)
    flash(meter.postNow,'pulse')
  }else if(e.kind==='waiting'){
    speak(c.sealKey)
  }else if(e.kind==='early'){
    message(c.closer,c.inside,2,false,.72)
  }else if(e.kind==='seal'){
    message(e.exact?c.exact:c.sealed,c.stay,3,e.exact,.73)
  }else if(e.kind==='graze'){
    message(c.graze,'+0.8 s',5)
  }else if(e.kind==='reset'){
    meter.impact.classList.remove('show')
    clearInput();priority=0
    message(c.saved,ride.assistance?c.help:c.gameGuide,3)
  }else if(e.kind==='stamp'){
    if(e.chain>1&&e.chain%5===0)message(e.chain+' ×',c.chain,1,true)
  }else if(e.kind==='post'){
    const name=use(e.gate.place)
    message(e.bullseye?c.great:c.post,name+(e.exact?'  +180':'')+'  ·  '+ride.next+'/'+ride.route.letters.length,4,true)
    speak(name+' · '+c.post)
  }else if(e.kind==='land'){
    if(!e.manual)message(c.land,'+'+Math.round(100*e.fuel)+'% '+c.boost,2,e.flair>.48||e.timed)
  }else if(e.kind==='finish'){
    stage='finish';timer=0
    clearInput();meter.toast.parentNode.classList.add('victory')
    meter.toast.parentNode.querySelectorAll('button').forEach(n=>n.disabled=true)
    audio.change('finish',pref.level)
    if(ride.usedGuide)ride.mode='guided'
    results=record(pref,ride)
    pace.commit(ride)
    save();results.saved=saved
    message(results.all?c.sweep:c.finish,timecode(ride.time),12,true)
    speak(results.all?c.sweep:c.finish)
  }
}
function updateMeter(){
  const a=ride,g=a.gate,m=meter,r=a.route
  if(m.lastMail!==a.next){
    m.mail.textContent=a.next
    m.toName.textContent=g?use(g.place):c.line
    m.marks.forEach((mark,i)=>mark.classList.toggle('passed',i<a.next))
    m.lastMail=a.next
  }
  if(m.lastNum!==a.picked.size){m.num.textContent=a.picked.size;m.lastNum=a.picked.size}
  m.chrono.textContent=timecode(a.time)
  m.gap.hidden=!pref.ghost||pace.delta===null||a.s<6
  if(!m.gap.hidden){
    const d=Math.round(pace.delta*100)*.01
    m.gap.textContent=c.pace+'  '+(d>0?'+':d<0?'−':'')+Math.abs(d).toFixed(2)+' s'
    m.gap.classList.toggle('behind',d>0)
  }
  m.metres.textContent=Math.round((g?.s??r.length)-a.s)+' m'
  m.speed.textContent=Math.round(a.speed*3.6)
  const near=stage==='play'&&a.inReach
  m.postNow.hidden=!near
  m.guide.hidden=near
  if(near){
    const done=a.prepared>0
    m.postNow.classList.toggle('sealed',done)
    m.postNow.classList.toggle('golden',!done&&a.sweetSpot)
    m.postNow.classList.toggle('awaiting',a.waiting)
    m.postNow.style.setProperty('--arc',Math.min(1,a.distance/REACH)*360+'deg')
    m.postNow.setAttribute('aria-label',done?c.sealed:c.sealKey)
    m.postLabel.textContent=done?c.sealed:a.sweetSpot?c.perfectSeal:c.pressSeal
    m.postHint.textContent=gamepadState.length?'X':'E'
    m.postHint.hidden=done
    m.postNow.querySelector('.letterMark').hidden=done
    m.postNow.querySelector('.doneMark').hidden=!done
  }
  if(a.waiting&&timer>lastToast)m.toast.classList.remove('show')
  const mu=a.mu.toFixed(3)
  const surface=a.terrain==='ice'?c.freeze:a.terrain==='powder'?c.powder:c.pack
  m.grip.textContent=a.jump?c.glide+' '+a.hang.toFixed(1)+' s':surface+'  ·  μ '+mu
  m.grip.parentElement.classList.toggle('ice',a.terrain==='ice')
  m.power.style.transform='scaleX('+a.charge.toFixed(4)+')'
  m.power.parentElement.parentElement.classList.toggle('lit',a.boost>.35)
  m.doneLine.style.transform='scaleX('+(a.s/r.length).toFixed(5)+')'
  m.pin.style.left=(a.s/r.length*100).toFixed(3)+'%'
  m.rush.style.opacity=pref.reduce?0:a.boost.toFixed(2)
  m.guide.textContent=a.tries>=3&&!pref.guide?c.help:pref.guide?c.assist:''
  m.target.style.opacity='0'
  if(stage==='play'){
    if(g&&g.s-a.s<153&&g.s-a.s>22&&a.phase==='go'){
      const {x,y,visible}=view.guide(g)
      if(visible){
        m.target.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%, -112%)'
        m.target.style.opacity=(curve((g.s-a.s-22)/16)*curve((153-g.s+a.s)/24)).toFixed(2)
      }
    }
    if(timer>.61)m.count.textContent=''
    if(timer>lastToast){m.toast.classList.remove('show');priority=0}
    m.impact.classList.toggle('show',a.phase==='recover')
  }
}
function simulate(dt){
  if(stage==='arming'){countdown(dt);return}
  if(stage==='finish'){
    timer+=dt
    if(timer>victoryTime(pref.reduce)){
      stage='results';clearInput();mount()
    }
    return
  }
  if(stage!=='play')return
  timer+=dt
  const u=input()
  accum+=dt
  while(accum>=1/120){
    if(ride.assistance)ride.usedGuide=true
    u.post=mailTap;mailTap=false
    ride.step(1/120,u)
    pace.sample(ride)
    accum-=1/120
    for(const event of ride.events.splice(0))pulse(event)
    if(stage!=='play')break
  }
}
function adaptive(delta){
  if(pref.quality!==0||delta<=0||!['play','roam','lamps'].includes(stage)||timer<.62)return
  if(delta>.112)lowFrames+=4
  if(lowFrames>24&&view.resolution<=.61&&view.renderer.shadowMap.enabled){
    view.renderer.shadowMap.enabled=false
    lowFrames=0
  }
  lowFrames=Math.max(0,lowFrames+(delta>.028?1:-1.35))
  goodFrames=delta<.018?goodFrames+1:Math.max(0,goodFrames-4)
  if(lowFrames>26&&view.optic.warm&&view.resolution<.88){
    view.optic.enabled=false;lowFrames=goodFrames=0
  }
  if(lowFrames>26&&view.resolution>.61){
    view.resolution=Math.max(.60,view.resolution-.145)
    view.resize();lowFrames=goodFrames=0
  }
  if(goodFrames>304&&view.resolution<.98){
    view.resolution=Math.min(1,view.resolution+.08)
    view.resize();lowFrames=goodFrames=0
  }
}
function frame(t){
  if(freeze)return
  const delta=Math.max(0,(t-prev)*.001)
  prev=t
  const dt=Math.min(.10,delta)
  if(!document.hidden){
    controller(dt)
    if(bench){audio.tick(ride);bench.draw(dt);requestAnimationFrame(frame);return}
    if(studio){requestAnimationFrame(frame);return}
    if(film){screenFilm(dt,delta);requestAnimationFrame(frame);return}
    if(wild()){
      const stop=dialog.open||stage==='evening'||stage==='lit'
      if(!stop){
        if(lighting())updateLights(dt)
        else updateRoam(dt)
      }
      audio.tick(dispatch)
      if(!stop||mustRedraw){
        adaptive(delta)
        landscape.opponent=stage==='lamps'&&pref.ghost?register.opponent(relay):null
        if(!stop&&stage==='roam'&&dispatch.phase==='go'){
          glance.update(dt,pref.reduce,keys.has('KeyV'))
          landscape.cameraYaw=glance.yaw
          landscape.cameraPitch=glance.pitch
        }else if(!stop||stage!=='roam'){
          landscape.cameraYaw=landscape.cameraPitch=0
        }
        landscape.draw(dispatch,stop?0:dt,pref.reduce,stop)
        if(stage==='lamps')night.refresh(meter,c,pref,relay,register,gamepadState.length>0)
        if(stage==='roam'){
          atlas.refresh(meter,c,pref,dispatch,gamepadState.length>0,landscape.cameraYaw)
          gauge(meter,pref,dispatch,gamepadState.length>0,true)
        }
        mustRedraw=false
      }
      requestAnimationFrame(frame);return
    }
    const stop=dialog.open||stage==='results'
    if(!stop)simulate(dt)
    audio.tick(ride)
    const idle=stage==='home'
    if(mustRedraw||!stop&&(!idle||t>=blockUntil)){
      adaptive(delta)
      const elapsed=idle?Math.min(.09,Math.max(0,(t-(view.last||t))*.001)):dt
      view.last=t
      blockUntil=t+(idle?(pref.reduce?165:1000/31):0)
      view.opponent=stage==='play'&&pref.ghost?pace.compare(ride):null
      view.render(ride,stop?0:elapsed,idle?1:transition,pref.reduce)
      if(!['home','results'].includes(stage)){
        updateMeter();gauge(meter,pref,ride,gamepadState.length>0,false)
      }
      mustRedraw=false
      if(firstPaint){firstPaint=false;boot.classList.add('hidden')}
    }
  }
  requestAnimationFrame(frame)
}
function error(e){
  console.error(e)
  freeze=true;audio.quiet();shutWorkshop()
  if(dialog.open)dialog.close()
  boot.classList.remove('hidden')
  boot.innerHTML='<h3>'+c.error+'</h3><p>'+c.gl+'</p><button class="circle" id="retry">'+c.retry+'</button>'
  el('retry').onclick=()=>location.reload()
}
window.addEventListener('resize',()=>{if(view){view.resize();mustRedraw=true}})
window.addEventListener('blur',()=>{clearInput();pause()})
document.addEventListener('visibilitychange',()=>{
  prev=performance.now()
  if(document.hidden){
    clearInput();pause()
    audio.ctx?.suspend().catch(()=>{})
  }else{
    mustRedraw=true
    if(audio.live)audio.enable()
  }
})
window.addEventListener('pagehide',valSave)
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();error(new Error('WebGL context lost'))})
async function start(){
  syncLang()
  await Promise.all(['italic 900 76px Parcel','700 26px Parcel','700 16px Post','500 18px Post'].map(f=>document.fonts.load(f)))
  view=new Alpine(canvas)
  detail();choose(pref.level)
  requestAnimationFrame(frame)
}
start().catch(error)
