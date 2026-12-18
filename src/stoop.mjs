// Adaptive street-side joinery for the houses on the two steep banks.
// Every rail and support sits inside the existing edge of the roof.
import {group,box,rod,stone,palette as p} from './craft.mjs'

const timber=0x6d3d2b,oak=0xad623a,stonework=0x62606c,steel=0x284055,brass=0xe6ac51
export function stoop(parent,house,site){
  const {x,z,d,style}=house
  const {depth,y,soil,front}=site
  const node=group(parent,x,y,z)
  node.rotation.y=d
  const g=group(node,0,0,depth)
  const gap=y+.17-front
  const hotel=style>=4
  if(hotel){
    // Doors inset under the centre arcade.
    box(g,steel,0,1.23,.51,1.811,2.52,.174)
    for(let s of [-1,1]){
      box(g,0x704130,s*.411,1.259,.621,.794,2.38,.091)
      box(g,brass,s*.153,1.247,.696,.047,.482,.08)
      box(g,0xffdb90,s*.402,1.825,.683,.511,.783,.081,0,'light')
    }
    box(g,stonework,0,-2.21,1.078,3.338,4.721,2.046)
    box(g,p.snow,0,.158,1.938,3.361,.088,.357)
    for(const s of [-1,1])box(g,timber,s*1.524,-1.723,2.011,.179,3.854,.193)
    return
  }
  // A solid riser below the two built-in steps also seals the far
  // corner where the ground slopes away across the face of the house.
  for(let s of [-1,1]){
    const y0=Math.min(-.46,soil(1.18*s,1.311)-y-.34)
    box(g,timber,s*1.183,(y0-.036)*.5,1.107,.221,-y0, .252)
    box(g,stonework,s*1.188,y0+.039,1.118,.408,.379,.401)
  }
  if(gap>=1.72){
    // The porch becomes an upstairs gallery. Deliveries go in below.
    const floor=Math.min(-1.96,soil(0,.98)-y)
    const h=Math.min(-floor-.366,2.519)
    const door=group(g,0,floor,.061)
    box(door,timber,0,h*.5,0,1.886,h+.212,.3)
    box(door,0x23757e,0,h*.5,.201,1.55,h,.12)
    box(door,brass,0,h*.5,.26,.063,h,.071)
    for(let s of [-1,1]){
      box(door,steel,s*.408,h*.68,.302,.59,h*.428,.081)
      box(door,0xffcb6c,s*.404,h*.68,.368,.439,h*.345,.067,0,'light')
      box(door,timber,s*.404,h*.71,.401,.484,.083,.078)
      stone(door,brass,s*.18,h*.364,.328,.073,.083,.072)
    }
    box(door,stonework,0,-.67,.61,2.024,1.353,1.011)
    const steps=Math.max(1,Math.ceil((floor+y-soil(0,1.495))/.211))
    for(let j=0;j<Math.min(steps,4);j++){
      box(door,stonework,0,-.732-j*.213,1.204+j*.247,2.03,1.121,.292)
    }
    for(let j=-4;j<=4;j++){
      box(g,j%2?timber:oak,j*.327,.719,1.347,.081,1.144,.085)
      if(j%2===0)box(g,brass,j*.327,.697,1.347,.194,.194,.108).rotation.z=.7854
    }
    box(g,timber,0,1.284,1.335,2.871,.155,.163)
    box(g,p.snow,0,1.388,1.346,2.892,.084,.192)
    for(let s of [-1,1])box(g,timber,s*1.31,1.284,.679,.166,.145,1.429)
  }else if(gap>.22){
    // The stair turns across the fall line to stay within the lot.
    const s=soil(2.63,.88)>soil(-2.63,.88)?1:-1
    const drop=.173+y-soil(2.697*s,.964)
    const count=Math.max(2,Math.min(7,Math.ceil(drop/.24)))
    const rise=Math.min(.264,Math.max(.08,drop/count))
    const run=1.76/count
    for(let i=0;i<count;i++){
      const u=s*(1.097+(i+.5)*run)
      const level=.19-(i+1)*rise
      const base=Math.min(soil(u,1.21)-y,soil(u,.63)-y)-.54
      const h=Math.max(.167,level-base)
      box(g,timber,u,level-.5*h,.876,run+.026,h,1.056)
      box(g,oak,u,level,.876,run+.051,.098,1.12)
      box(g,p.snow,u,level+.052,1.329,run+.077,.074,.234)
    }
    for(let i of [0,count]){
      const x=s*(1.097+i*run),top=1.152-i*rise
      box(g,timber,x,top-.579,1.327,.121,1.226,.127)
      stone(g,brass,x,top+.051,1.327,.124,.132,.13)
    }
    rod(g,timber,[s*1.097,1.151,1.327],[s*2.857,1.151-count*rise,1.327],.084,.084,6)
  }else{
    box(g,timber,0,-.556,.81,2.697,1.052,1.191)
  }
}
