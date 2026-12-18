// Powder, corduroy and hard glaze share a metre scale in both map projections.
// This tile stores the gradient of a band-limited wind crust in RG, its height
// in B and a random crystal orientation in A. Mipmapping damps the sparkle.
import * as T from 'three'
import {clamp,curve,lerp,random} from './route.mjs'

export function crust(size=256){
  const rng=random(108473)
  const rough=new Float32Array(size*size)
  const rgba=new Uint8Array(size*size*4)
  for(let count=4,amp=.35;count<=size;count*=2,amp*=.57){
    const grid=Float32Array.from({length:count*count},()=>2*rng()-1)
    for(let z=0;z<size;z++){
      const row=z*count/size,j=Math.floor(row),a=j*count,b=(j+1)%count*count,t=curve(row-j)
      for(let x=0;x<size;x++){
        const col=x*count/size,i=Math.floor(col),k=(i+1)%count,f=curve(col-i)
        rough[z*size+x]+=amp*lerp(lerp(grid[a+i],grid[a+k],f),lerp(grid[b+i],grid[b+k],f),t)
      }
    }
  }
  const at=(x,z)=>rough[((z+size)%size)*size+(x+size)%size]
  for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    const i=(z*size+x)*4
    rgba[i]=clamp(128+(at(x-1,z)-at(x+1,z))*1890,0,255)
    rgba[i+1]=clamp(128+(at(x,z-1)-at(x,z+1))*1890,0,255)
    rgba[i+2]=clamp(128+at(x,z)*232,0,255)
    rgba[i+3]=rng()*256
  }
  const tex=new T.DataTexture(rgba,size,size,T.RGBAFormat)
  tex.name='Wind crust'
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.anisotropy=2;tex.generateMipmaps=tex.needsUpdate=true
  return tex
}

export function lay(object,profile){
  object.geometry.setAttribute('bed',new T.Float32BufferAttribute(profile,2))
  return object
}

