// Consecutive lines in the manuscript. The build takes the words directly
// from the corresponding poem, keeping the gallery and book in sync.
export const leaves=[
  ['amarillo',4,4],['piano',4,4],['tristeza',4,2],['si-supieras',0,4],
  ['objetos',4,5],['esperanza',9,3],['laberinto',6,3],['vanentine-s-day',4,4],
  ['meliflua',8,3],['absurdo',33,4],['el-mito-de-sisifo',43,3]
];

// These are viewpoints, never barriers or rewards. No instructions on the walls.
export const objects=[
  ['amarillo',-6.5,1.17,15,3.4],['amarillo',6.5,1.17,15,3.4],
  ['piano',13,1.23,20,3.75],
  ['tristeza',-12.1,.63,22.79,3.6],
  ['si-supieras',0,1,35,4],
  ['objetos',-1.72,1,35,2.56],
  ['esperanza',12.4,.85,30.6,3.25],
  ['laberinto',12.4,.67,9.6,3],
  ['vanentine-s-day',6.6,1.9,27,3.5],
  ['meliflua',-6.6,1.61,27,3.5],
  ['absurdo',-8.41,3.4,-4.6,4],
  ['el-mito-de-sisifo',8.28,3.7,-6.5,4]
].map(([id,x,y,z,r])=>({id,x,y,z,r}));

export function findLeaf(p){
  let found,nearest=Infinity;
  for(const item of objects){
    const dx=p.x-item.x,dz=p.z-item.z,d=Math.hypot(dx,dz);
    if(d>item.r||d>=nearest)continue;
    if(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw)<.81*d)continue;
    found=item;nearest=d;
  }
  return found;
}
