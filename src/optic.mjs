// A single linear-light pipeline for the valley, the three trials and
// photographs. Each pass is a fullscreen triangle. Keep the direct path
// available for smaller devices and contexts without floating point targets.
import * as T from 'three'
import {clamp,ramp} from './route.mjs'

const vertexShader=`
  varying vec2 st;
  void main(){
    st=position.xy*.5+.5;
    gl_Position=vec4(position.xy,0.,1.);
  }
`
const threshold=`
  varying vec2 st;
  uniform sampler2D image,depth;
  uniform vec2 texel;
  uniform float night;
  vec3 point(vec2 uv){
    vec3 c=texture2D(image,uv).rgb;
    float peak=max(c.r,max(c.g,c.b));
    float bright=dot(c,vec3(.27,.61,.12));
    float light=max(peak*.82,bright);
    return c*smoothstep(mix(.72,.56,night),1.28,light);
  }
  void main(){
    vec2 o=texel*1.02;
    vec3 light=.25*(point(st+o)+point(st-o)+point(st+vec2(o.x,-o.y))+point(st+vec2(-o.x,o.y)));
    float sky=smoothstep(.9992,.99998,texture2D(depth,st).r);
    gl_FragColor=vec4(min(light,vec3(4.)),sky);
  }`
const scatter=`
  uniform sampler2D image;
  uniform vec2 dir;
  uniform vec3 sun;
  uniform float aspect;
  varying vec2 st;
  void main(){
    vec4 sum=.196*texture2D(image,st);
    sum+=.277*(texture2D(image,st+dir*1.376)+texture2D(image,st-dir*1.376));
    sum+=.109*(texture2D(image,st+dir*3.265)+texture2D(image,st-dir*3.265));
    sum+=.016*(texture2D(image,st+dir*5.143)+texture2D(image,st-dir*5.143));
    if(sun.z>.001){
      vec2 axis=sun.xy-st;
      float r=length(axis*vec2(aspect,1.));
      float value=.0;
      if(r<.79){
        float weight=1.;
        for(int i=0;i<12;i++){
          float t=(float(i)+.5)/12.;
          vec2 uv=st+axis*(t*.88);
          float clearSky=textureLod(image,uv,0.).a;
          float close=1.-smoothstep(.24,.74,r*(1.-t));
          value+=clearSky*close*weight;
          weight*=.935;
        }
      }
      sum.a=value*.113*sun.z*exp(-r*4.5)*(1.-smoothstep(.55,.79,r));
    }
    gl_FragColor=sum;
  }`
