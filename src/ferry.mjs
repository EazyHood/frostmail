// Sula's postboat winters on two skates. A double-ended clinker hull,
// curved brass sheer, striped life rings and a cabin full of mail.
import {box,group,hoop,oval,patch,pipe,rod,stone,bake,TAU,light,palette as p} from './craft.mjs'
const iron=0x243951,oak=0x663727,teak=0xb67542,ivory=0xffe4ac
const keel=0x902330,red=0xcd3928,copper=0x1a7479,gold=0xe4a648
const station=[[-4.88,.03,.21],[-4.49,1.23,.148],[-3.88,1.846,.061],[-2.69,2.187,.02],
  [-1.6,2.316,0],[0,2.369,0],[1.69,2.31,0],[2.77,2.105,.12],[3.71,1.59,.28],
  [4.63,.711,.537],[5.15,.013,.737]]
function hull(g){
  for(const a of [station[0],station.at(-1)]){
    const p=h=>[0,h+a[2],a[0]*(.857+.062*h)]
    rod(g,oak,p(.456),p(2.571),.089,.116,8)
    rod(g,gold,p(.69),p(2.44),.115,.127,8)
  }
  for(let s of [-1,1]){
    const f=(a,h,breadth=1)=>[a[1]*breadth*s,h+a[2],a[0]*(.857+.062*h)]
    const quad=(col,a,b,c,d)=>patch(g,col,[a,b,c,d],s===1?[0,1,2,2,3,0]:[0,2,1,2,0,3])
    const strakes=[[.488,.58,keel],[.721,.77,0x8c312b],[1.053,.91,red],[1.589,.982,0xc02d28],
      [1.731,.982,ivory],[1.79,1.01,iron],[2.139,1.009,copper],[2.293,1.02,teak],[2.444,1,ivory]]
    for(let j=1;j<station.length;j++){
      const a=station[j-1],b=station[j]
      for(let i=1;i<strakes.length;i++){
        const [l,w,c]=strakes[i-1],[h,W]=strakes[i]
        quad(c,f(a,l,w),f(a,h,W),f(b,h,W),f(b,l,w))
      }
      quad(oak,f(a,.488,.58),f(b,.488,.58),f(b,.488,0),f(a,.488,0))
      quad(teak,f(a,2.444,0),f(b,2.444,0),f(b,2.444,.934),f(a,2.444,.934))
      quad(p.snow,f(a,2.444,.934),f(b,2.444,.934),f(b,2.444,1),f(a,2.444,1))
      for(const [h,w,col,r] of [[2.359,1.029,gold,.047],[1.647,.999,ivory,.045],[3.32,.957,iron,.051]]){
        rod(g,col,f(a,h,w),f(b,h,w),r,r,6)
      }
      rod(g,iron,f(b,2.35,.965),f(b,3.32,.957),.048,.048,6)
      if(j>1&&j<8)stone(g,0xfec987,...f(b,2.038,1.02),.039,.04,.04)
    }
    const x=1.269*s
    box(g,oak,x,.012,0,.331,.894,7.78)
    box(g,iron,x,-.181,0,.371,.941,7.978)
    for(const z of [-1,1]){
      pipe(g,oak,[[x,.213,3.472*z],[x,.292,3.893*z],[x,.657,4.247*z],[x,1.101,4.349*z]],.162,10,6)
      pipe(g,gold,[[x,-.071,3.472*z],[x,.03,3.972*z],[x,.492,4.37*z],[x,1.141,4.498*z]],.051,10,6)
      for(let j of [1.07,2.619])box(g,teak,x,.462,z*j,.306,.625,.329)
    }
    for(let i=-1;i<=1;i++){
      const z=.084+1.674*i
      rod(g,iron,[1.95*s,1.287,z],[2.321*s,1.287,z],.267,.253,16)
      rod(g,gold,[2.313*s,1.287,z],[2.377*s,1.287,z],.231,.219,16)
      rod(g,0xffac54,[2.37*s,1.287,z],[2.401*s,1.287,z],.161,.157,16,'light')
    }
    for(let k of [-1,1]){
      const life=group(g,2.387*s,2.525,k*2.636)
      life.rotation.y=s*Math.PI/2
      hoop(life,red,0,0,0,.491,.135)
      for(let j=0;j<4;j++){
        const a=TAU*(j+.5)/4
        const t=group(life);t.rotation.z=a
        rod(t,p.milk,[-.138,.48,0],[.138,.48,0],.145,.146,10)
      }
      pipe(g,oak,[[2.456*s,2.904,k*2.598],[2.506*s,2.204,1.543*k],[2.521*s,2.24,.19*k]],.026,11,5)
    }
  }
}
function deckhouse(parent){
  const g=group(parent,0,2.44,-.451)
  box(g,oak,0,.47,0,3.061,.947,4.012,.011)
  box(g,ivory,0,1.382,0,3.168,2.198,4.211,.134)
  box(g,red,0,.45,0,3.203,.812,4.282)
  box(g,iron,0,.9,0,3.419,.12,4.454)
  for(let sign of [-1,1]){
    for(let flank of [false,true]){
      const side=group(g)
      side.rotation.y=flank?sign*Math.PI/2:sign>0?0:Math.PI
      const d=flank?1.636:2.148,n=flank?4:3
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*1.007
        box(side,copper,x,1.657,d,.946,1.379,.127,.048)
        box(side,0xffbf59,x,1.651,d+.071,.761,1.172,.061,.021,'light')
        box(side,0xffe2a5,x,2.064,d+.104,.762,.218,.033,0,'light')
        box(side,iron,x,1.993,d+.118,.793,.061,.035)
        box(side,iron,x+.127,1.654,d+.113,.05,1.258,.041)
        box(side,p.snow,x,1.036,d+.091,.92,.059,.174,.024)
      }
      box(side,oak,0,2.331,d,n*1.022,.162,.238)
      box(side,gold,0,2.322,d+.135,n*1.022,.044,.034)
    }
    for(const x of [-1.487,1.487])box(g,teak,x,1.148,2.113*sign,.147,2.44,.139)
    const roof=group(g,sign*.919,2.698,0)
    roof.rotation.z=-sign*.198
    box(roof,copper,0,0,0,2.014,.267,5.077,.096)
    box(roof,p.snow,0,.165,0,2.046,.207,5.12,.1)
    rod(g,iron,[1.686*sign,0,2.657],[1.686*sign,.677,2.657],.119,.103,10)
    rod(g,teak,[1.534*sign,.676,2.657],[1.859*sign,.676,2.657],.132,.137,10)
    oval(g,sign===1?0x6affc7:0xff5a34,sign*1.832,2.497,2.408,.159,.147,.154,'light')
  }
  // Twin brass horns and steam stack.
  for(let s of [-1,1]){
    rod(g,gold,[s*.374,3.227,1.001],[s*.374,3.227,1.872],.073,.121,12)
    rod(g,0xb87023,[s*.374,3.227,1.821],[s*.374,3.227,2.08],.1,.226,12)
    rod(g,iron,[s*.374,3.227,2.08],[s*.374,3.227,2.106],.175,.188,12)
    box(g,oak,s*.374,2.939,1.317,.101,.579,.135)
  }
  for(const [c,y,h,r] of [[iron,2.77,1.64,.453],[red,3.14,.941,.468],[ivory,3.417,.202,.478],[iron,4.31,.174,.528]]){
    rod(g,c,[0,y,-1.319],[0,y+h,-1.319],r,r,20)
  }
  rod(g,oak,[0,2.36,.427],[0,6.531,.427],.123,.081)
  rod(g,oak,[-1.362,4.372,.427],[1.362,4.372,.427],.073,.074,8)
  stone(g,gold,0,6.601,.427,.15,.167,.15)
  for(const sign of [-1,1]){
    const pole=sign*1.531
    rod(g,iron,[pole,2.681,.427],[.02,5.813,.427],.021,.021,5)
    rod(g,gold,[1.276*sign,4.351,.427],[1.276*sign,3.895,.427],.024,.024,5)
    rod(g,iron,[1.276*sign,3.542,.427],[1.276*sign,3.95,.427],.21,.186,6)
    rod(g,0xffedaf,[1.276*sign,3.595,.427],[1.276*sign,3.888,.427],.213,.197,6,'light')
  }
  box(g,oak,0,.364,2.91,1.249,.64,.798)
  for(let s of [-1,1])box(g,gold,s*.381,.349,2.914,.085,.69,.838)
  for(let j=0;j<4;j++){
    box(g,teak,j%2?.551:-.41,.272+Math.floor(j/2)*.523,-3.11,.878,.526,.759)
    box(g,iron,j%2?.551:-.41,.272+Math.floor(j/2)*.523,-3.11,.098,.54,.774)
  }
}

