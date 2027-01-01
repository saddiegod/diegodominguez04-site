import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {objects,leaves,findLeaf} from '../atrio/huellas.mjs';
import {beds,posts,seats,pavilion,pool,terrace,grounds} from '../atrio/terreno.mjs';
import {createDoor,lobby,move} from '../atrio/recorrido.mjs';

test('El jardín permite rodear el estanque, cruzar el templete y volver al pórtico',()=>{
  const p={x:0,z:23};
  for(const [x,z] of [[0,20],[-8.36,20],[-8.36,14],[-16,14],[-16,16.4],[-19.9,16.4],[-19.9,32],
                         [0,32],[0,20],[9,20],[11,20],[11,22],[15,22],[15,20],[20,20],
                         [20,32],[0,32],[0,8]]){
    move(p,x-p.x,z-p.z,grounds);
    assert.ok(Math.hypot(p.x-x,p.z-z)<.01,JSON.stringify({x,z,p}));
  }
});
test('Los límites físicos se mantienen en las cuatro direcciones y con pasos largos',()=>{
  for(const {x,z} of [...beds,...posts,...seats,pool,pavilion])assert.ok(!grounds(x,z));
  const gate=createDoor(0),allowed=(x,z)=>lobby(x,z,gate);
  for(const [dx,dz] of [[0,80],[0,-80],[80,0],[-80,0]]){
    const p={x:0,z:20};move(p,dx,dz,allowed);
    assert.ok(Math.abs(p.x)<terrace.half&&p.z>0&&p.z<terrace.back);
    assert.ok(allowed(p.x,p.z));
  }
});
test('Los secretos del paseo usan versos del manuscrito y sus destinos',()=>{
  const hall=readFileSync('dist/museo/sala/index.html','utf8');
  const book=readFileSync('dist/365/index.html','utf8');
  const gate=createDoor(0);
  assert.equal(leaves.length,45);
  assert.equal(findLeaf({x:0,z:23,yaw:0}),undefined);
  for(const [id] of leaves){
    const leaf=hall.split('data-leaf="'+id+'">')[1].split('</section>')[0];
    assert.ok(leaf.includes('/365/#poema-'+id+'"'));
    const source=book.split('id="poema-'+id+'"')[1].split('</article>')[0].replace(/<[^>]*>/g,'');
    for(const [,quote] of leaf.matchAll(/<blockquote(?: hidden)?>(.*?)<\/blockquote>/gs)){
      for(const line of quote.split('<br>'))assert.ok(source.includes(line),id);
    }
    const obj=objects.find(it=>it.id===id);
    if(!obj)continue; // The annex positions use gallerySpace in exploracion.test.mjs.
    assert.ok(Array.from({length:16},(_,j)=>{
      const yaw=j*Math.PI/8;
      const p={x:obj.x+Math.sin(yaw)*2.24,z:obj.z+Math.cos(yaw)*2.24,yaw};
      return lobby(p.x,p.z,gate)&&findLeaf(p)?.id===id;
    }).some(Boolean),id);
  }
});
test('La grabación del paseo se sirve localmente con un control de silencio compartido',()=>{
  const music=readFileSync('dist/js/ambiente.js','utf8');
  assert.ok(statSync('dist/audio/umbral.mp3').size>500000);
  assert.ok(music.includes("track='umbral'")&&music.includes('musica:silencio'));
  assert.ok(readFileSync('dist/musica/index.html','utf8').includes('Umbral'));
});
