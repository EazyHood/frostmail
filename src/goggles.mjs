// The amber lens is a convex, continuous shield with a rebated metal rim.
// A distant pass, reflected on the curved face, rolls with the head.
import * as T from 'three'
import {v,C,vertexGeometry,bake,oval,box,pipe,palette as p,TAU} from './craft.mjs'
import {ramp} from './route.mjs'

function grid(nx,ny,shape,shade){
  const xyz=[],colors=[],tri=[]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const x=i/nx,y=j/ny,pos=shape(x,y)
    xyz.push(...pos);colors.push(...shade(pos,x,y).toArray())
    if(i&&j){
      const k=j*(nx+1)+i
      tri.push(k-nx-2,k-1,k,k,k-nx-1,k-nx-2)
    }
  }
  return vertexGeometry(xyz,null,colors,tri)
}
function helmet(parent){
  // A curved peak continues the brow of the helmet right around the back.
  const shell=(u,t)=>{
    const a=(u-.5)*TAU,side=Math.sin(a),front=Math.cos(a)
    const pitch=t*(Math.PI/2+.222)-.222
    const bill=Math.pow(Math.max(0,front),2.9)
    const brim=(1-ramp(t,.035,.18))*.119*bill
    const r=.362*Math.cos(pitch)
    const y=.244+.351*Math.sin(pitch)+(.084*front+.144*bill)*(1-t)**1.58
    return [side*(r+brim*.55),y,.011-front*(r*1.057+brim)]
  }
  const burnt=C(0x8f201d),tomato=C(0xe53d21),peel=C(0xff6833)
  const body=grid(72,27,shell,(_,u,t)=>burnt.clone().lerp(tomato,ramp(t,0,.19)).lerp(peel,ramp(t,.076,.68)))
  const edge=body.attributes.normal
  for(let i=0;i<=72;i++)edge.setXYZ(27*73+i,0,1,0)
  for(let i=0;i<27;i++){
    const a=i*73,b=a+72
    const n=v().fromBufferAttribute(edge,a).add(v().fromBufferAttribute(edge,b)).normalize()
    edge.setXYZ(a,n.x,n.y,n.z);edge.setXYZ(b,n.x,n.y,n.z)
  }
  const shellMat=new T.MeshPhongMaterial({vertexColors:true,shininess:51,specular:0x654333})
  const cap=new T.Mesh(body,shellMat)
  cap.castShadow=cap.receiveShadow=true
  cap.userData.finish='helmet'
  const seam=(h,d,col)=>{
    const path=Array.from({length:81},(_,i)=>shell(i/80,h))
    pipe(parent,col,path,d,80,6)
  }
  seam(.005,.014,0x661f24)
  seam(.023,.011,0xf45722)
  // Soft liner, amber strap lock, ear protectors and the stitched sides.
  for(const s of [-1,1]){
    oval(parent,p.navy,s*.316,.128,.002,.081,.15,.129)
    oval(parent,p.berry,s*.358,.133,.016,.066,.122,.104)
    oval(parent,0xb7372d,s*.394,.142,.015,.044,.097,.085)
    oval(parent,0x80292a,s*.423,.143,.015,.014,.07,.065)
    oval(parent,0xf6d596,s*.432,.143,.015,.013,.057,.053)
    oval(parent,0x953232,s*.445,.143,.015,.008,.017,.015)
    box(parent,p.ink,s*.318,.209,-.136,.061,.087,.318,.025)
    box(parent,0xe39a43,s*.346,.21,-.125,.024,.099,.063,.009)
    box(parent,p.ink,s*.356,.21,-.125,.013,.066,.027,.004)
    for(let j=0;j<2;j++){
      const a=.64+j*.123,pts=[]
      for(let k=0;k<5;k++)pts.push(shell(.5+s*(1.41+.104*k)/TAU,a-.29+.018*k))
      pipe(parent,0x8a2526,pts,.011,7,5)
    }
  }
  // Rear lamp sitting on a polished brass buckle.
  box(parent,p.ink,0,.202,.39,.219,.102,.032,.024)
  box(parent,0xe09246,0,.199,.405,.163,.058,.021,.015)
  box(parent,0x892124,0,.197,.416,.141,.047,.011,.013)
  for(let s=-1;s<=1;s++)box(parent,0xff7145,s*.042,.197,.423,.024,.027,.009,.004,'light')
  return cap
}

