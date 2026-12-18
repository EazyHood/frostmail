import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Matrix4} from 'three'
import {Turntable} from '../src/turntable.mjs'
import {Logbook} from '../src/logbook.mjs'
import {tools,copy} from '../src/ui.mjs'

// The only stand-in is the browser's radial texture for pools of light.
// These tests pose, turn and project the actual Three.js assembly.
globalThis.document={createElement:()=>({
  getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})
})}

test('the full sled and both deployed tips fit between the controls through a complete turn',()=>{
  const a=new Turntable(true),pt=new Vector3(),m=new Matrix4()
  const samples=[[390,844,61,165],[320,568,57,155],[475,631,62,164],[740,360,45,99],
    [850,400,45,51],[1120,630,71,141],[1280,720,77,149],[1920,1080,100,174],[3440,1440,105,194]]
  for(const [w,h,t,b] of samples){
    const box={w:(w-12)/w,h:(h-t-b)/h,x:0,y:(b-t)/2/h}
    for(const n of [0,4]){
      a.select(n)
      let x=0,y=0
      for(let d=0;d<360;d+=15)for(const e of [.023,.174,.337,.561,.781]){
        a.turn=d*Math.PI/180;a.tilt=e
        const cam=a.display(1/60,w/h,true,box)
        a.rider.root.updateMatrixWorld(true)
        const measure=(o,step)=>{
          o.traverseVisible(mesh=>{
            if(!mesh.isMesh)return
            const p=mesh.geometry.getAttribute('position')
            m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mesh.matrixWorld)
            for(let i=0;i<p.count;i+=step){
              pt.fromBufferAttribute(p,i).applyMatrix4(m)
              x=Math.max(x,Math.abs(pt.x+2*box.x)/box.w)
              y=Math.max(y,Math.abs(pt.y-2*box.y)/box.h)
            }
          })
        }
        measure(a.rider.sled,15)
        measure(a.rider.head,15)
        if(n===4)for(const wing of a.wings)measure(wing.sheet.part,2)
      }
      assert.ok(x<.99&&y<.99,[w,h,n,x,y].join(' / '))
    }
  }
  a.dispose()
  assert.equal(a.scene.children.length,0)
})

test('both kinds of wing miss the lamps and the workbenches throughout the fold',()=>{
  const pt=new Vector3()
  for(const gold of [false,true]){
    const a=new Turntable(gold)
    a.display(1/60,1,false)
    a.select(4)
    let folded=false,raised=false,max=0,peak=0
    for(let f=0;f<244;f++){
      if(f===121)a.select(1)
      a.display(1/120,1,false)
      if(a.state.fold===1)raised=true
      if(raised&&a.state.fold===0)folded=true
      for(const wing of a.wings){
        if(!wing.root.visible)continue
        const piece=wing.sheet.part,pos=piece.geometry.attributes.position
        piece.updateWorldMatrix(true,false)
        for(let i=0;i<pos.count;i++){
          pt.fromBufferAttribute(pos,i).applyMatrix4(piece.matrixWorld)
          const radius=Math.hypot(pt.x,pt.z)
          max=Math.max(max,radius)
          if(radius>2.81&&radius<3.71)peak=Math.max(peak,pt.y)
        }
      }
    }
    assert.ok(folded&&raised&&max>3.7&&max<4.15)
    assert.ok(peak<2.44)
    a.dispose()
  }
})

test('fitting a locked jacket leaves the save, unlocked colours and the next sled alone',()=>{
  let writes=0
  const log=new Logbook({getItem:()=>null,setItem:()=>writes++})
  const room=new Turntable()
  const cap=room.rider.head.children.find(n=>n.userData.finish==='helmet')
  const src=cap.geometry.attributes.color.array.slice()
  const wing=room.wings[0].sheet.part.geometry.attributes.color.array
  const dye=wing.slice()
  for(const i of [2,1,3]){
    room.rider.wear(i)
    assert.notDeepEqual(cap.geometry.attributes.color.array,src)
    assert.equal(log.unlocked(i),false)
    log.wear(i)
    assert.equal(log.colour,0)
    assert.deepEqual(wing,dye)
  }
  room.rider.wear(log.colour)
  assert.deepEqual(cap.geometry.attributes.color.array,src)
  assert.equal(writes,0)
  room.dispose()
})

test('reduced motion snaps to the part, free spin is optional and a drag takes over',()=>{
  const a=new Turntable()
  for(const n of [0,2,1,4,3]){
    a.select(n)
    const eye=a.display(.016,2.01,true)
    const mat=eye.matrixWorld.clone(),turn=a.yaw
    a.display(.1,2.01,true)
    assert.ok(mat.equals(eye.matrixWorld))
    assert.equal(a.time,0)
    assert.equal(a.yaw,turn)
    assert.equal(a.state.fold,Number(n===4))
  }
  a.spin=true
  const yaw=a.yaw
  a.display(.1,1,true)
  assert.ok(a.yaw>yaw)
  a.drag(.49,-2)
  assert.equal(a.spin,false)
  a.display(.1,1,true)
  assert.ok(a.rise>0)
  a.drag(-.1,3)
  a.display(.1,1,true)
  assert.ok(a.rise<Math.PI/4)
  const index=a.part
  for(const bad of [-1,5,1.25,NaN])a.select(bad)
  assert.equal(a.part,index)
  a.dispose()
})

test('both home menus offer the workshop with a native label and an icon',()=>{
  for(const [lang,title] of [['en','Workshop'],['es','Taller']]){
    const strip=tools(copy(lang),{lang})
    assert.ok(strip.includes('data-act="shed" aria-label="'+title+'"'))
    assert.ok(strip.includes('<span>'+title+'</span>'))
    assert.ok(!strip.includes('undefined'))
  }
})
