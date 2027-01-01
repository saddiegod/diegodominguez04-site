import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {layout,sightlines} from '../atrio/plano.mjs';

const page=readFileSync('dist/museo/sala/index.html','utf8');
const rooms=layout(JSON.parse(page.match(/data-gallery="([^"]+)"/)[1].replaceAll('&quot;','"')));
for(const r of rooms)r.entry={};

test('Las dos paredes de cada sala se dibujan antes de cruzar, incluso en galerías largas',()=>{
  for(const room of rooms){
    for(const dir of [1,-1]){
      const gate=dir>0?room:rooms[room.i+1];
      if(!gate)continue;
      sightlines(rooms,gate.start+dir*16);
      assert.ok(room.preload);
      gate.gate.progress=.2;
      for(const distance of [12,6,4,.1,-.1,-3,-9]){
        sightlines(rooms,gate.start+dir*distance);
        assert.ok(room.visible&&room.entry.visible);
        if(rooms[room.i+1])assert.ok(rooms[room.i+1].entry.visible);
      }
      gate.gate.progress=0;
    }
  }
});
test('Salida a portada, cuaderno privado y salas laterales sin accesos en el directorio',()=>{
  assert.match(page,/href="\/">← Salir/);
  assert.doesNotMatch(page,/Secretos del museo|class="stamps"|class="annexes"|Salas laterales/);
  assert.match(page,/data-log/);
});
