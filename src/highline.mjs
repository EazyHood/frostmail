// Two stations per glacier crossing. Every footing is sampled at its own
// bearing. The snow changes by more than ten metres under the west hall.
import {group,box,rod,patch,bake,pipe,TAU,palette as p,overhead} from './craft.mjs'
import {carrier,passage,trolley,setback} from './haul.mjs'
import {clamp,ramp} from './route.mjs'

const brass=0xe9a449,steel=0x253d51,wine=0xa3342e,teal=0x207380,timber=0x833d29
const at=(r,x,z)=>r.height(-z,x-r.center(-z))

export function termini(r,s,flip){
  return [-1,1].map(side=>{
    const x=r.center(s)+side*31.5,z=-s+side*flip*16.5
    const ground=at(r,x,z)
    const top=Math.max(r.spine(s)+16.25-side*1.55,ground+8.05)
    return {x,z,top,ground}
  })
}
function abutments(hall,foot){
  // Timber bents on individual ashlar footings, with diagonal steel ties
  // sized to the real span rather than repeated below the hillside.
  const legs=[]
  for(const x of [-2.87,5.84]){
    for(const z of [-5.089,5.089]){
      const y=Math.min(-1.42,foot(x,z))
      box(hall,0x5e6372,x,y-1.45,z,2.01,5.28,2.24)
      box(hall,p.snow,x,y+1.12,z,2.12,.193,2.31)
      box(hall,steel,x,(y-.38)*.5,z,.682,-y-.12,.69)
      rod(hall,timber,[x,Math.max(y,-3.91),z],[x>0?1.89:.864,-.55,z],.23,.22,6)
      const cap=Math.min(-.73,y+1.4)
      box(hall,wine,x,cap,z,.97,.45,.981)
      box(hall,brass,x,cap+.174,z,.987,.082,.989)
      legs.push([x,y+.59,z])
    }
  }
  for(const [i,j] of [[0,1],[0,2],[1,3]]){
    const [x,m,z]=legs[i],[u,n,w]=legs[j]
    const y=Math.max(m,n)
    if(y> -2.61)continue
    const count=Math.ceil((-y-.6)/6.28)
    for(let k=0;k<count;k++){
      const lo=y-(y+.58)*k/count,hi=y-(y+.58)*(k+1)/count
      rod(hall,steel,[x,lo,z],[u,lo,w],.175,.175,6)
      for(const [a,b] of [[lo,hi],[hi,lo]])rod(hall,timber,[x,a,z],[u,b,w],.143,.143,5)
    }
  }
}

