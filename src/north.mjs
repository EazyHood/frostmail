// North Signal. All heights are measured from the first course of stone.
// The projector and the visible beam share a target on the actual slope.
import * as T from 'three'
import {group,box,rod,oval,hoop,stone,bake,light,TAU,palette as p} from './craft.mjs'
import {ground} from './valley.mjs'
const iron=0x213c52,copper=0x267379,clay=0xbe382b,ivory=0xffeac4
const slate=0x677180,gold=0xf3bd63,oak=0x774d39,apricot=0xffba5d

function keep(g){
  const band=(c,h,H,r,R=r,n=24)=>rod(g,c,[0,h,0],[0,H,0],r,R,n)
  const radius=t=>3.34-(t-.82)*.089
  band(slate,-3.7,.75,3.625,3.347)
  band(iron,.6,.941,3.602,3.681)
  band(p.snow,.947,1.106,3.712,3.472)
  for(let k=0;k<8;k++){
    const l=.856+k*2.061,u=l+2.075
    band(k%2?ivory:clay,l,u,radius(l),radius(u))
    if(k%2===0){
      band(0x89282b,l+.038,l+.149,radius(l)+.027,radius(l)+.017)
      band(0xffb467,u-.144,u-.059,radius(u)+.028,radius(u)+.021)
    }
    // Small angled chips of brick interrupt the silhouette in close views.
    for(let m=0;m<9;m++){
      const t=k*.7+m*TAU/9
      const height=l+.42+.539*((k+7*m)%3)
      const q=group(g);q.rotation.y=t
      box(q,k%2?0xf3d7be:0xa83731,0,height,radius(height)-.019,.278+.139*(m%3),.128,.059)
    }
  }
  band(iron,17.16,17.75,1.902,3.18)
  band(copper,17.72,18.094,3.236,3.292)
  band(p.snow,18.088,18.25,3.33,3.294)
  band(iron,18.15,18.661,2.27,2.295)
  rod(g,0xffc770,[0,18.6,0],[0,21.192,0],1.913,1.932,24,'light')
  band(iron,21.12,21.43,2.34,2.51)
  band(copper,21.417,22.396,2.774,2.055)
  band(clay,22.38,23.895,2.015,.49)
  band(p.snow,23.044,23.943,1.511,.527)
  band(iron,23.92,24.14,.62,.539)
  band(gold,24.1,25.71,.071,.043,8)
  stone(g,gold,0,24.431,0,.253,.291,.253)
  box(g,copper,0,25.107,0,2.429,.127,.104)
  box(g,clay,.974,25.105,0,.491,.539,.089)
  box(g,gold,-1.041,25.135,0,.411,.411,.099).rotation.z=.7854
  for(let i=0;i<24;i++){
    const theta=TAU*i/24
    const k=group(g)
    k.rotation.y=theta
    const local=(a,t,r)=>[Math.sin(a)*r,t,Math.cos(a)*r]
    if(!(i%2)){
      rod(k,iron,[0,18.531,1.996],[0,21.127,2.016],.099,.079,6)
      rod(k,copper,[0,15.62,2.012],[0,17.757,3.084],.097,.131,6)
      box(k,gold,0,17.909,3.242,.18,.149,.113)
      stone(k,gold,0,19.73,3.157,.128,.141,.129)
      rod(k,iron,[0,18.25,3.141],[0,19.71,3.141],.084,.063,6)
    }
    for(let h of [18.841,19.617])rod(k,iron,[0,h,3.157],local(TAU/24,h,3.157),.046,.047,6)
    rod(k,p.snow,[0,19.692,3.157],local(TAU/24,19.692,3.157),.055,.056,6)
  }
  for(let j=0;j<9;j++){
    const h=4.33+j*1.456
    const m=group(g,0,h,0);m.rotation.y=j*Math.PI*.5+.7854
    const z=radius(h)
    box(m,iron,0,0,z-.052,.951,1.547,.395,.056)
    box(m,copper,0,0,z+.121,.801,1.423,.161)
    box(m,apricot,0,0,z+.208,.59,1.172,.039,0,'light')
    box(m,iron,0,.193,z+.247,.72,.068,.074)
    box(m,oak,0,0,z+.249,.061,1.178,.083)
    box(m,slate,0,-.809,z+.192,1.147,.179,.393)
    box(m,p.snow,0,-.702,z+.231,1.156,.103,.387,.039)
  }
  const door=group(g)
  box(door,iron,0,1.588,3.24,2.339,3.79,.538,.207)
  box(door,copper,0,1.574,3.493,1.956,3.624,.225)
  for(let i=-2;i<=2;i++)box(door,0x1a4a4e,i*.327,1.613,3.602,.034,3.456,.027)
  box(door,iron,0,3.641,3.384,2.851,.359,1.589).rotation.x=.334
  box(door,p.snow,0,3.827,3.411,2.893,.251,1.603,.121).rotation.x=.334
  hoop(door,gold,0,2.469,3.657,.452,.062)
  rod(door,apricot,[0,2.469,3.616],[0,2.469,3.702],.41,.4,16,'light')
  oval(door,gold,.557,1.346,3.637,.138,.149,.119)
  // A solid flight descends to the bank. The ground drops 0.8 m
  // between the centre of the tower and the foot of the steps.
  for(let j=0;j<6;j++){
    const h=.589-j*.236,z=3.512+j*.309
    box(door,j%2?slate:0x606b7c,0,h-1.18,z,2.671,2.36,.361)
    box(door,p.snow,0,h+.014,z+.128,2.687,.072,.124)
  }
  for(let s of [-1,1]){
    for(let j of [0,5]){
      const z=3.512+j*.309,h=.589-j*.236
      rod(door,iron,[s*1.267,h-.148,z],[s*1.267,h+.995,z],.065,.077,6)
      stone(door,gold,s*1.267,h+1.075,z,.114,.121,.114)
    }
    rod(door,iron,[s*1.267,1.575,3.472],[s*1.267,.337,5.12],.072,.069,7)
  }
  bake(g)
}

