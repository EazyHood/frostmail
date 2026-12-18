import {lesson,springKey} from './landing.mjs'
import {brand,tools,btn,circle,go,local,toggle} from './ui.mjs'
import {icon as I,printStamp} from './ink.mjs'
import {ticket} from './nightshift.mjs'
import {rosette} from './wax.mjs'
import {stops,boots,station,routes,lake,rail,angle,wrap,gap} from './valley.mjs'
import {timecode,random,clamp} from './route.mjs'

const words={
en:{
 valley:'Open valley',name:'The Red Line',adventure:'Choose your route',start:'Ride the valley',resume:'Continue delivery',wander:'Explore the valley',
 trials:'Time trials',fly:'Cross your own trail to take flight.',story:'Seven letters. One last train.\nDraw your route across the snow.',
 sunride:'Nine letters became a pair of wings.\nWhere will you fly tonight?',runway:'Pick up speed and choose Fly.',
 homecoming:'The last train made it.\nFollow the stars under the aurora.',
 sent:'letters',finds:'golden letters',station:'Back to the station',free:'Free ride',lights:'Lights on',seal:'Deliver',close:'Next stop',now:'Deliver this letter',done:'Delivered',
 book:'Read the letters',ride:'Ride',auto:'Cruise',stopAuto:'Stop cruising',map:'Map',mapHint:'Choose any open envelope. The gold dots are lost letters.',
 pin:'Select this stop',home:'Main menu',rideAgain:'Start a new delivery',reset:'Return to last stop',
 restart:'A new round?',warning:'This replaces the current route, its red trails and its time. Your records and golden letters stay.',
 confirm:'New round',keep:'Keep riding',cruiseTip:'Cruise holds the throttle. Brake to stop.',control:'Hold W or ↑ to ride. Turn with A and D. Press S or ↓ to brake. C holds the throttle. Q opens the map.',
 controlT:'Steer with the arrows. Hold the orange button to ride. Tap Cruise to keep moving. Brake to stop.',
 help:'Ride up to any envelope. Press E or tap it within 26 m. Deliver six letters, then take the last one to the station.',
 weave:'Follow a red trail to speed up. Cross your own line at an angle to unfold the paper wing. The striped windsocks point downwind. Brake in the air to land sooner.',
 look:'Look around',orbit:'Drag the scenery or move the right stick. Release to return. Hold V to look back. Steering stays with the sled.',
 weaveTitle:'Draw a loop to fly',steerHelp:'With steering assist on, hold the throttle to follow your chosen route. You still deliver each letter.',
 act:'↑ Ride · ← → Turn · ↓ Brake',actTouch:'Hold the orange arrow',second:'E delivers mail  ·  Q opens the map',alt:'Tap an envelope to deliver',to:'To',from:'From',
 loop:'Paper wing',knot:'Loop closed',gliding:'In flight',slip:'Trail boost',bump:'Turn to get clear',edge:'Turn back into the valley',returned:'Back at the last stop',
 bridge:'The train is coming',air:'Airmail',miss:'Move within 26 m',perfect:'Right on the mark',kick:'Lift off',trophy:'New best',saved:'Delivery saved',native:'Manual steering',land:'Glide',knots:'loops',
 subtitle:'Everyone made it home',note:'Nine lost letters are scattered under the aurora. Bring them together to unfold a pair of sunwings.',
 guides:'Directions',any:'Any stop is yours',more:'More letters will arrive as you ride.',pick:'Watch for the train',path:'Your route',helpMode:'How to ride',found:'Lost letter',assist:'Assist',
 plan:'Airmail route',glideHint:'Cross three trails to earn the Pilot stamp. Pick any stop to leave the route.',lesson:'Try the Airmail route on the map',badge:'Pilot stamp',pilot:'Three loops',crown:'Sunwings',gold:'Choose a golden letter',pickStar:'Collect',starHint:'Pick a star. Collect all nine to fly on demand.',launch:'Fly',ready:'Ride, then press E or tap Fly to take off.',treasure:'The nine lost letters',fragments:['You asked why I write when we live one hill apart.','At breakfast I look for the red thread outside. The first loop tells me you’re awake.','Tomorrow, look up. I folded all nine letters into wings so you can write back in the sky.'],
 wing:'Cross a red trail at an angle. Your sled will fly.',active:'Cruising',
 },
es:{
 valley:'Valle abierto',name:'El hilo rojo',adventure:'Elige el camino',start:'Recorrer el valle',resume:'Seguir el reparto',wander:'Explorar el valle',
 trials:'Contrarreloj',fly:'Cruza tu propio rastro para volar.',story:'Siete cartas. Un último tren.\nDibuja tu camino en la nieve.',
 sunride:'Nueve cartas se volvieron alas.\n¿Adónde vuelas esta noche?',runway:'Toma velocidad y elige Volar.',
 homecoming:'El tren llegó a tiempo.\nSigue las estrellas bajo la aurora.',
 sent:'cartas',finds:'cartas de oro',station:'Vuelve a la estación',free:'Paseo libre',lights:'Luces encendidas',seal:'Entregar',close:'Próxima parada',now:'Entregar esta carta',done:'Entregada',
 book:'Leer las cartas',ride:'Avanzar',auto:'Crucero',stopAuto:'Desactivar crucero',map:'Mapa',mapHint:'Elige un sobre. Los puntos dorados son cartas perdidas.',
 pin:'Elegir esta parada',home:'Menú principal',rideAgain:'Nuevo reparto',reset:'Volver a la última parada',
 restart:'¿Otro reparto?',warning:'Se sustituirán la ruta actual, sus hilos y su tiempo. Conservarás tus récords y las cartas de oro.',
 confirm:'Nuevo reparto',keep:'Seguir jugando',cruiseTip:'El crucero mantiene la marcha. Frena para detenerte.',control:'Mantén W o ↑ para avanzar. Gira con A y D. Frena con S o ↓. C mantiene la marcha. Q abre el mapa.',
 controlT:'Gira con las flechas. Mantén pulsado el botón naranja para avanzar. Toca Crucero para mantener la marcha. Frena para detenerte.',
 help:'Elige cualquier sobre. Pulsa E o tócalo a menos de 26 m. Tras seis cartas, lleva la última a la estación.',
 weave:'Sigue el hilo rojo para acelerar. Crúzalo en ángulo para desplegar las alas de papel. Las mangas de rayas indican hacia dónde sopla el viento. Frena en el aire para aterrizar antes.',
 look:'Mira a tu alrededor',orbit:'Arrastra el paisaje o mueve la palanca derecha. Suelta para volver. Mantén V para mirar atrás. El giro siempre sigue al trineo.',
 weaveTitle:'Traza un lazo para volar',steerHelp:'Con giro asistido, acelera para seguir la ruta elegida. Tú decides cuándo entregar la carta.',
 act:'↑ Avanza · ← → Gira · ↓ Frena',actTouch:'Mantén la flecha naranja',second:'E entrega  ·  Q abre el mapa',alt:'Toca el sobre para entregar',to:'Para',from:'De',
 loop:'Alas de papel',knot:'Lazo cerrado',gliding:'En vuelo',slip:'Impulso del hilo',bump:'Gira para salir',edge:'Vuelve al valle',returned:'Última parada',
 bridge:'Ya llega el tren',air:'Correo aéreo',miss:'Acércate a menos de 26 m',perfect:'Al centro',kick:'¡Despegue!',trophy:'Nuevo récord',saved:'Reparto guardado',native:'Giro manual',land:'Planeo',knots:'lazos',
 subtitle:'Todos vuelven a casa',note:'La aurora ilumina nueve cartas perdidas. Reúnelas para desplegar las alas de sol.',
 guides:'Orientación',any:'Elige una parada',more:'Al avanzar recibirás cartas.',pick:'Mira el tren',path:'Tu ruta',helpMode:'Cómo jugar',found:'Carta perdida',assist:'Ayuda',
 plan:'Ruta aérea',glideHint:'Cruza tres rastros para ganar el sello de piloto. Elige una parada para salir de la ruta.',lesson:'Prueba la ruta aérea en el mapa',badge:'Sello de piloto',pilot:'Tres lazos',crown:'Alas de sol',gold:'Elige una carta de oro',pickStar:'Recoger',starHint:'Elige una estrella. Reúne las nueve para volar a voluntad.',launch:'Volar',ready:'Acelera y pulsa E o toca Volar para despegar.',treasure:'Las nueve cartas perdidas',fragments:['Me preguntas por qué te escribo si solo nos separa una colina.','Al desayunar busco el hilo rojo en la nieve. El primer lazo me dice que ya despertaste.','Mañana mira al cielo. Con las nueve cartas te plegué unas alas para que me escribas desde arriba.'],
 wing:'Cruza tu hilo rojo en ángulo para volar.',active:'En marcha'
 }}
