import {icon as I,wing,printStamp} from './ink.mjs'
import {COUNT,timecode,badge,makeRoute} from './route.mjs'
const markup={
  en:{studio:'Valley Post',run:'Start run',practice:'How to ride',assist:'Steering assist',on:'On',off:'Off',
    story:'Six days snowed in. Twelve letters waiting.\nBring the valley its mail by sled.',
    chapter:'Route',letters:'letters',record:'Best',ready:'Get ready',go:'Go!',language:'Español',
    settings:'Settings',mute:'Mute',unmute:'Enable sound',next:'Next route',prev:'Previous route',back:'Back',
    resume:'Resume',pause:'Pause',paused:'On a break',again:'Ride again',home:'Route map',cancel:'Close',
    finish:'Mail delivered',sweep:'All 12 delivered',time:'Your time',gold:'Gold',stamp:'Stamps',mark:'On target',
    landing:'Landings',points:'Points',full:'Full screen',exit:'Exit full screen',audio:'Sound',fx:'Effects',score:'Music',
    snapshot:'Photo mode',print:'Save photo',angles:['Trail','Side','Portrait','High'],noPhoto:'This device could not export the photo.',capture:'1600 × 900 · JPEG · Saved on this device only.',
    ghost:'Best clean run',pace:'Best',trail:'After a penalty-free run, race its ghost on the same route and steering mode. A minus sign means you’re ahead.',motion:'Reduce motion',quality:'Graphics',fps:['Auto','High','Light'],controller:'Gamepad',controls:'Controls',
    subtitle:'Run the red gates',how:'Press E or tap the envelope in the last 68 m, then pass between the flags. Stamp in the green zone for 180 extra points.',
    goal:'The sled accelerates downhill. Follow the gold stamps and use your brakes before the bend.',
    grip:'A lower μ means less friction. On blue ice, turn early. Deep snow slows you down.',
    restart:'Restart route',respawn:'If you miss a gate or hit a tree, you rewind a short distance. Delivered letters stay put.',
    hold:'Hold for boost',boost:'Boost',steer:'Steer',brake:'Brake',freeze:'Ice',pack:'Snow',powder:'Powder',
    charge:'Boost ready',glide:'Air time',speed:'Speed',chain:'In a row',post:'Delivered',great:'Bullseye',line:'Finish',
    pressSeal:'Stamp it',perfectSeal:'Perfect timing',sealKey:'Press E or tap the envelope',exact:'Perfect stamp',sealed:'Stamped',stay:'Cross the red gate',unstamped:'Letter unstamped',closer:'Get closer',inside:'Stamp in the last 68 metres',
    graze:'Clipped an obstacle',impact:'Off course',skip:'Missed the gate',saved:'Back on the trail',help:'Assist active',land:'Smooth landing',
    best:'New best',tour:'Return to routes',progress:'letters delivered',assistMsg:'Follows the trail and helps line up gates.',
    tap:'Tap the left or right arrow to steer. Hold the double arrow to boost or the brake to slow down.',
    keys:'Keyboard',touch:'Touch',left:'Left',right:'Right',sound:'Master volume',high:'High',recorded:'Saved on this device',
    nosave:'Storage unavailable. Progress is for this session only.',reset:'Reset position',soon:'Next stop',error:'The slope could not load.',
    gl:'Open in a browser with WebGL 2 and hardware acceleration.',retry:'Reload',license:'Credits',by:'A game by EazyHood',
    coded:'Original route design, illustration, models and music. Built with Three.js and assistance from OpenAI Codex.',
    fonts:'Type set in Barlow Condensed, DM Sans and Archivo Black.',licenses:'Software and font licenses',
    loading:'Preparing the mail',medals:['Bronze','Silver','Gold'],goldHint:'Reach the finish under the gold time.',
    align:'Center the sled for a perfect delivery.',auto:'Automatic assist after three retries.',lock:'Steering assist is on.',
    send:'Stamp each letter. Cross the red gates.',jump:'Leave a ramp to jump. Steer in the air to bank the sled and earn boost on landing.',
    current:'Current route',upnext:'Next',press:'Ride',finalline:'Every house in the valley has its mail.',padHelp:'Left stick to steer · X to stamp · A to boost · B to brake · Start to pause.',
    noaudio:'Audio unavailable',night:'Route complete',boot:'Prepare the sled',tally:'Route log',from:'A note from',cert:'First-class delivery',
    enter:'Start',one:'letter',view:'Postcards',replay:'Replay',fresh:'Unsent',all:'All routes',routeSelect:'Choose a route',
    health:'Best times are saved separately for each steering mode.',sent:'Served',gameGuide:'Follow the stamps'
  },
  es:{studio:'Correo del Valle',run:'Iniciar ruta',practice:'Cómo jugar',assist:'Giro asistido',on:'Sí',off:'No',
    story:'Seis días aislados por la nieve. Doce cartas.\nLleva el correo al valle en trineo.',
    chapter:'Ruta',letters:'cartas',record:'Récord',ready:'Prepárate',go:'¡Ya!',language:'English',
    settings:'Ajustes',mute:'Silenciar',unmute:'Activar sonido',next:'Siguiente ruta',prev:'Ruta anterior',back:'Volver',
    resume:'Continuar',pause:'Pausa',paused:'En pausa',again:'Otra vuelta',home:'Ver rutas',cancel:'Cerrar',
    finish:'Correo entregado',sweep:'12 cartas entregadas',time:'Tu tiempo',gold:'Oro',stamp:'Sellos',mark:'Al centro',
    landing:'Aterrizajes',points:'Puntos',full:'Pantalla completa',exit:'Salir de pantalla completa',audio:'Sonido',fx:'Efectos',score:'Música',
    snapshot:'Modo foto',print:'Guardar foto',angles:['Pista','Lado','Retrato','Aérea'],noPhoto:'El dispositivo no pudo guardar la foto.',capture:'1600 × 900 · JPEG · Solo se guarda en este dispositivo.',
    ghost:'Mejor bajada limpia',pace:'Récord',trail:'Tras una bajada sin penalizaciones, podrás competir contra tu fantasma en esa ruta y modo de giro. El signo menos indica que vas por delante.',motion:'Reducir movimiento',quality:'Gráficos',fps:['Auto','Altos','Bajos'],controller:'Mando',controls:'Controles',
    subtitle:'Cruza las banderas rojas',how:'Pulsa E o toca el sobre en los últimos 68 m y cruza entre las banderas. El sello en la zona verde suma 180 puntos.',
    goal:'El trineo acelera cuesta abajo. Sigue los sellos dorados y frena antes de la curva.',
    grip:'Menos μ significa menos fricción. Gira antes sobre el hielo azul. La nieve profunda te frena.',
    restart:'Reiniciar ruta',respawn:'Si chocas o te saltas una puerta, retrocedes unos metros. Conservas las cartas ya entregadas.',
    hold:'Mantén para acelerar',boost:'Impulso',steer:'Girar',brake:'Frenar',freeze:'Hielo',pack:'Nieve',powder:'Nieve honda',
    charge:'Impulso listo',glide:'En el aire',speed:'Velocidad',chain:'Seguidos',post:'Entregada',great:'¡Al centro!',line:'Meta',
    pressSeal:'Sellar carta',perfectSeal:'¡Ahora!',sealKey:'Pulsa E o toca el sobre',exact:'Sello perfecto',sealed:'Sellada',stay:'Cruza el arco rojo',unstamped:'Carta sin sellar',closer:'Acércate',inside:'Sella en los últimos 68 metros',
    graze:'Roce',impact:'Choque',skip:'Faltó una entrega',saved:'De vuelta',help:'Ayuda activa',land:'Buen aterrizaje',
    best:'Nuevo récord',tour:'Volver a las rutas',progress:'cartas entregadas',assistMsg:'Sigue la pista y te ayuda a pasar por las puertas.',
    tap:'Gira con las flechas laterales. Mantén la doble flecha para acelerar o el freno para reducir la velocidad.',
    keys:'Teclado',touch:'Pantalla táctil',left:'Izquierda',right:'Derecha',sound:'Volumen general',high:'Alto',recorded:'Guardado en este equipo',
    nosave:'El almacenamiento está desactivado. El progreso solo dura esta sesión.',reset:'Recuperar posición',soon:'Siguiente parada',error:'No se pudo cargar la pista.',
    gl:'Abre el juego en un navegador con WebGL 2 y aceleración por hardware.',retry:'Recargar',license:'Créditos',by:'Un juego de EazyHood',
    coded:'Rutas, ilustraciones, modelos y música originales. Creado con Three.js y asistencia de OpenAI Codex.',
    fonts:'Tipografías Barlow Condensed, DM Sans y Archivo Black.',licenses:'Licencias de software y tipografías',
    loading:'Preparando el correo',medals:['Bronce','Plata','Oro'],goldHint:'Cruza la meta antes del tiempo de oro.',
    align:'Pasa por el centro para una entrega perfecta.',auto:'Ayuda automática tras tres reintentos.',lock:'Giro asistido activado.',
    send:'Sella cada carta. Cruza el arco rojo.',jump:'Salta desde las rampas. Gira en el aire para inclinar el trineo y ganar impulso al aterrizar.',
    current:'Ruta actual',upnext:'Siguiente',press:'Jugar',finalline:'Todo el valle recibió su correo.',padHelp:'Palanca para girar · X para sellar · A para acelerar · B para frenar · Start para pausar.',
    noaudio:'Audio no disponible',night:'Ruta terminada',boot:'Prepara el trineo',tally:'Registro de ruta',from:'Una nota de',cert:'Entrega de primera',
    enter:'Empezar',one:'carta',view:'Postales',replay:'Repetir',fresh:'Pendiente',all:'Todas las rutas',routeSelect:'Elige una ruta',
    health:'Cada modo de giro guarda sus propios récords.',sent:'Entregado',gameGuide:'Sigue los sellos'
  }
}
export const copy=lang=>markup[lang]
export const local=(c,v)=>v[c===markup.es?1:0]
export const btn=(act,name,svg='',cls='')=>`<button class="${cls}" type="button" data-act="${act}" aria-label="${name}" title="${name}">${svg||name}</button>`
export const circle=(name,act,k=act)=>btn(act,name,I(k),'circle')
export const go=(action,text,tail='go')=>btn(action,text,`<span>${text}</span>${I(tail)}`,'primary')
export const toggle=(name,value,act,alt=name)=>`<button class="toggle" type="button" data-act="${act}" role="switch" aria-label="${alt}" aria-checked="${value}"><span class="track"></span>${name}</button>`
const mode=p=>p.guide?'guided':'standard'
export const brand=c=>`<div class="brand">${wing}<span>${c.studio}</span></div>`
export function tools(c,p){
 const m=p.mute
 return `<div class="tools">${btn('lang',c.language,p.lang==='es'?'EN':'ES','circle lang')}${circle(m?c.unmute:c.mute,'sound',m?'off':'on')}${circle(c.settings,'settings')}</div>`
}
const personalize=(p,r)=>p.times[mode(p)][r.level]
const scoreline=(c,t)=>t?`${c.record} ${timecode(t)}`:''
export function home(c,p,r){
 const t=personalize(p,r)
 let marks='',total=0
 for(let i=0;i<COUNT;i++){
    const past=!!(p.times.standard[i]||p.times.guided[i])
    total+=past?(3+i):0
    marks+=`<i class="${i===r.level?'pick ':''}${past?'marked':''}"></i>`
 }
 const dist=r.length+' m'
 return `<section class="home">
    <div class="header">${brand(c)}${tools(c,p)}</div>
    <div class="principal">
      <div class="nameplate"><h1>Frostmail</h1><div class="underside"><i></i><i></i><i></i><i></i></div></div>
      <p class="story">${c.story}</p>
      <div class="itinerary" aria-label="${c.routeSelect}">
        ${circle(c.prev,'prev')}
        <div class="selection"><div class="stampArt">${printStamp(r.level)}</div>
          <div class="destination"><span>${c.chapter} 0${r.level+1} <i>/</i> 03</span>
          <b class="${local(c,r.title).length>=13?'long':''}">${local(c,r.title)}</b>
          <small>${dist} <i>·</i> ${r.letters.length} ${c.letters}</small></div>
        </div>${circle(c.next,'next')}
      </div>
      <div class="indicators">${marks}</div>
      <div class="launch">${go('ride',c.run)}</div>
      <div class="minor">${toggle(c.assist,p.guide,'guide')}${btn('help',c.practice,I('book')+c.practice,'bare')}</div>
    </div>
    <div class="footer">${t?I('time')+scoreline(c,t):''}</div>
    <div class="progressNote ${t?'hasBest':''}">${I('letter')} <b>${total}/12</b> ${c.progress}${t?'<span class="bestIn">'+I('time')+timecode(t)+'</span>':''}</div>
  </section>`
}
export function help(c,p){
  const k=(ic,head,detail)=>`<div class="lesson">${I(ic)}<div><b>${head}</b><p>${detail}</p></div></div>`
  return `<div class="lessons">${k('letter',c.subtitle,c.how)}${k('snow',c.gameGuide,c.grip)}${k('up',c.hold,c.jump)}</div>
    <div class="bindings"><b><kbd>E</kbd> ${c.pressSeal}</b><b><kbd>←</kbd> <kbd>→</kbd> ${c.steer}</b><b><kbd>↑</kbd> ${c.boost}</b><b><kbd>↓</kbd> ${c.brake}</b><b><kbd>Esc</kbd> ${c.pause}</b></div>
    <p class="fine">${c.tap}</p><p class="fine">${c.padHelp}</p>
    <p class="fine">${c.respawn} ${c.auto}</p>
    ${go('close',c.back,'done')}`
}
export function paused(c,p,r){
 return `<div class="dialogroute">${local(c,r.title)} <span>${r.length} m</span></div>
   ${go('resume',c.resume,'play')}
   ${btn('camera',c.snapshot,I('camera')+c.snapshot,'rowbtn')}
   ${btn('retry',c.restart,I('replay')+c.restart,'rowbtn')}
   ${btn('help',c.practice,I('book')+c.practice,'rowbtn')}
   ${btn('settings',c.settings,I('settings')+c.settings,'rowbtn')}
   ${btn('home',c.home,I('pass')+c.home,'rowbtn')}`
}
export function postcard(c,a,k){
 return `<div class="dialogroute">${local(c,a.route.title)} <span>${Math.floor(a.s)} m</span></div>
   <img alt="${c.angles[k]} · ${local(c,a.route.title)}" id="proof" draggable="false" width="1600" height="900">
   <div class="seg framing">${c.angles.map((title,i)=>btn('cam'+i,title,title,i===k?'selected':'')).join('')}</div>
   <div class="fine" id="cameraNote">${c.capture}</div>
   ${go('print',c.print,'camera')}`
}
export function settings(c,p,saved,fullscreen){
 const slider=(key,title)=>`<label class="option range"><b>${title}</b><input type="range" min="0" max="100" value="${p[key]}" data-change="${key}"><output>${p[key]}</output></label>`
 const r=[['guide',c.assist],['ghost',c.ghost],['reduce',c.motion]]
 return `<div class="option"><b>${c.audio}</b>${toggle(p.mute?c.off:c.on,!p.mute,'sound',c.audio)}</div>
  ${slider('music',c.score)}${slider('fx',c.fx)}
  <div class="option"><b>${c.quality}</b><div class="seg">${c.fps.map((n,i)=>btn('quality'+i,n,n,p.quality===i?'selected':'')).join('')}</div></div>
  ${r.map(([key,n])=>`<div class="option"><b>${n}</b>${toggle(p[key]?c.on:c.off,p[key],key,n)}</div>`).join('')}
  <p class="fine">${saved&&p.ghost?c.trail+" ":""}${saved?c.health:c.nosave}</p>
  <div class="option settingsbottom">${btn('lang',c.language,c.language,'bare')}${btn('credits',c.license,c.license,'bare')}
  ${document.fullscreenEnabled?btn('fullscreen',fullscreen?c.exit:c.full,I('full'),'bare'):''}</div>
  ${go('close',c.back,'done')}`
}
export function credits(c){
 return `<div class="credit">${wing}<h3>${c.by}</h3><p>${c.coded}</p><p>${c.fonts}</p>
   <details><summary>${c.licenses}</summary><pre id="licenses"></pre></details></div>
   ${go('close',c.back,'done')}`
}
export function sheet(c,head,inner){
  return `<div class="paper"><div class="sheetTitle"><h2 id="dialogTitle">${head}</h2>${circle(c.cancel,'close','close')}</div>${inner}</div>`
}
export function letter(c,p,a,report){
 const r=a.route
 const cards=[0,1,2].map(i=>`<div class="stampArt ${p.times.guided[i]||p.times.standard[i]?'':'unsent'}">${printStamp(i)}</div>`).join('')
 const next=report.next
 const item=(k,s)=>`<div><b>${s}</b><small>${k}</small></div>`
 const classes=['bronze','silver','gold']
 return `<section class="receipt">
  <div class="paper postcard">
    <div class="posthead">${brand(c)}<span class="chapter">${c.chapter} 0${r.level+1} · ${local(c,r.title)}</span></div>
    <div class="postage">${cards}</div>
    <h2>${report.all?c.sweep:c.finish}</h2>
    <p class="reply">${local(c,r.note)}</p>
    <div class="clockrow">
      <div class="time"><b>${timecode(a.time)}</b><span>${report.faster?c.best:c.time} · ${a.mode==='guided'?c.assist:local(c,r.weather)}</span></div>
      <div class="rank ${classes[a.stars-1]}"><div>${I('star').repeat(a.stars)}</div><b>${c.medals[a.stars-1]}</b></div>
    </div>
    <div class="summary">${item(c.letters,a.next+'/'+r.letters.length)}${item(c.stamp,a.picked.size+'/'+r.stamps.length)}${item(c.mark,a.perfect)}${item(c.points,a.points)}</div>
    <div class="resultTarget">${I('time')}${scoreline(c,p.times[a.mode][r.level])} &nbsp; · &nbsp; ${c.gold} ${timecode(r.medals[0])}</div>
    ${next<0?go('home',c.tour):go('advance',c.next)}
    <div class="again">${btn('retry',c.again,I('replay')+c.again,'bare')}${next>=0?btn('home',c.home,I('pass')+c.home,'bare'):''}</div>
    ${report.saved?'':'<p class="fine">'+c.nosave+'</p>'}
  </div>
  </section>`
}
export function hud(c,p,r){
 const marks=r.letters.map(g=>`<i class="milestone" style="left:${100*g.s/r.length}%"></i>`).join('')
 const touch=(key,k,n)=>`<button class="drive" type="button" aria-label="${n}" data-drive="${key}">${I(k)}</button>`
 return `<section class="hud">
   <div class="topclock"><span>${I('time')}<b id="chrono">00:00.00</b></span><small>${I('medal')}${c.gold} ${timecode(r.medals[0])}</small><small id="gap" hidden></small></div>
   <div class="path"><div class="line" aria-hidden="true"><div id="doneLine"></div>${marks}<i class="flag"></i><i id="pin"></i></div>
     <div class="objective">${I('letter')} <b id="toName"></b><span id="metres"></span></div>
   </div>
   <div class="scorebox"><div class="counters"><span>${I('letter')} <b id="mail">0</b>/${r.letters.length}</span><span>${I('stamp')} <b id="num">0</b></span></div>
   ${circle(c.pause,'pause')}</div>
   <div id="target" aria-hidden="true">${I('letter')}<i></i></div>
   <div class="rush" id="rush"></div>
   <div class="dial"><span><b id="speed">0</b> km/h</span><small id="grip"></small></div>
   <div class="reserve"><span>${I('up')}${c.boost}<kbd>↑</kbd></span><div class="meter"><div id="power"></div></div></div>
   <div id="guide"></div>
   <button type="button" id="postNow" data-act="postNow" aria-label="${c.sealKey}" hidden>
     <span id="postLabel"></span><span class="sealFace"><i class="letterMark">${I('letter')}</i><i class="doneMark" hidden>${I('done')}</i></span><kbd id="postHint">E</kbd>
   </button>
   <div class="pad padL">${touch('left','prev',c.left)}${touch('right','next',c.right)}</div>
   <div class="pad padR">${touch('brake','brake',c.brake)}${touch('boost','up',c.boost)}</div>
   <div class="counter" id="count"></div>
   <div class="brief" role="note" id="brief"><b>${c.send}</b><p>${c.sealKey}</p></div>
   <div class="toast" id="toast"><b></b><span></span></div>
   <div class="impact" id="impact"><div><b></b><span></span></div></div>
 </section>`
}
