import * as T from 'three'
import {Carrier} from '../src/courier.mjs'
import {v} from '../src/craft.mjs'

// Poses at gameplay scale, photographed with a single camera and light rig.
// The coat, signals, straps and articulated figure all come from the game.
export function tailor(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  const rider=new Carrier()
  const scene=new T.Scene()
  scene.background=new T.Color(0x90adc1)
  const light=new T.DirectionalLight(0xffe3b8,2.06)
  light.position.set(-2,3,-2)
  const fill=new T.DirectionalLight(0xffb169,1.22)
  fill.position.set(2,.4,2)
  scene.add(new T.HemisphereLight(0xeaf5ff,0xc4d4ff,1.58),light,fill,rider.root)
  const w=416,h=328
  const lens=new T.PerspectiveCamera(37,w/h,.061,40)
  renderer.setSize(w*3,h*2,false)
  renderer.setScissorTest(true)
  const cells=[
    [-.49,1.52,-3.53,{}],
    [-3.42,1.5,-.43,{speed:22,tuck:1,coil:1,compression:.06}],
    [1.39,1.82,3.4,{wave:.99,wiggle:.3}],
    [1.73,2.15,-2.96,{lean:-.99,seatRoll:.084,steering:-1,drift:.43,braking:1,speed:25}],
    [-1.41,1.42,-3.18,{wave:1,wiggle:-.86}],
    [-1.23,1.74,3.47,{flight:.47,spin:.9,jump:1,vy:2.1,speed:28,fold:.73,lean:.8}]
  ]
  for(const [j,[x,y,z,pose]] of cells.entries()){
    const a={speed:0,lean:0,spin:0,flight:0,tuck:0,x:0,boost:0,...pose}
    rider.pose(a,j+2)
    lens.position.set(x,y,z)
    lens.lookAt(v(0,.862,0))
    const r=j%3*w,b=j<3?h:0
    renderer.setViewport(r,b,w,h)
    renderer.setScissor(r,b,w-1,h-1)
    renderer.render(scene,lens)
  }
  canvas.style.cssText='width:'+w*3+'px;height:'+h*2+'px;object-fit:contain;position:static;'
  document.body.replaceChildren(canvas)
  document.title='Valley Post · Six poses'
}
