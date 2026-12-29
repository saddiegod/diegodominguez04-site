import {randomUUID} from 'node:crypto';
import {clean,database,input,ipHash,json,poems,safe,validSubmission} from '../lib/api.mjs';
import {allow,sql,store,live} from '../lib/store.mjs';
import {configured,mail} from '../lib/mail.mjs';
export const config={path:'/api/comment',method:'POST'};
export default safe(async (request,context)=>{
  if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'Solicitud inválida.'},403);
  const data=await input(request);
  const letter=data?.kind==='letter';
  if(!validSubmission(data)||(!letter&&!poems.has(data.poem_id)))return json({error:'Revisa el comentario.'},400);
  const body=clean(data.body),name=clean(data.name),contact=clean(data.contact);
  if(!body||body.length>1000||name.length>100||contact.length>200)return json({error:'Revisa la extensión.'},400);
  if(!(await allow(context,'comment',5)))return json({error:'Intenta más tarde.'},429);
  const id=randomUUID();
  const row={poem_id:letter?'correspondencia':data.poem_id,body,name:name||null,contact:contact||null,is_public:false};
  if(sql())await database('comments',{method:'POST',data:{...row,ip_hash:ipHash(context)}});
  else await store().setJSON('cartas/'+id,{...row,created_at:new Date().toISOString()},{onlyIfNew:true});
  let notificationSent=false;
  if(live()&&configured()&&process.env.NOTIFY_EMAIL){
    try {
      await mail(process.env.NOTIFY_EMAIL,letter?'Correspondencia':'Comentario en '+poems.get(row.poem_id).titulo,[body,name,contact].filter(Boolean).join('\n\n'),'comment/'+id);
      notificationSent=true;
    } catch { /* La carta queda en el buzón privado. */ }
  }
  return json({ok:true,notificationSent});
});