function hall(parent,r,start,end,hue){
  const centre=trolley(start,end,0,0)
  const floor=centre.y-3.785,yaw=centre.yaw
  const m=group(parent,start.x,floor,start.z)
  m.rotation.y=yaw
  const cos=Math.cos(yaw),sin=Math.sin(yaw)
  const ground=(x,z)=>at(r,start.x+x*cos+z*sin,start.z-x*sin+z*cos)-floor
  abutments(m,ground)
  // Cut two slots into the deck for the moving cars. A solid floor would
  // intersect their undercarriages as the catenary drops away.
  function deck(x,z,w,d){
    box(m,steel,x,-.69,z,w,.61,d)
    box(m,timber,x,-.311,z,w-.066,.47,d-.077)
    box(m,p.cloud,x,-.077,z,w-.042,.161,d-.063)
  }
  deck(-1.32,0,6.42,11.61)
  for(const sign of [-1,1])deck(4.98,5.295*sign,6.177,1.02)
  box(m,timber,4.99,-.105,0,6.28,.461,2.27)
  box(m,p.snow,4.99,.155,0,6.34,.111,2.295)
  box(m,steel,4.99,-.448,0,6.26,.332,2.04)
  rod(m,steel,[0,-2.53,0],[6.65,-.52,0],.216,.216,6)
  rod(m,steel,[0,-2.69,0],[0,-.72,0],.294,.294,6)
  box(m,hue,-2.13,2.72,0,4.28,5.49,10.74)
  box(m,steel,.44,2.58,0,1.02,5.32,10.41)
  box(m,brass,1.06,1.32,0,.29,2.02,1.92)
  box(m,p.navy,1.24,1.27,0,.218,2.38,1.79)
  box(m,0xffce85,1.36,1.93,0,.09,.85,1.55,0,'light')
  // A scalloped fascia, trussed rafters and a fanlight at each end.
  const eave=5.71,rise=3.32,w=6.39
  for(const sign of [-1,1]){
    const z=sign*5.12
    const pitch=Math.atan2(rise,w)
    const slope=Math.hypot(rise,w)
    for(const [c,y,t,over] of [[steel,0,.552,0],[hue,.27,.34,.18],[p.snow,.56,.331,.324]]){
      const beam=box(m,c,1.664,eave+rise/2+y,w*.5*sign,13.58+over,t,slope+over)
      beam.rotation.x=sign*pitch
    }
    box(m,brass,1.686,5.46,z,12.43,.169,.468)
    for(const x of [.533,4.33,7.66]){
      box(m,timber,x,2.85,z,.44,5.81,.461)
      rod(m,timber,[x,3.78,z],[x-1.89,5.39,z],.17,.21,6)
      box(m,hue,x,.76,z,.57,1.516,.57)
      box(m,brass,x,1.559,z,.571,.124,.571)
    }
    box(m,timber,1.84,.577,z,12.12,1.22,.27)
    box(m,p.snow,1.84,1.22,z,12.17,.129,.301)
    for(let j=0;j<4;j++){
      const x=-3.576+j*1.001
      box(m,steel,x,3.13,sign*5.415,1.02,2.43,.134)
      box(m,0xffc170,x,3.13,sign*5.497,.85,2.07,.067,0,'light')
      box(m,timber,x,3.28,sign*5.561,.944,.144,.083)
    }
    const x=1.93+sign*6.33
    const points=[[x,5.66,-6.25],[x,5.66,6.25],[x,9.22,0]]
    patch(m,hue,points,sign===-1?[0,1,2]:[2,1,0])
    for(const d of [-1,1]){
      rod(m,timber,[x,5.71,6.18*d],[x,9.07,0],.24,.24,5)
      rod(m,p.milk,[x+.18*sign,5.788,5.9*d],[x+.18*sign,8.986,0],.062,.062,5)
      rod(m,timber,[x,5.76,0],[x,7.57,2.89*d],.132,.132,5)
    }
    rod(m,brass,[x,6.78,0],[x+.306*sign,6.78,0],1.34,1.27,20)
    rod(m,0xffcd69,[x+.307*sign,6.78,0],[x+.371*sign,6.78,0],1.118,1.118,20,'light')
    for(let j=0;j<8;j++){
      const a=j*TAU/8
      rod(m,steel,[x+.398*sign,6.78,0],[x+.398*sign,6.78+1.12*Math.cos(a),1.12*Math.sin(a)],.059,.059,5)
    }
    box(m,timber,x,5.425,0,.481,.59,11.95)
    box(m,p.snow,x+.17*sign,5.645,0,.386,.19,11.98)
    for(let j=0;j<14;j++){
      const h=4.87-.29*Math.cos(j*4.68)
      box(m,steel,x,h+.093,-5.454+j*.837,.172,.548,.186)
      rod(m,j%2?0xffe6a6:0xffaf45,[x,h-.45,-5.454+j*.837],[x,h-.129,-5.454+j*.837],.147,.097,6,'light')
    }
    const wheel=start.top-floor
    const lane=sign*2.96
    box(m,steel,0,4.396,lane,.785,1.74,.731)
    rod(m,steel,[0,wheel-.631,lane-.465],[0,wheel-.631,lane+.465],.666,.666,16)
    rod(m,brass,[0,wheel-.631,lane-.475],[0,wheel-.631,lane+.475],.411,.411,16)
    // Lanterns on the four exposed corners above the loading platform.
    box(m,steel,7.81,3.81,z,.48,1.127,.493)
    box(m,0xffcc62,7.913,3.861,z,.511,.704,.513,0,'light')
    for(let j=0;j<22;j++){
      const x=j*.594-4.55
      rod(m,p.cloud,[x,6.23,6.392*sign],[x,5.53-.76*Math.sin(j*3.33)**4,6.392*sign],.142,.017,5)
    }
  }
  box(m,hue,1.62,9.48,0,14.28,.631,.649)
  box(m,p.snow,1.62,9.79,0,14.52,.282,.699)
  box(m,timber,-1.937,10.22,1.81,1.33,4.21,1.318)
  box(m,steel,-1.937,12.36,1.81,1.691,.348,1.67)
  box(m,p.snow,-1.937,12.55,1.81,1.728,.182,1.709)
}

export function highLine(world,r,s,flip,gondola){
  const base=overhead(world,s-12,s+12)
  const steelwork=group(base)
  const [a,b]=termini(r,s,flip)
  hall(steelwork,r,a,b,flip===1?wine:teal)
  hall(steelwork,r,b,a,flip===1?teal:wine)
  for(const side of [-1,1]){
    const points=Array.from({length:34},(_,i)=>{
      const {x,y,z}=carrier(a,b,i/33,side)
      return [x,y,z]
    })
    pipe(steelwork,steel,points,.071,42,6)
    pipe(steelwork,steel,points.map(([x,y,z])=>[x,y+.185,z]),.036,34,5)
  }
  bake(steelwork)
  const left=gondola(),right=left.clone()
  for(const car of [left,right])car.rotation.order='YXZ'
  base.add(left,right)
  const period=2*(Math.hypot(a.x-b.x,a.z-b.z)-2*setback)/6.3
  return (rider,t,reduce)=>{
    base.visible=s>rider.s-57&&s<rider.s+249
    if(!base.visible)return
    const time=(t-(s-28)/20)/period+.231
    const u=passage(reduce?.196:time),moving=ramp(Math.min(u,1-u),0,.081)
    for(const side of [-1,1]){
      const car=side<0?left:right
      const pos=trolley(a,b,side<0?u:1-u,side)
      car.position.set(pos.x,pos.y,pos.z)
      car.rotation.y=pos.yaw
      car.rotation.z=reduce?0:moving*(.024*Math.sin(t*1.62+side)+pos.pitch*.121)
      car.rotation.x=reduce?0:moving*clamp(.032*Math.sin(t*1.221+side)+.02*flip,-.1,.1)
    }
  }
}
