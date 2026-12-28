import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('La ventana de Dora María enlaza con Hogar y el epílogo',()=>{
 for(const path of ['/','/museo/','/365/hogar/']){
  const page=readFileSync('dist'+path+'index.html','utf8');
  const panel=page.split('<dialog class="remembrance"')[1].split('</dialog>')[0];
  assert.ok(panel.includes('En memoria de mi abuelita<br><em>Dora María</em>'));
  assert.ok(panel.includes('data-patio="/img/dora-maria.webp"'));
  assert.ok(panel.includes(path==='/365/hogar/'?'/365/mi-vida/':'/365/hogar/'));
 }
});
