// The last corridor keeps the same nocturne as the entrance.
export function score(room,z){
  if(!room)return 'umbral';
  if(room.i===3){
    const turn=room.works.find(w=>w.page.includes('/tristeza/'));
    return z<=(turn?.z??(room.start+room.end)/2)+room.bay/2?'tristeza':'sonrisa';
  }
  return ['sala','luna','mente',null,'claro-de-luna','umbral'][room.i]??'umbral';
}
