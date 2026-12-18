import {approach,minRoll,windup} from './press.mjs'

const text={
  en:{
    turn:'Brake into a turn',guide:'At speed, steer and brake together. Release the brake when the runners flash green. Straighten the sled to carry speed out of the slide.',edge:['Carving','Release brake','Clean turn'],
    title:'Jump & land',short:'Jump',press:'Hold to jump',release:'Release',flight:'In flight',
    set:'Set',ready:'Brace now',clean:'Soft landing',soft:'Braced',rolling:'Get moving',
    keys:'Hold X or the right bumper as you ride. Release to jump. A longer press carries you over low rocks.',
    touch:'Hold the jump button while moving. Let go to jump over a rock.',
    catch:'Press again as the ring turns green just before landing. Hold through touchdown to carry speed into the next turn.'
  },
  es:{
    turn:'Frena al girar',guide:'A velocidad alta, gira y frena a la vez. Suelta el freno cuando los patines se iluminen en verde. Endereza el trineo para salir del derrape sin perder tanto impulso.',edge:['Girando','Suelta el freno','Giro limpio'],
    title:'Salto y aterrizaje',short:'Saltar',press:'Mantén para saltar',release:'Suelta',flight:'En el aire',
    set:'Listo',ready:'¡Amortigua!',clean:'Caída suave',soft:'Amortiguado',rolling:'Toma velocidad',
    keys:'En marcha, mantén X o el botón superior derecho del mando. Suelta para saltar. Carga el salto para pasar por encima de las rocas bajas.',
    touch:'Mantén el botón de salto en marcha. Suelta para pasar por encima de una roca.',
    catch:'Cuando el aro se ponga verde, justo antes de tocar la nieve, vuelve a pulsar. Mantén hasta aterrizar para conservar velocidad en la siguiente curva.'
  }
}
const mark=`<svg class="jumpMark" aria-hidden="true" viewBox="0 0 50 50">
  <circle cx="25" cy="25" r="21" stroke="currentColor" stroke-opacity=".24" stroke-width="2" fill="none"/>
  <circle class="stroke" cx="25" cy="25" r="21" pathLength="100" fill="none" stroke-width="3.5" stroke-linecap="round" transform="rotate(-90 25 25)" stroke="currentColor"/>
  <g class="liftMark" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
    <path d="M13 31q7-2 12-14 6 12 12 14M22 34l5-2" stroke-width="3.25"/>
    <path d="M21 13l4-4 4 4" stroke-width="2.3"/>
  </g>
</svg>`
export function lesson(pref){
  const l=text[pref.lang]
  return `<div class="lesson learnPop">${mark}<div><b>${l.title}</b><p class="instructionKeys">${l.keys}</p><p class="instructionTouch">${l.touch}</p><p>${l.catch}</p><b class="bendHead">${l.turn}</b><p>${l.guide}</p></div></div>`
}
export function springKey(pref){
  const l=text[pref.lang]
  return `<div class="edging" id="edging" hidden><i></i><b></b></div><button id="spring" type="button" data-drive="pump" aria-label="${l.title}" class="spring" title="${l.keys} ${l.catch}">
     ${mark}<span id="springText">${l.press}</span><kbd id="springKey">X</kbd>
  </button>`
}
export function gauge(m,p,a,gamepad,open){
  const l=text[p.lang],btn=m.spring
  if(!btn)return
  const led=m.edging
  if(led){
    const cut=a.carved>.17?2:a.edgeReady?1:a.bite>.16&&a.plant>0&&a.plant<=.89?0:-1
    led.hidden=cut<0||a.phase!=='go'||a.jump>.001
    if(cut>=0){
      led.lastElementChild.textContent=l.edge[cut]
      led.dataset.cut=cut
      led.style.setProperty('--tilt',String(a.arcSide))
      led.style.setProperty('--heat',(cut?1:a.bite).toFixed(3))
    }
  }
  const flying=a.jump>.001
  const eta=approach(a,open)
  const caught=a.finishPulse>0&&(a.arrival==='clean'||a.arrival==='braced')
  const slow=a.speed<minRoll,restricted=a.braking>.72||a.lock>0
  const kind=flying?a.pressedInAir?'set':eta>.17?'ready':'flight':a.windup?'release':
    caught?a.arrival==='clean'?'clean':'soft':slow?'rolling':'press'
  const show=a.phase==='go'&&(flying||a.speed>2.6||btn.classList.contains('active')||a.windup>0)
  btn.hidden=!show
  if(!show)return
  const power=a.windup/windup
  const ring=Math.round(100*(flying?(a.pressedInAir?1:eta):caught?1:power))
  const key=gamepad?'RB':'X'
  if(m.springKey.textContent!==key)m.springKey.textContent=key
  if(btn.dataset.mode!==kind){
    btn.dataset.mode=kind
    m.springText.textContent=l[kind]
    btn.setAttribute('aria-label',l.title+' · '+l[kind])
  }
  btn.classList.toggle('full',power>=.999)
  btn.classList.toggle('cool',!flying&&!caught&&(restricted||slow))
  if(m.dash!==ring){
    btn.style.setProperty('--charged',String(ring))
    m.dash=ring
  }
}
