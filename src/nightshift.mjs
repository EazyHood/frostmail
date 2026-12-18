import {watchButton} from './screening.mjs'
import {btn,circle,go,local,toggle} from './ui.mjs'
import {icon as I} from './ink.mjs'
import {springKey,lesson,gauge} from './landing.mjs'
import {courses} from './circuit.mjs'
import {timecode} from './route.mjs'
import {lantern,vignette} from './storyboard.mjs'
import {approach} from './press.mjs'

const words={
 en:{title:'Lantern runs',manual:'Manual',home:'Main menu',help:'How to race',lit:'Lights on!',
     short:'Light the gates in order. Jump through gold stars and brace on green.',
     touch:'Steer with the arrows. Hold boost for speed. Hold the jump button on gold and let go when the prompt changes.',
     keys:'Steer with A and D or the left stick. Hold W or A on a gamepad to boost. Brake with S or B on a gamepad.',
     jump:'Hold to load',release:'Let go!',brace:'Brace',clean:'Soft landing',lost:'Off course',
     detail:'The sled moves on its own. Slip between the lanterns. Cross the middle of each gate to refill boost faster. Miss a gate and you return to the last light with a 2 s penalty.',
     stars:'Earn one star for finishing and another for beating the clock. For the last one, jump through every gold star and stick at least one soft landing after a jump you started.',
     guide:'Assist steers for you. You still control jumps, landings and boost. Steer to take over.',
     lamp:'Gates',air:'Air stars',lock:'Finish the run to unlock',dye:'Uniform',original:'Poppy',
     switch:'Choose a uniform',wear:'Wear',worn:'Wearing',plus:'New uniform',cleanGoal:'One soft landing',
     goal:'All gates',par:'Time to beat',red:'Missed gate',bounce:'Missed a star',star:'Air star',
     record:'Best time',return:'Last gate',all:'All nine stars!',pressure:'Hold',good:'Straight through',now:'This run',more:'Next run',hit:'Collision',
     prompt:'Go through the lights',time:'Target',won:'Route lit',ready:'Ready',run:'Start',start:'Light the route',
     hint:'Hold and release to jump. Press again on green.',extra:'New record',count:'stars',note:'A note from',mode:'Change steering on the route map before starting a new run.'},
 es:{title:'Faroles',manual:'Manual',home:'Menú principal',help:'Cómo correr',lit:'¡Ruta iluminada!',
     short:'Enciende los faroles en orden. Salta por las estrellas doradas y amortigua en verde.',
     touch:'Gira con las flechas. Mantén el impulso para acelerar. Carga el salto cuando veas la señal dorada y suelta al cambiar el aviso.',
     keys:'Gira con A y D o la palanca izquierda. Acelera con W o el botón A del mando. Frena con S o el botón B del mando.',
     jump:'Carga el salto',release:'¡Suelta!',brace:'Amortigua',clean:'Caída suave',lost:'Fuera de ruta',
     detail:'El trineo avanza solo. Pasa entre los faroles. Si cruzas por el centro, recuperas más impulso. Si fallas una puerta, vuelves al farol anterior con 2 s de penalización.',
     stars:'Ganas una estrella por llegar y otra por batir el tiempo. Para la tercera, recoge todas las estrellas doradas en el aire y amortigua bien al menos un salto que hayas iniciado tú.',
     guide:'La asistencia guía el trineo. Tú controlas el salto, la caída y el impulso. Gira para tomar el control.',
     lamp:'Puertas',air:'Estrellas aéreas',lock:'Completa la ruta para desbloquear',dye:'Uniforme',original:'Amapola',
     switch:'Elige uniforme',wear:'Vestir',worn:'En uso',plus:'Nuevo uniforme',cleanGoal:'Una caída suave',
     goal:'Todas las puertas',par:'Tiempo a batir',red:'Puerta perdida',bounce:'Se escapó una estrella',star:'Estrella aérea',
     record:'Mejor tiempo',return:'Último farol',all:'¡Las nueve estrellas!',pressure:'Mantén',good:'Por el centro',now:'Esta vuelta',more:'Siguiente ruta',hit:'Choque',
     prompt:'Cruza los faroles',time:'Meta',won:'Ruta iluminada',ready:'Prepárate',run:'Iniciar',start:'Encender la ruta',
     hint:'Mantén y suelta para saltar. Vuelve a pulsar en verde.',extra:'Nuevo récord',count:'estrellas',note:'Una nota de',mode:'Elige el tipo de giro antes de comenzar una nueva carrera.'}
}
export function ticket(c,p,count){
  const l=words[p.lang]
  return btn('lanterns',l.title,lantern+`<span>${l.title}</span>`+(count?`<b>${count}/9</b>`:''),'nightPass')
}
const stars=(n,l)=>`<div class="pins" aria-label="${n}/3 ${l.count}">${[1,2,3].map(i=>`<i class="${i<=n?'won':''}">${I('star')}</i>`).join('')}</div>`
const row=(a,ic,n)=>btn(a,n,I(ic)+n,'rowbtn')
const pal=(c,l,b,id)=>{
  const q=courses[id-1]
  return {name:q?local(c,q.dye):l.original,hue:q?q.hue:'#ee4625',selected:b.colour===id}
}
function wardrobe(c,l,b){
  const render=[0,1,2,3].map(i=>{
    const {name,hue,selected}=pal(c,l,b,i),ok=b.unlocked(i)
    const title=ok?name:l.lock+' · '+local(c,courses[i-1].name)
    return `<button class="swatch" type="button" title="${title}" aria-label="${title}" aria-pressed="${selected}" data-act="wear${i}" style="--dye:${hue}" ${ok?'':'disabled'}><i>${selected?I('done'):ok?'':i}</i></button>`
  }).join('')
  return `<div class="dyers"><div><small>${l.dye}</small><strong>${pal(c,l,b,b.colour).name}</strong></div>${render}</div>`
}
export function board(c,p,b){
  const l=words[p.lang]
  const slips=courses.map(q=>{
    const n=q.number,t=b.entries[n][+p.guide],name=local(c,q.name)
    return `<button type="button" class="raceSlip" data-act="lamp${n}" aria-label="${l.run} · ${name}">
      <span class="cut">${vignette(n)}</span>
      <span class="itineraryName"><b>${name}</b><small>${q.lights} ${l.lamp.toLowerCase()} · ${q.par} s</small></span>
      <span class="trophies">${stars(t.stars,l)}<small>${t.ms?timecode(t.ms/1000):Math.round(q.length)+' m'}</small></span>${I('next')}
    </button>`
  }).join('')
  return [l.title,`<p class="nightLead">${l.short}</p>
    <div class="nightOptions">${toggle(c.assist,p.guide,'guide')}${btn('lightHelp',l.help,I('book')+l.help,'bare')}</div>
    <div class="slips">${slips}</div>${wardrobe(c,l,b)}
    <div class="nightRecord"><span>${I('star')} ${b.total}/9</span><span>${b.saved?c.health:c.nosave}</span></div>`]
}
export function details(c,p){
  const l=words[p.lang]
  return [l.help,`<div class="lessons"><div class="lesson">${lantern}<div><b>${l.prompt}</b><p>${l.detail}</p>
    <p class="instructionKeys">${l.keys}</p><p class="instructionTouch">${l.touch}</p></div></div>
    ${lesson(p)}<div class="lesson">${I('star')}<div><b>${l.air}</b><p>${l.stars}</p></div></div>
    <div class="lesson">${I('go')}<div><b>${c.assist}</b><p>${l.guide}</p><p>${l.mode}</p></div></div></div>${go('close',c.back,'back')}`]
}
export function paused(c,p,r){
  const l=words[p.lang],q=r.course
  return [c.paused,`<div class="dialogroute">${local(c,q.name)} · ${r.lit}/${q.lights} · ${timecode(r.time)}</div>
    ${go('resume',c.resume,'play')}${row('lightHelp','book',l.help)}${row('camera','camera',c.snapshot)}
    ${r.state==='running'?row('backLight','return',l.return+' · +2 s'):''}
    ${row('settings','settings',c.settings)}${row('lamp'+q.number,'replay',c.restart)}
    ${row('lightMap','pass',l.title)}${row('valleyFront','back',l.home)}`]
}
export function receipt(c,p,r,b){
  const q=r.course,n=q.number,l=words[p.lang],d=pal(c,l,b,n+1)
  const best=b.entries[n][+r.guide],time=r.time<=q.par,all=r.high===q.air.length&&r.clean>0
  const line=(label,v,got)=>`<div class="checkGoal ${got?'won':''}">${I('star')}<span>${label}</span><b>${v}</b></div>`
  const title=b.total===9&&r.stars===3?l.all:l.lit
  const stamp=d.selected?l.worn:b.newColour?l.plus:l.wear
  return `<section class="receipt"><div class="paper nightEnd">
    <div class="endHeading"><div><small>${local(c,q.name)} · ${r.guide?c.assist:l.manual}</small><h2>${title}</h2></div><span class="cut">${vignette(n)}</span></div>
    <div class="nightTime"><b>${timecode(r.time)}</b><span>${b.improved?c.best:l.record+' '+timecode(best.ms*.001)}${r.penalty?`<small>+${r.penalty} s</small>`:''}</span></div>
    <div class="nightChecklist">
    ${line(l.goal,r.lit+'/'+q.lights,true)}${line(l.par,q.par+' s',time)}
    ${line(l.air+' + '+l.cleanGoal.toLowerCase(),r.high+'/'+q.air.length+' · '+Math.min(r.clean,1)+'/1',all)}</div>
    <p class="warmLetter">${local(c,q.answer)} <b>— ${q.from}</b></p>
    <div class="endStrip"><button type="button" class="wearing" style="--dye:${d.hue}" data-act="wear${n+1}" aria-pressed="${d.selected}" ${d.selected?'disabled':''}><i></i>${stamp} · ${d.name}${d.selected?I('done'):I('next')}</button>${watchButton(p)}</div>
    ${b.saved?'':`<small>${c.nosave}</small>`}
    ${n===2?go('lightMap',l.title,'pass'):go('lamp'+(n+1),l.more,'go')}
    <div class="again">${btn('lamp'+n,c.again,I('replay')+c.again,'bare')}${n===2?'':btn('lightMap',l.title,lantern+l.title,'bare')}${btn('valleyFront',l.home,I('back')+l.home,'bare')}</div>
  </div></section>`
}

