import {yachtRun} from './sailing.mjs'
import {gait,herdSize} from './caravan.mjs'
import {approach,windup} from './press.mjs'
import {clamp,ramp} from './route.mjs'

// The body of the sound comes from the sustained runner and wind beds.
// These short transients use changes in pressure, not the render cadence.
export class Foley{
  constructor(mix){this.mix=mix;this.reset()}
  reset(){
    this.charge=0;this.cue=false;this.rasp=0;this.fold=0;this.nextFlap=0;this.lastBeat=-1
    this.hoof=[];this.canvas=[];this.audible='';this.pulse=-1;this.lastS=-1;this.ding=false
    this.joint=-1;this.sparks=-1;this.festival=-1;this.carveAt=0
  }
  touch(a,t){
    const mix=this.mix
    if(Number.isFinite(a.s)&&a.route)this.passBy(a,t)
    const load=(a.windup||0)/windup
    const side=clamp((a.lean||0)*.7,-.68,.68)
    if(load>0){
      for(const [j,q] of [.04,.43,.77,1].entries()){
        if(this.charge>=q||load<q)continue
        mix.tone(51+3*j,t,.093,.052,mix.felt,side,0,.003,46+3*j)
        mix.breath(t,.092,.131,745+135*j,370,'bandpass',0,.003,3.93,side)
        if(j===3)mix.tone(76,t+.018,.152,.046,mix.bell,.21)
      }
    }
    this.charge=load
    if(!a.jump)this.cue=false
    if(a.jump&&!this.cue&&approach(a,Number.isFinite(a.z))>.17){
      this.cue=true
      if(!a.pressedInAir){
        // One light wooden knock. The answer is the chime on contact.
        mix.tone(72,t,.098,.089,mix.felt,0,0,.005,76)
        mix.breath(t,.041,.076,2120,780)
      }
    }
    const flap=a.fold||0
    if(flap>.29&&this.fold<=.29||flap<.49&&this.fold>=.49){
      const open=flap>this.fold
      for(let j=0;j<3;j++)mix.breath(t+.043*j,.134,.119-j*.012,open?4920:1215,open?980:3910,'bandpass',0,.006,2.32,(j-1)*.59)
    }
    this.fold=flap
    if(flap>.51&&t>this.nextFlap){
      const flutter=clamp(.15+.73*(a.gust||0)+.47*Math.abs(a.wingBank||0)+.18*(a.braking||0),0,1)
      this.nextFlap=t+.116+(.43-.278*flutter)*mix.random()
      const pan=mix.random()>.5?.74:-.74
      mix.breath(t,.094,.019+flutter*.073,3710,1030,'bandpass',0,.009,1.73,pan)
    }

    const ice=a.terrain==='ice'
    const effort=clamp((a.skid||0)*.75+.51*Math.abs(a.drift||0)+.39*(a.braking||0),0,1)
    const cut=a.jump?0:effort*ramp(a.speed,5,20)
    if(cut>.44&&this.rasp<=.44&&t>=this.carveAt){
      this.carveAt=t+.31
      mix.breath(t,ice?.43:.29,.088+.143*cut,ice?3910:2710,ice?1830:317,'bandpass',0,.044,1.71,side)
      if(ice)mix.tone(77.5,t,.209,.029*cut,mix.reed,side,0,.043,64)
    }
    this.rasp=cut
  }
  // Echoes of work beside the run. Evaluate the next blade or joint
  // from the clock, never a queue of missed sounds after a respawn.
  passBy(a,t){
    const k=a.route.level,s=a.s,m=this.mix
    if(k===2&&Math.abs(s-582)<39&&!m.pref?.reduce){
      this.hooves(a,t)
    }else this.hoof.length=0
    if(!k&&s>475&&s<684&&a.sailing&&!m.pref?.reduce)this.regatta(a,t)
    else this.canvas.length=0
    const mill=k===0&&Math.abs(s-279)<39
    const air=k===2&&Math.abs(s-1171)<71
    const cable=k===1&&(Math.abs(s-328)<33||Math.abs(s-837)<33)
    const at=mill?279:air?1171:cable?(s<500?328:837):0
    if(this.audible!==at||s<this.lastS-.5){
      this.audible=at;this.pulse=-1;this.ding=false
    }
    this.lastS=s
    if(!at)return
    const d=at-s,relative=(air?-6:mill?-17:s<500?10:-10)-a.x
    const pan=clamp(relative/Math.hypot(relative,d,9),-.85,.85)
    const near=ramp(Math.abs(d),air?69:mill?38:32,5)
    const shift=d/Math.hypot(relative,d,12)*clamp(a.speed/28,0,1.15)
    if(cable&&d<16&&!this.ding){
      this.ding=true
      m.tone(78+.73*shift,t,.743,.066,m.bell,pan,0,.004)
      m.tone(83+.61*shift,t+.146,.637,.041,m.bell,-pan,0,.005)
    }
    const frequency=mill?.487*24/(2*Math.PI):air?11.23*3/(2*Math.PI):3.35
    const tick=Math.floor(t*frequency)
    if(this.pulse===tick)return
    this.pulse=tick
    if(mill){
      m.breath(t,.638,near*.219,1576,731,'bandpass',0,.083,.859,pan)
      m.breath(t+.119,.355,near*.122,4700,2495,'highpass',0,.018,.81,pan)
      m.tone(50+shift,t+.026,.186,near*.058,m.felt,pan,0,.004,43)
    }else if(air){
      const f=39+1.43*shift
      const w=.082*near*(tick%3?.86:1)
      m.tone(f,t,.371,w,m.reed,pan,0,.071,f-.283)
      m.tone(f+12.11,t+.026,.271,w*.471,m.felt,pan+.088,0,.053,f+11.621)
      m.breath(t,.268,w*1.35,448,237,'lowpass',0,.027,.921,pan)
    }else{
      m.breath(t,.129,.071*near,2587,1338,'bandpass',0,.014,1.31,pan)
      m.tone(54+shift,t+.014,.196,.031*near,m.felt,pan,0,.011,47)
    }
  }
  regatta(a,t){
    const m=this.mix
    for(let i=0;i<2;i++){
      const {s,x,speed}=yachtRun(i,a.sailing)
      const d=s-a.s,dx=x-a.x
      const range=Math.hypot(d,dx)
      const pan=clamp(dx/range,.28,.87)
      const gain=ramp(range,54,11)*ramp(speed,1.5,10.4)
      const beat=Math.floor((s+i*2.793)/3.91)
      const previous=this.canvas[i]
      this.canvas[i]=beat
      if(gain<.042||previous===undefined||beat!==previous+1)continue
      // Linen snaps, then the pulleys of the mainsheet tap the deck.
      const shift=.06*d*(a.speed-speed)/range
      m.breath(t,.194,gain*.094,2180+shift*172,710,'bandpass',0,.014,1.25,pan)
      if(beat%3)continue
      m.tone(67+i*5+shift,t+.056,.142,gain*.039,m.felt,pan,0,.005)
      m.tone(75+i*5+shift,t+.139,.087,gain*.024,m.bell,pan,0,.003)
    }
  }
  // Soft wooden footfalls and two staggered collar bells travel
  // across the span. A tick jumps straight to now after a suspension.
  hooves(a,t){
    const m=this.mix,d=582-a.s
    for(let n=0;n<herdSize;n++){
      const {u,strike}=gait(n,a.elapsed??t)
      const old=this.hoof[n]
      this.hoof[n]=strike
      if(old===undefined||old+1!==strike||Math.abs(u)>15.3)continue
      const lateral=u-a.x,reach=Math.hypot(lateral,d,13)
      const amp=.053*ramp(Math.abs(d),39,7)*ramp(Math.abs(lateral),14.7,1.5)
      if(amp<.002)continue
      const pan=clamp(lateral/reach,-.71,.71)
      const pitch=.733*d/reach*clamp(a.speed/26,0,1.1)
      m.breath(t,.103,amp*.813,1844,763,'bandpass',0,.003,1.8,pan)
      m.tone(60+(strike%2)*1.5+pitch,t,.083,amp*.422,m.felt,pan,0,.004,46.24)
      if((strike+n)%3===0){
        m.tone(88+pitch,t+.018,.412,amp*.392,m.bell,pan,0,.003)
        m.tone(95.21+pitch,t+.058,.26,amp*.21,m.bell,pan,0,.002)
      }
    }
  }
  finale(a,t,reduce){
    const mix=this.mix
    const now=a.ending
    if(now<this.festival){this.joint=this.lastBeat=this.sparks=-1}
    this.festival=now
    if(!Number.isFinite(now)||now<.21||now>9.3)return
    // Two exhaust beats per revolution of a .956 m driving wheel. Wheel
    // flanges cross the rail joints in pairs. Don't replay a backlog on skip.
    const pass=now+(reduce?1.86:0)
    const body=(.17+.83*ramp(pass,.65,3.16))*(1-.78*ramp(pass,4.62,8.22))
    const pan=clamp((3.84-pass)*.36,-.72,.78)
    const beat=Math.floor(pass*24.4/(Math.PI*.956))
    if(beat!==this.lastBeat){
      this.lastBeat=beat
      const heavy=beat%2===0?body:body*.76
      mix.breath(t,.131,heavy*.211,860,193,'lowpass',0,.015,1.19,pan)
      mix.tone(39.1+pan*1.3,t,.146,.082*heavy,mix.felt,pan,0,.011,31)
    }
    const joint=Math.floor(pass*24.4/11.45)
    if(joint!==this.joint){
      this.joint=joint
      for(let i=0;i<2;i++){
        const p=t+.084*i
        mix.tone(51.41-2*i,p,.213,body*.098,mix.felt,pan,0,.004,42)
        mix.breath(p,.082,body*.167,1820,418,'bandpass',0,.006,2.51,pan)
      }
    }
    const shell=Math.floor((now-.832)*1.34)
    if(!reduce&&shell>=0&&shell!==this.sparks){
      this.sparks=shell
      const pos=.62*Math.cos(1.893*shell+.371)
      const amp=shell===9?.183:.112
      mix.tone(36,t,.46,amp,'sine',pos,0,.01,21)
      mix.breath(t,.91,amp*1.64,730,121,'lowpass',0,.011,1.93,pos)
      for(let k=0;k<5;k++)
        mix.breath(t+.061+.283*mix.random(),.125,amp*.321,4530,1260,'bandpass',0,.001,1.24,pos*(.36+mix.random()))
      if(shell===9)for(let k=0;k<3;k++)mix.chime([79,83,88][k],t+.117*k,.126,.34*(k-1))
    }
  }
}
