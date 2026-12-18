// Winter resort. A tiled bathhouse, a railway hotel and the carillon
// share the same arcade module. Glazing, trim and brass clock hands
// are real objects so the oblique approaches read as clearly as the front.
import {box,rod,group,stone,patch,bake,TAU,palette as p} from './craft.mjs'
import {houseSite} from './valley.mjs'
import {stoop} from './stoop.mjs'
import {Pools} from './hearth.mjs'
import {quarters} from './lots.mjs'
import {remoteVillage} from './parish.mjs'

const gold=0xf2b650,copper=0x21747a,claret=0xae382b,navy=0x27374b
const stonework=0x9a6656,warm=0xffcf63,ivory=0xfeddaa
function gallery(g,z,n,w,col){
  const span=w/n
  box(g,navy,0,3.72,z,2*w+.61,.46,.62)
  box(g,ivory,0,3.97,z,2*w+.62,.141,.66)
  for(let j=0;j<n;j++){
    const x=(2*j+1-n)*span
    box(g,navy,x,1.967,z-.31,span*1.871,2.68,.18)
    box(g,0xffb753,x,2.09,z-.157,span*1.461,2.24,.193,0,'light')
    box(g,col,x,2.31,z,.112,2.46,.154)
    box(g,col,x,2.124,z,span*1.572,.14,.128)
    for(let i=0;i<9;i++){
      const xy=(t,r)=>[x+r*Math.cos(t*Math.PI/9),2.304+r*Math.sin(t*Math.PI/9),z+.18]
      const a=xy(i,.895*span),b=xy(i+1,.895*span)
      const c=xy(i+1,span),d=xy(i,span)
      patch(g,i===4?gold:ivory,[a,d,c,b],[0,1,2,2,3,0])
      patch(g,col,[d,[d[0],3.72,z+.15],[c[0],3.72,z+.15],c],[0,1,2,2,3,0])
    }
    for(let l=1;l<=2;l++){
      const y=l*2.42+2.83
      box(g,ivory,x,y,z-.152,1.69,2.091,.39)
      box(g,navy,x,y,z+.06,1.477,1.784,.128)
      box(g,j===2&&l===1?0xf27b38:warm,x,y,z+.16,1.283,1.61,.102,0,'light')
      for(let b of [-1,1])box(g,col,x+b*.205,y,z+.263,.087,1.616,.154)
      box(g,col,x,y+.136,z+.219,1.32,.097,.123)
      box(g,col,x,y-.978,z+.177,1.97,.157,.59)
      box(g,p.snow,x,y-.91,z+.24,1.97,.111,.55)
    }
  }
  for(let i=0;i<=n;i++){
    const x=-w+2*i*span
    box(g,col,x,1.064,z,.411,2.79,.581)
    box(g,ivory,x,2.24,z,.553,.26,.699)
    box(g,navy,x,.312,z,.68,.581,.81)
    box(g,ivory,x,6.41,z-.157,.271,5.27,.341)
  }
}
function belfry(m,h,clock){
  const base=(col,r,d,k,z,style)=>rod(m,col,[0,h+k,0],[0,h+z,0],r,d,12,style)
  base(stonework,1.714,1.665,-2.11,1.94)
  base(navy,2.11,2.11,1.79,2.02)
  base(p.snow,2.22,2.07,2.01,2.17)
  if(clock){
    for(let j=0;j<4;j++){
      const g=group(m)
      g.rotation.y=j*TAU/4
      rod(g,navy,[0,.146+h,1.411],[0,.146+h,1.851],1.28,1.23,16)
      rod(g,gold,[0,.146+h,1.847],[0,.146+h,1.942],1.111,1.109,16)
      rod(g,ivory,[0,.146+h,1.92],[0,.146+h,2.02],1.013,1.008,24,'light')
      for(let i=0;i<12;i++){
        const q=group(g,0,.146+h,2.041);q.rotation.z=i*TAU/12
        box(q,navy,0,.878,0,.085,i%3?.16:.241,.065)
      }
      rod(g,navy,[0,.146+h,2.067],[-.523,.432+h,2.067],.081,.06,6)
      rod(g,navy,[0,.146+h,2.067],[.397,.843+h,2.067],.069,.045,6)
      stone(g,claret,0,.146+h,2.158,.139,.139,.091)
    }
  }else{
    base(warm,1.766,1.74,-.251,1.51,'light')
    for(let j=0;j<12;j++){
      const a=TAU*j/12
      const x=1.786*Math.sin(a),z=1.786*Math.cos(a)
      rod(m,copper,[x,h-.36,z],[x,h+1.64,z],.119,.118,5)
    }
  }
  base(copper,2.07,1.22,2.14,3.27)
  base(p.snow,1.34,.97,3.141,3.63)
  const point=clock?6.55:4.15
  base(copper,.978,.09,3.61,point)
  base(gold,.063,.048,point-.16,point+.761)
  stone(m,gold,0,h+point+.764,0,.21,.21,.21)
}
function inn(type){
  const g=group()
  const facade=[0xc46a47,0xe9b763,0xf6d694][type-4]
  const col=type===5?claret:copper
  box(g,0x56515c,0,-2.66,0,8.6,6.45,7.28)
  box(g,facade,0,4.667,0,8.24,8.541,7.11)
  for(let j=0;j<4;j++){
    const side=group(g)
    side.rotation.y=j*TAU/4
    gallery(side,j%2?4.44:3.88,3,j%2?3.41:4,col)
  }
  box(g,col,0,8.987,0,9.36,.376,8.42)
  box(g,ivory,0,9.24,0,9.49,.162,8.51)
  for(let sign of [-1,1]){
    const end=group(g,0,0,sign*3.64);end.rotation.y=sign===1?0:Math.PI
    patch(end,facade,[[-4.42,9.27,0],[4.42,9.27,0],[0,12.974,0]],[0,1,2])
    rod(end,navy,[0,10.52,.029],[0,10.52,.277],.83,.741,12)
    rod(end,gold,[0,10.52,.28],[0,10.52,.364],.631,.618,12,'light')
    box(end,col,0,10.52,.428,.093,1.251,.108)
    box(end,col,0,10.52,.426,1.25,.091,.119)
    box(end,col,0,3.062,1.073,3.594,.245,2.37).rotation.x=.245
    box(end,p.snow,0,3.209,1.088,3.749,.206,2.41,.091).rotation.x=.245
    for(let j of [-1,1])rod(end,navy,[j*1.534,-1.41,1.99],[j*1.534,2.864,1.99],.093,.093)
    box(g,col,2.38*sign,11.076,0,6.47,.471,9.28).rotation.z=-sign*.712
    box(g,p.snow,2.38*sign,11.372,0,6.611,.511,9.423,.141).rotation.z=-sign*.712
    for(let j of [-1,1]){
      const e=group(g,sign*3.21,10.28,j*2.64);e.rotation.y=sign*Math.PI/2
      box(e,navy,0,0,-.31,1.789,1.812,1.67)
      box(e,warm,0,0,.557,1.326,1.08,.086,0,'light')
      box(e,col,0,0,.628,.078,1.224,.083)
      for(let b of [-1,1]){
        box(e,col,b*.506,1.089,-.31,1.327,.232,2.281).rotation.z=-.614*b
        box(e,p.snow,b*.506,1.211,-.31,1.408,.197,2.301).rotation.z=-.614*b
      }
    }
  }
  if(type!==4)belfry(g,12.51,type===5)
  else for(let sign of [-1,1]){
    box(g,stonework,sign*2.71,11.57,0,1.167,4.39,1.076)
    box(g,navy,sign*2.71,13.789,0,1.34,.316,1.29)
    box(g,p.snow,sign*2.71,13.981,0,1.36,.196,1.31)
  }
  return bake(g)
}
export function shore(world,book,houses){
  const halls=[inn(4),inn(5),inn(6)]
  const rows=quarters.map(({owner},k)=>{
    const groupNear=group(world),warm=group(groupNear),lamps=new Pools()
    const lots=book.plots.filter(lot=>lot.area===k)
    const far=remoteVillage(world,lots),doors=group(groupNear)
    let x=0,z=0
    for(let lot of lots){
      const site=houseSite(lot),y=site.y
      stoop(doors,lot,site)
      const a=group(groupNear,lot.x,y,lot.z)
      a.rotation.y=lot.d;x+=lot.x;z+=lot.z
      if(lot.style<4){
        const model=houses[lot.style]
        a.add(model.shell.clone())
        const inner=model.inside.clone()
        inner.position.copy(a.position);inner.rotation.copy(a.rotation);warm.add(inner)
        lamps.windows(model,a)
      }else{
        a.add(halls[lot.style-4].clone())
        lamps.windows({w:4.12,d:3.55},a)
      }
    }
    bake(doors)
    const windows=lamps.finish(groupNear)
    return {x:x/lots.length,z:z/lots.length,groupNear,far,owner,warm,windows}
  })
  return a=>{
    for(const row of rows){
      const d=(a.x-row.x)**2+(a.z-row.z)**2
      row.groupNear.visible=d<224*224
      row.far.visible=!row.groupNear.visible
      const awake=a.night>.21||a.active.has(row.owner)||row.owner===6
      if(!row.groupNear.visible){
        row.far.material.uniforms.occupied.value=+awake
        continue
      }
      row.warm.visible=awake
      row.windows(a.night,d<116*116)
    }
  }
}
