import {icon} from './ink.mjs'
import {local,btn} from './ui.mjs'
import {timecode} from './route.mjs'

const labels={
  en:{watch:'Watch run',exit:'Results',jump:'Next air star',finish:'Finish',play:'Play',pause:'Pause',start:'Play again',
    camera:'Camera',lens:['Chase','Rails','Portrait','Aerial'],speed:'Playback speed',seek:'Move through the run',
    rewind:'Replay',photo:'Photo',status:'Gates'},
  es:{watch:'Ver carrera',exit:'Resultado',jump:'Siguiente estrella aérea',finish:'Meta',play:'Reproducir',pause:'Pausa',start:'Repetir',
    camera:'Cámara',lens:['Persecución','Patines','Retrato','Aérea'],speed:'Velocidad',seek:'Recorrer la carrera',
    rewind:'Repetición',photo:'Foto',status:'Arcos'}
}
const change=(el,s)=>{
  if(el.textContent!==s)el.textContent=s
}
export function watchButton(p){
  const l=labels[p.lang]
  return btn('watch',l.watch,icon('play')+l.watch,'watch')
}
export function controls(c,p,f){
  const l=labels[p.lang]
  const when=n=>100*n/f.total
  const dots=f.tape.markers.map(m=>`<i class="${m.high?'leap':''}" style="left:${when(m.frame)}%"></i>`).join('')
  return `<section class="film" aria-label="${l.rewind}">
    <div class="reelTitle"><div><b>${l.rewind} · ${local(c,f.race.course.name)}</b>
      <span id="arcs"></span></div>${btn('dismissFilm',l.exit,icon('back')+l.exit)}</div>
    <div class="transport">
      <div class="filmTrack">
        <div class="timeline" aria-hidden="true"><b id="travel"></b>${dots}</div>
        <input type="range" id="shuttle" aria-label="${l.seek}" min="0" max="${f.total}" step="1" value="0">
      </div>
      <div class="filmKeys">
        ${btn('rollFilm',l.pause,icon('pause'),'roller')}
        <div class="filmTime"><b id="moment"></b><span> / ${timecode(f.duration)}</span></div>
        ${btn('jumpFilm',l.jump,icon('star')+icon('next'),'skipStar')}
        ${btn('speedFilm',l.speed,'1×','cadence')}
        ${btn('viewFilm',l.camera,icon('pass')+'<span id="lensKind"></span>','filmLens')}
        ${btn('plateFilm',l.photo,icon('camera')+'<span>'+l.photo+'</span>','exposure')}
      </div>
    </div>
  </section>`
}
const speak=(node,t)=>{
  if(node.title!==t){node.title=t;node.setAttribute('aria-label',t)}
}
export function readout(root,f,p){
  const l=labels[p.lang]
  const query=k=>root.querySelector(k)
  const roll=query('.roller'),rate=query('.cadence'),lens=query('.filmLens')
  if(!roll)return
  const word=f.playing?l.pause:f.frame===f.total?l.start:l.play
  if(roll.title!==word){
    speak(roll,word)
    roll.innerHTML=icon(f.playing?'pause':f.frame===f.total?'replay':'play')
  }
  change(rate,f.speed+'×')
  speak(rate,l.speed+' · '+f.speed+'×')
  speak(lens,l.camera+' · '+l.lens[f.view])
  change(query('#lensKind'),l.lens[f.view])
  change(query('#arcs'),f.race.finished?l.finish+' · '+timecode(f.race.time):l.status+' · '+f.race.lit+'/'+f.race.course.lights)
  const track=query('#shuttle'),moment=timecode(f.time)
  change(query('#moment'),moment)
  track.value=f.frame
  track.setAttribute('aria-valuetext',moment+' / '+timecode(f.duration))
  query('#travel').style.transform='scaleX('+f.frame/f.total+')'
}
export function nextStar(f){
  const markers=f.tape.markers.filter(m=>m.high)
  const p=markers.find(m=>m.frame>f.frame+12)||markers[0]
  return p?.frame??0
}
