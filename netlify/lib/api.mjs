import {createHmac} from 'node:crypto';
import {readFileSync} from 'node:fs';

export const poems = new Map(JSON.parse(readFileSync(new URL('../../data/poemas.json',import.meta.url),'utf8')).map(poem=>[poem.id,poem]));
export function json(payload,status=200,headers={}) {
  return new Response(JSON.stringify(payload),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers}});
}
export function env(name) {
  if (!process.env[name]) throw new Error('Servicio sin configurar');
  return process.env[name];
}
export function hash(value, scope) {
  return createHmac('sha256',env('IP_SALT')).update(scope+':'+value).digest('hex');
}
export async function database(path,options={}) {
  const key=env('SUPABASE_SERVICE_ROLE_KEY');
  const response=await fetch(env('SUPABASE_URL').replace(/\/$/,'')+'/rest/v1/'+path,{
    method:options.method||'GET',
    headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',...(options.prefer?{Prefer:options.prefer}:{})},
    body:options.data===undefined?undefined:JSON.stringify(options.data)
  });
  if(!response.ok) throw new Error('Error de almacenamiento');
  const body=await response.text();
  return body?JSON.parse(body):null;
}
export function ipHash(context) { return hash(context.ip || 'unavailable','ip'); }
export function limit(context,scope,cap,window_seconds=600) {
  return database('rpc/consume_limit',{method:'POST',data:{key:scope+':'+ipHash(context),cap,window_seconds}});
}
export function safe(handler) {
  return async (request,context)=>{
    try {return await handler(request,context);}
    catch {return json({error:'Servicio temporalmente no disponible.'},503);}
  };
}
export async function input(request) {
  if(!request.headers.get('content-type')?.startsWith('application/json')) return null;
  try {
    const source=await request.text();
    if (source.length>7000) return null;
    const value=JSON.parse(source);
    return value && typeof value==='object' && !Array.isArray(value)?value:null;
  } catch {return null;}
}
export function validSubmission(data) {
  const elapsed=Date.now()-data?.opened_at;
  return data?.website==='' && Number.isFinite(elapsed) && elapsed>=1000 && elapsed<=86400000;
}
export function clean(value) {
  return typeof value==='string'?value.trim().replace(/<[^>]*>/g,'').replace(/[<>\u0000]/g,''):'';
}
