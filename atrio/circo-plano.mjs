// Local metres from the gallery arch. A clear centre aisle leads to the ring.
export const ringZ=-10.35;
export const ringRadius=3.74;
const sides=[-1,1];
export const circoPlan={
  points:[
    {id:'funcion-de-circo',x:0,y:.71,z:ringZ+ringRadius,r:3.55},
    {id:'mascaras-de-vitalidad',x:-3.66,y:1.5,z:-2.16,r:3.1},
    {id:'dia-de-pago',x:3.66,y:1.27,z:-2.16,r:3.1},
    {id:'extra-extra',x:-7.34,y:1.28,z:-4.97,r:2.6},
    {id:'artimanas-liricales',x:7.18,y:1.09,z:-5.3,r:2.85},
    {id:'loco-enjaulado',x:6.35,y:1.55,z:-15.47,r:2.75},
    {id:'tragicomedia-griega',x:-6.35,y:1.64,z:-15.47,r:2.75},
    {id:'eternas-bellas-artes',x:0,y:1.29,z:-17.04,r:2.55}
  ],
  blocks:[
    // Chords approximate the circular rim without obstructing the aisles.
    ...Array.from({length:15},(_,i)=>{
      const z=(i-7)*ringRadius/7.5;
      return [0,ringZ+z,2*Math.sqrt(ringRadius**2-z*z),ringRadius/7.5];
    }),
    ...sides.flatMap(s=>[[s*3.66,-2.16,1.31,1.31],[s*6.35,-15.47,1.31,1.31]]),
    [-7.34,-4.97,1.22,1.76],[7.18,-5.3,1.1,2.7],[0,-17.04,1.28,1.02]
  ],
  seats:sides.flatMap(s=>[
    {x:s*2.76,z:-5.35,w:2.76,d:.63,h:.54,yaw:s*.48},
    {x:s*5.62,z:ringZ,w:.63,d:3.28,h:.54,yaw:s*Math.PI/2},
    {x:s*2.93,z:-15.46,w:2.76,d:.63,h:.54,yaw:s*(Math.PI-.53)}
  ])
};
