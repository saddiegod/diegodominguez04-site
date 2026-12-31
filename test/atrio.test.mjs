import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {animateDoor,createDoor,eyeHeight,lobby,move} from '../atrio/recorrido.mjs';

test('El umbral permanece cerrado hasta que se abren las hojas y permite regresar',()=>{
  const door=createDoor(0),p={x:0,z:23};
  const step=(x,z)=>move(p,x,z,(u,v)=>lobby(u,v,door));
  step(0,-30);
  assert.ok(p.z>0);
  animateDoor(door,p,.12);
  assert.ok(door.progress>0&&door.progress<1);
  for(let i=0;i<90;i++)animateDoor(door,p,.02);
  step(0,-8);
  assert.ok(p.z< -6);
  assert.equal(eyeHeight(p.z).toFixed(2),'2.89');
  animateDoor(door,p,1,true);
  assert.equal(door.progress,0);
  step(0,18);
  assert.ok(p.z<0);
  animateDoor(door,p,1,true);
  step(0,16);
  assert.ok(p.z>7);
  step(100,0);
  assert.ok(p.x<5.15);
  assert.equal(lobby(1.6,2.92,door),false);
  assert.equal(lobby(5.6,-10.7,door),false);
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
