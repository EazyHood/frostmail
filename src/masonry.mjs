// The Red Line's viaduct. Cut-faced stone modules keep the joints level
// around the corners, even where the footings step down to the river.
import {group,box,mesh,bake,C,vertexGeometry,rod,instances,palette as p} from './craft.mjs'
import {ground} from './valley.mjs'

const sienna=[0xa96a55,0xb77c61,0xad6a57,0xab6451,0xb87861,0x9e604f,0xba7962,0xbe8066]
const slate=[0x70626a,0x644e58,0x675064,0x846968,0x795b5b,0x73555b,0x795d5e,0x917170]
const lip=0x4d353b,cap=0xe4aa77,verdigris=0x276067
function builder(g){
  const xyz=[],rgb=[],tri=[]
  function face(a,b,c,d,col,tint=1,other=tint){
    const k=xyz.length/3
    const base=C(col)
    xyz.push(...a,...b,...c,...d)
    for(const h of [tint,other,other,tint])rgb.push(base.r*h,base.g*h,base.b*h)
    tri.push(k,k+1,k+2,k,k+2,k+3)
  }
  // The plan fits a 3 m circle. Long faces have broken joints and
  // bevels, short faces turn the corner with a single dressed quoin.
  const rim=(y,r,c)=>[[-c,y,-r],[c,y,-r],[r,y,-c],[r,y,c],[c,y,r],[-c,y,r],[-r,y,c],[-r,y,-c]]
  function step(y,r,c,top,R,H,col,seed=0,sun=1){
    const b=rim(y,r,c),t=rim(top,R,H)
    for(let j=0;j<8;j++){
      const k=(j+1)%8
      if(!Array.isArray(col)){face(b[j],t[j],t[k],b[k],col,1,sun);continue}
      const i=(j*5+seed*3)&7
      if(j%2){face(b[j],t[j],t[k],b[k],col[i],1.14,sun);continue}
      const cut=.5+.128*(seed%2?1:-1)
      const point=(q,u)=>q[j].map((n,l)=>n+(q[k][l]-n)*u)
      const a=point(b,cut-.005),d=point(t,cut-.005),e=point(b,cut+.005),f=point(t,cut+.005)
      face(b[j],t[j],d,a,col[i],.93,sun)
      face(a,d,f,e,lip)
      face(e,f,t[k],b[k],col[(i+3)&7],.86,sun)
    }
  }
  function slab(y,h,r,c,palette,seed){
    step(y,r-.048,c-.026,y+.039,r,c,0x64444a)
    step(y+.039,r,c,y+h-.061,r,c,palette,seed,seed%5===1?.69:1)
    step(y+h-.061,r,c,y+h,r-.048,c-.026,0xe3b592)
  }
  return {step,slab,face,finish(){
    const piece=mesh(g,vertexGeometry(xyz,null,rgb,tri),0xffffff)
    return piece
  }}
}
const rise=6.6
function drum(){
  const g=group(),b=builder(g)
  for(let i=0;i<6;i++)b.slab(-rise+1.025*i,1.025,2.58,1.435,sienna,i)
  b.step(-.45,2.532,1.409,-.334,2.74,1.49,lip)
  b.step(-.334,2.74,1.49,-.136,2.74,1.49,0xb57857)
  b.step(-.136,2.74,1.49,-.098,2.781,1.494,p.cloud)
  b.step(-.098,2.781,1.494,-.041,2.781,1.494,p.snow)
  b.step(-.041,2.781,1.494,0,2.532,1.409,p.snow)
  b.finish()
  return bake(g,false)
}

function footing(){
  const g=group(),b=builder(g)
  for(let i=0;i<6;i++)b.slab(-5+1.144*i,1.144,2.72,1.42,slate,i+1)
  b.step(1.864,2.672,1.394,1.986,2.82,1.527,lip)
  b.step(1.986,2.82,1.527,2.31,2.82,1.527,0x957271)
  b.step(2.31,2.82,1.527,2.38,2.91,1.56,p.cloud)
  b.step(2.38,2.91,1.56,2.519,2.91,1.56,p.snow)
  b.step(2.519,2.91,1.56,2.634,2.44,1.28,p.snow)
  b.finish()
  return bake(g,false)
}

function capital(){
  const g=group(),b=builder(g)
  b.step(-3.21,2.513,1.389,-2.722,2.827,1.711,lip)
  b.step(-2.722,2.827,1.711,-2.341,3.041,1.818,cap)
  b.step(-2.341,3.041,1.818,-1.832,3.513,2.196,0x845044)
  b.step(-1.832,3.513,2.196,-1.621,3.548,2.287,0x75463e)
  b.step(-1.621,3.548,2.287,-1.425,2.499,1.382,p.snow)
  b.step(-1.28,2.497,1.372,-.97,2.789,1.558,lip)
  b.step(-.97,2.789,1.558,-.73,2.789,1.558,cap)
  b.step(-.73,2.789,1.558,-.51,3.038,1.839,0x985f47)
  b.step(-.51,3.038,1.839,-.22,3.038,1.839,0x67434a)
  b.step(-.22,3.038,1.839,.128,3.149,1.942,cap)
  b.step(.128,3.149,1.942,.28,3.19,2.008,p.snow)
  b.step(.28,3.19,2.008,.38,2.41,1.381,p.snow)
  b.finish()
  return bake(g,false)
}

