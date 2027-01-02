// The floor plan uses the same door positions as the walk. Compress gallery
// lengths, leaving extra space for the garden and for the rotunda.
export function floorplan(dialog,rooms,p,store){
  const plan=document.createElement('div');
  plan.className='map-paper';
  dialog.querySelector('h2').after(plan);
  const seen=new Set();
  try{for(const key of JSON.parse(store.getItem('museo:mapa')||'[]'))seen.add(key)}catch{}
  const labels=['Colección','Luna','Filosofando',':) y :(','Vitrales','Mi vida'];
  function y(z){
    if(z>=0)return 310+z*2.4;
    if(z>=rooms[0].start)return 310+z*3.6;
    const r=rooms.find(q=>z>=q.end)||rooms.at(-1);
    return 264-r.i*39-39*(r.start-z)/(r.start-r.end);
  }
  function reveal(a){
    if(!a||seen.has(a.key))return;
    seen.add(a.key);
    try{store.setItem('museo:mapa',JSON.stringify([...seen]))}catch{}
  }
  function draw(name){
    const scale=p.z>=0?3.9:4;
    const point=[120+p.x*scale,y(p.z)];
    for(const room of rooms)for(const wing of room.annexes){
      if(seen.has(wing.key)&&p.x*wing.side>wing.wall&&p.z<room.start&&p.z>=room.end){
        point[0]=120+wing.side*(4*wing.wall+11);
        point[1]=237-room.i*39;
      }
    }
    let svg='<path d="M120 23V396" stroke="#bc9758" stroke-dasharray="3 3"/>';
    for(const r of rooms){
      const top=225-r.i*39,w=r.half*4;
      const here=p.z<r.start&&p.z>=r.end;
      svg+=`<rect x="${120-w}" y="${top}" width="${2*w}" height="39" fill="${here?'#b3c8aa':'#eee1bd'}" stroke-width="2"/>
      <path d="M114 ${top+39}h12" stroke="#eedaa7" stroke-width="4"/>
      <text x="153" y="${top+34}">${labels[r.i]}</text>`;
      for(let i=0;i<3;i++)for(const s of [-1,1])svg+=`<path d="M${120+s*(w-4)} ${top+6+i*11}v6" stroke="#bb9250" stroke-width="2"/>`;
      for(const a of r.annexes){
        if(!seen.has(a.key))continue;
        const x=120+a.side*w,mid=top+12;
        svg+=`<rect x="${a.side>0?x:x-84}" y="${mid-10}" width="84" height="20" fill="#cad1b1"/><text x="${x+a.side*51}" y="${mid+4}" text-anchor="middle">${{hogar:'Hogar',circo:'Circo',tenampa:'Tenampa',temazcal:'Temazcal'}[a.key]}</text>`;
      }
    }
    svg+='<circle cx="120" cy="287" r="23" fill="#e0c792"/><circle cx="120" cy="287" r="16" fill="#f9f1da"/><path d="M108 287h24m-12-12v24M112 279l16 16m0-16-16 16" stroke="#bb9250"/><text x="150" y="291">Rotonda</text>';
    svg+='<rect x="38" y="327" width="164" height="67" fill="#d7dbb6"/><path d="M120 310V394M38 358H202" stroke="#fff4d2" stroke-width="13"/>';
    for(const x of [49,92,148,191])for(const yy of [332,375])svg+=`<rect x="${x-4}" y="${yy}" width="8" height="14" rx="3" fill="#8b9f69"/>`;
    svg+='<circle cx="69" cy="358" r="14" fill="#8fb5b9"/><circle cx="69" cy="358" r="6" fill="#e7f3ee"/><path fill="#be9357" d="M171 343l14 9v13l-14 9-14-9v-13z"/><text x="120" y="409" text-anchor="middle">El mirador</text>';
    plan.innerHTML=`<svg viewBox="0 0 240 420" role="img" aria-label="Plano del museo"><g stroke="#395447" fill="#385143">${svg}
    <g transform="translate(39 56)"><circle r="17" fill="none" stroke="#b89659"/><path d="M0-21L5 0 0 21-5 0Z"/><path d="M-19 0L0-3 19 0 0 3Z" fill="#ba954e"/><text y="-26" text-anchor="middle">N</text></g>
    <g transform="translate(${point.join(' ')}) rotate(${-p.yaw*180/Math.PI})"><circle r="10" stroke="white" stroke-width="2" fill="#ae4025"/><path d="M0-7L5 5 0 3-5 5Z" fill="white" stroke="none"/></g></g></svg><p></p>`;
    plan.querySelector('p').textContent='● Aquí estás · '+name;
  }
  return {draw,reveal};
}
