import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {onRequest} from '../functions/api/[[path]].js';
import {localDB} from './local-d1.mjs';

test('Pages limita las funciones a la API y conserva el dominio canónico',()=>{
  const read=name=>readFileSync('dist/'+name,'utf8');
  assert.deepEqual(JSON.parse(read('_routes.json')).include,['/api/*']);
  assert.match(read('_headers'),/Content-Security-Policy/);
  const urls=Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g),m=>new URL(m[1]));
  assert.ok(urls.length>0);
  for(const url of urls)assert.equal(url.origin,'https://diegodominguez2004.com');
});

test('La API protege el punto y mantiene las escrituras fuera de GET',async t=>{
  const DB=localDB();
  t.after(()=>DB.close());
  const get=path=>onRequest({request:new Request('https://example.invalid/api/'+path),env:{DB}});
  assert.equal((await get('punto')).status,401);
  assert.equal((await get('rate')).status,405);
  assert.equal((await get('comment')).status,405);
  assert.equal((await get('desconocido')).status,404);
  assert.equal((await get('report')).headers.get('Cache-Control'),'no-store');
});