// Plot directly from the surveyed gate centres. The compass in the middle
// stays relative to the sled, while the miniature paper chart keeps north up.
function routeCard(q){
  const px=q.line.map(g=>g.x),pz=q.line.map(g=>g.z)
  const x=(Math.min(...px)+Math.max(...px))/2,z=(Math.min(...pz)+Math.max(...pz))/2
  const s=Math.max(Math.max(...px)-Math.min(...px),Math.max(...pz)-Math.min(...pz))*1.25
  const to=p=>Math.round(p*100)/100
  return `<svg viewBox="${x-s/2} ${z-s/2} ${s} ${s}" class="lakes" aria-hidden="true">
    <polyline stroke="#90cce0" stroke-width="${s*.015}" fill="none" points="${q.line.map(p=>to(p.x)+','+to(p.z)).join(' ')}"/>
    ${q.line.slice(1).map(p=>`<circle cx="${p.x}" cy="${p.z}" r="${s*(p.high?.035:.021)}" fill="${p.high?'#ffd06b':'#9ccdda'}" id="knot${p.i}"/>`).join('')}
    <g id="needle"><path transform="scale(${s*.0052})" fill="#ff6336" stroke="#fff8db" stroke-width="3" d="M0-13 10 11 0 7-10 11Z"/></g>
  </svg>`
}
export function hud(c,p,r){
  const l=words[p.lang],q=r.course
  const pad=(key,ico,n)=>`<button class="drive" type="button" aria-label="${n}" data-drive="${key}">${I(ico)}</button>`
  return `<section id="lap" class="hud roam lightRace">
   <div class="rush" id="rush"></div>
   <div class="topclock"><span>${I('time')}<b id="elapsed"></b></span><small id="paceName">${l.time} · ${q.par} s</small><small id="gap" hidden></small></div>
   <div class="scorebox"><div class="counters"><span>${lantern}<b id="posted">0</b>/${q.lights}</span><span>${I('star')} <b id="found">0</b>/${q.air.length}</span></div>${circle(c.pause,'pause')}</div>
   <div class="routeCompass"><span class="dir" id="turnTo">${I('go')}</span><strong id="toNext"></strong><i id="approach"></i></div>
   <div class="valleyReadout">${routeCard(q)}<div><span><b id="velocity">0</b> km/h</span><small>${c.boost} <kbd id="tuckKey">W</kbd></small><div class="meter"><div id="power"></div></div></div></div>
   <div id="goldCue" hidden><b></b><kbd></kbd></div>
   <div class="counter" id="count"></div>
   <div class="brief" id="brief"><b>${local(c,q.name)}</b><p>${local(c,q.story)}</p></div>
   ${springKey(p)}
   <div class="pad padL">${pad('left','prev',c.left)}${pad('right','next',c.right)}</div>
   <div class="pad padR">${pad('brake','brake',c.brake)}${pad('boost','up',c.boost)}</div>
  </section>`
}
export function message(m,p,r,e){
  const l=words[p.lang]
  const n=e.kind==='miss'?e.reason==='gate'?l.red:e.reason==='lost'?l.lost:e.reason==='hit'?l.hit:l.return:
    e.kind==='light'?e.high?l.star:e.missedAir?l.bounce:'':
    e.kind==='land'&&e.timed?l.clean:e.kind==='glory'?l.lit:''
  if(!n)return ''
  m.note=n+(e.kind==='miss'?'  +2 s':'')
  m.mood=e.kind==='miss'?'miss':e.kind==='land'?'soft':e.kind==='glory'?'end':'prize'
  m.until=r.seconds+(m.mood==='end'?3:m.mood==='miss'?1.15:.94)
  return m.note
}
const put=(el,t)=>{if(el.textContent!==String(t))el.textContent=t}
export function refresh(m,c,p,r,b,pad){
  const a=r.sled,q=r.course,l=words[p.lang]
  const ready=r.state==='ready'
  m.brief.hidden=!ready
  m.lap.classList.toggle('onMark',ready)
  m.lap.classList.toggle('retrace',r.state==='rewind')
  put(m.elapsed,timecode(r.time))
  m.elapsed.classList.toggle('late',r.time>q.par)
  m.gap.hidden=!p.ghost||b.delta===null
  if(!m.gap.hidden){
    put(m.gap,(b.delta<0?'−':'+')+Math.abs(b.delta).toFixed(2)+' s')
    m.gap.classList.toggle('behind',b.delta>0)
  }
  put(m.posted,r.lit);put(m.found,r.high)
  put(m.velocity,Math.round(a.speed*3.6));put(m.tuckKey,pad?'A':'W')
  m.power.style.transform='scaleX('+r.fuel.toFixed(4)+')'
  m.rush.style.opacity=p.reduce?0:a.boost*.59
  m.needle.setAttribute('transform',`translate(${a.x.toFixed(1)} ${a.z.toFixed(1)}) rotate(${(a.yaw*57.296).toFixed(1)})`)
  if(m.was!==r.lit){
    m.was=r.lit
    for(let i=1;i<=q.lights;i++){
      m['knot'+i].classList.toggle('litGate',i<=r.lit)
      m['knot'+i].classList.toggle('nextGate',i===r.lit+1)
    }
    put(m.toNext,!r.target?c.line:r.target.high?l.star:l.lamp+' · '+(r.lit+1))
  }
  m.turnTo.style.transform='rotate('+(r.bearing-Math.PI*.5).toFixed(4)+'rad)'
  put(m.approach,r.target?Math.ceil(r.left)+' m':'')
  gauge(m,p,a,pad,true)
  if(ready)return
  if(r.seconds>.57)put(m.count,'')
  const cue=r.cue,brace=approach(a,true)>.17&&!a.pressedInAir
  const hop=cue==='release'&&!a.windup?'':cue
  const key=pad?'RB':'X',btn=m.goldCue
  const msg=brace?l.brace:hop==='hold'?l.jump:hop==='release'?l.release:r.seconds<m.until?m.note:''
  const mood=brace?'soft':hop||m.mood||''
  btn.hidden=!msg
  if(msg){
    put(btn.firstElementChild,msg)
    put(btn.lastElementChild,hop||brace?key:'')
    if(btn.dataset.mood!==mood)btn.dataset.mood=mood
  }
  // The shared jump control normally invites release once pressed. Here
  // the gate has a known arrival time. Keep both prompts in sync.
  if(hop==='hold'&&a.windup>0){
    put(m.springText,l.pressure)
    m.spring.setAttribute('aria-label',l.jump)
    m.spring.dataset.mode='holding';m.spring.classList.remove('full')
  }
}
