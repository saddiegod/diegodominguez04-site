import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('La ventana de Dora María enlaza con Hogar y el epílogo',()=>{
 for(const path of ['/','/obra/colecciones/','/365/hogar/']){
  const page=readFileSync('dist'+path+'index.html','utf8');
  const panel=page.split('<dialog class="remembrance"')[1].split('</dialog>')[0];
  assert.ok(panel.includes('En memoria de mi abuelita<br><em>Dora María</em>'));
  assert.ok(panel.includes('data-patio="/img/dora-maria.webp"'));
  assert.ok(panel.includes(path==='/365/hogar/'?'/365/mi-vida/':'/365/hogar/'));
 }
});

test('El colofón conserva el patio a petición y la salida en silencio',()=>{
 for(const route of ['365','archivo']){
   const page=readFileSync('dist/'+route+'/index.html','utf8');
   const panel=page.split('<dialog class="remembrance"')[1].split('</dialog>')[0];
   assert.match(panel,/data-patio="\/img\/dora-maria.webp"/);
   assert.doesNotMatch(panel,/ src=/);
   assert.ok(panel.includes('En memoria de mi abuelita<br><em>Dora María</em>'));
   assert.ok(panel.includes('href="/365/hogar/"'));
 }
 assert.ok(!readFileSync('dist/365/mi-vida/index.html','utf8').includes('class="remembrance"'));
});
