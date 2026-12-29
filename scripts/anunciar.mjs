// Solo desde una máquina editorial. Nunca se invoca durante la compilación.
import {readFileSync} from 'node:fs';
import {mail} from '../server/lib/mail.mjs';
const [slug,consent]=process.argv.slice(2);
const c=JSON.parse(readFileSync('editorial/colecciones.json')).find(c=>c.slug===slug);
if(!c || consent!=='--enviar' || process.env.CI) throw Error('Indica la exposición y autoriza el envío explícitamente fuera de CI.');
const {CLOUDFLARE_ACCOUNT_ID:account,D1_DATABASE_ID:id,CLOUDFLARE_API_TOKEN:token}=process.env;
if(!account||!id||!token)throw Error('Falta acceso a D1');
async function query(sql,...params){
  const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/d1/database/'+id+'/query',{
    method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({sql,params})
  });
  const result=await response.json();
  if(!response.ok||!result.success||!result.result[0].success)throw Error('Error D1');
  return result.result[0].results;
}
let cursor='';
while(true){
  const rows=await query("SELECT key FROM lectura WHERE key LIKE 'avisos/%' AND key>? ORDER BY key LIMIT 100",cursor);
  if(!rows.length)break;
  for(const {key} of rows){
    cursor=key;
    const receipt='anuncios/'+slug+'/'+key.split('/')[1];
    if((await query('SELECT key FROM lectura WHERE key=?',receipt)).length)continue;
    const row=JSON.parse((await query('SELECT value FROM lectura WHERE key=?',key))[0]?.value??'null');
    if(!row?.active)continue;
    await mail(row.email,'Exposición '+c.numero+' · '+c.titulo,`${c.titulo}\nhttps://diegodominguez2004.com/obra/colecciones/${slug}/\n\nCancelar avisos\nhttps://diegodominguez2004.com/correspondencia/#cancel=${row.cancel}`,receipt);
    await query('INSERT INTO lectura VALUES(?,?,?)',receipt,new Date().toISOString(),crypto.randomUUID());
    await new Promise(resolve=>setTimeout(resolve,650));
  }
}
