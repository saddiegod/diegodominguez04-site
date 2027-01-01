// Consecutive lines in the manuscript. The build takes the words directly
// from the corresponding poem, keeping the gallery and book in sync.
export const leaves=[
  ['amarillo',4,4],['piano',4,4],['tristeza',4,2],['si-supieras',0,4],
  ['objetos',4,5],['esperanza',9,3],['laberinto',6,3],['valentine',4,4],
  ['meliflua',8,3],['absurdo',33,4],['el-mito-de-sisifo',43,3],
  ['hogar',11,3],['antesala-de-mi-muerte',0,4],['tenampa',0,4],
  ['introduccion-al-poker',0,4],['funcion-de-circo',0,4],['gato-egipcio',15,4],
  ['tutankamon',8,2],['pretemazcal',3,4],['temazcal',2,4],['mirarte',4,4],
  ['mascaras-de-vitalidad',4,2],['dia-de-pago',0,4],
  ['mama',15,4],['familia',0,3],['sabios',0,4],['javier',0,4],['2074',7,3],
  ['sabina',7,2],['cancionero',4,4],['tahur',0,4],['meliflua-melopea-musitando',16,4],['fondo',4,3],
  ['extra-extra',13,5],['artimanas-liricales',0,4],['loco-enjaulado',0,3],['tragicomedia-griega',5,5],
  ['eternas-bellas-artes',3,4],['purgar',0,3],['esencias',0,5],['andromeda',0,3],
  ['mi-huella',0,3],['viaje-al-centro',0,3],['zona-de-paz',3,3],['altar-al-amar',0,3]
];

// Two flower beds share a folio. The same applies to the piano and the chessboard.
export const objects=[
  ['amarillo',-6.5,1.17,15,3.4],['amarillo',6.5,1.17,15,3.4],
  ['piano',13,1.23,20,3.75],
  ['tristeza',-12.1,.63,22.79,3.6],
  ['si-supieras',0,1,35,4],
  ['objetos',-1.72,1,35,2.56],
  ['esperanza',12.4,.85,30.6,3.25],
  ['laberinto',12.4,.67,9.6,3],
  ['valentine',6.6,1.9,27,3.5],
  ['meliflua',-6.6,1.61,27,3.5],
  ['absurdo',-8.41,3.4,-4.6,4],
  ['el-mito-de-sisifo',8.28,3.7,-6.5,4]
].map(([id,x,y,z,r])=>({id,x,y,z,r}));

export function findLeaf(p,list=objects){
  let found,nearest=Infinity;
  for(const item of list){
    const dx=p.x-item.x,dz=p.z-item.z,d=Math.hypot(dx,dz);
    if(item.id==='pretemazcal'){
      if(d<1.39)return item;
      continue;
    }
    if(d>item.r||d>=nearest)continue;
    if(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw)<.81*d)continue;
    found=item;nearest=d;
  }
  return found;
}