export function ferry(parent){
  const boat=group(parent)
  boat.rotation.order='YXZ'
  // The sled is dry-docked on the sloping bank. Lay the keels on
  // this tangent and keep the mast above the centre of the hull.
  boat.rotation.x=.071;boat.rotation.z=-.081
  hull(boat);deckhouse(boat)
  bake(boat)
  const pennant=group(boat,0,8.651,-.024)
  const flag=[[0,0,0],[2.16,-.051,.23],[1.631,-.488,.23],[2.11,-.943,.21],[0,-1.034,0]]
  patch(pennant,red,[...flag,...flag],[0,1,2,0,2,4,4,2,3,5,7,6,5,9,7,9,8,7])
  box(pennant,ivory,.511,-.496,.049,.146,.983,.074)
  bake(pennant)
  const signal=light(boat,0,5.93,1.769,4.31,0xffc872,.71)
  const lantern=group(boat,0,5.772,1.318)
  rod(lantern,iron,[0,0,-.38],[0,0,.351],.392,.381,16)
  rod(lantern,0xfff5cd,[0,0,.355],[0,0,.405],.287,.292,16,'light')
  bake(lantern)
  return (on,t,reduce)=>{
    pennant.rotation.y=reduce?0:-.55+.262*Math.sin(2.58*t)+.098*Math.sin(7.3*t)
    signal.visible=on
    lantern.rotation.y=on&&!reduce?.819*Math.sin(t*.807):0
    if(on)signal.material.opacity=reduce?.48:.49+.25*Math.sin(2.82*t)
  }
}
