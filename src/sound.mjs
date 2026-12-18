// Original score, performed on the Web Audio clock. Each pass has its own
// tempo, voicings and tune. Motifs develop over two groups of eight bars.
import {strikes} from './peal.mjs'
import {random,clamp,shelter} from './route.mjs'
import {Foley} from './foley.mjs'
const voicings={
  D:[38,57,62,66,69,76],G:[43,55,59,62,69,71],A:[45,57,61,64,69,71],
  Bm:[35,54,59,62,66,73],Em:[40,55,59,64,66,71],F:[42,54,58,61,66,73],
  C:[36,55,60,64,67,74],Am:[33,52,57,60,64,71],G6:[43,55,59,64,67,74],
  Fm:[42,57,61,66,69,76],E:[40,56,59,64,68,71],Bm7:[35,57,62,66,69,74]
}
const themes=[
 {tempo:116,seq:'D G D A Bm G Em A D Fm G D Bm Em A D',
  tune:[[74,76,78,81],[79,78,76],[74,69,71,74],[73,76],[78,81,83,81],[79,78,74],
    [76,79,78,76],[73,69],[81,78,76,74],[73,76,78],[79,83,81],[78,76,74],[71,74,78],[76,74,71],[69,73,76,81],[74]]},
 {tempo:126,seq:'Bm D G A Bm Fm G F Bm G Em A D G F Bm',
  tune:[[71,74,78,81],[78,76,74],[79,83,81,78],[76,73,69],[71,74,73,71],[69,73],[74,71,67,71],[70],
    [78,83,85,86],[83,81,79],[76,79,83],[81,78,76],[74,76,78,81],[79,74,71],[73,70,73,78],[71]]},
 {tempo:139,seq:'Em C G6 D Em Am G6 D Em G Am Bm C G6 D Em',
  tune:[[76,79,83,86],[84,83,79],[74,79,78,76],[74],[71,76,79,83],[81,79,76,72],[71,74,76,79],[78,81],
    [83,86,88],[86,83,79],[81,84,83],[78,81,83],[84,81,79,76],[74,79,78],[74,76,78,81],[76]]}
]
const hz=n=>440*Math.pow(2,(n-69)/12)
const TINY=.0001
export class Score{
  constructor(pref){
    this.foley=new Foley(this)
    this.pref=pref;this.live=false;this.ctx=null;this.scene='home';this.level=0;this.random=random(4944)
  }
  create(context){
    const c=this.ctx=context
    const node=(parent,amp=1)=>{
      const g=c.createGain();g.gain.value=amp;g.connect(parent);return g
    }
    const limit=c.createDynamicsCompressor()
    limit.threshold.value=-13;limit.knee.value=7;limit.ratio.value=5
    limit.attack.value=.005;limit.release.value=.18;limit.connect(c.destination)
    this.master=node(limit,.69)
    this.effects=node(this.master,.7);this.music=node(this.master,.48)
    this.rooms=[this.effects,this.music].map(out=>{
      const dry=node(out),send=c.createConvolver(),wet=node(out,.163)
      const n=Math.floor(1.48*c.sampleRate),buf=c.createBuffer(2,n,c.sampleRate)
      for(let k=0;k<2;k++){
        const a=buf.getChannelData(k)
        for(let i=0;i<n;i++)a[i]=(this.random()*2-1)*Math.pow(1-i/n,3.15)*(i<.017*c.sampleRate?.08:1)
      }
      send.buffer=buf;send.connect(wet);dry.connect(send);return dry
    })
    const delay=c.createDelay(.8);delay.delayTime.value=.286
    this.rooms[1].connect(delay);delay.connect(node(this.music,.117));delay.connect(node(delay,.167))
    this.bell=c.createPeriodicWave(new Float32Array(9),Float32Array.from([0,1,.42,.09,.23,0,.04,.012,.06]))
    this.reed=c.createPeriodicWave(new Float32Array(7),Float32Array.from([0,1,.27,.16,.033,.02,.01]))
    this.felt=c.createPeriodicWave(new Float32Array(6),Float32Array.from([0,1,.12,.044,.032,.01]))
    this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
    const noise=this.noise.getChannelData(0)
    for(let i=0;i<noise.length;i++)noise[i]=this.random()*2-1
    this.tracks=[['lowpass',570,.65],['bandpass',2600,1.6],['bandpass',430,.8],['bandpass',620,3.5],['highpass',2100,.6],['bandpass',244,5.2]].map(([type,hz,Q])=>{
      const sound=c.createBufferSource(),filter=c.createBiquadFilter(),amp=node(this.effects,0)
      sound.buffer=this.noise;sound.loop=true;filter.type=type;filter.frequency.value=hz;filter.Q.value=Q
      const pan=c.createStereoPanner?.()
      sound.connect(filter)
      if(pan){filter.connect(pan);pan.connect(amp)}else filter.connect(amp)
      sound.start(0,this.random()*2)
      return {filter,sound,amp,pan}
    })
    // Early reflections of the two runners in a narrow stone or ice
    // gallery. Route the music separately to keep the beat legible.
    this.gallery=node(this.rooms[0],0)
    for(const channel of [1,2,5]){
      const bounce=c.createDelay(.16)
      bounce.delayTime.value=.038+channel*.012
      this.tracks[channel].amp.connect(bounce)
      bounce.connect(this.gallery)
    }
    this.live=true;this.change(this.scene,this.level);this.adjust()
  }
  enable(){
    try{
      if(!this.ctx){
        const AC=window.AudioContext||window.webkitAudioContext
        if(!AC)return
        this.create(new AC({latencyHint:'interactive'}))
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
    }catch(e){this.live=false}
  }
  adjust(){
    if(!this.live)return
    const p=this.pref,t=this.ctx.currentTime
    this.master.gain.setTargetAtTime(p.mute?0:.73,t,.03)
    this.music.gain.setTargetAtTime((p.music/100)**1.42*(this.scene==='pause'?.24:1.12),t,.16)
    this.effects.gain.setTargetAtTime((p.fx/100)**1.26*(this.scene==='pause'?.13:1),t,.04)
  }
  change(scene,level){
    this.scene=scene;this.level=level
    if(!this.live)return
    if(!['pause','continue'].includes(scene)){
      this.foley.reset()
      this.step=0;this.due=this.ctx.currentTime+.078
    }
    if(scene==='continue')this.scene='ride'
    if(scene!=='ride'&&scene!=='continue')this.quiet()
    this.adjust()
  }
  quiet(){
    if(!this.live)return
    for(const s of this.tracks)s.amp.gain.setTargetAtTime(0,this.ctx.currentTime,.045)
    this.gallery?.gain.setTargetAtTime(0,this.ctx.currentTime,.04)
    this.was=false
  }
  tone(note,time,len,amp,wave='sine',pan=0,bus=0,attack=.008,endPitch=0){
    if(!this.live||amp<.0005)return
    const c=this.ctx,osc=c.createOscillator(),g=c.createGain()
    if(typeof wave==='string')osc.type=wave
    else osc.setPeriodicWave(wave)
    osc.frequency.setValueAtTime(hz(note),time)
    if(endPitch)osc.frequency.exponentialRampToValueAtTime(hz(endPitch),time+len*.76)
    g.gain.setValueAtTime(TINY,time)
    g.gain.linearRampToValueAtTime(amp,time+attack)
    g.gain.exponentialRampToValueAtTime(TINY,time+len)
    osc.connect(g)
    let dest=this.rooms[bus]??this.rooms[0]
    if(pan&&c.createStereoPanner){
      const side=c.createStereoPanner()
      side.pan.value=pan;side.connect(dest);g.connect(side)
    }else g.connect(dest)
    osc.start(time);osc.stop(time+len+.012)
  }
  breath(time,len,amp,from,to,kind='bandpass',bus=0,attack=.004,q=1.24,pan=0){
    if(!this.live||amp<.0005)return
    const c=this.ctx,n=c.createBufferSource(),filter=c.createBiquadFilter(),g=c.createGain()
    n.buffer=this.noise
    filter.type=kind;filter.Q.value=q;filter.frequency.setValueAtTime(from,time)
    filter.frequency.exponentialRampToValueAtTime(to,time+len)
    g.gain.setValueAtTime(TINY,time);g.gain.linearRampToValueAtTime(amp,time+attack)
    g.gain.exponentialRampToValueAtTime(TINY,time+len)
    n.connect(filter);filter.connect(g)
    const out=this.rooms[bus]??this.rooms[0]
    if(pan&&c.createStereoPanner){
      const side=c.createStereoPanner()
      side.pan.value=pan;g.connect(side);side.connect(out)
    }else g.connect(out)
    n.start(time,this.random());n.stop(time+len+.02)
  }
  chime(note,t,amp=.14,pan=0){
    this.tone(note,t,.78,amp,this.bell,pan)
    this.tone(note+12.15,t+.003,.23,amp*.33,'sine',pan)
  }
  hit(name,a={},at){
    if(!this.live||this.pref.mute)return
    const t=at??this.ctx.currentTime+.004
    const f=(i,n,z=.14,pan=0)=>this.chime(n,t+i,z,pan)
    switch(name){
      case 'villageBell':for(let j=0;j<3;j++){f(.53*j,62+j*5,.12);f(.53*j+.02,86+j*5,.065)}break
      case 'unfold':this.breath(t,.225,.117,4300,990,'highpass',0,.013);f(.084,78,.083,-.4);f(.162,86,.094,.43);break
      case 'foundry':{
        for(const [j,delay] of strikes.entries()){
          const pan=j%2?.144:-.123,volume=1-j*.135
          for(const [note,len,gain] of [[50,2.83,.086],[62,2.26,.119],[65.14,1.67,.041],[69.1,1.13,.062],[74,1.42,.067],[78.07,.85,.02],[81.17,.607,.023]]){
            this.tone(note,t+delay,len,volume*gain,'sine',pan,0,.007)
          }
          this.breath(t+delay,.117,.113,4200,570,'bandpass',0,.002,.81,pan)
        }
        break
      }
      case 'burner':{
        // A small valve clack precedes the broad low flame in the skirt.
        this.breath(t+.21,.083,.114,2380,562,'bandpass',0,.004,.83,.18)
        for(const [wait,size] of [[.323,1.28],[.928,1.79],[1.84,1.21]]){
          this.breath(t+wait,size,.34,490,250,'lowpass',0,.141,.76,.17)
          this.breath(t+wait,size*.83,.089,1526,704,'bandpass',0,.122,.82,.112)
          this.tone(35.15,t+wait,size,.069,'sine',.17,0,.169,39.27)
        }
        break
      }
      case 'answer':{
        // Noor's signal. Two short calls and a sustained one across the gorge.
        for(const [delay,dur,side] of [[.31,.33,-.08],[.685,.32,-.145],[1.086,1.56,-.21]]){
          for(const n of [55,62,65.07]){
            this.tone(n,t+delay,dur,.055,this.reed,side,0,.046,n+.48)
            this.tone(n-.14,t+delay+.188,dur*.92,.011,this.reed,-side*2,0,.073,n)
          }
          this.breath(t+delay,dur+.183,.085,1260,3160,'bandpass',0,.037,1.43,side)
        }
        break
      }
      case 'whistle':for(let j of [.42,1.53])for(let n of [59,64,70])this.tone(n,t+j,j===.42?.72:1.2,.038,this.reed,.12,0,.055,n+1);this.breath(t+.5,1.8,.082,220,1610,'lowpass',0,.22);break
      case 'tap':this.tone(71,t,.087,.095,this.felt,0,0,.004,78);this.breath(t,.044,.044,2100,840);break
      case 'tick':this.tone(76,t,.166,.19,this.reed);f(0,64,.091);break
      case 'go':f(0,81,.21);f(.08,86,.14);this.breath(t,.65,.136,300,3400,'bandpass',0,.12);break
      case 'stamp':{
        const n=[74,78,81,83,86,88,90,93][(a.chain-1)%8],pan=clamp((a.x||0)*.08,-.5,.5)
        f(0,n,.115,pan);this.tone(n-12,t,.15,.046,this.felt,pan);break
      }
      case 'available':f(0,74,.083,-.16);f(.118,81,.116,.16);break
      case 'waiting':f(0,76,.097);f(.19,81,.108);break
      case 'seal':
        this.breath(t,.097,.145,1020,291,'bandpass',0,.034)
        this.tone(51,t,.16,.139,this.felt,0,0,.006,38)
        if(a.exact){f(.056,78,.12);f(.136,85,.098)}
        if(a.school)for(const [i,delay] of strikes.entries()){
          const k=[.053,.044,.032][i]
          this.tone(74,t+delay,1.24,k,'sine',.43,0,.009)
          this.tone(85.97,t+delay,.63,k*.61,'sine',.42,0,.005)
          this.tone(89.34,t+delay,.34,k*.34,'sine',.45,0,.003)
        }
        break
      case 'post':{
        const start=a.toss?.217:0,drop=a.toss?.785:(a.duration??.46)
        if(a.toss)this.breath(t+.073,.116,.124,5300,1660,'bandpass',0,.004)
        this.breath(t+start,.43,.27,740,4400,'bandpass',0,.12)
        for(const [i,n] of (a.bullseye?[74,78,81,86]:[69,74,78]).entries())f(start+i*.094,n,.154,(i-1)*.21)
        this.tone(52,t+drop,.22,.19,this.felt,0,0,.006,36)
        this.breath(t+drop+.018,.13,.244,1350,251)
        break
      }
      case 'impact':{
        const strength=clamp(a.force??1,.18,1)
        this.tone(48,t,.42,.29*strength,'sine',0,0,.003,24)
        this.breath(t,.75,.57*strength,1300,144,'lowpass')
        this.breath(t+.051,.39,.25*strength,5800,840)
        this.tone(a.material==='rock'?62:54,t+.096,.32,.076*strength,this.felt,0,0,.008,45)
        break
      }
      case 'reset':f(0,69,.085);f(.09,74,.081);break
      case 'carve':{
        const pan=-(a.sign??1)*.71,ice=a.surface==='ice'
        this.breath(t,.19,.121,ice?4120:1720,ice?1380:520,'bandpass',pan,.008)
        this.tone(ice?76:64,t+.016,.145,.059,'sine',0,pan,.006,ice?91:79)
        f(.085,ice?86:78,.071,-pan*.62)
        break
      }
      case 'pop':{
        const impulse=.35+.65*(a.power??1)
        for(let i=0;i<2;i++){
          const pan=i?.37:-.37
          this.tone(47+i*5,t+i*.028,.128,.126*impulse,this.felt,pan,0,.003,65+i*5)
          this.breath(t+i*.028,.137,.149*impulse,640,3250,'bandpass',0,.008,1.67,pan)
        }
        this.breath(t+.023,.42,.235*impulse,340,2210,'lowpass',0,.063)
        break
      }
      case 'land':{
        const pressure=clamp(a.load??.76,.08,1.22)
        const ice=a.surface==='ice',soft=a.surface==='powder'
        this.tone(soft?40:46,t,.16+pressure*.12,.22*pressure,'sine',0,0,.008,29)
        this.breath(t,soft?.58:.29,.15+.145*pressure,ice?4340:soft?1290:2480,ice?1030:234)
        for(let n=0;n<2;n++){
          const at=t+.014+n*.029
          this.tone(ice?74+n*5:60+n*2,at,.108,.046*pressure,this.felt,n?.35:-.35,0,.002,ice?68:47)
          this.breath(at,.063,.126*pressure,3560+n*884,1510)
        }
        if(a.timed){f(.038,81,.117,-.25);f(.134,88,.108,.25)}
        else if(a.flair>.44)f(.138,86,.053)
        break
      }
      case 'graze':this.breath(t,.21,.109,3500,640);break
      case 'lift':this.breath(t,.63,.28,430,3300,'bandpass',0,.103);break
      case 'boost':this.breath(t,.58,.21,305,1990,'bandpass',0,.095);this.tone(43,t,.53,.106,this.felt,0,0,.037,57);break
      case 'finish':
        // A ripple of mitten claps moves up both stands. Leave the
        // central channel open for the last notes of the delivery tune.
        for(let k=0;k<29;k++){
          const amp=.078+.067*Math.sin(.41*k)**2
          const pan=(k%2?1:-1)*(.39+.361*Math.cos(k*1.6)**2)
          const start=t+.063+k*.046+.081*Math.sin(k*1.717)
          this.breath(start,.071,amp,1341+657*Math.cos(k*2.62),489,'bandpass',0,.003,1.17,pan)
        }
        ;[62,66,69,74,78,81,86].forEach((n,i)=>f(i*.096,n,.17,(i-3)*.15))
        for(const n of [38,57,62,66,69])this.tone(n,t+.55,2.5,.098,this.reed,0,0,.15)
        this.breath(t+.48,1.25,.125,7100,2400,'highpass',0,.21);break
    }
  }
  playBeat(n,at,tick){
    const scene=this.scene,theme=themes[this.level]
    const race=scene==='ride',bar=Math.floor(n/6)%16,beat=n%6,phrase=Math.floor(n/96)
    const tones=voicings[theme.seq.split(' ')[bar]],bass=tones[0]
    const top=theme.tune[bar],shift=(phrase%2?-.04:0)
    const soft=scene==='home'||scene==='finish'
    const place=(key,pitch,len,gain,pan,wave=this.felt,attack=.009)=>{
      this.tone(pitch,at+key,len*tick,gain,wave,pan,1,attack)
    }
    if(beat===0){
      place(0,bass,7.5,.121,0,this.felt,.019)
      for(const i of [1,2,3])place((i-1)*.011,tones[i],8.85,.053,.3-i*.15,this.reed,.128)
    }
    if(beat===3)place(0,bass+(bar%2?7:12),3.55,.076,-.12)
    const a=[1,3,4,2,4,3][beat]
    place(0,tones[a]+(phrase%3===1?12:0),3.68,soft?.048:.083,.39*Math.sin(.52*n))
    const rhythm=top.length===4?[0,2,3,5]:top.length===3?[0,3,4]:top.length===2?[0,3]:[0]
    const j=rhythm.indexOf(beat)
    if(j>=0){
      const lead=top[j]+shift
      const dur=(rhythm[j+1]||6)-beat
      place(.012,lead,1.4+dur,.113,-.11,this.bell)
      if(race)place(.02,lead-12,dur+1,.069,.16,this.reed,.035)
    }
    if(race){
      if(beat===0||beat===3){
        this.tone(48,at,.221,.19,'sine',0,1,.004,30)
        this.breath(at,.123,.175,322,88,'lowpass',1)
      }
      if(beat===3||bar%4===3&&beat===5)this.breath(at,.166,.117,3250,1300,'bandpass',1,.01)
      if(beat%3!==0)this.breath(at,.08,.043,8100,4410,'highpass',1)
      if(beat===1||beat===5)place(.002,tones[4]+24,.77,.017,.43,this.bell)
    }
  }
  tick(a){
    if(!this.live||this.ctx.state!=='running')return
    this.mixAt(a,this.ctx.currentTime)
  }
  mixAt(a,t){
    const play=this.scene==='ride'
    if(this.scene==='pause'||this.pref.mute){this.due=t+.05;return}
    if(this.due<t-.15)this.due=t+.021
    const dt=60/(themes[this.level].tempo*(play?3:2.3))
    if(this.pref.music>0){
      while(this.due<t+.143){
        this.playBeat(this.step++,Math.max(t+.001,this.due),dt);this.due+=dt
      }
    }else this.due=t+.02
    const fx=this.pref.fx>0
    if(fx&&play&&a?.phase==='go'&&!a.waiting)this.foley.touch(a,t+.005)
    if(fx&&a?.phase==='festival')this.foley.finale(a,t+.005,this.pref.reduce)
    if(t-(this.lastWind??-1)<.044)return
    this.lastWind=t
    const wet=play&&a?.phase==='go'&&!a.waiting,speed=wet?a.speed/29:0
    const edge=wet&&!a.jump?speed*(.29+(a.skid||0)*.91+.29*(a.coil||0)+.21*(a.braking||0)):0
    const ice=a?.terrain==='ice'
    const cross=clamp(((a?.crosswind||0)-(a?.side||0))/10,-1,1)
    const gust=clamp(a?.gust||0,0,1)
    const relative=wet?clamp((a.pressure||a.speed)/30,0,1.46):0
    const load=clamp(a?.support??1,.22,1.3)
    const billow=wet?(a.fold||0):0
    const edgeNoise=edge*(.76+.24*load)
    const powder=a?.terrain==='powder'
    const inside=wet&&Number.isFinite(a.s)?shelter(a.route?.level,a.s,a.x):0
    this.gallery?.gain.setTargetAtTime(.64*inside,t,.055)
    const gains=[
      wet?(.034+relative*.146)*(1-.56*inside):.036,
      edgeNoise*(ice?.112:.056),
      edgeNoise*(ice?.038:powder?.214:.136),
      relative*(.023+gust*.059+.071*billow)*(.94+.06*Math.cos(t*4.6)),
      relative*billow*.016,
      edgeNoise*(ice?.056:.038)*(.86+.14*Math.cos(t*29.3))
    ]
    const freqs=[294+905*relative*(1-.63*inside),ice?4250:powder?1810:2480,
      376+334*speed,487+relative*547+134*gust,2910+711*Math.sin(t*2.3),
      (ice?565:182)+101*speed+11*Math.cos(t*6)]
    const pan=[-.17*cross,.37*(a?.lean||0),-.33*(a?.lean||0),-.81*cross,.62*cross,.21*(a?.lean||0)]
    for(let i=0;i<this.tracks.length;i++){
      const lane=this.tracks[i]
      lane.amp.gain.setTargetAtTime(gains[i],t,i===1?.036:.078)
      lane.filter.frequency.setTargetAtTime(freqs[i],t,.069)
      lane.sound.playbackRate.setTargetAtTime(.57+speed*.83+i*.054,t,.079)
      lane.pan?.pan.setTargetAtTime(pan[i],t,.129)
    }
    const boosting=wet&&a.boost>.38
    if(boosting&&!this.was)this.hit('boost',{},t+.003)
    this.was=boosting
  }
}
