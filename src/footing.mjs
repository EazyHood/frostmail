import {clamp,lerp,ramp} from './route.mjs'

// The two curved runners are 718 mm apart. Sample the surface under
// their effective wheelbase in world coordinates *after* steering. This
// keeps the tips on top of the piste as the title camera turns around.
export function footing(r,s,x,yaw,base,air=0,trim=0,lean=0){
  const sine=Math.sin(yaw),cosine=Math.cos(yaw),cx=r.center(s)+x
  const kicker=air?null:r.kickers.find(k=>s>=k.s-9&&s<=k.s&&Math.abs(k.x-x)<k.w+.06)
  const height=(across,along)=>{
    const u=s+sine*across-cosine*along
    const v=cx+cosine*across+sine*along-r.center(u)
    return r.height(u,v)+(kicker?r.rise(u,v,kicker):0)
  }
  const fl=height(-.359,-.73),fr=height(.359,-.73)
  const bl=height(-.359,.73),br=height(.359,.73)
  const fore=(fl+fr-bl-br)/2.92,across=(fr+br-fl-bl)/1.436
  const average=(fl+fr+bl+br)*.25
  const tangent=Math.atan(fore),bank=Math.atan(clamp(across,-.84,.84)*Math.cos(tangent))
  const fly=ramp(air,.01,.81)
  return {
    pitch:lerp(tangent,tangent*.6+trim*.82,fly),
    roll:lerp(bank,-.13*lean,fly),
    tangent,bank,
    y:Math.max(average,base)+air
  }
}