export function snowMaterial(map=null,grains=crust()){
  const material=new T.MeshLambertMaterial({vertexColors:true,map})
  material.addEventListener('dispose',()=>grains.dispose())
  material.onBeforeCompile=shader=>{
    shader.uniforms.grains={value:grains}
    const penumbra=T.ShaderChunk.shadowmap_pars_fragment.replace(
      'return mix( 1.0, shadow, shadowIntensity );',
      'float extent = max(abs(shadowCoord.x-.5),abs(shadowCoord.y-.5)); return mix(1.,shadow,shadowIntensity*(1.-smoothstep(.391,.493,extent)));'
    )
    shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',penumbra)
    shader.vertexShader=`attribute vec2 bed;
      varying vec2 cut;
      varying vec3 snowWorld;
      `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        snowWorld=(modelMatrix*vec4(position,1.)).xyz;
        cut=bed;`)
    shader.fragmentShader=`
      uniform sampler2D grains;
      varying vec2 cut;
      varying vec3 snowWorld;
      `+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 xz=snowWorld.xz;
        vec3 eye=cameraPosition-snowWorld;
        float reach=length(eye);
        float nearFade=1.-smoothstep(19.,62.,reach);
        vec2 wind=mat2(.941,.338,-.338,.941)*xz;
        vec4 folds=texture2D(grains,wind*vec2(.024,.083));
        vec4 drift=texture2D(grains,wind*vec2(.071,.197)+.008*folds.rg);
        vec4 sugar=texture2D(grains,xz*.632);
        vec4 flecks=texture2D(grains,xz*.131+vec2(.61,.85));

        // Break the ribs where a drift crosses the shoulder. Analytic
        // footprint prevents lines from crawling under a moving camera.
        float dirt=folds.b-.5;
        float across=abs(cut.x);
        float trail=(1.-smoothstep(5.48,6.23,across+dirt*.68))*(1.-cut.y);
        float q=across+.026*(drift.b-.5);
        float rib=(cos(q*41.89)-.33*cos(q*83.78))*(1.-smoothstep(.022,.091,fwidth(q)));
        float path=abs(q-3.67-.17*dirt);
        float grooves=1.-smoothstep(.018,.093+fwidth(path),abs(path-.40));
        float flake=flecks.a-.5;
        float micro=sugar.b-.5;
        float glaze=(.13*micro+.065*flake+.09*(drift.b-.5))*nearFade;
        float value=mix(.164*dirt+.94*glaze,.066*dirt+.51*glaze-.038*rib-.14*grooves*nearFade,trail);
        float edge=1.-smoothstep(.0,.57,abs(across+drift.b*.29-6.07));
        value-=.134*edge+cut.y*(.05+.13*drift.b);
        diffuseColor.rgb*=1.+value*vec3(1.32,1.,.63);
        // Exposed slate between the shoulder drifts. Project the snow
        // line down creases so that lee faces keep a white cornice.
        vec3 upright=normalize(normal*mat3(viewMatrix));
        float cliff=1.-clamp(upright.y,0.,1.);
        #ifdef USE_MAP
          float rise=smoothstep(308.,402.,length(xz));
        #else
          float rise=smoothstep(12.4,29.,across);
        #endif
        float banding=texture2D(grains,vec2(.017*(xz.x+xz.y),snowWorld.y*.055)).b;
        float shale=smoothstep(.076,.269,cliff+.235*dirt+.157*(banding-.5));
        vec3 rock=mix(vec3(.098,.112,.171),vec3(.351,.405,.467),clamp(banding+.41*dirt,.0,1.));
        float bank=(1.-trail)*rise;
        diffuseColor.rgb=mix(diffuseColor.rgb,rock,bank*shale);
        diffuseColor.rgb*=1.-bank*(.13+.18*(1.-banding));
        vec2 slope=(folds.rg-.5)*.43+(drift.rg-.5)*.42+(sugar.rg-.5)*.38*nearFade;
        slope*=mix(1.,.42,trail)*(1.-cut.y*.95);
        normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));`)
      .replace('#include <fog_fragment>',`
        #include <fog_fragment>
        #if defined(USE_FOG) && defined(USE_MAP)
          vec3 bluish=mix(vec3(.337,.418,.636),fogColor*.49,.64);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,bluish*(.82+.27*banding),bank*shale*.39*fogFactor);
        #endif`)
      .replace('#include <opaque_fragment>',`
        // Small facets glint only as the viewer passes their angle. The
        // local light carries the shadow and the current time of day.
        vec3 direction=eye/max(reach,.01);
        float glint=smoothstep(.74,.97,flecks.a)*smoothstep(.62,.86,drift.a);
        float flash=.5+.5*sin(11.*direction.x+17.*direction.z+flecks.b*19.);
        float sheen=pow(max(0.,dot(normalize(vec3(.384,-.22,-1.)),-direction)),12.);
        vec3 localLight=clamp(reflectedLight.directDiffuse+.15*reflectedLight.indirectDiffuse,vec3(.0),vec3(1.));
        outgoingLight+=localLight*(1.-cut.y)*(.17*sheen+glint*flash*1.7*nearFade);
        #include <opaque_fragment>`)
  }
  material.customProgramCacheKey=()=>map?'full snow':'trial snow'
  return material
}

// Read from the same metre-scale texture as the snow on the course.
// Vertical beds are interrupted by snow lodged in their cracks. Keep
// the darker band around the feet of the crags clear of bright snow.
export function cliffMaterial(grains){
  const m=new T.MeshLambertMaterial({vertexColors:true})
  m.onBeforeCompile=shader=>{
    shader.uniforms.strata={value:grains}
    shader.vertexShader='varying vec3 shelf;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        shelf=position;`)
    shader.fragmentShader='varying vec3 shelf;\nuniform sampler2D strata;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 plane=vec2(shelf.z+.61*shelf.x,shelf.y+.08*shelf.z-.11*shelf.x);
        vec3 patina=texture2D(strata,plane*vec2(.021,.0094)).rgb;
        vec3 joint=texture2D(strata,plane*vec2(.083,.029)+patina.b*.069).rgb;
        vec3 relief=texture2D(strata,plane*vec2(.049,.166)+joint.b*.093).rgb;
        float debris=.47*patina.b+.3*joint.b+.23*relief.b;
        float cliff=smoothstep(.028,.168,diffuseColor.b)*(1.-smoothstep(.43,.79,diffuseColor.r));
        float gully=clamp(.55+1.08*(debris-.47),.01,1.);
        float frost=smoothstep(.576,.74,debris+.074*patina.r+.056*relief.r);
        float veins=smoothstep(.29,.57,abs(joint.g-.5));
        vec3 grit=diffuseColor.rgb*(.51+.68*gully+.331*(relief.g-.5)-.215*veins);
        vec3 snowy=mix(grit,vec3(.81,.925,1.),frost*.836);
        diffuseColor.rgb=mix(diffuseColor.rgb,snowy,cliff);`)
  }
  return m
}