function shaft(){
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:`varying float reach,face;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        face=abs(dot(normalize(normalMatrix*normal),normalize(-eye.xyz)));
        reach=1.-uv.y;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`varying float reach,face;
      void main(){
        float fall=1.-smoothstep(.12,1.,reach);
        float f=.105*fall*fall*smoothstep(.005,.413,face);
        gl_FragColor=vec4(.63,.975,.911,f);
        #include <colorspace_fragment>
      }`
  })
  const beam=new T.Mesh(new T.CylinderGeometry(.015,.129,1,36,1,true),material)
  return beam
}

export function beacon(parent){
  keep(group(parent))
  const {x,y,z}=parent.position
  const dial=group(parent,0,19.861,0)
  rod(dial,iron,[0,0,1.657],[0,0,2.338],1.019,.934,20)
  rod(dial,gold,[0,0,2.285],[0,0,2.407],.896,.909,20)
  rod(dial,0xc2ffeb,[0,0,2.401],[0,0,2.449],.803,.799,20,'light')
  const aperture=light(dial,0,0,2.58,13,0x8affd8)
  const cone=shaft()
  dial.add(cone)
  const point=new T.SpotLight(0x95ffe6,0,153,.124,.69,1.5)
  point.position.set(0,0,2.57)
  dial.add(point,point.target)
  return (on,t,reduce,a)=>{
    // The top settles to face the railway for reduced motion.
    const theta=reduce?.05:t*.428
    dial.rotation.y=theta-parent.rotation.y
    const range=86
    const drop=ground(x+Math.sin(theta)*range,z+Math.cos(theta)*range)-y-19.84
    const slope=Math.atan2(drop,range)
    point.target.position.set(0,drop,range)
    point.intensity=on&&Math.hypot(a.x-x,a.z-z)<182?4210:0
    aperture.material.opacity=on?.68:.071
    cone.visible=on
    const length=Math.hypot(drop,range)*1.15
    cone.position.set(0,length*Math.sin(slope)*.5,2.41+length*Math.cos(slope)*.5)
    cone.scale.setScalar(length)
    cone.rotation.x=-Math.PI/2-slope
  }
}
