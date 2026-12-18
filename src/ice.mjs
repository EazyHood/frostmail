import * as T from 'three'
import {random} from './route.mjs'

// Draw a repeatable 26 metre plate. Red is a stress fracture inside the
// plate, green a bubble and blue a fine cut on the exposed surface.
function plate(){
  const size=1024,rng=random(5671)
  const ice=document.createElement('canvas');ice.width=ice.height=size
  const g=ice.getContext('2d')
  g.fillStyle='#000';g.fillRect(0,0,size,size);g.globalCompositeOperation='lighter'
  const roll=()=>rng()*size
  function onTile(x,y,r,draw){
    g.save();g.translate(x,y)
    draw()
    for(const dx of [-size,0,size])for(const dy of [-size,0,size]){
      if(dx===0&&dy===0)continue
      const a=x+dx,b=y+dy
      if(a< -r||b< -r||a>size+r||b>size+r)continue
      g.save();g.translate(dx,dy);draw();g.restore()
    }
    g.restore()
  }
  function fault(x,y,theta,len,steps){
    const points=[[0,0]]
    let d=0,h=0
    for(let j=0;j<7;j++){
      theta+=(rng()-.5)*.7
      d+=Math.cos(theta)*len/7;h+=Math.sin(theta)*len/7
      points.push([d,h])
    }
    onTile(x,y,len,()=>{
      g.beginPath();g.moveTo(0,0)
      for(let i=1;i<points.length;i++)g.lineTo(...points[i])
      g.lineWidth=.3+steps*.45;g.strokeStyle='#eb0000d5';g.stroke()
      g.lineWidth=1.2+steps*1.8;g.strokeStyle='#d2000024';g.stroke()
    })
    if(steps>1){
      fault((x+d+size)%size,(y+h+size)%size,theta+rng()-.5,len*.91,steps-1)
      const [u,v]=points[5]
      fault((x+u+size)%size,(y+v+size)%size,theta+(rng()<.5?-1:1)*1.3,len*.64,steps-1)
    }
  }
  for(let j=0;j<13;j++)fault(roll(),roll(),rng()*6.28,67+114*rng(),3)
  for(let j=0;j<78;j++){
    const u=roll(),v=roll(),w=7+rng()*24
    for(let i=0;i<18;i++){
      const x=(u+(rng()-.5)*w+size)%size,y=(v+(rng()-.5)*w+size)%size
      const r=.42+3.5*rng()**5
      onTile(x,y,r+1,()=>{
        g.beginPath();g.arc(0,0,r,0,6.29)
        g.fillStyle='#007e0096';g.fill()
        g.strokeStyle='#00ec00cb';g.lineWidth=.96;g.stroke()
      })
    }
  }
  for(let j=0;j<380;j++){
    const x=roll(),y=roll(),a=(rng()-.5)*2.5
    const len=15+rng()**4*133,s=Math.sin(a)*len,c=Math.cos(a)*len
    const w=(rng()-.5)*len*.079
    onTile(x,y,len+5,()=>{
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.5*s+w,.5*c,s,c)
      g.lineWidth=.86;g.strokeStyle='#0000ffcb';g.stroke()
      g.beginPath();g.moveTo(3,0);g.quadraticCurveTo(.5*s+w+3,.5*c,s+3,c)
      g.lineWidth=.52;g.strokeStyle='#0000e67e';g.stroke()
    })
  }
  const tex=new T.CanvasTexture(ice)
  tex.name='Glacier plate'
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
  return tex
}

export function freeze(shader,material,valley=true){
  if(!material.userData.plate){
    const grain=material.userData.plate=plate()
    material.addEventListener('dispose',()=>grain.dispose())
  }
  shader.uniforms.inValley={value:valley?1:0}
  shader.uniforms.plate={value:material.userData.plate}
  shader.fragmentShader=`
    uniform float inValley;
    uniform sampler2D plate;
    uniform sampler2D lookingGlass;
    uniform float mirrorGain;
    varying vec4 mirrorPos;
    varying vec3 lakePos;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eye=normalize(cameraPosition-lakePos);
      float distanceToIce=length(cameraPosition-lakePos);
      float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      rim*=rim;
      vec2 q=lakePos.xz/26.;
      vec2 flow=mat2(.83,.558,-.558,.83)*q;
      vec3 markings=texture2D(plate,q).rgb;
      vec3 submerged=texture2D(plate,flow*.71-.005*eye.xz).rgb;
      vec2 facets=texture2D(plate,q*1.74+.13).rb;
      float vein=markings.r*.38+submerged.r*.17;
      float air=submerged.g*.61+markings.g*.31;
      float rough=clamp(vein+air+markings.b*.22,0.,.84);
      vec2 coords=.5+.5*mirrorPos.xy/max(mirrorPos.w,.01);
      float dist=smoothstep(15.,137.,distanceToIce);
      vec2 swell=vec2(sin(lakePos.x*.63+lakePos.z*1.92),sin(lakePos.z*.918+lakePos.x*.19));
      vec2 offset=(facets-.05)*.007+vec2(.001)*markings.r+swell*dist*.00168;
      vec3 reflection=texture2D(lookingGlass,coords+offset).rgb;
      float bounds=smoothstep(.0,.07,min(min(coords.x,coords.y),min(1.-coords.x,1.-coords.y)));
      float strength=mirrorGain*bounds*(.26+.57*rim)*(1.-.88*rough);
      strength*=mix(1.-smoothstep(22.,76.,distanceToIce),1.-smoothstep(280.,456.,distanceToIce),inValley);
      // Wind blows dry snow across the edges of the lake and strands it
      // between plates. Vary the sheen in world metres at every distance.
      vec2 av=lakePos.xz;
      float v=av.x*.134+av.y*.081;
      float flowLine=cos(av.y*.41+sin(v)*1.21+.37*cos(av.x*.51));
      float fleck=smoothstep(.75,1.,flowLine)*(.51+.49*sin(v*1.53+flowLine));
      float spangle=.5+.49*sin(2.41*av.y+.32*av.x+flowLine);
      vec2 rc=(av+vec2(48.,35.))/vec2(115.,105.);
      float shelf=length(rc)+.042*sin(.068*av.x+.024*av.y)+.028*cos(.105*av.y);
      float feather=smoothstep(.799,1.026,shelf+.068*flowLine+.046*sin(v*2.14)+.025*spangle);
      float rimSnow=inValley*feather*.47*smoothstep(95.,117.,length(rc)*115.);
      strength*=1.-.69*rimSnow;
      vec3 sheen=reflection*vec3(.73,.94,1.)+vec3(.017,.036,.055);
      vec3 glass=outgoingLight*vec3(.71,.95,1.04)+vec3(.023,.071,.113)*rim;
      glass*=vec3(.56,.861,.913)+.13*flowLine+.063*spangle;
      glass=mix(glass,sheen,strength);
      glass+=vec3(.047,.111,.13)*(fleck*.31+air*.352);
      glass=mix(glass,vec3(.82,.95,1.)*(.32+reflectedLight.directDiffuse*.82),rimSnow);
      glass*=1.+spangle*.025;
      outgoingLight=mix(glass,vec3(.78,.95,1.)*(.46+reflectedLight.directDiffuse*.83),rough);
      diffuseColor.a=min(1.,diffuseColor.a+.23*rim+.34*rough);
      #include <opaque_fragment>`)
}
