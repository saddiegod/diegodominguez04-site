// Store places, never a score. A shortcut may start a walk but cannot finish it.
export function memory(rooms,store){
  const key='museo:pasillos';
  const route=rooms.slice(0,-1);
  const stamps=new Map(route.map(r=>[r,r.works.map(w=>w.key).join('/')]));
  const stamp=r=>stamps.get(r);
  let visits=new Set(),entered,recorded=false;
  try{visits=new Set(JSON.parse(store.getItem(key)||'[]'))}catch{}
  // localStorage is synchronous in WebKit. Only revisit the completion flag
  // on a storage event, not on every frame of the walk.
  function refresh(){
    try{recorded=recorded||store.getItem('museo:lectura-completa')==='1'}catch{}
  }
  refresh();
  function update(z){
    const r=route.find(r=>z<=r.start&&z>r.end);
    if(entered!==r)entered=null;
    if(!r)return;
    if(z>=r.start-2.6)entered=r;
    if(entered&&z<r.end+4.4&&!visits.has(stamp(r))){
      visits.add(stamp(r));
      try{store.setItem(key,JSON.stringify([...visits]))}catch{}
    }
  }
  function complete(){
    if(recorded)return true;
    if(route.every(r=>visits.has(stamp(r)))){
      if(!recorded)try{store?.setItem('museo:lectura-completa','1')}catch{}
      recorded=true;return true;
    }
    return false;
  }
  return {update,complete,refresh};
}

export function finalSpace(x,d,open,height=0){
  const u=Math.abs(x);
  if(d<1.2)return undefined;
  if(d>29.65)return false;
  if(d>28.35)return open&&u<1.22;
  if(Math.abs(d-17)<.73)return u<1.21;
  if(d<17)return u<3.1;
  return u<3.53&&(height>=.601||!(Math.abs(x+1.9)<1.57&&Math.abs(d-23.6)<.7));
}
