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
  assert.ok(p.x>5&&p.x<21);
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

import {gallerySpace,layout} from '../atrio/plano.mjs';
const page=readFileSync('dist/museo/sala/index.html','utf8');
const library=JSON.parse(page.match(/data-gallery="([^"]*)"/)[1].replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&'));
const plan=layout(library);

test('Las 57 piezas tienen imagen, destino y lectura. Mi vida cierra el edificio',()=>{
  const all=plan.flatMap(r=>r.works);
  assert.equal(all.length,57);
  assert.equal(all.at(-1).key,'mi-vida');
  assert.deepEqual(plan[4].works.map(w=>w.key),[1,2,3].map(k=>'dios-ha-muerto-parte-'+k));
  assert.equal(new Set(all.map(w=>w.key)).size,57);
  for(const r of plan){
    const original=readFileSync('dist'+r.url+'index.html','utf8');
    for(const w of r.works){
      assert.ok(existsSync('dist'+w.cover),w.cover);
      assert.ok(original.includes('class="paper" id="'+w.key+'"'),w.key);
      assert.ok(w.page.startsWith('/'));
      assert.ok(w.z<r.start&&w.z>r.end);
    }
    for(const seat of r.seats)assert.equal(gallerySpace(plan,seat.x,seat.z),false);
    assert.equal(gallerySpace(plan,r.half,r.start-2),false);
    assert.equal(gallerySpace(plan,0,r.start),false);
  }
});

test('Paso continuo de ida y vuelta por las seis puertas y el pórtico',()=>{
  const gate=createDoor(0),p={x:0,z:23};
  const allowed=(x,z)=>gallerySpace(plan,x,z)??lobby(x,z,gate);
  for(const sign of [-1,1]){
    const seen=new Set();
    for(let i=0;i<2000;i++){
      for(const door of [gate,...plan.map(r=>r.gate)])animateDoor(door,p,.05);
      move(p,0,sign*.23,allowed);
      for(const r of plan)if(p.z<r.start&&p.z>r.end)seen.add(r.i);
    }
    assert.equal(seen.size,6);
    assert.ok(sign<0?p.z<plan.at(-1).end+1.3:p.z>25);
  }
});

test('Cada reproducción lejana dispone de su archivo y la lectura respeta el orden de sala',()=>{
  for(const room of library){
    const html=readFileSync('dist'+room.url+'index.html','utf8');
    const order=Array.from(html.matchAll(/<article class="paper" id="([^"]+)">/g),m=>m[1]);
    assert.deepEqual(room.works.map(w=>w.key),order);
    for(const w of room.works){
      assert.ok(existsSync('dist'+w.cover.replace('.webp','-mini.webp')),w.key);
    }
  }
});