const print=`
  varying vec2 st;
  uniform sampler2D image,depth,glow,haze;
  uniform vec2 texel,clip;
  uniform float motion,night,focus,subject,aperture;
  float rangeAt(vec2 coord){
    float z=textureLod(depth,coord,0.).r;
    return clip.x/(1.-z+clip.y*z);
  }
  // Opposite samples cancel a flat slope. Drop distant silhouettes
  // instead of shading a sky pixel behind the rider or a foreground pole.
  float pairAt(float z,vec2 offset,float scale){
    vec2 d=(z-vec2(rangeAt(st+offset),rangeAt(st-offset)))/scale;
    vec2 f=clamp(d,vec2(-1.),vec2(1.))*(1.-smoothstep(1.62,4.2,abs(d)));
    return clamp((f.x+f.y-.092)*.72,0.,1.);
  }
  float contact(float z){
    if(z>49.)return 1.;
    float unit=max(.096,z*.011);
    vec2 r=texel*clamp(focus*unit/z,1.25,31.);
    float a=pairAt(z,r*vec2(.54,.08),unit*.54)
      +pairAt(z,r*vec2(-.19,.67),unit*.69)
      +pairAt(z,r*vec2(.91,-.51),unit)
      +pairAt(z,r*vec2(1.04,1.17),unit*1.55)
      +pairAt(z,r*vec2(-1.37,2.31),unit*2.68);
    return 1.-.133*a*(1.-smoothstep(22.,49.,z));
  }
  // Thin lens blur on request. Weight the disc by physical defocus.
  // Keep a metre around the satchel sharp. Exclude near taps when
  // gathering behind the rider, to avoid a dark outline in the snow.
  vec3 portrait(vec3 pixel,float z){
    float difference=max(0.,abs(z-subject)-1.);
    float coc=min(.012,aperture*.011*difference/max(z,.1));
    if(coc<texel.y*.66)return pixel;
    vec2 radius=vec2(texel.x/texel.y,1.)*coc;
    vec2 p=vec2(.932,.362);
    float mass=1.;
    vec3 light=pixel;
    for(int i=0;i<23;i++){
      p=mat2(-.737369,.67549,-.67549,-.737369)*p;
      vec2 uv=st+p*radius*sqrt((float(i)+.65)/23.);
      float sampleZ=rangeAt(uv);
      float w=smoothstep(.52,1.0,abs(sampleZ-subject))*
        smoothstep(.0,1.,(sampleZ-subject)*sign(z-subject));
      vec3 tap=textureLod(image,uv,0.).rgb;
      w*=1.+min(.7,max(0.,max(max(tap.r,tap.g),tap.b)-.58));
      light+=tap*w;mass+=w;
    }
    return mix(pixel,light/mass,smoothstep(.55,1.88,coc/texel.y));
  }
  void main(){
    vec2 q=st-.5;
    vec2 radius=(st-vec2(.5,.43))*vec2(1.09,1.);
    float edge=clamp(dot(radius,radius)*2.65,0.,1.);
    vec3 col=texture2D(image,st).rgb;
    float z=rangeAt(st);
    vec2 v=radius*motion*edge*edge*clamp(12./z,.0,1.);
    if(motion>.01&&edge>.17&&z<80.){
      vec3 streak=texture2D(image,st-v*.006).rgb+texture2D(image,st+v*.006).rgb;
      streak+=texture2D(image,st-v*.012).rgb+texture2D(image,st+v*.012).rgb;
      col=mix(col,.25*streak,.69*smoothstep(.17,.7,edge));
    }
    if(aperture>.0)col=portrait(col,z);
    float occlusion=contact(z);
    col*=vec3(occlusion,occlusion,mix(1.,occlusion,.89));
    vec4 scatter=texture2D(glow,st);
    vec3 halo=texture2D(haze,st).rgb;
    vec3 warm=mix(vec3(1.,.607,.29),vec3(.33,.77,1.),night);
    col+=scatter.rgb*mix(.114,.242,night)+halo*.105+warm*scatter.a*.144;
    col*=1.058+.016*night;
    // A long toe for snow shadows and a gentle shoulder to retain the
    // facets of the sun, window lights and lacquered helmet in one frame.
    float lum=dot(col,vec3(.25,.65,.10));
    col=mix(vec3(lum),col,1.08);
    col*=.79+.235*smoothstep(.046,.59,lum);
    col+=vec3(.0016,.0034,.0068)*(1.-smoothstep(.0,.17,lum));
    vec3 highlights=max(col-.77,0.);
    col=min(col,vec3(.77))+.265*(1.-exp(-highlights*4.35));
    col*=1.-.24*dot(q,q)-.15*pow(dot(q,q),1.67);
    gl_FragColor=vec4(max(vec3(0.),col),1.);
    #include <colorspace_fragment>
  }
`

