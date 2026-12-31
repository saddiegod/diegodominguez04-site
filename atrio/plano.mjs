import {annexes,sideSpace} from './anexos.mjs';
import {createDoor} from './recorrido.mjs';

export const floor=1.23;
export const firstGate=-12.88;
export function layout(catalogue){
  const rooms=catalogue.map(r=>({...r,works:r.works.filter(w=>w.key!=='mi-vida')}));
  const closing=catalogue[0].works.find(w=>w.key==='mi-vida');
  rooms.push({name:'Mi vida',url:catalogue[0].url,works:[closing]});
  let start=firstGate;
  return rooms.map((r,i)=>{
    const bay=[5,6,5.5,4.55,6,8][i];
    const half=[5.3,5.8,5,4.28,5.45,4][i];
    const cross=i===0?3:i===2?2:null;
    const count=i===4?3:Math.ceil(r.works.length/2)+Number(cross!==null);
    const bayOf=j=>j+(cross!==null&&j>=cross?1:0);
    const length=count*bay+3;
    const end=start-length;
    const room={...r,i,start,end,bay,count,length,cross,half,gate:createDoor(start)};
    room.annexes=annexes(room);
    room.seats=[];
    if(i===0||i===3||i===4){
      for(let j=1;j<count;j+=3)room.seats.push({
        x:(i===4?1:j%2?1:-1)*1.94,z:start-1.5-j*bay
      });
    }
    room.works=r.works.map((w,j)=>({
      ...w,side:i===5?0:i===4?-1:j%2?1:-1,
      z:i===5?end+.28:start-1.5-((i===4?j:bayOf(Math.floor(j/2)))+.5)*bay
    }));
    start=end;
    return room;
  });
}
export function gallerySpace(rooms,x,z,height=0){
  if(z>firstGate+1.2)return undefined;
  const u=Math.abs(x);
  for(const room of rooms){
    const {start,end,gate,half}=room;
    if(Math.abs(z-start)<1.2)
      return u<1.28&&(Math.abs(z-start)>.54||gate.progress>.91);
    if(z<=start&&z>=end+1.2){
      return sideSpace(room,x,z,height)??(height>=.535||!room.seats.some(s=>Math.abs(x-s.x)<.65&&Math.abs(z-s.z)<1.6));
    }
  }
  return false;
}

// An open threshold exposes its entire gallery *before* the camera crosses it.
// Each room needs both end walls, irrespective of the length of its neighbour.
export function sightlines(rooms,z){
  for(const r of rooms){
    const visible=(z<r.start+7||r.gate.progress>0)&&(z>r.end-7||rooms[r.i+1]?.gate.progress>0);
    r.visible=visible;
    r.preload=visible||z<r.start+19&&z>r.end-19;
    r.entry.visible=visible||(r.i===0?z>r.start:rooms[r.i-1].visible);
  }
}
