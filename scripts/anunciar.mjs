// Solo desde una máquina editorial. Nunca se invoca durante la compilación.
import {getStore} from '@netlify/blobs';
import {readFileSync} from 'node:fs';
import {mail} from '../netlify/lib/mail.mjs';
const [slug,consent]=process.argv.slice(2);
const c=JSON.parse(readFileSync('editorial/colecciones.json')).find(c=>c.slug===slug);
if(!c || consent!=='--enviar' || process.env.CI) throw Error('Indica la exposición y autoriza el envío explícitamente fuera de CI.');
const db=getStore({name:'lectura',siteID:process.env.NETLIFY_SITE_ID,token:process.env.NETLIFY_AUTH_TOKEN,consistency:'strong'});
for await(const {blobs} of db.list({prefix:'avisos/',paginate:true})){
  for(const {key} of blobs){
    const receipt='anuncios/'+slug+'/'+key.split('/')[1];
    if(await db.get(receipt))continue;
    const row=await db.get(key,{type:'json'});
    if(!row?.active)continue;
    await mail(row.email,'Exposición '+c.numero+' · '+c.titulo,`${c.titulo}\nhttps://diegodominguez04.com/obra/colecciones/${slug}/\n\nCancelar avisos\nhttps://diegodominguez04.com/correspondencia/#cancel=${row.cancel}`,receipt);
    await db.set(receipt,new Date().toISOString());
    await new Promise(resolve=>setTimeout(resolve,650));
  }
}
