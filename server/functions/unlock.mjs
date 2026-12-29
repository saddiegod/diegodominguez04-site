import {allow as limit} from '../lib/store.mjs';
import {input,json,safe} from '../lib/api.mjs';
import {cookie,lifetime,passwordMatches,token} from '../lib/session.mjs';
export const config={path:'/api/unlock',method:'POST'};
export default safe(async (request,context)=>{
  const origin=request.headers.get('origin');
  if(origin && origin!==new URL(request.url).origin)return json({error:'Solicitud inválida.'},403);
  const data=await input(request);
  if(typeof data?.password!=='string' || data.password.length>512)return json({error:'Solicitud inválida.'},400);
  if(!(await limit(context,'unlock',5)))return json({error:'Intenta en diez minutos.'},429);
  if(!passwordMatches(data.password))return json({error:'Contraseña incorrecta.'},401);
  return json({ok:true},200,{'Set-Cookie':cookie+'='+token()+'; Max-Age='+lifetime+'; Path=/; HttpOnly; Secure; SameSite=Strict','X-Robots-Tag':'noindex, nofollow'});
});
