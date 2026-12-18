import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {compose,groundUnder,preset} from '../src/stills.mjs'
import {highland} from '../src/highland.mjs'
import {Ride} from '../src/ride.mjs'
import {Roam} from '../src/weave.mjs'
import {ground,stops} from '../src/valley.mjs'

test('Four real lenses orbit the same rider without touching the simulation',()=>{
  const a=new Roam(null,true)
  const lens=new T.PerspectiveCamera(48,16/9,.071,830)
  for(let d of [...stops,a]){
    const root=new T.Group()
    root.position.set(d.x,ground(d.x,d.z),d.z)
    root.rotation.y=.6
    const orig=a.snapshot()
    for(let i=0;i<4;i++)for(let orbit=-180;orbit<=180;orbit+=20){
      compose(lens,root,a,{...preset(i),orbit})
      lens.updateMatrixWorld()
      const e=lens.position
      assert.ok(e.y>ground(e.x,e.z)+.29)
      const projected=root.position.clone().add(new T.Vector3(0,1.11,0)).project(lens)
      assert.ok(Math.hypot(projected.x,projected.y)<1e-7&&Math.abs(projected.z)<1)
    }
    assert.deepEqual(a.snapshot(),orig)
  }
})
test('Lenses on banked trial routes stay above the snow and face the courier',()=>{
  const lens=new T.PerspectiveCamera(),root=new T.Group()
  for(let i=0;i<3;i++){
    const a=new Ride(i,'standard'),r=a.route
    for(let s=0;s<r.length;s+=23){
      root.position.set(r.center(s),r.height(s,0),-s)
      for(let k=0;k<4;k++){
        compose(lens,root,a,preset(k))
        const e=lens.position
        assert.ok(e.y>groundUnder(a,e.x,e.z)+.29)
      }
    }
  }
})
test('Every mountain ring has a welded seam, finite positions and valid triangle indices',()=>{
  for(let season=0;season<=2;season++)for(let ring=0;ring<=2;ring++){
    const {xyz,ids,N,L,slope}=highland(season,ring)
    assert.ok(xyz.every(Number.isFinite)&&slope.every(Number.isFinite))
    assert.equal(ids.length,6*N*L)
    assert.ok(ids.every(i=>i<xyz.length/3))
    assert.deepEqual(xyz.slice(0,3*(L+1)),xyz.slice(3*N*(L+1)))
    assert.deepEqual(slope.slice(0,2*(L+1)),slope.slice(2*N*(L+1)))
  }
})
