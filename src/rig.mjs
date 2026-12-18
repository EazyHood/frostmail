// All coordinates here are in the wooden frame's local metres. Posing the
// arms directly in the sled space avoids an extra frame of wrist lag when the
// camera, carrier and handles are all moving independently.
import {Vector3,Matrix4} from 'three'
import {v,palette as p,group,rod,oval,box,pipe,bake} from './craft.mjs'
import {clamp} from './route.mjs'

export function grip(s){
  return v(s*.389,.727,-.589)
}
const yAxis=v(),xAxis=v(),zAxis=v(),basis=new Matrix4()
function place(piece,from,to,len){
  // Rest axis points down the sleeve. The side seam stays on the outside,
  // even at the top of the wave where a shortest arc quaternion flips.
  yAxis.subVectors(from,to)
  const d=yAxis.length()
  yAxis.divideScalar(d||1)
  xAxis.set(1,piece.userData.sleeve*.32,piece.userData.sleeve*.55)
  zAxis.crossVectors(xAxis,yAxis)
  if(zAxis.lengthSq()<1e-8)zAxis.crossVectors(xAxis.set(0,1,0),yAxis)
  zAxis.normalize()
  xAxis.crossVectors(yAxis,zAxis).normalize()
  basis.makeBasis(xAxis,yAxis,zAxis)
  piece.quaternion.setFromRotationMatrix(basis)
  piece.position.copy(from)
  piece.scale.y=d/len
}

export class Chain{
  constructor(upper,lower,top,bottom){
    this.upper=upper;this.lower=lower;this.top=top;this.bottom=bottom
    upper.userData.sleeve=lower.userData.sleeve=0
    this.root=v();this.pole=v();this.joint=v();this.contact=v()
    this.axis=v();this.across=v()
  }
  solve(){
    const {root,pole,joint,contact,axis,across,top,bottom}=this
    axis.subVectors(contact,root)
    const d=Math.max(.00001,axis.length())
    axis.divideScalar(d)
    // Do not flip an elbow at full extension. The padded shoulder can roll
    // forward inside the coat. The palm always stays around the handle.
    const r=clamp(d,Math.abs(top-bottom)+.001,(top+bottom)*.989)
    root.addScaledVector(axis,d-r)
    const u=(top*top-bottom*bottom+r*r)/(2*r)
    const h=Math.sqrt(Math.max(0,top*top-u*u))
    across.copy(pole).addScaledVector(axis,-axis.dot(pole)).normalize()
    joint.copy(root).addScaledVector(axis,u).addScaledVector(across,h)
    place(this.upper,root,joint,top)
    place(this.lower,joint,contact,bottom)
  }
}

function sleeve(frame,s){
  const up=group(frame),low=group(frame),hand=group(frame)
  const pair=new Chain(up,low,.349,.356)
  up.userData.sleeve=s
  const handle=grip(s)
  pair.handle=handle;pair.hand=hand
  // Three lofts with a darker seam at the elbow and a broad signal stripe.
  rod(up,0x0c5263,[0,0,0],[0,-.333,0],.128,.113,14)
  oval(up,0x268896,0,-.03,0,.148,.155,.15)
  oval(up,0x207b88,0,-.152,0,.141,.119,.142)
  oval(up,p.coat,0,-.261,0,.13,.115,.13)
  oval(up,0x0e5369,0,-.325,0,.118,.112,.113)
  if(s===-1){
    // Valley Post's embroidered peak and rising sun on the outside arm.
    oval(up,0x082c3b,s*.129,-.075,0,.024,.088,.088)
    oval(up,0xe59737,s*.143,-.075,0,.016,.079,.079)
    oval(up,p.navy,s*.153,-.075,0,.011,.068,.067)
    oval(up,p.sun,s*.165,-.054,.024,.005,.016,.016)
    for(const d of [-1,1])rod(up,p.milk,[s*.163,-.056,-.013],[s*.163,-.104,d*.041-.008],.008)
  }
  rod(low,0x145e71,[0,0,0],[0,-.322,0],.109,.087,16)
  oval(low,0x1d7887,0,-.097,0,.114,.134,.114)
  rod(low,0xf2ead0,[0,-.112,0],[0,-.153,0],.12,.116,20)
  rod(low,p.sun,[0,-.161,0],[0,-.176,0],.109,.108,20)
  rod(low,0x113648,[0,-.221,0],[0,-.307,0],.109,.091,16)
  rod(low,0x71422d,[0,-.234,0],[0,-.266,0],.111,.109,16)
  box(low,p.sun,s*.111,-.25,0,.021,.047,.066,.008)
  oval(hand,0x0d2837,0,.009,0,.103,.092,.114)
  oval(hand,0x533122,s*.013,.045,-.008,.1,.073,.105)
  oval(hand,0x8f4b29,s*.015,.066,-.029,.089,.048,.083)
  oval(hand,0x432820,-s*.076,.033,-.037,.052,.061,.072)
  pipe(hand,0xd59d59,[[s*.095,.061,-.046],[s*.033,.105,-.043],[-s*.042,.096,-.054]],.0045,7,4)
  bake(up);bake(low);bake(hand)
  return pair
}

