import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {BlobsServer} from '@netlify/blobs/server';
import {setEnvironmentContext} from '@netlify/blobs';
import {store} from '../netlify/lib/store.mjs';
import rate from '../netlify/functions/rate.mjs';
import report from '../netlify/functions/report.mjs';
import comment from '../netlify/functions/comment.mjs';
import alerts from '../netlify/functions/exhibitions.mjs';

const read=path=>readFileSync(path,'utf8');
test('Catálogo, versos, enlaces y calendario',()=>{
  const catalog=JSON.parse(read('data/poemas.json'));
  const manuscript=read('src/365/index.html');
  const calendar=read('dist/calendario/index.html');
  const sitemap=read('dist/sitemap.xml');
  const text=html=>html.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
  const verses=html=>text(html.split('class="reader-verses">')[1].split('</article>')[0]);
  for(const p of catalog){
    const path='/365/'+p.id.slice(6)+'/';
    const page=read('dist'+path+'index.html');
    assert.ok(sitemap.includes(path));
    assert.ok(calendar.includes('href="'+path+'"'));
    assert.ok(page.includes('datetime="'+p.fecha+'"'));
    assert.ok(page.includes('id="'+p.id+'"'));
    const original=verses(manuscript.split('id="'+p.id+'"')[1]);
    const reading=p.id==='poema-amour-fou'?page.replace(/<h2 lang="it">.*?<\/h2>|<div class="separator" aria-hidden="true">◆<\/div>/g,''):page;
    assert.ok(verses(reading).startsWith(original),p.id);
    assert.ok(existsSync('dist'+page.match(/property="og:image" content="https:\/\/diegodominguez04.com([^"]+)"/)[1]));
  }
  assert.doesNotMatch(sitemap,/\/(compra-|tienda|atlas)/);
  assert.doesNotMatch(read('dist/365/index.html'),/buy\.stripe|\/tienda\//);
});

test('Voto editable, límites, privacidad, doble confirmación y baja sin correo externo',async t=>{
  const directory=mkdtempSync(join(tmpdir(),'museo-'));
  const server=new BlobsServer({directory,token:'local'});
  const {address}=await server.start();
  t.after(async()=>{await server.stop();rmSync(directory,{recursive:true,force:true})});
  const apiURL=new URL(address).origin;
  setEnvironmentContext({apiURL,edgeURL:apiURL,uncachedEdgeURL:apiURL,siteID:'local',token:'local'});
  for(const k of ['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','IP_SALT','NOTIFY_EMAIL'])delete process.env[k];
  Object.assign(process.env,{NOTIFY_FROM:'test@example.invalid',RESEND_API_KEY:'test',CONTEXT:'production'});
  const origin='https://example.invalid';
  const messages=[];
  const fetchLocal=globalThis.fetch;
  globalThis.fetch=(url,opts)=>{
    if(String(url)==='https://api.resend.com/emails'){
      messages.push(JSON.parse(opts.body).text);
      return Promise.resolve(new Response('{}'));
    }
    if(!String(url).startsWith(apiURL))throw Error('Solo localhost');
    return fetchLocal(url,opts);
  };
  t.after(()=>{globalThis.fetch=fetchLocal});
  await store().get('check');
  const post=(fn,data)=>fn(new Request(origin+'/api',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({website:'',opened_at:Date.now()-3000,...data})}),{ip:'127.0.0.1'});
  const user={poem_id:'poema-sonrisa',anon_id:crypto.randomUUID()};
  assert.equal((await post(rate,{...user,stars:6})).status,400);
  assert.equal((await post(rate,{...user,stars:2,website:'spam'})).status,400);
  assert.equal((await post(rate,{...user,stars:3})).status,200);
  assert.equal((await post(rate,{...user,stars:5})).status,200);
  const stats=await (await report()).json();
  assert.equal(stats.total,1);assert.equal(stats.average,5);
  assert.equal((await post(comment,{...user,body:'privado'})).status,200);
  assert.equal((await store().list({prefix:'cartas/'})).blobs.length,1);
  assert.doesNotMatch(await (await report()).text(),/privado|comments|anon_hash/);
  for(let i=0;i<4;i++)assert.equal((await post(comment,{kind:'letter',body:'test'})).status,200);
  assert.equal((await post(comment,{kind:'letter',body:'test'})).status,429);
  const email='test@example.invalid';
  assert.equal((await post(alerts,{email})).status,400);
  for(let i=0;i<2;i++)assert.equal((await post(alerts,{email,consent:true})).status,200);
  assert.equal(messages.length,1);
  const path=(await store().list({prefix:'avisos/'})).blobs[0].key;
  const row=()=>store().get(path,{type:'json'});
  assert.equal((await row()).active,false);
  for(const action of ['confirm','cancel']){
    const token=messages[0].split('#'+action+'=')[1].slice(0,64);
    assert.equal((await post(alerts,{action,token})).status,200);
    assert.equal((await row()).active,action==='confirm');
    assert.equal((await post(alerts,{action,token})).status,400);
  }
});

test('Diez pinturas íntegras y ecos de absurdo',async()=>{
  const {createHash}=await import('node:crypto');
  const {obras}=JSON.parse(read('editorial/piezas/MANIFIESTO.json'));
  const front=read('dist/index.html');
  for(const {id_editorial,sha256_portada} of obras){
    const key=id_editorial.slice(6);
    const path='/365/'+key+'/';
    const master=readFileSync('editorial/piezas/'+key+'.png');
    assert.equal(createHash('sha256').update(master).digest('hex'),sha256_portada);
    for(const page of [front,read('dist/museo/index.html'),read('dist/obra/colecciones/index.html')]){
      assert.ok(page.includes('href="'+path+'"'));
      assert.ok(page.includes('/img/piezas/'+key));
    }
    assert.ok(read('dist'+path+'index.html').includes('class="painting '+key+'"'));
  }
  const page=read('dist/365/absurdo/index.html');
  const targets=[...page.matchAll(/data-target="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(targets.length,13);
  assert.equal(targets.filter(t=>t==='/365/2074/').length,2);
  for(const t of targets)assert.ok(existsSync('dist'+t+'index.html'));
  assert.match(read('dist/365/a-dios/index.html'),/El amor de Miguel Ángel fungió como Calíope,/);
});

test('Galería completa, originales y sonido bajo demanda',()=>{
  const collection=read('dist/museo/coleccion/index.html');
  const {poems}=JSON.parse(read('dist/data/lecturas.json'));
  const illustrated=poems.filter(p=>p.art);
  const chapel=read('dist/obra/colecciones/dios-ha-muerto/index.html');
  const acts=illustrated.filter(p=>p.art.collection==='004');
  assert.equal(acts.length,3);
  assert.equal((collection.match(/data-study/g)||[]).length,illustrated.length-acts.length);
  assert.equal((chapel.match(/data-study/g)||[]).length,1+acts.length);
  assert.match(collection,/href="\/obra\/colecciones\/dios-ha-muerto\/"/);
  for(const p of illustrated){
    assert.ok((acts.includes(p)?chapel:collection).includes('href="'+p.url+'"'));
    assert.ok(existsSync('dist'+p.art.cover));
    if(p.art.cover.endsWith('.webp')){
      const name=p.id.slice(6)+'.png';
      assert.ok(readFileSync('dist/img/piezas/'+name).equals(readFileSync((existsSync('editorial/piezas/'+name)?'editorial/piezas/':'src/img/piezas/')+name)));
    }
  }
  assert.ok(existsSync('dist/audio/claro-de-luna.mp3'));
  assert.doesNotMatch(collection,/<audio|preload[^>]*mp3/);
});

test('La edición de lectura conserva el número del manuscrito y distingue las obras ilustradas',()=>{
  const {poems}=JSON.parse(read('dist/data/lecturas.json'));
  const book=read('dist/365/index.html');
  poems.forEach((p,index)=>{
    const leaf='data-leaf="'+String(index+1).padStart(3,'0')+'"';
    const page=read('dist'+p.url+'index.html');
    assert.equal(page.includes(leaf),!p.art,p.id);
    assert.equal(book.includes(leaf),!p.art,p.id);
    assert.ok(page.includes('/css/poesia.css?'));
    if(p.art)assert.ok(page.includes('/js/poesia.js?'));
  });
});

test('Museo 02 · edición, cuatro escenas y ruta guardada',()=>{
  const slug='perfido-lucido-ludico';
  const front=read('dist/index.html');
  assert.match(front,/Naranja <em>mecánica/);
  assert.ok(front.includes('href="/365/'+slug+'/"'));
  const orange=read('dist/365/'+slug+'/index.html');
  assert.match(orange,/<h1[^>]*>Naranja mecánica<\/h1>/);
  assert.match(orange,/Pérfido, lúcido, lúdico,/);
  const room=read('dist/365/antesala-de-mi-muerte/index.html');
  const parts=room.split('class="reader-verses">')[1].split('</article>')[0];
  assert.deepEqual([...parts.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m=>m[1].split('<br>').length),[16,14,7,5]);
  for(let i=1;i<=4;i++){
    const file='antesala-'+i+(i===1?'.png':'.jpg');
    assert.ok(readFileSync('dist/img/piezas/'+file).equals(readFileSync('editorial/piezas/'+file)));
  }
});

test('Recorrido permanente, ediciones y lectura protegida',()=>{
 const page=read('dist/museo/coleccion/index.html');
 assert.equal(new Set([...page.matchAll(/data-work="([^"]+)"/g)].map(m=>m[1])).size,17);
 assert.equal((page.match(/data-paint="/g)||[]).length,13);
 for(const slug of ['luna','dos','absurdo'])assert.match(read('dist/ediciones/'+slug+'/index.html'),/<main .*<\/main>/s);
 for(const track of ['luna','mente','tristeza','sonrisa','novena','sala'])assert.ok(existsSync('dist/audio/'+track+'.mp3'));
 for(const path of ['365','365/antesala-de-mi-muerte'])assert.match(read('dist/'+path+'/index.html'),/ahora él ha dominado tu ser/);
 assert.equal((read('dist/conoceme/index.html').match(/google.com\/maps\/search/g)||[]).length,20);
 assert.doesNotMatch(read('src/js/punto.js'),/fetch|Storage|XMLHttpRequest|\.value/);
 assert.doesNotMatch(read('src/punto/index.html'),/name="password"/);
});

test('004, homenaje y epílogo del recorrido completo',()=>{
 const {poems,routes,texts}=JSON.parse(read('dist/data/lecturas.json'));
 const ids=routes.find(r=>r.name==='Museo · Recorrido completo').ids;
 assert.deepEqual(ids.toSorted(),poems.filter(p=>p.art).concat(texts).map(p=>p.id).sort());
 assert.equal(ids.at(-1),'poema-mi-vida');
 assert.ok(ids.includes('poema-hogar'));
 const deck=read('dist/museo/coleccion/index.html');
 assert.equal([...deck.matchAll(/data-work="([^"]+)"/g)].at(-1)[1],'mi-vida');
 const book=read('dist/365/index.html');
 const room=read('dist/obra/colecciones/dios-ha-muerto/index.html');
 for(const key of ['dios-ha-muerto-parte-1','dios-ha-muerto-parte-2','dios-ha-muerto-parte-3','amour-fou','volver-volver-volver','hogar','mi-vida']){
   const id='poema-'+key;
   assert.equal(book.split('href="#'+id+'" data-poem-link').length,2);
   const entry=poems.find(p=>p.id===id);
   const page=read('dist'+entry.url+'index.html');
   assert.doesNotMatch(page,/data:image\/.*;base64|pendiente de diseño/);
   if(entry.art.collection==='004')assert.ok(room.includes('href="'+entry.url+'"'));
   if(key==='mi-vida'){
     assert.match(page,/Contemplar la última luz/);
     assert.doesNotMatch(page,/Siguiente →/);
   }
 }
});

test('Vestíbulo y sala 004 continua',()=>{
 const home=read('dist/index.html');
 for(const key of ['amour-fou','volver-volver-volver','hogar','mi-vida'])assert.ok(home.includes('href="/365/'+key+'/"'));
 assert.match(home,/href="\/obra\/colecciones\/dios-ha-muerto\/"/);
 assert.doesNotMatch(home,/dios-ha-muerto-parte-/);
 const chapel=read('dist/obra/colecciones/dios-ha-muerto/index.html');
 for(const [i,next] of [[1,'acto-2'],[2,'acto-3'],[3,'portada']]){
   const panel=chapel.split('id="acto-'+i+'"')[1].split('</section>')[0];
   assert.ok(panel.includes('href="#'+next+'"'));
 }
 assert.match(home,/En memoria de mi abuelita/);
 assert.match(home,/Dora María/);
});

test('El libro y cada recorrido tienen vecinos propios y destinos válidos',()=>{
  const {poems,routes}=JSON.parse(read('dist/data/lecturas.json'));
  const paths=p=>JSON.parse(read('dist'+p.url+'index.html').match(/data-paths="([^"]+)"/)[1]
    .replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&'));
  assert.deepEqual(routes.map(r=>r.name),['Museo · Recorrido completo']);
  const museum='museo';
  for(const [i,p] of poems.entries()){
    const list=paths(p);
    assert.equal(list.libro.prev?.url,poems[i-1]?.url);
    assert.equal(list.libro.next?.url,poems[i+1]?.url);
    for(const path of Object.values(list)){
      for(const item of [path.prev,path.next].filter(Boolean)){
        const url=new URL(item.url,'https://diegodominguez04.com');
        const file='dist'+url.pathname+'index.html';
        assert.ok(existsSync(file),file);
        if(url.hash)assert.ok(read(file).includes('id="'+url.hash.slice(1)+'"'));
        if(item.cover)assert.ok(existsSync('dist'+item.cover),item.cover);
      }
    }
    if(p.art){
      assert.ok(list[museum]);
      assert.equal(list[museum].next===null,p.id==='poema-mi-vida');
      if(!p.art.collection)assert.equal(list.permanente.next===null,p.id==='poema-mi-vida');
    }
  }
  const route=read('dist/museo/recorrido/index.html').split('id="museo"')[1];
  assert.match(route,/Dios ha muerto · I – III/);
  assert.doesNotMatch(route,/dios-ha-muerto-parte-/);
  const end=read('dist/365/mi-vida/index.html');
  assert.match(end,/class="corridor"[\s\S]*id="epitafio"[\s\S]*class="last-light"[\s\S]*class="sunset"/);
  assert.doesNotMatch(end,/src="\/js\/feedback\.js/);
  assert.match(read('dist/ediciones/naranja/index.html'),/Naranja <em>mecánica/);
});

test('Los poemas de museo no entran en el libro y conservan sus versos',()=>{
  const {poems,texts,routes}=JSON.parse(read('dist/data/lecturas.json'));
  const originals=JSON.parse(read('editorial/poemas-museo.json'));
  const book=read('dist/365/index.html');
  const deck=read('dist/museo/coleccion/index.html');
  assert.deepEqual(texts.map(p=>p.titulo),['sin sentido','ego','22']);
  assert.deepEqual(routes[0].ids.slice(-5),['poema-hogar',...texts.map(p=>p.id),'poema-mi-vida']);
  for(const [i,p] of texts.entries()){
    assert.ok(!poems.some(w=>w.id===p.id));
    assert.ok(!book.includes('id="'+p.id+'"'));
    const html=read('dist'+p.url+'index.html');
    const article=html.split('<article class="museum-poem"')[1].split('</article>')[0];
    assert.doesNotMatch(article,/<img|<time/);
    assert.deepEqual(article.split('class="reader-column">')[1].split('</div>')[0].split('<br>\n'),originals[i].lines);
    assert.doesNotMatch(deck.split('data-work="'+p.id.slice(6)+'"')[1].split('</figure>')[0],/<img|data-study/);
    assert.ok(html.includes('ruta=museo')&&html.includes('ruta=permanente'));
  }
  assert.ok(!existsSync('dist/recorridos/index.html'));
  assert.ok(existsSync('dist/cuaderno/index.html'));
  assert.doesNotMatch(read('src/_partials/header.html'),/cuaderno|recorridos/);
  assert.doesNotMatch(read('dist/sitemap.xml'),/\/recorridos\//);
});
