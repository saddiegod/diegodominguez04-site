import {seats as garden,grounds} from './terreno.mjs';
import {gallerySpace} from './plano.mjs';
import {createDoor,lobby,rotundaSeats} from './recorrido.mjs';

// The bench tops are the only elevated walking surfaces. The jambs, railings,
// columns and display cases retain their collision volumes even in mid-air.
export function benches(rooms){
  const entry=createDoor(0);
  const list=[
    ...garden.map(s=>({...s,w:3.22,d:.65,h:.55,yaw:Math.PI})),
    ...rotundaSeats.map(s=>({...s,clear:(x,z,h)=>lobby(x,z,entry,h)})),
    ...rooms.flatMap(r=>r.seats.map(s=>{
      const art=r.works.filter(w=>w.side===Math.sign(s.x)||r.i===4)
        .sort((a,b)=>Math.abs(a.z-s.z)-Math.abs(b.z-s.z))[0];
      const yaw=art?Math.atan2(s.x-art.side*(r.half-.26),s.z-art.z):0;
      return {...s,w:.63,d:2.55,h:.535,yaw};
    })),
    ...rooms.flatMap(r=>r.annexes.flatMap(a=>a.seats||[])),
    {x:-1.9,z:rooms.at(-1).start-23.6,w:2.57,d:.64,h:.601,yaw:-.34,final:true}
  ];
  // Match each existing horizontal collider exactly, including the clearance
  // for the visitor. A smaller landing zone would trap feet at the edges.
  for(const s of list){
    if(s.clear)continue;
    if(s.final){s.rx=1.57;s.rz=.7}
    else if(s.z>0){s.rx=1.94;s.rz=.72}
    else if(s.annex){s.rx=s.w/2+.32;s.rz=s.d/2+.32}
    else {s.rx=.65;s.rz=1.6}
    if(!s.final)s.clear=s.z>0?grounds:(x,z,h)=>gallerySpace(rooms,x,z,h);
  }
  return list;
}
function edge(s,x,z){
  return Math.max(Math.abs(s.x-x)-s.w/2,Math.abs(s.z-z)-s.d/2);
}
export function support(list,x,z){
  for(const s of list){
    if(Math.abs(s.x-x)<s.rx&&Math.abs(s.z-z)<s.rz)return s.h;
  }
  return 0;
}
// Check the short descent to the bench, including walls in the steam room.
function reachable(s,p){
  if(!s.clear)return true;
  const dx=s.x-p.x,dz=s.z-p.z;
  const count=Math.ceil(Math.hypot(dx,dz)/.12);
  for(let i=1;i<=count;i++){
    if(!s.clear(p.x+dx*i/count,p.z+dz*i/count,s.h))return false;
  }
  return true;
}
export function nearestSeat(list,p){
  let chosen,d=1.54;
  if(!p.grounded||p.twilight)return;
  for(const s of list){
    const dist=edge(s,p.x,p.z);
    if(dist<(s.final?2.8:d)&&reachable(s,p)){chosen=s;d=dist}
  }
  return chosen;
}
