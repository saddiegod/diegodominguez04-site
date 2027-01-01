export const centre=-14.5,radius=6.38;
const seat=(x,z,yaw,w=2.68,d=.67)=>({x,z,w,d,h:.5,yaw});
export const vaporPlan={
  depth:22,half:9,
  points:[
    {id:'pretemazcal',x:0,y:.08,z:-6.8,r:1.45},
    {id:'gato-egipcio',x:-3,y:1.54,z:centre,r:3},
    {id:'gato-egipcio',x:-2.8,y:1.54,z:-18.12,r:2.32},
    {id:'temazcal',x:0,y:1,z:centre,r:3.24},
    {id:'tutankamon',x:3,y:1.98,z:centre,r:3.1},
    {id:'purgar',x:-3.2,y:1,z:-4.83,r:2.97},
    {id:'esencias',x:4.27,y:1,z:-6.82,r:2.9},
    {id:'andromeda',x:0,y:2.45,z:-20.08,r:3.55},
    {id:'mi-huella',x:-6.58,y:.95,z:-8.64,r:2.83},
    {id:'viaje-al-centro',x:.03,y:.05,z:-11.12,r:1.9},
    {id:'zona-de-paz',x:7.84,y:.94,z:-3.91,r:2.94},
    {id:'altar-al-amar',x:2.8,y:1.16,z:-18.15,r:2.43}
  ],
  blocks:[
    [0,centre,2.2,2.2],[-3,centre,1.42,1.42],[3,centre,1.55,1.55],
    [-2.8,-18.12,1.38,1.38],[2.8,-18.15,1.25,1.25],
    [-3.2,-4.83,2.25,2.25],[4.27,-6.82,1.86,1.18],[-6.58,-8.64,1.6,1.38],
    [7.84,-3.91,1.69,4.1],[-7.91,-4.86,1.55,4.9]
  ],
  seats:[seat(-5,centre,-Math.PI/2,.68,2.18),seat(5,centre,Math.PI/2,.68,2.18),
    seat(0,-19.41,0,2.6),seat(-4.33,-2.03,Math.PI*.29),seat(4.22,-2.03,-Math.PI*.29)],
  inside(x,z){
    const distance=Math.hypot(x,z-centre);
    if(distance<5.48)return true;
    if(z>centre&&Math.abs(x)<1.19)return true;
    // Visitors can walk around the mosaic as far as the low stone borders.
    return distance>6.74&&z>centre+.86;
  }
};
