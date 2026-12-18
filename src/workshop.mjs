// Fit the three-dimensional model between the two real control strips.
// The selected uniform is only a fitting until the player presses Wear.
import {icon as I} from './ink.mjs'
import {local,btn,circle} from './ui.mjs'
import {courses} from './circuit.mjs'
import {Turntable} from './turntable.mjs'

const copy={
  en:{title:'Workshop',dress:'Uniform',drag:'Drag to turn',rotate:'Spin',pause:'Stop turning',
    left:'Turn left',right:'Turn right',parts:['Sled','Visor','Satchel','Runners','Wings'],
    gold:'Sunwings',poppy:'Poppy',wear:'Wear',equipped:'Wearing',unlock:'Finish',temp:'This visit only'},
  es:{title:'Taller',dress:'Uniforme',drag:'Arrastra para girar',rotate:'Girar',pause:'Parar el giro',
    left:'Girar a la izquierda',right:'Girar a la derecha',parts:['Trineo','Visor','Cartera','Patines','Alas'],
    gold:'Alas de sol',poppy:'Amapola',wear:'Usar',equipped:'En uso',unlock:'Completa',temp:'Solo esta sesión'}
}
export function workshop(dialog,c,p,view,book,audio,gold){
  const table=new Turntable(gold)
  const l=copy[p.lang],parts=l.parts.slice()
  if(gold)parts[4]=l.gold
  const dyes=[{label:l.poppy,hue:'#ee4625'},...courses.map(q=>({label:local(c,q.dye),hue:q.hue}))]
  const buttons=parts.map((word,j)=>btn('detail'+j,word)).join('')
  const patches=dyes.map(({label,hue},i)=>`<button class="swatch" type="button" data-act="try${i}"
    title="${label}" aria-label="${label}" style="--dye:${hue}"><i></i></button>`).join('')
  dialog.classList.add('shed')
  document.body.classList.add('fitting')
  dialog.innerHTML=`<div class="studioHead">
    ${circle(c.cancel,'close','back')}<h2 id="dialogTitle">${l.title}</h2>
    <span class="dragNote">${l.drag}</span>${btn('spin',l.rotate,I('play'),'spinBtn')}
    </div>
    <div class="benchSpace">
      ${circle(l.left,'turnL','prev')}
      <div class="turnPane" aria-hidden="true"></div>
      ${circle(l.right,'turnR','next')}
    </div>
    <div class="order">
      <div class="parts" role="group" aria-label="${l.title}">${buttons}</div>
      <div class="threads">
        <div class="samples" role="group" aria-label="${l.dress}">${patches}</div>
        <div class="tryOn" aria-live="polite" aria-atomic="true">
          <div><strong></strong><small></small></div><button type="button" data-act="tailor"></button>
        </div>
      </div>
    </div>`
  const find=s=>dialog.querySelector(s)
  const spin=find('.spinBtn'),pane=find('.turnPane'),strip=find('.benchSpace')
  const wear=find('[data-act=tailor]'),label=find('.tryOn strong'),status=find('.tryOn small')
  const tabs=[...dialog.querySelectorAll('.parts button')],swatches=[...dialog.querySelectorAll('.swatch')]
  const events=new AbortController(),opt={signal:events.signal}
  let fit=book.colour,drag=null,bounds,dirty=true
  function reset(){bounds=null;dirty=true}
  const observer=new ResizeObserver(reset)
  observer.observe(strip)
  window.addEventListener('resize',reset,opt)
  function fitColour(i){
    fit=i
    table.rider.wear(i)
    label.textContent=dyes[i].label
    const on=i===book.colour,ready=book.unlocked(i)
    status.textContent=!ready?l.unlock+' · '+local(c,courses[i-1].name):!book.saved?l.temp:''
    wear.hidden=!ready
    wear.setAttribute('aria-disabled',String(on||!ready))
    wear.innerHTML=on?I('done')+l.equipped:l.wear
    swatches.forEach((n,j)=>{
      n.setAttribute('aria-pressed',String(i===j))
      n.firstElementChild.innerHTML=book.colour===j?I('done'):book.unlocked(j)?'':I('lock')
    })
    dirty=true
  }
  function spinning(){
    const on=table.spin
    spin.setAttribute('aria-pressed',String(on))
    spin.title=on?l.pause:l.rotate
    spin.innerHTML=I(on?'pause':'play')+'<span>'+l.rotate+'</span>'
  }
  function select(n){
    table.select(n);spinning()
    tabs.forEach((el,j)=>el.setAttribute('aria-pressed',String(n===j)))
    dirty=true
  }
  function turn(x,y){
    const on=table.spin
    table.drag(x,y)
    if(on)spinning()
    dirty=true
  }
  pane.addEventListener('pointerdown',e=>{
    if(drag||e.button!==0)return
    pane.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  },opt)
  pane.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    turn((e.clientX-drag.x)*.012,(e.clientY-drag.y)*.0038)
    drag.x=e.clientX;drag.y=e.clientY
  },opt)
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    pane.addEventListener(type,e=>{if(e.pointerId===drag?.id)drag=null},opt)
  window.addEventListener('blur',()=>drag=null,opt)
  fitColour(fit);select(0)
  return {
    act(name){
      if(/^detail[0-4]$/.test(name))select(Number(name.at(-1)))
      else if(/^try[0-3]$/.test(name))fitColour(Number(name.at(-1)))
      else if(name==='tailor'&&fit!==book.colour&&book.unlocked(fit)){
        book.wear(fit);fitColour(fit)
        view.rider.wear(book.colour)
        audio.hit('stamp',{chain:1})
      }else if(name==='spin'){table.spin=!table.spin;spinning();dirty=true}
      else if(name==='turnL'||name==='turnR')turn((name==='turnL'?-1:1)*Math.PI/6,0)
    },
    key(e){
      const k=e.code
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return
      e.preventDefault()
      const step=e.repeat?.068:.262
      turn(((k==='ArrowRight')-(k==='ArrowLeft'))*step,((k==='ArrowUp')-(k==='ArrowDown'))*step*.42)
    },
    stick(x=0,y=0,dt){
      if(Math.abs(x)>.2||Math.abs(y)>.2)turn(x*dt*2.7,-y*dt*.77)
    },
    draw(dt){
      if(!dirty&&p.reduce&&!table.spin)return
      if(!bounds){
        const {left,top,width,height}=strip.getBoundingClientRect()
        if(!height||!width)return
        bounds={w:width/innerWidth,h:height/innerHeight,
          x:.5-(left+width/2)/innerWidth,y:.5-(top+height/2)/innerHeight}
      }
      table.paint(view,dt,p.reduce,bounds)
      dirty=false
    },
    close(){
      observer.disconnect();events.abort()
      pane.remove()
      dialog.classList.remove('shed')
      document.body.classList.remove('fitting')
      table.dispose()
    }
  }
}
