import {expose,preset} from './stills.mjs'
import {clamp} from './route.mjs'
import {btn,go,local} from './ui.mjs'

const settings={
  orbit:['Orbit','Giro',-180,180,'°'],
  lift:['Height','Altura',-18,78,'°'],
  zoom:['Zoom','Zoom',65,220,'%'],
  roll:['Tilt','Inclinación',-25,25,'°'],
  blur:['Lens blur','Desenfoque',0,100,'%']
}
export function postcard(c,a,blur){
  const route=local(c,a.course?.name||a.route.title)
  const controls=Object.keys(settings).filter(id=>id!=='blur'||blur)
  return `<div class="finder">
    <canvas id="proof" aria-label="${route}" role="img" width="960" height="540"></canvas>
    <img id="printCopy" alt="${route} · 1920 × 1080" hidden>
    <div class="filmCaption"><b>${route}</b> · ${Math.floor(a.s)} m</div>
    <span class="crop left"></span><span class="crop right"></span>
  </div>
  <div class="expose">
    <div class="seg framing">${c.angles.map((t,i)=>btn('cam'+i,t,t)).join('')}</div>
    <p class="frameHelp">${local(c,['Drag to orbit. Scroll to zoom.','Arrastra para girar. Rueda para acercar.'])}</p>
    <div class="dials">${controls.map(k=>{
      const q=settings[k]
      return `<label><b>${local(c,q)}</b><input aria-label="${local(c,q)}" type="range" min="${q[2]}" max="${q[3]}" data-lens="${k}"><output></output></label>`
    }).join('')}</div>
    <div class="filmActions">${btn('zero',local(c,['Reset','Reiniciar']),'','bare') }
    ${go('print',c.print,'camera')}</div>
    <div class="fine" role="status" id="cameraNote">${c.capture}</div>
  </div>`
}

export function darkroom(dialog,c,a,world,index,onPreset){
  const target=dialog.querySelector('#proof'),message=dialog.querySelector('#cameraNote')
  const fields=Array.from(dialog.querySelectorAll('[data-lens]'))
  const angles=Array.from(dialog.querySelectorAll('.framing button'))
  const save=dialog.querySelector('[data-act="print"]')
  const width=matchMedia('(pointer:coarse)').matches?768:1152
  const copy=dialog.querySelector('#printCopy')
  let frame,drag=null,schedule,ended=false,blobURL,serial=0
  function release(){
    if(blobURL){
      const old=blobURL
      // Allow the browser's download manager time to acquire the blob.
      setTimeout(()=>URL.revokeObjectURL(old),60000)
      blobURL=null
    }
    copy.hidden=true
    copy.removeAttribute('src')
    target.hidden=false
  }
  function error(){
    message.textContent=c.noPhoto
    save.disabled=true
  }
  function preview(){
    schedule=null
    if(ended||!target.isConnected)return
    try{
      expose(world,a,frame,target,width)
      save.disabled=false
      message.textContent=c.capture
    }catch{error()}
  }
  function refresh(){
    serial++;release()
    for(const n of fields){
      const key=n.dataset.lens
      const text=frame[key]+settings[key][4]
      n.value=frame[key];n.nextElementSibling.value=text;n.setAttribute('aria-valuetext',text)
    }
    if(!schedule)schedule=requestAnimationFrame(preview)
  }
  function select(k){
    index=k;frame=preset(k,a.jump);onPreset(k)
    angles.forEach((el,i)=>{
      el.classList.toggle('selected',i===k);el.setAttribute('aria-pressed',i===k)
    })
    refresh()
  }
  function set(k,n){
    frame[k]=Math.round(clamp(n,settings[k][2],settings[k][3]))
  }
  for(const n of fields)n.addEventListener('input',()=>{
    set(n.dataset.lens,Number(n.value));refresh()
  })
  copy.addEventListener('click',()=>{
    release()
    message.textContent=c.capture
  })
  target.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag)return
    target.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,left:e.clientX,top:e.clientY,x:frame.orbit,y:frame.lift}
  })
  target.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const rot=drag.x-280*(e.clientX-drag.left)/target.clientWidth
    set('orbit',((rot+180)%360+360)%360-180)
    set('lift',drag.y+99*(e.clientY-drag.top)/target.clientHeight)
    refresh()
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    target.addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null})
  target.addEventListener('wheel',e=>{
    if(e.ctrlKey||!e.deltaY)return
    e.preventDefault()
    set('zoom',frame.zoom-Math.sign(e.deltaY)*6);refresh()
  },{passive:false})
  function download(){
    if(save.disabled)return
    const name=a.course?'Lantern-'+(a.course.number+1):a.world?'Valley':'Pass-'+(a.route.level+1)
    const file='Frostmail-'+name+'-'+Math.floor(a.s)+'m-'+(index+1)+'.jpg'
    function trigger(){
      const saveLink=document.createElement('a')
      saveLink.download=file;saveLink.href=blobURL
      dialog.appendChild(saveLink);saveLink.click();saveLink.remove()
    }
    if(blobURL){trigger();return}
    try{
      const mark=++serial,photo=document.createElement('canvas')
      save.disabled=true
      expose(world,a,frame,photo,1920)
      photo.toBlob(blob=>{
        if(mark!==serial||ended)return
        if(!blob?.size||blob.type!=='image/jpeg'){error();return}
        save.disabled=false
        blobURL=URL.createObjectURL(blob)
        copy.src=blobURL;target.hidden=true;copy.hidden=false
        message.textContent=local(c,['JPEG ready. Tap the photo to keep framing.','JPEG listo. Toca la foto para seguir encuadrando.'])
        trigger()
      },'image/jpeg',.97)
    }catch{error()}
  }
  select(index)
  return {select,reset:()=>select(index),download,close:()=>{
    ended=true;release();cancelAnimationFrame(schedule)
  }}
}
