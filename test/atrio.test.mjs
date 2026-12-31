import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {approach,exterior,rotunda} from '../atrio/recorrido.mjs';

test('Escalinata y umbral: ojos a escala humana, paso libre y apertura anticipada',()=>{
  for(const aspect of [375/812,390/844,400/820,430/932,16/9]){
    let before=approach(exterior,aspect);
    assert.equal(before.door,0);
    for(let z=exterior;z>=rotunda;z-=.05){
      const point=approach(z,aspect);
      assert.ok(point.eye>=before.eye&&point.eye-before.eye<.02);
      assert.ok(point.door>=before.door&&point.door<=1);
      if(z<3.5)assert.equal(point.x,0);
      if(z<=1.6)assert.equal(point.door,1);
      before=point;
    }
    assert.ok(Math.abs(before.eye-2.89)<.001);
  }
});

test('Entrada independiente y cinco capítulos disponibles sin cargar el motor',()=>{
  const html=readFileSync('dist/museo/sala/index.html','utf8');
  const engine=html.match(/data-engine="(\/motor-[a-f0-9]+\.js)"/)[1];
  assert.ok(existsSync('dist'+engine));
  const edition=html.split('aria-label="Visita editorial">')[1].split('</nav>')[0];
  assert.equal(edition.match(/<blockquote>/g).length,5);
  assert.equal(edition.match(/#lista"/g).length,5);
  assert.ok(existsSync('dist/img/atrio/portico.webp'));
  for(const url of ['filosofando','las-fases-de-la-luna','sonrisa-y-tristeza','dios-ha-muerto']){
    assert.ok(edition.includes('/museo/sala/'+url+'/#lista'));
    assert.ok(!readFileSync('dist/museo/sala/'+url+'/index.html','utf8').includes('data-engine'));
  }
});
