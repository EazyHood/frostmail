import {Roam} from '../src/weave.mjs'
import {Outlook} from '../src/outlook.mjs'
import {Ride} from '../src/ride.mjs'
import {Alpine} from '../src/view.mjs'
import {Score} from '../src/sound.mjs'
import {profile} from '../src/profile.mjs'
import {stops,Valley,ground} from '../src/valley.mjs'
import {curve,clamp,lerp,timecode} from '../src/route.mjs'
import {v} from '../src/craft.mjs'
import {at} from '../src/scenery.mjs'
const q=new URLSearchParams(location.search)
const el=id=>document.getElementById(id)
const status=text=>el('boot').textContent=text
const F=30,W=1920,H=1080
const pad=(n,k=3)=>String(n).padStart(k,'0')
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const jpeg=(image,fmt='image/jpeg',quality=.969)=>new Promise((yes,no)=>image.toBlob(data=>data?yes(data):no(Error('Frame read failed')),fmt,quality))
async function record(name,blob){
  if(location.origin!=='http://127.0.0.1:8136')throw Error('Local capture only')
  for(let k=0;k<5;k++){
    try{
      const response=await fetch('/roll/'+name,{method:'POST',body:blob})
      if(response.status!==204)throw Error('Frame '+name+' HTTP '+response.status)
      return
    }catch(e){
      if(k===4)throw e
      await new Promise(resolve=>setTimeout(resolve,120*(k+1)))
    }
  }
}
// Durations in the final cut and starting times in the actual rides.
// Every scene uses the retail simulation and the same 120 Hz player inputs.
const edit=[
  {s:2.5,at:.48,camera:'close'},
  {s:4.5,at:2.35,camera:'play'},
  {s:2.5,at:17.15,camera:'bakery'},
  {s:2.5,at:31.7,camera:'high'},
  {s:4,at:86.05,camera:'play'},
  {s:2,at:114.42,camera:'edge'},
  {s:2,at:6.13,camera:'trial',mode:0},
  {s:2,at:18.38,camera:'trial',mode:1},
  {s:2,at:20.54,camera:'trial',mode:2},
  {s:3.5,at:136.4,camera:'moon',gold:true},
  {s:2.5,at:150.87,camera:'play',gold:true},
  {s:3.5,at:154.24,camera:'bridge',gold:true},
  {s:4,at:138.21,camera:'cover',scale:.58,gold:true}
]
let count=0
for(const [id,b] of edit.entries()){
  b.start=count;b.frames=Math.round(b.s*F);count+=b.frames;b.id=id
}
const extras=[
  {at:3.85,camera:'face'},
  {at:4.48,camera:'cover'},
  {at:4.88,camera:'play'},
  {at:6.25,camera:'bakery'},
  {at:85.3,camera:'high'},
  {at:89.19,camera:'play'},
  {at:114.4,camera:'edge'},
  {at:118.1,camera:'face'},
  {at:127.44,camera:'play'},
  {at:138.21,camera:'moon',gold:true},
  {at:139.6,camera:'play',gold:true},
  {at:143.67,camera:'edge',gold:true},
  {at:152.47,camera:'play'},
  {at:156.35,camera:'bridge'},
  {at:157.21,camera:'play'},
  {at:5.15,mode:0,camera:'trial'},
  {at:10.99,mode:1,camera:'trial'},
  {at:21.71,mode:2,camera:'trial'},
  ...[4.17,4.79,89.41,119.3,137.94,139.62].map((at,i)=>({at,camera:'cover',gold:i>2}))
]
const version=profile()
const book=new Valley()
let view,world,rig
function mode(b){
  if(b.mode==null){
    const a=new Roam(null,true,book);a.suggest(true)
    if(b.gold)for(let j=0;j<9;j++)a.found.add(j)
    if(!world||view.scene!==world.scene)world=new Outlook(view,a)
    else{
      world.used=false;world.clock=0;world.fx.cue({kind:'return'},a,0,false)
    }
    rig=world
    return a
  }
  const a=new Ride(b.mode,'guided')
  view.setup(a.route);view.previous=null;view.finishAt=null;a.start()
  rig=view
  return a
}
function lensFor(scene,a,b,u,lens){
  const cam=b.camera,pos=rig.rider.root.position
  if(cam==='play'||cam==='trial')return
  const dx=Math.sin(a.yaw),dz=-Math.cos(a.yaw)
  const local=(side,up,forward)=>v(pos.x-dz*side+dx*forward,pos.y+up,pos.z+dx*side+dz*forward)
  let from,to,fov,roll=0
  const glide=curve(u)
  if(cam==='close'){
    from=local(-1.47-.78*u,1.19+.71*u,4.18+.52*u)
    to=local(.4,.9,-.12)
    fov=39+4*u
  }else if(cam==='bakery'){
    from=local(-4.9,1.9+1.2*u,-3.14)
    to=local(0,1.51,1.61)
    fov=49+3*u;roll=-.025
  }else if(cam==='high'){
    from=local(4+u*6,32+5*u,-22)
    to=local(-3,0,6)
    fov=48
  }else if(cam==='edge'){
    from=local(3.12+u*1.64,1.18+.9*u,-4.36)
    to=local(-.41,.86,2)
    fov=50+u*4
  }else if(cam==='moon'){
    from=local(-1.85-1.92*glide,2.4+.86*u,-6.37-u*2.27)
    to=local(0,1.58,2)
    fov=58+2*glide
  }else if(cam==='bridge'){
    const engine=-93+24.4*a.ending
    from=v(engine*.56+19,62+u*8.81,251-u*14)
    to=v(engine-7,61,284)
    fov=43+u*4
  }else if(cam==='face'){
    from=local(2.23,2.01,5.72);to=local(0,.93,.13);fov=45
  }else if(cam==='cover'){
    from=local(3.32+1.49*glide,1.48+.43*u,6.84+.91*glide)
    to=local(2.31,1.91,-.4)
    fov=45
  }
  lens.position.copy(from)
  lens.up.set(0,1,0)
  lens.lookAt(to)
  if(roll)lens.rotateZ(roll)
  lens.fov=fov;lens.updateProjectionMatrix()
  if(b.mode==null)rig.sun(lens,pos,rig.clock,a.night)
  else view.sky.update(lens,pos,view.clock)
}
const ink='#0b2b42',scarlet='#de4829',milk='#fff6dd',gold='#f8bf55'
function text(c,str,x,y,pt,color=milk,family='Post',bold='700',align='left'){
  c.fillStyle=color;c.font=bold+' '+pt+'px '+family;c.textAlign=align;c.fillText(str,x,y)
}
function mark(c,x,y,k=1){
  c.save();c.translate(x,y);c.scale(k,k)
  c.lineCap='round';c.lineJoin='round'
  const line=(pts,col,w)=>{
    c.strokeStyle=col;c.lineWidth=w;c.beginPath()
    for(const [x,y] of pts)c.lineTo(x,y)
    c.stroke()
  }
  for(let i=0;i<3;i++)line([[i*8,i*10],[40+i*5,i*10]],ink,5.4)
  c.transform(1,0,-.28,1,41,0)
  c.fillStyle=ink;c.fillRect(0,-5,57,35)
  line([[6,1],[27,17],[51,1]],milk,3.18)
  line([[6,25],[20,14]],milk,2.1)
  line([[51,25],[37,14]],milk,2.1)
  c.restore()
}
function title(c,t,still){
  c.save()
  c.globalAlpha=still?1:curve(t*5)
  const y=still?480:482+31*(1-curve(t*4))
  c.translate(135,y)
  c.rotate(-.058)
  c.lineJoin='round'
  c.fillStyle=milk;c.beginPath();c.roundRect(4,-264,526,89,14);c.fill()
  mark(c,26,-233,1.24)
  c.font='700 37px Post';c.letterSpacing='7px'
  c.fillStyle=ink;c.fillText('VALLEY POST',175,-193)
  c.letterSpacing='-6px'
  c.font='italic 900 228px Parcel'
  c.shadowColor='#67382942';c.shadowBlur=12;c.shadowOffsetY=13
  c.lineWidth=26;c.strokeStyle=milk;c.strokeText('FROSTMAIL',0,0,941)
  c.shadowColor='transparent';c.fillStyle=scarlet;c.fillText('FROSTMAIL',0,9,941)
  c.fillStyle=ink;c.fillText('FROSTMAIL',0,0,941)
  c.transform(1,0,-.39,1,0,0)
  for(let i=0;i<14;i++){
    c.fillStyle=i%2?ink:scarlet
    c.fillRect(5+i*59,36,39,13)
  }
  c.restore()
}
function caption(c,line,at,d){
  c.save()
  c.globalAlpha=curve(at*4)*curve((d-at)*5)
  c.translate(91,946+28*(1-curve(at*3.5)))
  c.rotate(-.032)
  c.font='italic 900 61px Parcel'
  const w=74+c.measureText(line).width
  c.fillStyle=milk;c.shadowColor='#10223945';c.shadowOffsetY=7;c.shadowBlur=15
  c.beginPath();c.roundRect(0,-71,w,94,8);c.fill()
  c.shadowColor='transparent';c.fillStyle=scarlet;c.fillRect(0,-71,11,94)
  text(c,line,39,0,61,ink,'Parcel','italic 900')
  c.restore()
}
function overlay(c,a,b,i,still=false){
  c.save()
  c.setTransform(W/1920,0,0,H/1080,0,0)
  const at=i/F
  if(b.camera==='cover')title(c,i/(b.frames||1),still)
  if(!still){
    if(b.id===1)caption(c,'SIX LETTERS.',at,b.s)
    if(b.id===3)caption(c,'ONE LAST TRAIN.',at,b.s)
    if(b.id===4)caption(c,'CROSS YOUR TRAIL TO FLY.',at,b.s)
    if(b.mode!=null){
      c.save();c.translate(76,72);c.fillStyle='#0e2c42e8'
      c.beginPath();c.roundRect(0,0,297,91,15);c.fill()
      text(c,timecode(a.time),22,61,58,milk,'Parcel','italic 900')
      c.fillStyle=gold;c.fillRect(202,22,3,49)
      text(c,'0'+(b.mode+1),230,60,49,gold,'Parcel','italic 900')
      c.restore()
    }
    const frame=b.start+i
    const black=Math.max(0,1-frame/8,1-(count-1-frame)/16)
    if(black>0){c.fillStyle='rgba(7,23,39,'+black+')';c.fillRect(0,0,W,H)}
  }
  c.restore()
}
let target,buffer,draw
const duration=count/F
const frameTime=(b,i)=>Math.round((b.at+i/F*(b.scale??1))*120)
function progress(b,a,frame,live=false){
  const max=frameTime(b,frame)
  while(a.tickFrame<max){
    a.tickFrame++
    const guide=b.mode==null
    a.step(1/120,{tuck:true,post:a.distance<(guide?20:22)})
    if(live){
      for(const e of a.events.splice(0))rig.event(e,a,false)
    }else a.events.length=0
  }
}
function render(b,a,i,preview=false){
  const u=i/(b.frames||2),time=frameTime(b,i)/120
  progress(b,a,i,true)
  const dt=clamp(time-rig.clock,.0001,.067)
  rig.clock=time-dt
  const renderer=view.renderer
  const original=renderer.render
  renderer.render=function(scene,lens){
    if(!lens.userData.mirror)lensFor(scene,a,b,u,lens)
    original.call(renderer,scene,lens)
  }
  try{
    if(b.mode==null)world.draw(a,dt,false)
    else view.render(a,dt,0,false)
    if(preview)return
    draw.drawImage(target,0,0,W,H)
    overlay(draw,a,b,i,b.id==null)
  }finally{renderer.render=original}
}
function prepare(b,first){
  const a=mode(b);a.tickFrame=0
  const warm=Math.max(first-11,-Math.floor(b.at*F))
  progress(b,a,warm,false)
  for(let k=warm;k<first;k++)render(b,a,k,true)
  return a
}
async function sheet(seq,num,samples){
  const sheet=canvas(4*384,Math.ceil(seq.length*samples/4)*230),g=sheet.getContext('2d')
  let index=0
  g.fillStyle='#162534';g.fillRect(0,0,sheet.width,sheet.height)
  for(const b of seq){
    for(let n=0;n<samples;n++){
      const at=b.frames?Math.round(b.frames*(samples===1?.55:n===0?.12:n===1?.5:.9)):0
      const a=prepare(b,at)
      render(b,a,at)
      const x=index%4*384,y=Math.floor(index/4)*230
      g.drawImage(buffer,x,y,384,216)
      text(g,(b.id??seq.indexOf(b))+' · '+b.camera+' · '+(frameTime(b,at)/120).toFixed(2),x+7,y+227,12)
      index++
      status('Rush '+index+' of '+seq.length*samples)
      await new Promise(resolve=>requestAnimationFrame(resolve))
    }
  }
  await record('sheet'+pad(num,2)+'.jpg',await jpeg(sheet,'image/jpeg',.937))
}
async function soundtrack(){
  const sample=48000,n=Math.round(sample*duration),ctx=new OfflineAudioContext(2,n,sample)
  const score=new Score({...version,music:72,fx:84})
  score.create(ctx);score.change('ride',0)
  const list=new Map()
  const queue=(s,id,data={})=>{
    if(s<.012||s>duration-.48)return
    const p=Math.round(s*150)/150
    if(!list.has(p))list.set(p,[])
    list.get(p).push([id,data])
  }
  const step=1/6
  for(let i=0;i<210;i++){
    score.scene=i<15||i>=183?'home':'ride'
    score.level=0
    score.playBeat(i,i*step+.018,step)
  }
  for(let [k,p] of [50,57,62,66,69,74,81,86].entries()){
    score.tone(p,35+k*.087,2.14,.14-k*.008,score.felt,.36-k*.09,1,.012)
  }
  for(const b of edit){
    const vMode=b.mode==null
    const a=vMode?new Roam(null,true,book):new Ride(b.mode,'guided')
    if(vMode)a.suggest(true)
    else a.start()
    const first=frameTime(b,0),last=frameTime(b,b.frames)
    let lastStamp=0
    for(let k=1;k<=last;k++){
      a.step(1/120,{tuck:true,post:a.distance<(vMode?20:22)})
      const t=b.start/F+(k-first)/(120*(b.scale??1))
      for(const e of a.events.splice(0)){
        if(k<=first)continue
        if(['post','seal','land','lift','impact'].includes(e.kind))queue(t,e.kind,e)
        if(e.kind==='deliver')queue(t,'post',{bullseye:e.air||e.perfect})
        if(['vent','jump','knot'].includes(e.kind)){queue(t,'lift');queue(t+.067,'unfold')}
        if(e.kind==='stamp'&&t-lastStamp>.235){
          lastStamp=t;queue(t,e.kind,e)
        }
      }
      if(k<first||k%10)continue
      const wing=a.fold||0,edge=a.jump?0:a.speed/30*(.23+a.skid)
      const rel=clamp(a.pressure/32,0,1.4)
      const ice=a.terrain==='ice',current=a.crosswind*.097
      const gains=[.025+rel*.122,edge*(ice?.131:.073),edge*(ice?.046:.22),rel*(.035+wing*.049+a.gust*.045),rel*wing*.012,.043*edge]
      const hz=[271+980*rel,ice?4240:2180,385+302*rel,521+417*rel+160*a.gust,3170+692*Math.sin(t*3.1),ice?516:196]
      score.tracks.forEach(({amp,filter,pan,sound},i)=>{
        amp.gain.setTargetAtTime(gains[i],t,.084)
        filter.frequency.setTargetAtTime(hz[i],t,.17)
        sound.playbackRate.setTargetAtTime(.65+rel*.74+.05*i,t,.07)
        pan?.pan.setTargetAtTime(clamp(i===3?-current:.33*current,-.84,.84),t,.12)
      })
    }
  }
  queue(edit[10].start/F+1.43,'whistle')
  for(let j=0;j<18;j++){
    const t=edit[11].start/F+.19*j
    const angle=.72-.087*j
    score.tone(j%2?43:47,t,.122,j%2?.043:.077,score.felt,angle,0,.006,31)
    score.breath(t,.151,.126,915,175,'lowpass')
  }
  queue(33.6,'unfold')
  score.master.gain.setValueAtTime(.73,36.63)
  score.master.gain.linearRampToValueAtTime(.001,duration-.018)
  const pending=[]
  for(let t of [...list.keys()].sort((a,b)=>a-b)){
    pending.push(ctx.suspend(t).then(()=>{
      for(const [id,data] of list.get(t))score.hit(id,data)
      return ctx.resume()
    }))
  }
  status('Mixing '+list.size+' cues')
  const out=await ctx.startRendering()
  await Promise.all(pending)
  const bytes=new ArrayBuffer(44+n*4),v=new DataView(bytes)
  function chars(offset,s){for(let j=0;j<s.length;j++)v.setUint8(offset+j,s.charCodeAt(j))}
  chars(0,'RIFF');v.setUint32(4,n*4+36,true);chars(8,'WAVEfmt ')
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true)
  v.setUint32(24,sample,true);v.setUint32(28,sample*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true)
  chars(36,'data');v.setUint32(40,n*4,true)
  let max=0,energy=0,clips=0,wide=0
  const l=out.getChannelData(0),r=out.getChannelData(1)
  for(let j=0;j<n;j++){
    wide+=Math.abs(l[j]-r[j])
    for(let i=0;i<2;i++){
      const x=i===0?l[j]:r[j]
      if(!Number.isFinite(x))throw Error('Invalid sample '+j)
      max=Math.max(max,Math.abs(x));energy+=x*x;clips+=+(Math.abs(x)>=1)
      v.setInt16(44+j*4+i*2,Math.round(clamp(x,-1,1)*32767),true)
    }
  }
  await record('levels.json',new Blob([JSON.stringify({seconds:duration,max,clips,rms:Math.sqrt(energy/(n*2)),stereo:wide/n,cues:list.size})]))
  await record('score.wav',new Blob([bytes],{type:'audio/wav'}))
  status('Stereo · '+list.size+' cues · '+max.toFixed(3)+' peak · '+clips+' clipped · Done')
}
async function run(){
  if(q.has('score')){await soundtrack();return}
  await Promise.all(['italic 900 76px Parcel','700 26px Parcel','700 16px Post','500 18px Post'].map(f=>document.fonts.load(f)))
  target=el('slope')
  view=new Alpine(target)
  const thumb=q.has('select')||q.has('sheets')
  view.renderer.setDrawingBufferSize(thumb?896:W,thumb?504:H,1)
  view.camera.aspect=16/9;view.phone=false;view.aspect=16/9
  view.camera.updateProjectionMatrix()
  buffer=canvas(W,H);draw=buffer.getContext('2d',{alpha:false})
  draw.imageSmoothingQuality='high'
  if(q.has('sheets')){
    if(!q.has('stillsOnly'))await sheet(edit,1,3)
    await sheet(extras,2,1)
  }else if(q.has('select')){
    const seq=q.get('select').split(',').map(Number).map(i=>edit[i])
    await sheet(seq,3,3)
  }else if(q.has('still')){
    for(let n of q.get('still').split(',').map(Number)){
      const b=extras[n],a=prepare(b,0)
      render(b,a,0)
      const name=b.camera==='cover'?'title.png':'shot'+pad(n)+'.jpg'
      await record(name,await jpeg(buffer,name.endsWith('.png')?'image/png':'image/jpeg',.982))
      status(name)
    }
  }else if(q.has('cut')){
    const first=Math.max(0,Number(q.get('start'))||0)
    const last=Math.min(count,Number(q.get('end'))||count)
    const began=performance.now()
    for(let b of edit){
      if(first>=b.start+b.frames||last<=b.start)continue
      const i0=Math.max(0,first-b.start)
      const a=prepare(b,i0)
      for(let j=i0;j<Math.min(b.frames,last-b.start);j++){
        render(b,a,j)
        await record('f'+pad(b.start+j,4)+'.jpg',await jpeg(buffer))
        if(j%12===0){
          status('Cut '+b.id+' · '+(b.start+j)+' / '+last+' · '+Math.round((performance.now()-began)*.001)+'s')
          await new Promise(resolve=>requestAnimationFrame(resolve))
        }
      }
    }
  }
  status('Done · '+count+' frames · '+duration+'s')
}
run().catch(e=>{status('Studio error · '+e.message+' · '+e.stack?.slice(0,355));console.error(e)})