function shield(parent){
  // Superellipse continuously rounded into the bridge of the nose.
  const point=(u,t,depth=0)=>{
    const a=u*TAU
    const cc=Math.cos(a),ss=Math.sin(a)
    const x=t*Math.sign(cc)*Math.abs(cc)**.72
    const h=t*Math.sign(ss)*Math.abs(ss)**.84
    const bridge=.033*(1-ramp(Math.abs(x),0,.32))*ramp(-h,.38,1)
    return [.322*x,.194+.119*h+.012*x*x+bridge,-.442+.157*x*x+.041*h*h+depth]
  }
  // The welt is cut to the same curved surface as the lens. Distinct
  // radial bands make one continuous rebate even at the nose and temples.
  const welt=[
    [.924,.009,0x341c26],[.938,-.006,0x48202a],[.965,-.014,0xce7432],
    [.979,-.018,0xffdf91],[1.032,-.018,0xe39a43],[1.058,-.013,0xce7432],
    [1.073,-.001,0x0b2333],[1.112,.004,0x1a344b],[1.146,.021,0x102434],
    [1.16,.049,0x09172a],[1.121,.093,0x09172a],[.979,.114,0x09172a]
  ]
  const steps=96
  const xyz=[],colours=[],loops=[]
  for(let j=0;j<welt.length-1;j++){
    const base=xyz.length/3
    const ink=C(welt[j][2])
    for(let i=0;i<steps;i++){
      for(const side of [j,j+1]){
        xyz.push(...point(i/steps,welt[side][0],welt[side][1]))
        colours.push(ink.r,ink.g,ink.b)
      }
      const a=base+2*i,b=base+2*((i+1)%steps)
      loops.push(a,b,b+1,a,b+1,a+1)
    }
  }
  const rim=new T.Mesh(vertexGeometry(xyz,null,colours,loops),new T.MeshLambertMaterial({vertexColors:true}))
  parent.add(rim)
  const shape=grid(64,16,(u,t)=>point(u,t*.971+.00001),()=>C(0xffffff))
  // Equal seam normals on the right-hand side of the circular parameter.
  const indices=shape.index.array
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i];indices[i]=indices[i+1];indices[i+1]=a
  }
  shape.computeVertexNormals()
  const n=shape.attributes.normal,tmp=v()
  for(let j=1;j<=16;j++){
    const k=j*65
    tmp.fromBufferAttribute(n,k).add(v().fromBufferAttribute(n,k+64)).normalize()
    n.setXYZ(k,...tmp.toArray());n.setXYZ(k+64,...tmp.toArray())
  }
  for(let i=0;i<=64;i++)n.setXYZ(i,0,0,-1)
  const lens=new T.Mesh(shape,new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{lightAxis:{value:v(.3,.265,-1).normalize()},dusk:{value:0},hour:{value:0}},
    vertexShader:`
      varying vec3 eye,N;
      void main(){
        vec4 q=modelViewMatrix*vec4(position,1.);
        eye=-q.xyz;
        N=normalMatrix*normal;
        gl_Position=projectionMatrix*q;
      }`,
    fragmentShader:`
      varying vec3 eye,N;
      uniform float dusk,hour;
      uniform vec3 lightAxis;
      void main(){
        vec3 normal=normalize(N),V=normalize(eye);
        vec3 refl=reflect(-V,normal)*mat3(viewMatrix);
        float s=atan(refl.z,refl.x),h=refl.y;
        float hill=.012+.079*cos(6.*s)+.026*cos(17.*s+1.)+.024*cos(43.*s);
        float dark=smoothstep(.14,.97,dusk);
        float d=h-hill;
        float peak=exp(-abs(d)*27.);
        vec3 horizon=vec3(1.,.38,.046);
        vec3 snow=mix(vec3(.79,.245,.047),vec3(.198,.035,.049),smoothstep(-.78,-.2,h));
        vec3 sky=mix(horizon,vec3(.19,.026,.084),smoothstep(.02,.45,h));
        sky=mix(sky,vec3(.041,.029,.093),smoothstep(.4,.84,h));
        vec3 light=mix(snow,sky,smoothstep(-.009,.011,d));
        light+=vec3(.54,.18,.05)*peak;
        // The metal film stays warm at the edges while the moon, blue
        // snow and moving sheets of green light come up in the centre.
        vec3 blue=mix(vec3(.04,.093,.21),vec3(.087,.044,.143),smoothstep(-.39,-.045,d));
        vec3 cold=mix(vec3(.013,.059,.17),vec3(.051,.017,.14),smoothstep(.0,.55,h));
        float az=atan(refl.x,-refl.z);
        float u=az+.034*sin(az*7.-hour*.116);
        float arc=.286+.053*sin(4.*u+hour*.116)+.059*sin(7.*u-hour*.086)+.037*sin(13.*u+hour*.085);
        float wave=h-arc;
        vec3 northern=mix(vec3(.08,1.,.8),vec3(.58,.19,1.),smoothstep(.0,.17,wave));
        cold+=northern*(.78+.19*cos(74.*u+hour))*
            smoothstep(-.024,.013,wave)*exp(-max(0.,wave)*8.7);
        vec3 mirror=mix(blue,cold,smoothstep(-.01,.01,d))+peak*vec3(.17,.34,.41);
        light=mix(light,mirror,dark*.935);
        float sun=clamp(dot(refl,lightAxis),0.,1.);
        light+=mix(vec3(1.,.74,.27),vec3(.65,.91,1.),dark)*(pow(sun,27.)*.53+pow(sun,540.)*3.2);
        float high=fract(s*19.1);
        float trees=max(0.,1.-abs(2.*high-1.)*1.54)*(.039+.024*sin(floor(s*19.1)*13.41));
        float wood=1.-smoothstep(.0,.009,h+.106-trees);
        float base=smoothstep(-.127,-.105,h);
        light*=1.-.57*base*wood;
        float band=cos(7.*refl.x-4.*h+.54);
        light+=vec3(.66,.51,.29)*(smoothstep(.948,.985,band)+.43*smoothstep(.997,1.,cos(7.*refl.x-4.*h+.03)))*smoothstep(.05,.5,h);
        float edge=clamp(1.-abs(dot(V,normal)),0.,1.);
        light=mix(light,vec3(.62,.126,.082),smoothstep(.54,.98,edge)*.73);
        light+=vec3(.38,.21,.126)*pow(edge,4.);
        gl_FragColor=vec4(light,1.);
        #include <colorspace_fragment>
      }`
  }))
  lens.userData.finish='shield'
  return lens
}

export function finishHead(head){
  const cap=helmet(head),lens=shield(head)
  bake(head)
  head.add(cap,lens)
}
