// Original wayfinding icons and three souvenir stamps.
const paths={
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  sled:'<path d="M2 13c0 4 2.8 6 6 6h14M5 12h14m-9 0-2 7m11 0-3-7M6 11l4-5h7l2 5M13 6v5" stroke-width="1.8"/><path d="M10 6c-3-5 3-4 3 0 2-5 6-4 4 0" stroke-width="1.5"/>',
  close:'<path d="M6 6l12 12m0-12L6 18"/>',
  prev:'<path d="M15 5l-7 7 7 7"/>',
  next:'<path d="M9 5l7 7-7 7"/>',
  go:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  camera:'<path d="M3 6h4l2-3h6l2 3h4q1 0 1 1v12q0 1-1 1H3q-1 0-1-1V7q0-1 1-1z"/><circle cx="12" cy="13" r="4"/><path d="M18 9h.8"/>',
  settings:'<path d="M4 6h4m4 0h8M4 12h10m4 0h2M4 18h6m4 0h6"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="12" cy="18" r="2"/>',
  on:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m2.8-11a10 10 0 0 1 0 14"/>',
  off:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  medal:'<circle cx="12" cy="9" r="6"/><path d="M8 14l-2 7 6-3 6 3-2-7"/>',
  letter:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M3 6l9 7 9-7M3 18l6-7m12 7-6-7"/>',
  stamp:'<path d="M4 2h4q1 3 3 0h3q2 3 3 0h3v4q-3 2 0 4v4q-3 2 0 4v4h-4q-2-3-3 0h-3q-2-3-3 0H4v-4q3-2 0-4v-4q3-2 0-4z"/><path d="M8.5 15.5L12 9l3.5 6.5z"/>',
  pass:'<path d="M2 19L11 4l9 15H2zm11-12 2-3 7 11M7 11l4 2 3-3"/>',
  replay:'<path d="M4 12a8 8 0 1 0 2-5.3L3.5 9M3 3v6h6"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  play:'<path d="M6 4l14 8-14 8z" fill="currentColor"/>',
  done:'<path d="M4 12l5 5L20 6"/>',
  book:'<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14"/>',
  return:'<path d="M20 5v9H4m5-5-5 5 5 5"/>',
  back:'<path d="M21 12H4m7-7-7 7 7 7"/>',
  time:'<circle cx="12" cy="13.5" r="8"/><path d="M12 5V2m-2 0h4m5 5 1.5-1.5M12 13.5l3-4"/>',
  star:'<path d="M12 1l3.1 7 7.7 1-5.7 5.5 1.4 7.5-6.5-3.6L5.5 22 7 14.5 1.2 9 9 8z" fill="currentColor" stroke="none"/>',
  up:'<path d="M5 13l7-7 7 7M5 20l7-7 7 7"/>',
  brake:'<path d="M5 6l7 7 7-7M4 19h16"/>',
  full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  gamepad:'<path d="M8 6h8c4 0 4 4 6 11q0 5-6-1H8q-6 6-6 1c2-7 2-11 6-11zM6 11h4M8 9v4m7-1h.1m2-2h.1"/>',
  snow:'<path d="M12 2v20M3.3 7l17.4 10m-17.4 0L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10l3-1.2-.5-3M20 14l-3 1.2.5 3M4 14l3 1.2-.5 3M20 10l-3-1.2.5-3"/>'
}
export const icon=(name,cls='')=>'<svg aria-hidden="true" class="ic '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round">'+paths[name]+'</svg>'
export const wing=`<svg class="wing" viewBox="0 0 82 47" aria-hidden="true">
<g fill="currentColor" transform="skewX(-12) translate(11 0)">
 <path d="M-7 6h51v6H0zm6 11h33v5H6zm8 10h20v5H13z"/>
 <rect x="23" y="6" width="47" height="34" rx="3"/>
 <path fill="none" stroke="var(--wing-ink,#113246)" stroke-width="3" stroke-linejoin="round" d="M26 10l20 16 21-16M26 36l14-15m27 15L53 21"/>
 <circle cx="46.5" cy="25" r="5" fill="#f85131"/></g></svg>`
export function printStamp(i){
  const [sky,peak,hill,trees,sun]=[
    ['#f2a572','#e4713f','#a0543a','#1a4750','#fff6bd'],
    ['#83b6d1','#557fa2','#356178','#123452','#ffedb5'],
    ['#283863','#3d5684','#1b4862','#0e263e','#b2f5d0']
  ][i]
  let stand=''
  for(const [x,y,h] of [[9,64,39],[18,64,27],[25,63,13],[34,61,11],[122,66,56],[113,66,35],[100,66,21],[81,64,12]]){
    stand+=`<path fill="${trees}" transform="translate(${x} ${y}) scale(${h/50})" d="M0-50l9 22-4-1 7 14-5-1L14 0h-28l7-16-5 1 7-14-4 1Z"/>`
  }
  return `<svg class="print" viewBox="0 0 128 82" aria-hidden="true"><rect width="128" height="82" fill="${sky}"/>
    ${i===2?'<path fill="#2bb9b4" d="M0 8Q36 40 71 13T140 8L140 0Q115-4 67 11T0 0"/><path fill="#90edc2" d="M0 17Q28 40 82 10Q22 35 0 10"/>':''}
    <circle cx="${84-8*i}" cy="22" r="12" fill="${sun}"/>
    <path fill="${peak}" d="M0 38L22 24l16 13 15-21 24 27 22-19 29 19v28H0"/>
    <path fill="#fff3cf" d="M38 37l15-21 13 15-11-6-2 7-4-4zm49-3 12-10 11 8-10-3-2 4-4-3z"/>
    <path fill="${hill}" d="M0 29l60 24 68-17v44H0"/>
    <path fill="#fff3d9" d="M0 56q33 6 70-2t58-4v28H0"/>
    <path fill="${trees}" d="M42 57V44h19v13zM38 46l13-12 15 12z"/>
    <path fill="#fff3cc" d="M37 45l14-13 16 13-2 2-14-10-12 10zM46 49h5v5h-5z"/>
    <path fill="${hill}" d="M0 70q17-11 61-7t67-8v35H0"/>
    ${stand}<path fill="${trees}" d="M0 59q32 0 69 9t62-13v27H0"/>
    <path d="M4 4h120v74H4z" stroke="#fff5d1" stroke-opacity=".72" stroke-width="1.7" fill="none"/>
    <text x="8" y="19" fill="#fffbd7" font-size="15" font-weight="900" font-style="italic" font-family="Parcel,sans-serif">0${i+1}</text>
  </svg>`
}
