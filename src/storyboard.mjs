// A limited-ink print for each midnight delivery.
const tree=(x,y,h)=>`<path d="M${x} ${y-h}l${h*.31} ${h}h${-h*.62}z"/>`
const snow=(x,y,h)=>`<path d="M${x} ${y-h}l${h*.12} ${h*.38}l${-h*.16} ${-h*.08}l${-h*.06} ${h*.04}z"/>`
const islands=`<path d="M0 37q15-3 25 0t21 2q25 0 38-6v16H0Z"/>`
const night=['#125575','#353d68','#162e50'],silver=['#97e1d9','#ffd4ac','#9fc7ef']
export const lantern=`<svg class="ic lamp" viewBox="0 0 32 38" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 9V6a4 4 0 0 1 8 0v3M5 14l7-5h8l7 5ZM5 14l4 16h14l4-16M7 34h18"/>
  <path d="M16 16l1.7 4 3 1.6-3.1 1.6L16 28l-1.7-4.7-3-1.7 3-1.4Z" fill="currentColor" stroke="none"/>
</svg>`
const woodcuts=[
  `<path fill="#6ec7d4" d="M0 39h84v25H0z"/><path fill="#ebfae2" d="m0 50 49 2-34 1-9 2 20 1L0 57Zm57 5 27-1v10H0l30-4 39-3Z"/>
    <path stroke="#ffefb0" d="M51 41h10m-14 2h17m-14 2h15m-13 2h11m-10 2h5m-7 2h5"/>
    <g fill="#143a52"><path d="M0 40l39 4v2L0 44zM30 44h3v5h-3zM11 41h3v7h-3zM23 31h1.8v13H23z"/>
    <path d="M0 37V21L8 9l13 15-3-1v15Z"/></g><path fill="#fff6d9" d="M0 20 8 8l14 16-5-1-10-9L0 23z"/>
    <path fill="#ffc04e" d="M4 26h5v5H4Zm7 0h4v5h-4Z"/><path stroke="#ffe6a8" d="m23 32 6-1v4"/>
    <path fill="#ff9f34" d="M26 34h6v6h-6z"/><path fill="#fff9d1" d="M27 35h4v4h-4z"/>
    <path d="M48 43h13l-3 3h-7zM52 42v-4h6v4z" fill="#bb402a"/>`,
  `<path d="M0 49q46-19 84 0v15H0Z" fill="#efc4b4"/>
    <path d="m15 47 4-24h15l5 23" fill="#752941"/><path d="M16 23l11-11 11 11Z" fill="#ff7749"/>
    <path fill="#ffda71" d="M27 31h3v4h-3zm-3 15v-6q3-3 6 0v6Z"/>
    <g transform="translate(25 22) rotate(29)" fill="#ffe4bc" stroke="#273457" stroke-width="1.15">
    ${[0,90,180,270].map(n=>`<path transform="rotate(${n})" d="M0 0v-20h-5l1 15h4"/>`).join('')}<circle r="2.4"/></g>
    <path fill="#fff4cb" d="M0 43q20-1 38 3t46-2v20H0z"/><path d="M44 45 27 64H0l40-19Z" fill="#d8877b"/>
    <path stroke="#875966" d="m50 49 31 1m-25 2h14m-26 4h13"/>`,
  `<path fill="#e6efe8" d="M0 46q43-17 84-4v22H0Z"/><path fill="#6796bd" d="M0 55q58 0 84-12v7L34 64H0z"/>
    <path fill="#112a47" d="M0 21h84v32H74V34a8 8 0 0 0-16 0v18h-9V36a9 9 0 0 0-18 0v21H20V38a9 9 0 0 0-18 0v23H0Z"/>
    <path fill="#e3e7e4" d="M0 21h84v2H0Z"/><path fill="#f47b46" d="M0 12h17v8H0ZM19 12h17v8H19Zm21-2h8v5h9v5H40Z"/>
    <path stroke="#ffdf8e" stroke-width="3" stroke-dasharray="3 2" d="M1 15h15m4 0h15m7-1h5"/>
    <path fill="#192b43" d="M52 10h5v6h-5zM38 9h12v2H38Z"/>
    <path fill="#ecf1da" d="M54 10Q43 4 40 7T13 7Q11 1 32 2T54 10Z"/>
    <path fill="#ffb32f" d="m58 15 25-4v9l-25-2ZM25 27l2 4h-4Zm27 0h3v4h-3Z"/>`
]
export function vignette(id){
  let trees='',powder=''
  for(let i=0;i<12;i++){
    const args=[i*8,38+5*Math.sin(i*.62),6+(i*13)%16]
    trees+=tree(...args);powder+=snow(...args)
  }
  return `<svg class="vignette" viewBox="0 0 84 64" aria-hidden="true">
    <path fill="${night[id]}" d="M0 0h84v64H0Z"/>
    <g fill="#fff4be"><circle cx="56" cy="17" r="10.5"/><path d="M37 7l1 2 2 1-2 1-1 2-1-2-2-1 2-1ZM13 10l2 3-2 3-2-3ZM70 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1Z"/></g>
    <path fill="#47839d" d="m0 24 10-4 11 3 18-10 16 15 18-11 11 8v19H0Z"/>
    <path fill="${silver[id]}" d="M0 26 10 20 21 23 39 13 56 28 41 19 39 23 35 19 17 30 9 25Z"/>
    <g fill="#153250">${trees}${islands}</g><g fill="${silver[id]}">${powder}</g>${woodcuts[id]}
  </svg>`
}
