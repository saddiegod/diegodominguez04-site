import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {layout} from '../atrio/plano.mjs';
import {score} from '../atrio/sonido.mjs';
const page=readFileSync('dist/museo/sala/index.html','utf8');
const rooms=layout(JSON.parse(page.match(/data-gallery="([^"]+)"/)[1].replaceAll('&quot;','"')));

test('La entrada y la despedida comparten el nocturno y cada sala conserva su música',()=>{
  assert.equal(score(null,23),'umbral');
  const files=rooms.map(r=>score(r,r.start-1));
  assert.deepEqual(files,['sala','luna','mente','sonrisa','claro-de-luna','umbral']);
  for(const file of [...files,'tristeza'])assert.ok(existsSync('dist/audio/'+file+'.mp3'));
  const scenes=rooms[3];
  assert.equal(score(scenes,scenes.works[0].z),'sonrisa');
  assert.equal(score(scenes,scenes.works.at(-1).z),'tristeza');
});
test('Hogar precede a la despedida y conserva el texto de la dedicatoria',()=>{
  assert.equal(rooms[0].works.at(-1).key,'hogar');
  assert.match(page,/class="dedication" hidden>En memoria de mi abuelita<br><em>Dora María<\/em>/);
});