function breeches(frame,boots,s){
  const top=group(frame),bottom=group(frame)
  const leg=new Chain(top,bottom,.394,.367)
  const x=s*.188
  leg.contact.set(x,.509,-.648)
  rod(top,p.navy,[0,0,0],[0,-.394,0],.148,.126,14)
  oval(top,0x1a4157,0,-.179,0,.151,.249,.15)
  pipe(top,0x3b6875,[[s*.14,-.074,0],[s*.15,-.19,0],[s*.137,-.31,0]],.008,8,4)
  oval(bottom,p.navy,0,0,0,.133,.137,.136)
  oval(bottom,0x235064,0,-.008,-.062,.121,.117,.103)
  rod(bottom,p.ink,[0,-.015,0],[0,-.367,0],.124,.09,14)
  rod(bottom,0x613426,[0,-.19,0],[0,-.367,0],.11,.098,14)
  rod(bottom,0xefd9ac,[0,-.173,0],[0,-.205,0],.114,.117,14)
  box(boots,0x542c25,x,.491,-.708,.219,.201,.397,.073).rotation.x=-.108
  box(boots,p.ink,x,.401,-.71,.223,.065,.403,.022)
  box(boots,0x2c2427,x,.458,-.841,.22,.112,.148,.045)
  for(let i=0;i<2;i++){
    box(boots,0x945733,x,.564-i*.018,-.699-.085*i,.216,.046,.051,.015)
    box(boots,p.sun,x+s*.067,.587-i*.018,-.699-.085*i,.062,.029,.047,.007)
  }
  return leg
}

export class RiderRig{
  constructor(frame){
    const boots=group(frame)
    this.arms=[sleeve(frame,-1),sleeve(frame,1)]
    this.legs=[breeches(frame,boots,-1),breeches(frame,boots,1)]
    this.greet=new Vector3()
    bake(boots)
  }
  pose(torso,lean,brace,glide,brake,wave,wiggle,toss=null,near=false){
    torso.updateMatrix()
    for(let i=0;i<2;i++){
      const s=i*2-1,arm=this.arms[i],leg=this.legs[i]
      const outside=Math.max(0,-s*lean)
      const weight=toss?.side===s?toss.weight:0
      const u=(near?1-i:i)*wave*(1-weight)
      leg.root.set(s*.167+torso.position.x*.68,torso.position.y+.017-s*.021*lean,.062)
      leg.pole.set(s*(.102+.33*brace)+lean*.25,1,.015)
      leg.solve()
      arm.root.set(.302*s,.454,-.059).applyMatrix4(torso.matrix)
      arm.contact.copy(arm.handle)
      if(u>0){
        // First pull clear of the brass bar, then bring the mitten to the
        // temple. The wrist leads the little side-to-side farewell.
        const arc=Math.sin(Math.PI*u)
        this.greet.set(s*(.307+.082*wiggle),.446-.038*wiggle,-.145).add(arm.root)
        arm.contact.lerp(this.greet,u)
        arm.contact.x+=s*arc*.274;arm.contact.y+=arc*.074
      }
      if(weight>0){
        // A low draw beside the bag opens out into a flick overhead.
        // The other mitten remains on its own handle throughout.
        const snap=toss.snap
        this.greet.set(s*(.201+.214*snap),-.068+.498*snap,
          .244-snap*(.285+.234*toss.forward)).add(arm.root)
        arm.contact.lerp(this.greet,weight)
        arm.contact.x+=s*.16*Math.sin(Math.PI*weight)
      }
      // Elbows move away from the knees on compression and flatten a bit
      // into the air current when the paper planes deploy.
      arm.pole.set(s*(.93+.42*outside+.63*brace),-.48-.21*brake+.45*glide-.45*u+1.55*outside,.29+u*.46-.63*outside)
      arm.solve()
      arm.hand.position.copy(arm.contact)
      arm.hand.rotation.set(.034+1.28*u+weight*(1.21-1.6*(toss?.snap||0)),
        -s*.045+.39*s*u+.26*s*weight,s*.04+s*u*(.33*wiggle-.35)-s*weight*.56)
    }
  }
}
