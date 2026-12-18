import {rail,railY} from './valley.mjs'
import {clamp} from './route.mjs'

// The 25 voussoirs have 9.64 m inner edges. A 9.61 m clearance circle
// fits within their chords. Work in the rotated frame of the span.
const vaultRadius=9.61
export function aperture(x,z,extra=0){
  if(Math.abs(x)>351||Math.abs(z-rail(x))>7+extra)return null
  const start=Math.floor(x/27)*27
  if(start< -324||start>324)return null
  const mid=start+13.5
  const slope=(rail(start+27)-rail(start))/27
  const norm=Math.hypot(1,slope)
  const xm=x-mid,zm=z-(rail(start)+rail(start+27))*.5
  const across=(zm-slope*xm)/norm
  if(Math.abs(across)>3.06+extra)return null
  const along=(xm+zm*slope)/(norm*norm)
  const dist=Math.min(vaultRadius,Math.abs(along)+extra/norm)
  const beam=railY(mid)
  return {bottom:beam-13.25+Math.sqrt(Math.max(0,vaultRadius**2-dist**2)),
    top:beam+1.2,across,slope,along,norm}
}

export function headroom(a,oldX,oldZ,oldY){
  if(a.jump<=.01)return
  const hall=aperture(a.x,a.z,.61)
  if(!hall||a.y>hall.top+1.2)return
  const limit=hall.bottom-1.99
  if(a.y<=limit)return
  const strike=oldY>limit+.23&&Math.hypot(a.x-oldX,a.z-oldZ)>1e-5
  if(strike){
    // Entering from the side: turn the contact into a slide along the face.
    // Gravity is still integrated every tick so the glider can get clear.
    const sin=Math.sin(a.yaw),cos=Math.cos(a.yaw)
    const dx=sin*a.speed+cos*a.side,dz=-cos*a.speed+sin*a.side
    const along=(dx+dz*hall.slope)/hall.norm
    const scale=clamp(.8*Math.abs(along)/Math.max(1,Math.hypot(dx,dz)),.14,.88)
    a.x=oldX;a.z=oldZ
    a.speed*=scale;a.side*=scale
    a.vy=Math.min(-1.2,a.vy)
  }else{
    // A rising sled brushes the arch. Fold up a little and absorb the lift.
    a.y=limit
    a.vy=Math.min(-.6,-.27*Math.abs(a.vy))
    a.speed*=.97
  }
  if(!a.knock){
    a.emit('impact',{force:clamp(.13+Math.abs(a.vy)/13,.14,.75),material:'bridge'})
    a.knock=.35
    a.headSpeed-=1.31
  }
}

// A stone arch can pass between the chase camera and a wing tip, even if
// both the rider and camera are clear of the support. Use a narrow, soft
// screen-door cutaway along that one ray, not a fade of the whole bridge.
export function windowThrough(pieces,focus){
  for(const mesh of pieces){
    const material=mesh.material.clone()
    mesh.material=material
    material.onBeforeCompile=shader=>{
      shader.uniforms.postFocus=focus
      shader.vertexShader=`varying vec3 eyePoint;
        varying vec3 eyeGoal;
        uniform vec4 postFocus;
        `+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        eyePoint=mvPosition.xyz;
        eyeGoal=(viewMatrix*vec4(postFocus.xyz,1.)).xyz;`)
      shader.fragmentShader=`varying vec3 eyePoint;
        varying vec3 eyeGoal;
        uniform vec4 postFocus;
        `+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        float f2=dot(eyeGoal,eyeGoal);
        if(postFocus.w>0. && f2>0.001 && f2<225.){
          float k=dot(eyePoint,eyeGoal)/f2;
          if(k>=0. && k<=1.){
            float d=length(eyePoint-eyeGoal*k);
            float radius=.87+postFocus.w*k;
            float through=1.-smoothstep(.78*radius,1.18*radius,d);
            float dotPattern=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
            if(dotPattern<through)discard;
          }
        }`)
    }
  }
}
