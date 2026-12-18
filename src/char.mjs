// Arctic char under the skating lake. One shoal of independent swimmers
// and two fish that keep pace with a courier riding Sula's current.
import * as T from 'three'
import {TAU,C,group,mesh,patch,bake,vertexGeometry} from './craft.mjs'
import {random,ramp,clamp} from './route.mjs'
import {lake} from './valley.mjs'

// Section is [spine, breadth, depth, height of backbone].
const section=[
  [-1.49,.047,.054,.009],[-1.39,.183,.13,.021],[-1.199,.299,.184,.038],
  [-.88,.377,.256,.034],[-.66,.412,.297,.031],[-.22,.421,.331,.009],
  [.15,.367,.309,-.008],[.58,.223,.214,-.043],[.94,.125,.124,-.041],
  [1.32,.064,.106,-.031],[1.627,.031,.051,-.026]]
function salmon(){
  const bead=new T.SphereGeometry(1,6,4)
  const oval=(o,c,x,y,z,w,h,l)=>mesh(o,bead,c,x,y,z,'light').scale.set(w,h,l)
  const root=group(),p=[],col=[],ids=[],n=16
  const dark=C(0x064465),scale=C(0x12c8c5),pearl=C(0xffedbc),ochre=C(0xff8036)
  const silver=0xedffde,gold=0xffac39
  const tint=C(0)
  for(const [i,[z,w,h,o]] of section.entries())for(let j=0;j<n;j++){
    const t=TAU*j/n,y=Math.cos(t)
    p.push(Math.sin(t)*w,y*h+o,z)
    tint.copy(dark).lerp(scale,.69*clamp(1-y,0,1)).lerp(pearl,ramp(y,.59,-.073))
    if(i>2&&i<8)tint.lerp(i===3?ochre:pearl,ramp(y,.45,.91)*(.58+.35*Math.sin(i*1.65)))
    if(i===4)tint.lerp(ochre,.58)
    if(i<2)tint.lerp(ochre,.51)
    col.push(tint.r,tint.g,tint.b)
    if(i){
      const a=i*n+j,b=i*n+(j+1)%n
      ids.push(a-n,b-n,a,b-n,b,a)
    }
  }
  for(let i=1;i<n-1;i++)ids.push(0,i,i+1)
  root.add(new T.Mesh(vertexGeometry(p,null,col,ids),new T.MeshBasicMaterial({vertexColors:true})))
  const triangle=(c,...pts)=>patch(root,c,pts,[0,1,2],'light')
  for(const d of [-1,1]){
    // Fins fold back into gold-tipped streamers. A shallow cant makes
    // the split tail readable through the ice from above.
    triangle(gold,[d*.302,.066,-.787],[d*.875,-.063,-.126],[d*.644,-.071,.389])
    triangle(0x20899c,[d*.304,.068,-.77],[d*.646,-.077,.401],[d*.325,.044,.046])
    triangle(silver,[d*.307,.062,-.793],[d*.899,-.058,-.118],[d*.839,-.078,.035])
    triangle(gold,[d*.211,-.072,.353],[d*.47,-.102,.888],[d*.145,-.084,.707])
    const a=[0,-.03,1.112],b=[d*.501,d*.275,1.796],c=[0,-.021,1.538]
    triangle(0xff9436,a,b,c)
    triangle(silver,b,c,[d*.284,d*.116,1.586])
    oval(root,silver,.241*d,.145,-1.158,.065,.047,.083)
    oval(root,0x112c4e,.25*d,.162,-1.161,.047,.036,.051)
    for(let j=0;j<6;j++){
      const x=[.215,.275,.231,.214,.179,.146][j]
      const y=[.31,.252,.276,.225,.148,.075][j]
      oval(root,j%2?silver:gold,d*x,y,j*.247-.508,.041,.029,.096)
    }
  }
  triangle(0xff8934,[0,.315,-.283],[0,.653,.317],[0,.142,.697])
  // Store bubble centres beyond the tail in bind space. They are placed
  // at the tips of the pectoral fins by the same stroke that drives the fish.
  for(let j=0;j<14;j++)oval(root,j%2?0x67fcff:0xfff7bc,j%2?1:-1,0,3+j,.042,.044,.043)
  return bake(root,false).children[0].geometry
}

