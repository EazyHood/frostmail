// Permanent lots on the shore and along the old switchbacks. These
// are in the collision map, including the two storeys over the arcade.
// Facing is clock-wise from south, in degrees.
export const quarters=[
  {name:'Sail lofts',owner:2,lots:[
    [-151,48,148,0],[-138,52,164,4],[-125,56,160,2],
    [-146,63,148,1],[-132,67,165,3]
  ]},
  {name:'Old baths',owner:3,lots:[
    [-101,-157,19,3],[-88,-154,7,5],[-74,-158,-7,1],[-63,-162,-31,0],
    [-97,-171,27,1],[-84,-172,14,0]
  ]},
  {name:'South-facing hotels',owner:3,lots:[
    [-15,-152,12,2],[-2,-149,-4,1],[11,-144,3,6],[24,-141,2,3],
    [-14,-168,-6,3],[1,-165,6,0],[14,-161,-8,3],[28,-158,-1,2]
  ]},
  {name:'Cable house',owner:4,lots:[
    [65,-85,-48,3],[77,-89,-23,4],[89,-93,-31,0],[102,-97,-32,1],[92,-109,-26,2]
  ]},
  {name:'Glazier',owner:4,lots:[
    [84,-17,-112,1],[84,-1,-93,0],[97,-14,-127,2],[96,5,-84,6]
  ]},
  {name:'Mill yards',owner:0,lots:[
    [33,107,-36,0],[33,124,-123,1],[45,103,14,5],[46,119,-43,2],
    [58,99,34,3],[60,115,-41,0],[71,97,-8,1]
  ]},
  {name:'Orchard steps',owner:1,lots:[
    [-77,84,23,2],[-78,99,8,1],[-64,96,2,3],[-52,94,35,2],
    [-91,111,28,0],[-104,114,26,1],[-115,119,11,4]
  ]},
  {name:'Postmasters',owner:6,lots:[
    [-89,169,38,0],[-75,174,4,1],[-62,176,18,6],[-49,181,42,2],[-36,186,24,0],
    [-71,190,-10,1],[-55,195,4,0],[-41,202,18,2]
  ]},
  {name:'Silk mills',owner:5,lots:[
    [145,119,-47,1],[158,124,-13,3],[171,128,14,5],[184,131,27,2],
    [145,136,-27,1],[158,142,9,0],[169,146,-17,1]
  ]}
]
export const roofline=[7.86,9.21,8.49,10.16,14.3,20.02,17.65]
export const plots=quarters.flatMap(({owner,lots},area)=>lots.map(([x,z,degrees,style])=>({
  x,z,d:degrees*Math.PI/180,style,owner,area,r:style<4?4.83:6.15,
  height:roofline[style]
})))
export const tramEnds=[[-264,-54,44],[-173,11,33],[76,-68,38],[176,-91,47],[280,-153,64]]