export const prose=p=>words[p.lang]
function polyline(points){
  return points.map(v=>v.x.toFixed(1)+','+v.z.toFixed(1)).join(' ')
}
let atlas
function region(){
  if(atlas)return atlas
  const rng=random(8836),land=[],forest=[]
  const hills=Array.from({length:162},(_,k)=>{
    const a=k/162*Math.PI*2,r=316+24*Math.sin(a*4.9)+rng()*19
    const x=r*Math.cos(a),z=r*Math.sin(a),h=8+rng()*43
    return `<path d="M${x-h} ${z+h*.6}l${h} ${-h*1.34} ${h} ${h*1.34}z" fill="${k%3?'#80adab':'#a1c1b5'}" stroke="#ece3c8" stroke-width="2"/>`
  }).join('')
  for(let i=0;i<122;i++){
    let angle=i/121*Math.PI*2
    let r=1,x=Math.cos(angle)*115,z=Math.sin(angle)*105
    for(let j=0;j<6;j++)r+=.83*(1-lake(x*r-48,z*r-35))
    land.push({x:x*r-48,z:z*r-35})
  }
  for(let i=0;i<91;i++){
    let x=rng()*556-278,z=rng()*550-275
    if(lake(x,z)<1.13)continue
    forest.push(`<path transform="translate(${x} ${z})" d="M-6 6L0 -10L6 6ZM0 6V11" stroke="#71a799" fill="#71a799" stroke-width="2"/>`)
  }
  const lines=routes.map(r=>`M${r.a.x} ${r.a.z}L${r.b.x} ${r.b.z}`).join(' ')
  const railPoints=Array.from({length:39},(_,i)=>({x:i*16-300,z:rail(i*16-300)}))
  atlas=`<rect x="-510" y="-510" width="1020" height="1020" fill="#daeadc"/>
  <circle r="354" fill="#fff4d9"/><g>${hills}</g>${forest.join('')}
  <polygon points="${polyline(land)}" fill="#8bd7e2" stroke="#57adbe" stroke-width="4"/>
  <path d="${lines}" fill="none" stroke="#d7bc8a" stroke-width="7" stroke-linecap="round"/>
  <path d="${lines}" fill="none" stroke="#fffdf4" stroke-width="3" stroke-dasharray="8 5"/>
  <polyline points="${polyline(railPoints)}" stroke="#75554c" stroke-dasharray="8 6" stroke-width="7" fill="none"/>`
  return atlas
}
function plotted(a){
  return a.legs.map(t=>`<polyline points="${polyline(t.path)}" stroke="#d33227" stroke-width="7" stroke-linejoin="round" fill="none"/>`).join('')
}
function unclaimed(a){
  return boots.map(s=>a.found.has(s.id)?'':`<circle cx="${s.x}" cy="${s.z}" r="10" fill="#fabe34" stroke="#926533" stroke-width="2"/>`).join('')
}
const arrow='<path d="M0 -24 L16 13 L0 6 L-16 13 Z" fill="#103e51" stroke="#fff" stroke-linejoin="round" stroke-width="4"/>'
function you(a){return `translate(${a.x.toFixed(2)},${a.z.toFixed(2)}) rotate(${(a.yaw*180/Math.PI).toFixed(1)})`}
function mapSheet(c,p,a,wide=true){
  const v=prose(p)
  const plan=a.airmail&&a.next<6?`<polyline points="${polyline([a,...a.flightPath])}" fill="none" stroke="#157f8a" stroke-opacity=".88" stroke-width="6" stroke-dasharray="12 9" stroke-linecap="round"/>`:''
  const goldPins=wide&&a.completed&&!a.gilded?boots.filter(s=>!a.found.has(s.id)).map(s=>
    `<button class="mapSpot nugget ${a.star===s.id?'selected':''}" type="button" aria-label="${v.found} ${s.id+1} · ${v.pin}" style="left:${50+s.x/7.36}%;top:${50+s.z/7.36}%" data-act="seek${s.id}">${I('star')}</button>`).join(''):''
  const show=stops.map(h=>{
    const ready=a.available(h.id),done=a.active.has(h.id),pin=a.goal===h.id
    const label=local(c,h.name)
    const icon=done?'done':ready?'letter':'time'
    const mode=done?'mailed':ready?pin?'selected':'waiting':'shut'
    if(!wide||goldPins)return `<circle cx="${h.x}" cy="${h.z}" r="${pin?29:21}" fill="${done?'#138c83':ready?'#e63829':'#6f6247'}" stroke="white" stroke-width="6"/>`
    return `<button class="mapSpot ${mode}" type="button" aria-label="${label} · ${done?v.done:ready?v.pin:v.station}" style="left:${50+h.x/7.36}%;top:${50+h.z/7.36}%" data-act="pick${h.id}" ${ready?'':'disabled'}>
    ${I(icon)}<span>${label}</span></button>`
  }).join('')
  return `<div class="${wide?'atlasChart':'miniChart'}"><svg viewBox="-368 -368 736 736" aria-hidden="true">${region()}${unclaimed(a)}${plan}${plotted(a)}
      <polyline id="${wide?'routeFull':'routeThin'}" points="${polyline(a.ink)}" fill="none" stroke="#cd2f26" stroke-dasharray="14 4" stroke-width="8"/>
      ${wide&&!goldPins?'':show}<g id="${wide?'fullPlayer':'dotplayer'}" transform="${you(a)}"><g transform="scale(${wide?1.16:2.19})">${arrow}</g></g>
    </svg>${wide?(goldPins||show)+`<svg aria-hidden="true" class="overprint" viewBox="-368 -368 736 736"><g transform="${you(a)}"><g transform="scale(1.11)">${arrow}</g></g></svg>`:''}</div>`
}
export function title(c,p,a){
  const v=prose(p),sent=a.next,flying=a.completed&&a.found===boots.length
  const counting=sent?sent+'/7 '+v.sent:v.adventure
  const best=p.guide?a.stats.guidedBest:a.stats.best
  return `<section class="home wildFront">
    <div class="header">${brand(c)}${ticket(c,p,a.stars)}${tools(c,p)}</div>
    <div class="principal">
     <div class="nameplate"><h1>Frostmail</h1><div class="underside"><i></i><i></i><i></i><i></i></div></div>
     <p class="story">${flying?v.sunride:a.completed?v.homecoming:v.story}</p>
     <div class="itinerary">
      <div class="selection">
        <div class="stampArt">${rosette()}</div>
        <div class="destination"><span>${v.valley}</span><b>${v.name}</b><small>${counting}</small></div>
      </div>${circle(c.next,'trials','next')}
     </div>
     <div class="indicators"><i class="pick"></i><i></i></div>
     <div class="launch">${go('explore',a.completed?v.wander:sent?v.resume:v.start)}</div>
     <div class="minor">${toggle(c.assist,p.guide,'guide')}${btn('trials',v.trials,I('time')+v.trials,'bare')}</div>
    </div>
    <div class="footer">${best?I('time')+c.record+' '+timecode(best):''}</div>
    <div class="progressNote">${I('pass')} ${flying?v.runway:v.fly}</div>
  </section>`
}
export function foldback(html,p){
  const v=prose(p)
  return html.replace(/<div class="minor">.*?<\/div>/,`<div class="minor">${btn('valleyFront',v.valley,I('back')+v.valley,'bare')}${btn('help',v.helpMode,I('book')+v.helpMode,'bare')}</div>`)
}
export function sheets(action,c,p,a){
  const v=prose(p)
  const row=(key,k,s)=>btn(key,s,I(k)+s,'rowbtn')
  if(action==='atlas')return [v.map,`<div class="mapNote">${a.completed?a.gilded?v.ready:v.starHint:a.airmail&&a.next<6?v.glideHint:a.next===6?v.station:a.gilded?v.any:v.mapHint}</div>${mapSheet(c,p,a)}
    <div class="summaryBar"><b>${I('letter')} ${a.next}/7 ${v.sent}</b><b>${I('star')} ${a.found.size}/9 ${v.finds}</b></div>
    <div class="itineraryOpts">${toggle(c.assist,p.guide,'guide')}${a.next<6?toggle(v.plan,a.airmail,'airmail'):''}</div>${go('resume',c.resume,'play')}`]
  if(action==='album'){
    const written=a.legs.map(({id,time})=>{
      const h=stops[id]
      return `<article class="penpal"><small>${local(c,h.name)} · ${timecode(time)}</small><b>${h.owner}</b>
      <p>${local(c,h.text)}</p></article>`
    }).join('')
    const parts=Math.floor(a.found.size/3)
    const extra=a.found.size?`<article class="penpal goldNote"><small>${v.treasure} · ${a.found.size}/9</small><b>Noor</b>
      ${v.fragments.map((t,i)=>i<parts?`<p>${t}</p>`:`<p class="dim">${I('star')} ${3+3*i}/9</p>`).join('')}</article>`:''
    const medal=a.stats.rosette?`<article class="penpal airMedal">${I('star')}<b>${v.badge}</b> · ${v.pilot}</article>`:''
    return [v.book,medal+extra+(written||(!extra?`<p>${v.more}</p>`:''))]
  }
  if(action==='pause')return [c.paused,`<div class="dialogroute">${v.name} · ${a.next}/7 · ${timecode(a.clock)}</div>
    ${go('resume',c.resume,'play')}${row('atlas','pass',v.map)}${row('album','letter',v.book)}
    ${row('camera','camera',c.snapshot)}${row('resetHere','return',v.reset)}
    ${row('guidebook','book',c.practice)}${row('settings','settings',c.settings)}
    ${row('restartRound','replay',v.rideAgain)}${row('valleyFront','back',v.home)}`]
  if(action==='restartRound')return [v.restart,`<p class="mapNote">${v.warning}</p>${go('fresh',v.confirm,'replay')}${row('close','return',v.keep)}`]
  if(action==='guidebook')return [c.practice,`<div class="lessons"><div class="lesson">${I('pass')}<div><b>${v.ride}</b><p class="instructionKeys">${v.control}</p><p class="instructionTouch">${v.controlT}</p></div></div>
  <div class="lesson">${I('letter')}<div><b>${v.seal}</b><p>${v.help}</p></div></div>
  <div class="lesson">${I('up')}<div><b>${v.weaveTitle}</b><p>${v.weave}</p></div></div>
  ${lesson(p)}
  <div class="lesson">${I('star')}<div><b>${v.treasure}</b><p>${v.note} ${v.ready}</p></div></div>
  <div class="lesson">${I('camera')}<div><b>${v.look}</b><p>${v.orbit}</p></div></div>
  <div class="lesson">${I('go')}<div><b>${c.assist}</b><p>${v.steerHelp}</p></div></div>
  </div>${go('close',c.back,'back')}`]
}
export function cockpit(c,p,a){
 const v=prose(p)
 const pad=(key,k,n)=>`<button class="drive" type="button" aria-label="${n}" data-drive="${key}">${I(k)}</button>`
 return `<section class="hud roam">
  <div class="topclock"><span>${I('time')}<b id="elapsed">${timecode(a.clock)}</b></span><small id="routeMode">${a.guide?c.assist:v.name}</small></div>
  <div class="scorebox"><div class="counters"><span>${I('letter')} <b id="posted">${a.next}</b>/7</span><span>${I('star')} <b id="found">${a.found.size}</b>/9</span></div>${circle(c.pause,'pause')}</div>
  <button class="routeCompass" type="button" data-act="atlas" aria-label="${v.map}"><span class="dir" id="turnTo">${I('go')}</span><strong id="location"></strong><i id="approach"></i>${I('pass')}<kbd>Q</kbd></button>
  <div class="valleyReadout"><button type="button" data-act="atlas" id="radar" aria-label="${v.path}">${mapSheet(c,p,a,false)}</button><div><b id="velocity">0</b> km/h<small id="surface"></small></div></div>
  <button type="button" class="cruiseSwitch" data-act="cruise" id="cruise" aria-label="${v.auto}">${I('up')}<span></span><kbd>C</kbd></button>
  <div class="rush" id="rush"></div>
  <div class="firstRide" id="tutorial"><b class="instructionKeys">${v.act}</b><b class="instructionTouch">${v.actTouch}</b><small class="instructionKeys">${v.second}</small><small class="instructionTouch">${v.alt}</small></div>
  <div id="news"><b></b><span></span></div>
  <button type="button" id="postNow" data-act="postNow" aria-label="${v.now}" hidden>
   <span id="postLabel">${v.seal}</span><span class="sealFace"><i>${I('letter')}</i></span><kbd id="postHint">E</kbd>
  </button>
  ${springKey(p)}
  <div class="pad padL">${pad('left','prev',c.left)}${pad('right','next',c.right)}</div>
  <div class="pad padR">${pad('brake','brake',c.brake)}${pad('boost','up',v.ride)}</div>
  <div class="cinematic" id="cinematic"><b>${v.bridge}</b>${btn('skipScene',c.next,I('next'),'circle')}</div>
 </section>`
}
export function bulletin(m,title,sub,a,duration=2.35){
  m.news.firstElementChild.textContent=title
  m.news.lastElementChild.textContent=sub
  m.news.classList.remove('appear')
  void m.news.offsetHeight
  m.news.classList.add('appear')
  m.expire=a.at+duration
}
export function refresh(m,c,p,a,pad=false,look=0){
  const v=prose(p),near=a.offering,stop=near!=null?stops[near]:a.destination
  const on=near!=null||a.canReach||a.takeoff
  m.cinematic.parentElement.classList.toggle('ending',a.phase==='festival')
  m.elapsed.textContent=timecode(a.clock)
  m.posted.textContent=a.next;m.found.textContent=a.found.size
  m.velocity.textContent=Math.round(a.speed*3.6)
  m.rush.style.opacity=p.reduce?0:a.boost*.63
  m.surface.textContent=a.glider?v.gliding:a.slip&&a.speed>1.5?v.slip:a.terrain==='ice'?c.freeze:a.terrain==='powder'?c.powder:c.pack
  m.postNow.hidden=!on
  m.routeMode.textContent=a.completed?v.free:a.airmail?v.plan+' · '+Math.min(3,a.knots)+'/3':a.guide?c.assist:v.name
  const label=a.takeoff?v.launch:a.completed?v.pickStar:v.now
  if(m.postNow.getAttribute('aria-label')!==label)m.postNow.setAttribute('aria-label',label)
  if(on){
    const dist=stop?gap(a,stop):0
    m.postHint.textContent=pad?'X':'E'
    m.postNow.style.setProperty('--arc',Math.max(0,dist/26*360)+'deg')
    m.postNow.classList.toggle('golden',dist<=10)
    m.postLabel.textContent=a.completed?label:a.jump>1.5?v.air:v.seal
    if(m.postStyle!==label){
      m.postStyle=label
      m.postNow.querySelector('.sealFace i').innerHTML=I(a.takeoff?'up':a.completed?'star':'letter')
    }
  }
  m.location.textContent=a.completed?(a.gilded?v.crown:v.found+' '+(a.star+1)):stop?local(c,stop.name):v.free
  m.approach.textContent=stop?Math.round(gap(a,stop))+' m':''
  m.turnTo.style.transform='rotate('+((stop?wrap(angle(a,stop)-a.yaw-look):0)-Math.PI/2)+'rad)'
  m.turnTo.style.color=on?'#75fadb':'#ffce69'
  m.cruise.querySelector('span').textContent=a.power?v.active:v.auto
  m.cruise.setAttribute('aria-pressed',String(a.power))
  m.cruise.setAttribute('aria-label',a.power?v.stopAuto:v.auto)
  if(m.expire<a.at)m.news.classList.remove('appear')
  m.tutorial.hidden=a.started||a.completed
  if(!m.lastRadar||a.at-m.lastRadar>=.066||m.rev!==a.revision){
    m.lastRadar=a.at
    if(m.rev!==a.revision||m.num!==a.found.size){
      m.radar.innerHTML=mapSheet(c,p,a,false)
      m.rev=a.revision;m.num=a.found.size
      m.dotplayer=m.radar.querySelector('#dotplayer')
      m.routeThin=m.radar.querySelector('#routeThin')
    }
    m.dotplayer.setAttribute('transform',you(a))
    if(m.line!==a.ink.length){
      m.routeThin.setAttribute('points',polyline(a.ink));m.line=a.ink.length
    }
  }
}
export function evening(c,p,a){
 const v=prose(p)
 const item=(t,label)=>`<div><b>${t}</b><small>${label}</small></div>`
 return `<section class="receipt valleyEnd"><div class="paper postcard">
  <div class="posthead">${brand(c)}<span class="chapter">${v.name}</span></div>
  <div class="stampArt">${rosette()}</div>
  <h2>${v.subtitle}</h2><p class="reply">${local(c,stops[station].text)}<br>— Noor</p>
  <div class="valleyTime"><b>${timecode(a.clock)}</b><span>${a.record?v.trophy:v.done} · ${a.guided?c.assist:v.native}</span></div>
  <div class="roundStats">${item('7/7',v.sent)}${item(a.found.size+'/9',v.finds)}${item(a.knots,v.knots)}${item(Math.round(a.bestGlide)+' m',v.land)}</div>
  <p class="afterword">${a.gilded?v.ready:v.note}</p>${go('keep',v.wander)}
  <div class="endLinks">${btn('trials',v.trials,I('time')+v.trials,'bare')}${btn('fresh',v.rideAgain,I('replay')+v.rideAgain,'bare')}</div>
  </div></section>`
}
