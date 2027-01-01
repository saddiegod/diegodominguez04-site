import {leaves} from './huellas.mjs';
const ids=new Set(leaves.map(([id])=>id));
export const total=ids.size;
export function discoveries(store){
  const key='museo:hallazgos:v1',found=new Set();
  function refresh(){
    try{
      for(const id of JSON.parse(store.getItem(key)||'[]'))if(ids.has(id))found.add(id);
    }catch{}
  }
  refresh();
  // Prior visitors retain the unlocked night garden.
  const legacy=leaves.slice(0,23).every(([id])=>found.has(id));
  return {found,legacy,refresh,get complete(){return found.size===total},add(id){
    refresh();
    if(!ids.has(id)||found.has(id))return false;
    found.add(id);
    try{store.setItem(key,JSON.stringify([...found]))}catch{}
    return true;
  }};
}
export function condition(id,found){
  if(found.has(id))return 'read';
  if(id==='pretemazcal'||id==='el-mito-de-sisifo'||id==='viaje-al-centro')return 'jump';
  if(id==='dia-de-pago'&&!found.has('introduccion-al-poker'))return 'cards';
  return 'read';
}
