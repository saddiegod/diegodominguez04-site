import {seats as garden} from './terreno.mjs';

// The bench tops are the only elevated walking surfaces. The jambs, railings,
// columns and display cases retain their collision volumes even in mid-air.
export function benches(rooms){
  return [
    ...garden.map(s=>({...s,w:3.22,d:.65,h:.55,yaw:Math.PI})),
    ...rooms.flatMap(r=>r.seats.map(s=>{
      const art=r.works.filter(w=>w.side===Math.sign(s.x)||r.i===4)
        .sort((a,b)=>Math.abs(a.z-s.z)-Math.abs(b.z-s.z))[0];
      const yaw=art?Math.atan2(s.x-art.side*(r.half-.26),s.z-art.z):0;
      return {...s,w:.63,d:2.55,h:.535,yaw};
    })),
    ...rooms.flatMap(r=>r.annexes.flatMap(a=>a.seats||[])),
    {x:-1.9,z:rooms.at(-1).start-23.6,w:2.57,d:.64,h:.601,yaw:-.34,final:true}
  ];
}
function edge(s,x,z){
  return Math.max(Math.abs(s.x-x)-s.w/2,Math.abs(s.z-z)-s.d/2);
}
export function support(list,x,z){
  return list.find(s=>edge(s,x,z)<=.341)?.h||0;
}
export function nearestSeat(list,p){
  let chosen,d=1.54;
  if(!p.grounded||p.twilight)return;
  for(const s of list){
    const dist=edge(s,p.x,p.z);
    if(dist<(s.final?2.8:d)){chosen=s;d=dist}
  }
  return chosen;
}
