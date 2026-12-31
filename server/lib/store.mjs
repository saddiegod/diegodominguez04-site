import {store} from './d1.mjs';
export {store};
import {createHmac,randomBytes} from 'node:crypto';
import {database,limit} from './api.mjs';

// Never switch an existing database to a second store on transient errors.
export const live=()=>process.env.CONTEXT==='production';
export const sql=()=>live() && Boolean(process.env.SUPABASE_URL || process.env.SUPABASE_SERVICE_ROLE_KEY);
export async function update(db,key,change){
  for(let n=0;n<6;n++){
    const current=await db.getWithMetadata(key,{type:'json'});
    const value=change(current?.data);
    if(value===null)return false;
    const saved=await db.setJSON(key,value,current?{onlyIfMatch:current.etag}:{onlyIfNew:true});
    if(saved.modified)return true;
  }
  throw Error('Reintentar');
}
async function secret(){
  if(process.env.IP_SALT)return process.env.IP_SALT;
  const db=store();
  let salt=await db.get('salt');
  if(!salt){
    await db.set('salt',randomBytes(32).toString('hex'),{onlyIfNew:true});
    salt=await db.get('salt');
  }
  if(!salt)throw Error();
  return salt;
}
export async function digest(type,value){
  return createHmac('sha256',await secret()).update(type+':'+value).digest('hex');
}
export async function allow(context,scope,cap,seconds=600){
  if(sql())return limit(context,scope,cap,seconds);
  const ip=await digest('ip',context.ip||'unknown');
  return update(store(),'limits/'+ip,old=>{
    const now=Date.now();
    const active=Object.fromEntries(Object.entries(old||{}).filter(([,item])=>item.end>now));
    const counter=active[scope]??={hits:0,end:now+seconds*1000};
    return ++counter.hits>cap?null:active;
  });
}
export async function vote(id,anon,stars){
  const key=await digest('anon',anon);
  if(sql())return database('ratings?on_conflict=poem_id,anon_hash',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',data:{poem_id:id,stars,anon_hash:key}});
  return update(store(),'ratings',old=>{
    const votes=old||{};
    (votes[id]??={})[key]=stars;
    return votes;
  });
}
export async function report(){
  if(sql()){
    const {total,average,poems,distribution}=await database('rpc/read_report',{method:'POST',data:{}});
    return {total,average,poems,distribution};
  }
  const votes=await store().get('ratings',{type:'json'})||{};
  // Read legacy folio 045 ratings without writing to the store or counting a reader twice.
  for(const id of Object.keys(votes)){
    if(!/^poema-va[ln]entine-s-day$/.test(id))continue;
    votes['poema-valentine']={...votes[id],...votes['poema-valentine']};
    delete votes[id];
  }
  const distribution={};
  let sum=0,total=0;
  const poems=Object.entries(votes).map(([poem_id,ratings])=>{
    const stars=Object.values(ratings);
    const points=stars.reduce((a,b)=>a+b,0);
    for(const star of stars)distribution[star]=(distribution[star]||0)+1;
    total+=stars.length;
    sum+=points;
    return {poem_id,count:stars.length,avg:points/stars.length};
  });
  return {total,average:total?sum/total:null,poems,distribution};
}
