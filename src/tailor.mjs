import {Color} from 'three'
import {clamp} from './route.mjs'

// Dye only the rider's wool, lacquered shell and trim. Each geometry
// has its own baked colours, so the postmarks stay red on every route.
const dye=[
  [],
  [0x044461,0x118fa3,0x37e4c9,0xff8e32,0xffcd64,0x23558a],
  [0x96401c,0xf4921b,0xffd042,0x762142,0xec3259,0x244357],
  [0x7d214f,0xd8307c,0xff90ac,0x3f225f,0x9166fa,0x7c2751]
].map(a=>a.map(n=>new Color(n)))
const trim=new Set([0x80292a,0x661f24,0x953232,0x8a2526,0x892124])
const piping=new Set([0xf45722,0xb7372d,0xe34729])
const wool=new Set([0x0b4e63,0x105f74,0x16768a,0x1d8091,0x0c5263,0x268896,
  0x207b88,0x167080,0x0e5369,0x145e71,0x1d7887])
export function prepareKit(pivot,sled){
  const patches=[],swatch=new Color()
  pivot.traverse(mesh=>{
    const attr=mesh.geometry?.attributes.color
    if(!attr||mesh.parent===sled)return
    const helmet=mesh.userData.finish==='helmet'
    const keys=[],idx=[],tones=[]
    for(let i=0;i<attr.count;i++){
      swatch.fromBufferAttribute(attr,i)
      const col=swatch.getHex()
      const key=helmet?6:trim.has(col)?0:piping.has(col)?1:col===0x982433?3:col===0xf14024?4:wool.has(col)?5:-1
      if(key<0)continue
      keys.push(key);idx.push(i)
      tones.push(key===6?clamp((swatch.r-.26)*1.35,0,1):key===5?.3+swatch.g*3.3:1)
    }
    if(idx.length)patches.push({attr,base:attr.array.slice(),idx,keys,tones})
  })
  return id=>{
    const colours=dye[id]
    for(const {attr,base,idx,keys,tones} of patches){
      if(id===0)attr.array.set(base)
      else for(let j=0;j<idx.length;j++){
        const n=keys[j],v=tones[j]
        if(n===6)swatch.copy(colours[0]).lerp(colours[1],Math.min(1,v*1.5)).lerp(colours[2],Math.max(0,v*3-2))
        else swatch.copy(colours[n]).multiplyScalar(v)
        attr.setXYZ(idx[j],swatch.r,swatch.g,swatch.b)
      }
      attr.needsUpdate=true
    }
  }
}