// The mesh turns about its gill cover. A travelling lateral wave grows
// quadratically towards the tail. Each fish keeps its own phase.
function skin(){
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 swim;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float spine = clamp((position.z+1.23)/3.,0.,1.);
        float beat=swim.x-5.8*spine;
        transformed.x += (.046+.396*spine*spine)*sin(beat);
        transformed.y += .064*spine*cos(beat);
        vColor.rgb *= mix(vec3(.61,1.04,1.17),vec3(1.5,1.04,.55),swim.y);
        vColor.rgb *= swim.z;
        if(position.z>2.8){
          float id=floor(position.z+.5);
          float signX=sign(position.x);
          float age=fract(.159*swim.x+.7982*id);
          vec3 bead=position-vec3(signX,0.,id);
          float alive=smoothstep(1.02,1.43,swim.z)*sin(age*3.14159);
          transformed=bead*alive*(.8+.37*cos(id*2.3));
          transformed+=vec3(signX*(.8+age*.49+.127*cos(id*5.+age*5.3)),
            age*.325+.081*sin(id),age*5.64-.29);
        }
        vec4 under = instanceMatrix*vec4(transformed,1.);
        // Approximate the apparent depth at this viewing angle. At
        // grazing angles the fish appears to rise towards the sheet.
        vec3 eye=normalize(cameraPosition-under.xyz);
        float c=max(.01,eye.y);
        float path=c/sqrt(.77+c*c);
        vColor.rgb *= mix(vec3(.53,.98,1.11),vec3(1.),path);
        vColor.rgb *= .906+.132*sin(under.x*4.35+1.2*cos(under.z*2.3));
        under.y = mix(under.y,under.y*path,smoothstep(-2.41,-1.3,under.y));
      `)
      .replace('#include <project_vertex>',`
        vec4 mvPosition=modelViewMatrix*under;
        gl_Position=projectionMatrix*mvPosition;
        // Don't reflect an underwater object back through the sheet.
        if(cameraPosition.y<.038) gl_Position=vec4(2.,2.,2.,1.);
      `)
  }
  return mat
}

const parties=10
export const escorts=2
export function swimmers(world){
  const form=salmon(),capacity=parties*4+escorts
  const pose=new T.Object3D(),strokes=new T.InstancedBufferAttribute(new Float32Array(3*capacity),3)
  form.setAttribute('swim',strokes)
  const school=new T.InstancedMesh(form,skin(),capacity)
  school.instanceMatrix.setUsage(T.DynamicDrawUsage)
  strokes.setUsage(T.DynamicDrawUsage)
  school.frustumCulled=false;school.castShadow=false;school.receiveShadow=false
  world.add(school)
  const rng=random(1944)
  const groups=Array.from({length:parties},(_,i)=>({
    path:.183+(i%4)*.183,phase:i*2.383,
    speed:(i%3===0?1:-1)*(.057+rng()*.053),growth:.61+rng()*.245
  }))
  function place(x,z,yaw,depth,size,beat,gold,gain){
    const i=school.count++
    pose.position.set(x,-depth,z)
    pose.rotation.set(.026*Math.sin(beat*.29),-yaw,.216*Math.sin(beat*.77),'YXZ')
    pose.scale.setScalar(size);pose.updateMatrix()
    school.setMatrixAt(i,pose.matrix)
    strokes.setXYZ(i,beat,gold,gain)
  }
  return (a,reduced,dt,t)=>{
    const distance=lake(a.x,a.z)
    school.visible=distance<1.873
    school.count=0
    if(!school.visible)return
    // Fixed evaluation on replay and pause. Don't integrate from the
    // previous screen position or the fish will slide on a seek.
    const sec=reduced?0:t%100000
    for(const {path,phase,speed,growth} of groups){
      const angle=phase+sec*speed,dir=Math.sign(speed)
      for(let j=0;j<4;j++){
        const u=angle-j*.073*dir
        const radius=path+.031*Math.sin(j*4.19+phase)+.017*Math.sin(3.2*u+j)
        const x=-48+Math.cos(u)*115*radius,z=-35+Math.sin(u)*105*radius
        const yaw=Math.atan2(-115*Math.sin(u)*dir,-105*Math.cos(u)*dir)
        const beat=phase+j*1.48+sec*(5.21-.5*path)
        place(x,z,yaw,1.15+.28*Math.sin(.25*beat),growth*(1-.137*j),beat,.22,1.05)
      }
    }
    if(!reduced&&!a.course&&a.active.has(2)&&distance<1.07){
      // Under ice alone. On leaving the shoal the leading pair dive,
      // disappearing into the blue before reaching the shallows.
      const pull=ramp(a.speed,5.8,15)*ramp(a.boost,.25,.91)*ramp(a.jump,3.1,.15)
      if(pull>0)for(const sign of [-1,1]){
        const m=sec*1.65+sign*1.36
        const yaw=a.yaw+.32*(a.drift||0)
        const cx=Math.cos(yaw),sz=Math.sin(yaw)
        const side=sign*(2.83+.731*Math.cos(m)+.731*(1-pull))
        const ahead=2.31+sign*.989+Math.sin(m*.719)*1.728
        const x=a.x+sz*ahead+cx*side,z=a.z-cx*ahead+sz*side
        const q=pull*ramp(lake(x,z),.924,.754)
        if(q>0)place(x,z,yaw-.133*sign*Math.sin(m),3.38-2.285*q,1+.17*sign,
          sec*9.49+sign*1.714,sign>0?.93:.31,.79+1.421*q)
      }
    }
    school.instanceMatrix.needsUpdate=true
    strokes.needsUpdate=true
  }
}
