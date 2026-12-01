import {database,hash,input,json,limit,poems,safe,validSubmission} from '../lib/api.mjs';
export const config={path:'/api/rate',method:'POST'};
export default safe(async (request,context)=>{
  const data=await input(request);
  if (!validSubmission(data) || !poems.has(data.poem_id) || !Number.isInteger(data.stars) || data.stars<1 || data.stars>5 || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(data.anon_id)) return json({error:'Revisa la calificación.'},400);
  if (!(await limit(context,'rate',30))) return json({error:'Intenta más tarde.'},429);
  await database('ratings?on_conflict=poem_id,anon_hash',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',data:{poem_id:data.poem_id,stars:data.stars,anon_hash:hash(data.anon_id.toLowerCase(),'anon')}});
  return json({ok:true});
});