function marker(){
  const g=group()
  for(let d of [0,Math.PI]){
    const sign=group(g,0,6.15,0)
    sign.rotation.y=d
    // Enamel waymark, winged wheel and a hooded signal lantern.
    box(sign,lip,0,0,2.625,1.444,3.26,.227)
    box(sign,verdigris,0,0,2.744,1.28,3.094,.056)
    for(const side of [-1,1]){
      box(sign,cap,.582*side,-.38,2.786,.051,2.136,.051)
      for(let j=0;j<3;j++){
        box(sign,0xecac57,(.412-.043*j)*side,.356-.14*j,2.814,.48-j*.09,.075,.05).rotation.z=.22*side
      }
    }
    const disc=(r,z,col,style)=>rod(sign,col,[0,.178,z-.054],[0,.178,z],r,r,12,style)
    disc(.342,2.887,0xd99a4d);disc(.243,2.931,0x194457);disc(.126,2.974,0xffbf5a,'light')
    box(sign,p.navy,0,-1.311,2.84,.718,.166,.288)
    box(sign,0xffb24b,0,-.941,2.87,.562,.725,.233,0,'light')
    box(sign,0xffe8ac,0,-.93,3,.362,.558,.031,0,'light')
    box(sign,0x2d3844,0,-.599,2.893,.772,.237,.341)
    box(sign,p.snow,0,-.463,2.931,.805,.094,.409)
    box(sign,cap,0,1.38,2.857,1.596,.204,.34)
    box(sign,p.snow,0,1.536,2.882,1.623,.15,.411)
  }
  return bake(g,false)
}

export function supports(world,pillars){
  const rows=[],bases=[],tops=[],signs=[]
  for(const [x,y,z,rot] of pillars){
    const floor=ground(x,z)
    bases.push([x,floor,z,rot]);tops.push([x,y,z,rot])
    for(let top=y;top>floor;top-=rise)rows.push([x,top,z,rot])
    if(Math.abs(x/27)%3!==1){
      // Align the enamel shield between ledges and above the plinth.
      const h=y-floor,top=h-rise*Math.floor((h-7.19)/rise)
      signs.push([x,floor+top-8.8,z,rot])
    }
  }
  return [...instances(world,drum(),rows),...instances(world,footing(),bases),
    ...instances(world,capital(),tops),...instances(world,marker(),signs)]
}

// Radial wedge stones with a recessed joint across the soffit. The
// narrowest lip sits 9.64 m from the centre, inside aperture()'s margin.
export function vault(arch){
  const b=builder(arch)
  const colours=[0xc48965,0xe1ad7b,0xc38963,0xca8963,0xe5af88]
  const point=(a,r,z)=>[r*Math.cos(a),r*Math.sin(a)-13.25,z]
  const face=(u,w,near,far,z,col)=>{
    const a=point(u,near,z),d=point(w,near,z),b0=point(u,far,z),c=point(w,far,z)
    if(z>0)b.face(a,b0,c,d,col)
    else b.face(a,d,c,b0,col)
  }
  function band(u,w,r,z,Z,c,light=1){
    b.face(point(u,r,z),point(u,r,Z),point(w,r,Z),point(w,r,z),c,light,light)
  }
  const n=25
  for(let k=0;k<n;k++){
    const a=Math.PI*k/n,d=Math.PI*(k+1)/n
    const u=a+.0026,w=d-.0026
    const key=k===(n-1)/2
    const pale=key?0xffdeb0:colours[(Math.min(k,n-1-k)*3)%5]
    band(a,d,9.91,-2.93,2.93,lip)
    band(u,w,9.838,-2.643,2.643,k%3?0x9e6b5c:0x855855)
    for(let s of [-1,1]){
      face(a,d,9.91,11.12,s*2.915,lip)
      face(u,w,9.64,10.931,s*3.057,pale)
      face(u,w,10.994,11.145,s*3.023,0xe0aa87)
      band(u,w,9.64,s===1?2.324:-3.057,s===1?3.057:-2.324,0xa4715b)
      band(a,d,11.12,s===1?2.916:-2.61,s===1?2.61:-2.916,0x915744)
      // Stepped returns at each bed joint.
      for(const end of [u,w]){
        const pt=(r,z)=>point(end,r,s*z)
        const a=pt(9.64,3.057),d=pt(9.91,2.908),p1=pt(10.931,3.057),p2=pt(10.96,2.9)
        if((end===u)===(s===1))b.face(a,d,p2,p1,0xb3785b)
        else b.face(a,p1,p2,d,0x90504b)
      }
      if(k%3===0||key){
        const m=(u+w)*.5
        face(m-.031,m+.031,9.94,10.523,s*3.075,0x603f42)
        face(m-.019,m+.019,10,10.471,s*3.09,0xaf6e46)
        const [x,y,z]=point(m,10.225,s*3.11)
        box(arch,0xffbd4d,x,y,z,.264,.173,.046,0,'light').rotation.z=m
      }
    }
  }
  b.finish()
}
