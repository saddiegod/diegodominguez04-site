import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {joinCuts} from '../atrio/lotes.mjs';
import {inView,loadingQueue} from '../atrio/carga.mjs';

test('Se intercala el montaje de las salas y no se duplica el trabajo pendiente',()=>{
  const times=[],log=[];
  const queue=loadingQueue(f=>times.push(f));
  const part=id=>{let left=3;return ()=>{log.push(id);return --left>0}};
  const a=part(1),b=part(2);
  queue(a);queue(a);queue(b);
  while(times.length){assert.equal(times.length,1);times.shift()()}
  assert.deepEqual(log,[1,2,1,2,1,2]);
});
test('Una puerta entra en el campo de visión por cualquiera de sus jambas',()=>{
  const p={pitch:0,yaw:0};
  const camera={aspect:1,fov:90};
  assert.ok(inView(p,11,10,camera));
  assert.ok(!inView(p,14,10,camera));
  assert.ok(!inView(p,0,-9,camera));
  assert.ok(inView(p,1,-.1,camera));
  p.yaw=-Math.PI/2;
  assert.ok(inView(p,-11,0,camera));
  assert.ok(!inView(p,11,0,camera));
});
test('El lote mixto conserva las caras y los vértices compartidos',()=>{
  const one=new T.BoxGeometry(),two=new T.PlaneGeometry().toNonIndexed();
  const mesh=joinCuts([one,two]);
  assert.equal(mesh.index.count,42);
  assert.equal(mesh.attributes.position.count,30);
  assert.deepEqual(Array.from(mesh.index.array.slice(-6)),[24,25,26,27,28,29]);
});

test('La galería anterior solo revela el anexo cuando se abre suficiente espacio entre las hojas',async()=>{
  const {throughGate}=await import('../atrio/carga.mjs');
  const a={mid:-31.88,wall:5.3,side:-1};
  const gate={start:-12.88,gate:{progress:.03}};
  const p={x:0,z:-7.4};
  assert.equal(throughGate(p,gate,a),false);
  gate.gate.progress=.9;
  assert.equal(throughGate(p,gate,a),true);
  assert.equal(throughGate({...p,z:-12.6},gate,a),true);
  assert.equal(throughGate({...p,z:-14},null,a),true);
});

test('Cada obra tiene una reproducción local con su proporción original en la textura compartida',async()=>{
  const {readFileSync}=await import('node:fs');
  const {createHash}=await import('node:crypto');
  const {version,width,height,images}=JSON.parse(readFileSync('atrio/miniaturas.json'));
  const page=readFileSync('dist/museo/sala/index.html','utf8');
  const rooms=JSON.parse(page.match(/data-gallery="([^"]+)"/)[1].replaceAll('&quot;','"'));
  const bytes=readFileSync('dist/img/atrio/miniaturas.webp');
  assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,12),version);
  for(const {cover,size:[w,h]} of rooms.flatMap(r=>r.works)){
    assert.ok(images[cover],cover);
    const [x,y,W,H]=images[cover];
    assert.ok(x>=0&&y>=0&&x+W<=width&&y+H<=height);
    assert.ok(Math.abs(W*h-H*w)<=Math.max(w,h),cover);
  }
});
