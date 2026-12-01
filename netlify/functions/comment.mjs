import {clean,database,env,input,ipHash,json,limit,poems,safe,validSubmission} from '../lib/api.mjs';
export const config={path:'/api/comment',method:'POST'};
export default safe(async (request,context)=>{
  const origin=request.headers.get('origin');
  if(origin && origin!==new URL(request.url).origin)return json({error:'Solicitud inválida.'},403);
  const data=await input(request);
  if(!validSubmission(data) || !poems.has(data.poem_id)) return json({error:'Revisa el comentario.'},400);
  const body=clean(data.body), name=clean(data.name), contact=clean(data.contact);
  if(!body || body.length>1000 || name.length>100 || contact.length>200) return json({error:'Revisa los límites del comentario.'},400);
  if(!(await limit(context,'comment',5))) return json({error:'Intenta más tarde.'},429);
  const apiKey=env('RESEND_API_KEY'), email=env('NOTIFY_EMAIL'), from=env('NOTIFY_FROM');
  const [saved]=await database('comments?select=id',{method:'POST',prefer:'return=representation',data:{poem_id:data.poem_id,body,name:name||null,contact:contact||null,ip_hash:ipHash(context)}});
  try {
    const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json','Idempotency-Key':'comment/'+saved.id},body:JSON.stringify({from,to:[email],subject:'Comentario en '+poems.get(data.poem_id).titulo,text:[body,name,contact].filter(Boolean).join('\n\n')})});
    return json({ok:true,notificationSent:result.ok});
  } catch {return json({ok:true,notificationSent:false});}
});
