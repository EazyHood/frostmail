// Material marks travel with the pieces after the small shapes have been
// baked together. Picking a uniform changes dye, never surface or patina.
import {Color,Uint8BufferAttribute} from 'three'
import {clamp} from './route.mjs'
const ash=new Set([0x693621,0xe9a051,0x60382b,0x643720,0xc37942,0xb26030,0xd18942,0x5d4131,0x773722])
const brass=new Set([0xfac486,0xdfb45c,0xe7a445,0xeeb561,0xdaa351,0xe3b056,0xd89236,0xd69141,0xefa53d,0xffda74,0xffcf70,0xf7b558,0xe39a43,0xce7432,0xffdf91,0xe09246,0xf6d596,0xffb840,0x335364,0x334556,0x4a5967,0xa3cee2,0x804225,0xeaa45c])
const hide=new Set([0x593328,0x51261c,0x753b28,0x7d3e25,0xb76627,0xf0a22d,0x733725,0x70301c,0xd78032,0x603224,0x7b3024,0x774027,0x513023,0x71422d,0x533122,0x8f4b29,0x432820,0x613426,0x542c25,0x2c2427,0x945733,0xd36c28,0xfaad3c,0x643122])
function classify(mesh,sled,satchel){
  const geo=mesh.geometry,attr=geo.attributes.color
  const pos=geo.attributes.position
  const flags=new Uint8Array(4*pos.count)
  const tone=new Color()
  let prev=-1,grain=0,gilt=0,skin=0
  const rail=mesh.parent===sled,pack=mesh.parent===satchel
  for(let i=0;i<pos.count;i++){
    const id=attr?tone.fromBufferAttribute(attr,i).getHex():0
    if(id!==prev){
      grain=ash.has(id)?255:0
      gilt=brass.has(id)?255:0
      skin=hide.has(id)?255:0
      prev=id
    }
    let shade=1
    if(rail){
      // The box and seat stay fixed above the boards. Only their underside
      // and the parts below them occlude each other as the courier leans.
      const x=Math.abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i)
      const inboard=clamp((.5-x)*3.7,0,1)*clamp((1-Math.abs(z))*5,0,1)
      shade-=.4*inboard*clamp((y+.09)*3,0,1)*clamp((.49-y)*8,0,1)
      shade-=.23*clamp((.61-y)*7,0,1)*clamp((z-.6)*8,0,1)
    }else if(pack)shade-=.33*clamp((.41-pos.getZ(i))*5,0,1)
    flags[i*4]=grain;flags[i*4+1]=gilt;flags[i*4+2]=skin;flags[i*4+3]=Math.round(255*shade)
  }
  geo.setAttribute('finishMark',new Uint8BufferAttribute(flags,4,true))
}
const shell=`
  float stripe=abs(tailor.x);
  float aa=max(.0001,fwidth(stripe)*.73);
  float paint=smoothstep(.019-aa,.019+aa,stripe)*(1.-smoothstep(.058-aa,.058+aa,stripe));
  paint*=smoothstep(.155,.167,tailor.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.853,.53),paint);
  float gold=smoothstep(.065-aa,.065+aa,stripe)*(1.-smoothstep(.071-aa,.071+aa,stripe));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,.35,.05),gold*.9);
`
const leather=`
  vec2 loom=vec2(tailor.x+.53*tailor.z,tailor.y-.49*tailor.z);
  vec2 stitch=loom*630.;
  vec2 amount=1.-smoothstep(vec2(.76),vec2(3.1),fwidth(stitch));
  float wool=max(0.,1.-pigment.r-pigment.g-pigment.b);
  float fleck=fract(52.982*fract(dot(floor(loom*260.),vec2(.06711,.005837))));
  float weave=dot(amount,sin(stitch));
  float pores=(fleck-.5)*max(amount.x,amount.y);
  float strand=(tailor.y+.44*tailor.x+.018*sin(tailor.z*5.+tailor.y*8.)+.006*cos(tailor.z*15.))*321.;
  float grain=(sin(strand)+.63*sin(.37*strand)+.49*cos(.125*strand))*(1.-smoothstep(.95,3.8,fwidth(strand)));
  diffuseColor.rgb*=1.+wool*(.056*weave+.126*pores)+.073*grain*pigment.r+.19*pores*pigment.b;
`
// The sky and the snow bank have very different colours and brightness.
// Watch the band between them rotate around the brass on the runners.
// Materials are lit in linear colour. Subpixel streaks are prefiltered.
const bronze=`
  vec3 E=normalize(vViewPosition);
  vec3 R=reflect(-E,normal);
  vec3 field=R*mat3(viewMatrix);
  float edge=1.0-clamp(dot(normal,E),0.,1.);
  float glint=pow(edge,3.4);
  float warm=clamp(dot(normal,vec3(.51,.6,-.518))+.24,0.,1.);
  float key=max(0.,dot(normal,vec3(-.607,.54,.582)));
  float snow=max(0.,dot(normal,vec3(.23,-.78,.57)));
  float page=1.-smoothstep(.065,.35+fwidth(field.y),abs(field.y-.42));
  float stripeWidth=fwidth(field.y);
  float ridge=1.-smoothstep(.012,.038+stripeWidth,abs(field.y-.108));
  float beam=pow(max(0.,dot(R,vec3(-.552,.653,.515))),22.);
  vec3 amber=vec3(1.,.568,.273);
  vec3 ice=vec3(.52,.774,1.);
  vec3 strip=mix(ice,amber,warm);
  vec3 trim=mix(diffuseColor.rgb,vec3(1.),.067);
  vec3 returning=vec3(.14,.156,.174)+key*vec3(.4,.367,.33)+snow*vec3(.25,.305,.386);
  outgoingLight+=diffuseColor.rgb*returning;
  outgoingLight+=mix(vec3(.16,.357,.48),vec3(1.,.62,.32),warm)*glint*(.25+.236*warm);
  float sunlit=smoothstep(-.06,.04,field.y);
  float alloy=pigment.g;
  float varnish=.47*pigment.r+.195*pigment.b;
  vec3 gleam=vec3(.08,.136,.176)*sunlit+vec3(.478,.27,.169)*(1.-sunlit);
  gleam+=vec3(.82,.836,1.)*(.467*page+ridge*.25/(1.+11.*stripeWidth));
  gleam+=vec3(1.,.89,.61)*beam*2.19;
  outgoingLight+=(.07*varnish+.105*glint)*gleam;
  outgoingLight+=(.006+.096*varnish)*pow(key,11.)*ice;
  outgoingLight+=pigment.b*.027*page*strip;
  outgoingLight=mix(outgoingLight,trim*(.101+gleam*1.38)+.44*glint*strip+.94*beam,alloy*.724);
  outgoingLight*=pigment.a;
`
const enamel=`
  float dome=smoothstep(.18,.56,field.y);
  float curveBand=pow(max(0.,dot(R,vec3(.49,.29,.82))),32.);
  outgoingLight+=vec3(.147,.101,.105)*(.24*page+.17*dome)+.132*glint*ice;
  outgoingLight+=.182*curveBand*amber+.38*beam*vec3(.89,.935,1.);
`
export function lightFigure(root,sled,satchel){
  const paints=new Map()
  root.traverse(mesh=>{
    const shared=mesh.material
    if(!mesh.isMesh||!shared||(!shared.isMeshLambertMaterial&&!shared.isMeshPhongMaterial))return
    classify(mesh,sled,satchel)
    if(!paints.has(shared)){
      const m=shared.clone(),cap=mesh.userData.finish==='helmet'
      m.onBeforeCompile=program=>{
        const header='varying vec3 tailor; varying vec4 pigment;\n'
        program.vertexShader=header+'attribute vec4 finishMark;\n'+program.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\ntailor=position; pigment=finishMark;')
        program.fragmentShader=header+program.fragmentShader
          .replace('#include <color_fragment>','#include <color_fragment>\n'+(cap?shell:leather))
          .replace('#include <opaque_fragment>',bronze+(cap?enamel:'')+'\n#include <opaque_fragment>')
      }
      m.customProgramCacheKey=()=> 'frostmail-finish-1-'+(cap?'shell':'parka')
      paints.set(shared,m)
    }
    mesh.material=paints.get(shared)
  })
}