function pass(fragmentShader,uniforms){
  return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
    depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false})
}
const targets=()=>{
  const q=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
  q.texture.name='Light spill'
  return q
}
const uniform=value=>({value})
export class Optic{
  constructor(renderer){
    this.r=renderer
    this.size=new T.Vector2()
    this.sun=new T.Vector3()
    this.worldCalls=0
    this.enabled=true
    this.warm=false
    const gl=renderer.getContext()
    this.support=!!renderer.extensions.has('EXT_color_buffer_float')
    if(!this.support)return
    const formats=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)||[]
    this.samples=Array.from(formats).filter(n=>n>=2&&n<=4).sort()[0]||0
    this.support=!!this.samples
  }
  start(){
    const image=new T.WebGLRenderTarget(1,1,{
      type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
      depthBuffer:true,stencilBuffer:false,samples:this.samples
    })
    image.texture.name='Full exposure'
    this.image=image
    this.small=targets();this.glow=targets();this.haze=targets();this.wide=targets()
    this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
    const data=this.uniforms={
      texel:uniform(new T.Vector2()),clip:uniform(new T.Vector2()),night:uniform(0),
      image:uniform(image.texture),depth:uniform(image.depthTexture),
      glow:uniform(this.glow.texture),haze:uniform(this.haze.texture),
      focus:uniform(1),motion:uniform(0),subject:uniform(0),aperture:uniform(0)
    }
    this.blurred={image:uniform(null),dir:uniform(new T.Vector2()),sun:uniform(new T.Vector3()),aspect:uniform(1)}
    this.bright=pass(threshold,data)
    this.spread=pass(scatter,this.blurred)
    this.print=pass(print,data)
    this.triangle=new T.Mesh(geometry,this.bright)
    this.triangle.frustumCulled=false
    this.warm=true
  }
  dispose(){
    if(!this.warm)return
    for(const item of [this.image,this.glow,this.haze,this.wide,this.small,this.triangle.geometry,this.bright,this.spread,this.print])item.dispose()
    this.warm=false
  }
  stage(target,material){
    this.triangle.material=material
    this.r.setRenderTarget(target)
    this.r.render(this.triangle,this.camera)
  }
  scatter(source,dest,x,y,light){
    this.blurred.dir.value.set(x/source.width,y/source.height)
    this.blurred.image.value=source.texture
    this.blurred.sun.value.set(this.sun.x,this.sun.y,light)
    this.stage(dest,this.spread)
  }
  draw(scene,eye,a,reduce=false,still=false){
    const r=this.r
    if(!this.support||!this.enabled||!r.shadowMap.enabled){
      if(this.warm)this.dispose()
      r.render(scene,eye)
      this.worldCalls=r.info.render.calls
      return
    }
    if(!this.warm)this.start()
    r.getDrawingBufferSize(this.size)
    const w=Math.max(1,this.size.x),h=Math.max(1,this.size.y)
    const quarter=(n,ratio)=>Math.max(1,Math.ceil(n/ratio))
    this.image.setSize(w,h)
    this.small.setSize(quarter(w,4),quarter(h,4))
    this.glow.setSize(this.small.width,this.small.height)
    this.wide.setSize(quarter(w,11),quarter(h,11))
    this.haze.setSize(this.wide.width,this.wide.height)
    const data=this.uniforms,sky=scene.userData.sky
    const night=data.night.value=sky?.night.value||0
    data.texel.value.set(1/w,1/h)
    data.clip.value.set(eye.near,eye.near/eye.far)
    data.focus.value=h*.5*eye.projectionMatrix.elements[5]
    data.subject.value=eye.userData.subject||0
    data.aperture.value=still?eye.userData.aperture||0:0
    const pace=ramp(a.speed,16,34)
    data.motion.value=still||reduce||a.waiting||a.phase==='ready'?0:clamp(pace*(.72+a.boost*.31+a.caught*.42),0,1)
    const screen=r.getRenderTarget()
    try{
      r.setRenderTarget(this.image)
      r.render(scene,eye)
      this.worldCalls=r.info.render.calls
      this.worldTriangles=r.info.render.triangles
      this.stage(this.small,this.bright)
      this.blurred.aspect.value=w/h
      let glow=0
      if(sky){
        this.sun.copy(sky.sun.value).transformDirection(eye.matrixWorldInverse)
        if(this.sun.z<-.07){
          this.sun.applyMatrix4(eye.projectionMatrix).multiplyScalar(.5).addScalar(.5)
          const edge=Math.max(Math.abs(this.sun.x-.5),Math.abs(this.sun.y-.5))
          glow=(1-ramp(edge,.5,.78))*(1-night*.57)
        }
      }
      this.scatter(this.small,this.glow,1,0,glow)
      this.scatter(this.glow,this.small,0,1,0)
      this.scatter(this.small,this.wide,3.25,0,0)
      this.scatter(this.wide,this.haze,0,1.2,0)
      data.glow.value=this.small.texture
      this.stage(screen,this.print)
    }finally{
      r.setRenderTarget(screen)
    }
  }
}
