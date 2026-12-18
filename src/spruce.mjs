import * as T from 'three'
import {C,TAU,group,vertexGeometry} from './craft.mjs'
import {random,lerp} from './route.mjs'

// Snow is carried on separate, bowed boughs. A skirt of exposed needles
// peeks through each ledge and breaks up the silhouette against the sky.
// The far grove keeps the same palette, trunk line and drooping habit.
export function spruce(seed,near=true){
  const rnd=random(seed),xyz=[],tint=[],tri=[]
  const trunk=C(0x4e3d38),bark=C(0x865440)
  const dark=C(0x092937),fir=C(seed===45?0x166151:seed===74?0x245562:0x124952)
  const tip=C(seed===93?0x39917b:0x3d806e)
  const white=C(0xf4fcff),ice=C(0xa4c9e0),shade=C(0x547e99)
  const heavy=seed===74||seed===93
  const height=seed===45?5.94:seed===74?6.31:5.67
  const turn=rnd()*TAU,lean=(rnd()-.5)*.55
  function point(x,y,z,c){
    xyz.push(x,y,z);tint.push(c.r,c.g,c.b)
    return xyz.length/3-1
  }
  const face=(a,b,c)=>tri.push(a,b,c)
  const tile=(a,b,c,d)=>{face(a,b,c);face(a,c,d)}
  const axis=y=>lean*(y/height)**1.64
  for(let i=0;i<7;i++){
    const t=i*TAU/7,u=(i+1)*TAU/7
    const wood=rnd()<.53?trunk:bark
    function core(th,h,r,tint){
      return point(Math.sin(th)*r+axis(Math.max(0,h)),h,Math.cos(th)*r,tint)
    }
    tile(core(t,-.92,.171,trunk),core(u,-.92,.171,trunk),core(u,5.11,.047,wood),core(t,5.11,.047,wood))
    if(near){
      const mound=axis(0)+.73+rnd()*.25
      face(core(t,-.02,mound,ice),core(u,-.02,mound,ice),core((t+u)*.5,.36,.06,shade))
    }
  }
  const tiers=near?10:7
  for(let i=0;i<tiers;i++){
    const h=i/(tiers-1)
    const n=near?8-Math.floor(h*2.99):6
    const y=.665+h*(height-1.57)
    const spread=(1.61-1.21*h)*(seed===74?.94:1.)
    const lift=(1.05-.39*h)*(near?1:1.27)
    const start=turn+i*2.41+(rnd()-.5)*.41
    for(let j=0;j<n;j++){
      const angle=start+(j+.16*rnd())*TAU/n
      const L=spread*(.73+.422*rnd()),width=L*Math.sin(Math.PI/n)*(1.14+.21*rnd())
      const sag=rnd()*.25,hump=lift*(.72+.41*rnd())+(i===tiers-1?.33:0)
      const bend=(rnd()-.5)*.45,drift=rnd()*.126
      const ca=Math.cos(angle),sa=Math.sin(angle)
      const needles=dark.clone().lerp(fir,.38+.52*rnd())
      const needles2=needles.clone().lerp(tip,.33+.45*rnd())
      const tinge=ice.clone().lerp(white,.47+.47*rnd())
      // Local coordinates go radially from the trunk to the final twig.
      const b=(r,u,d,c)=>{
        const w=r*bend+u*width,s=r*L
        const ht=y+(1-r)*(hump-sag*r*2.32)+d+drift-sag*r
        return point(axis(ht)+sa*s+ca*w,ht,ca*s-sa*w,c)
      }
      const root=b(.007,0,.047,needles)
      const l=b(.684,-.984,-.192,needles),r=b(.72,.91,-.146,needles2)
      const end=b(1.056,0,-.124,needles2)
      const chin=b(.54,0,-.342,dark)
      face(root,l,end);face(root,end,r)
      face(l,chin,end);face(chin,r,end)
      const cap=heavy||i>tiers*.7||rnd()>.14
      if(near){
        face(root,chin,l);face(root,r,chin)
        // Asymmetric lower twigs show through the snow, with the
        // outermost tips turning back up towards the light.
        for(const sign of [-1,1]){
          const inside=sign<0?l:r
          const outer=b(.774+(.18*rnd()),sign*(.715+.19*rnd()),-.164-rnd()*.13,needles2)
          const leaf=b(.866,sign*.48,-.238,needles)
          face(inside,outer,chin);face(outer,leaf,chin)
          face(leaf,end,chin)
          if(i<7)face(b(.651,sign*.52,-.19,needles),b(1.04,sign*.34,-.293,needles2),end)
        }
      }
      if(!cap)continue
      const load=(heavy?.929:.83)+rnd()*.079
      const apex=b(.004,0,.116,ice),mid=b(.571,0,.212,tinge)
      const left=b(.628,-.843,.027,ice),right=b(.64,.804,.018,ice)
      const nose=b(load,0,.02,white)
      face(apex,left,mid);face(apex,mid,right)
      if(near){
        const al=b(.412,-.518,.154,tinge),ar=b(.411,.562,.139,tinge)
        face(apex,left,al);face(apex,al,mid)
        face(apex,mid,ar);face(apex,ar,right)
        face(al,left,mid);face(mid,right,ar)
        const ll=b(load*.937,-.412,.079,tinge),rr=b(load*.971,.351,.076,white)
        face(left,ll,mid);face(mid,rr,right)
        face(mid,ll,nose);face(mid,nose,rr)
        const edgeL=b(load*.924,-.41,-.031,shade),edgeR=b(load*.962,.35,-.035,shade)
        const under=b(load-.008,0,-.058,ice)
        tile(ll,edgeL,under,nose);tile(nose,under,edgeR,rr)
        face(left,edgeL,ll);face(rr,edgeR,right)
      }else{
        face(left,nose,mid);face(mid,nose,right)
      }
    }
  }
  const tree=group()
  const geo=vertexGeometry(xyz,null,tint,tri)
  const leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const trunkAndFir=new T.Mesh(geo,leaf)
  trunkAndFir.receiveShadow=trunkAndFir.castShadow=true
  tree.add(trunkAndFir)
  return tree
}
