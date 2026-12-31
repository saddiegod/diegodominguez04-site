// Positive x is the right hand wall when approaching from the rotunda.
// Exhibits use chamber-local coordinates: -z points through the arch.
export const wings=[
  {key:'hogar',title:'La ventana de Hogar',room:0,side:-1,score:'sala',items:['hogar','antesala-de-mi-muerte','mirarte']},
  {key:'tenampa',title:'El Tenampa',room:0,side:1,score:'sonrisa',items:['tenampa','introduccion-al-poker','piano']},
  {key:'circo',title:'La pista del circo',room:2,side:-1,score:'novena',items:['mascaras-de-vitalidad','funcion-de-circo','dia-de-pago']},
  {key:'temazcal',title:'La casa del vapor',room:2,side:1,score:'mente',items:['gato-egipcio','temazcal','tutankamon']}
];

export function annexes(r){
  return wings.filter(a=>a.room===r.i).map(a=>{
    const mid=r.start-1.5-r.bay*(r.cross+.5),s=a.side;
    const points=a.items.map((id,k)=>({id,x:s*(r.half+6),y:2.59,z:mid+s*(k-1)*3,r:4.85}));
    if(a.key==='temazcal')points.push({id:'pretemazcal',x:s*(r.half+1.37),y:1.25,z:mid,r:2.65});
    return {...a,mid,wall:r.half,points};
  });
}

export function inWing(a,p){
  return a.side*p.x>a.wall+.1&&Math.abs(p.z-a.mid)<4.8;
}
export function sideSpace(r,x,z){
  const d=Math.abs(x)-r.half;
  if(d<=-1.01)return;
  const a=r.annexes.find(a=>a.side*x>0);
  if(!a)return false;
  const u=Math.abs(z-a.mid);
  if(d<.68)return u<1.24;
  // A low rail protects the three objects. Keep an uninterrupted viewing aisle.
  return u<4.06&&d<4.25;
}
