import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {discoveries,total,condition} from '../atrio/secretos.mjs';
import {leaves,objects,findLeaf} from '../atrio/huellas.mjs';
import {gallerySpace,layout} from '../atrio/plano.mjs';
import {move,runSpeed} from '../atrio/recorrido.mjs';
import {resolution} from '../atrio/calidad.mjs';

const page=readFileSync('dist/museo/sala/index.html','utf8');
const rooms=layout(JSON.parse(page.match(/data-gallery="([^"]+)"/)[1].replaceAll('&quot;','"')));
const chambers=rooms.flatMap(r=>r.annexes);
const can=(x,z)=>gallerySpace(rooms,x,z);

test('Hay 45 poemas distintos en cuatro salas laterales, rotonda y jardín',()=>{
  assert.equal(chambers.length,4);
  const ids=new Set([...objects,...chambers.flatMap(a=>a.points)].map(i=>i.id));
  assert.equal(ids.size,45);
  assert.deepEqual(new Set(leaves.map(l=>l[0])),ids);
  assert.equal(total,45);
});
test('Cada arco admite ida y vuelta corriendo y las vitrinas están protegidas',()=>{
  for(const a of chambers){
    const p={x:0,z:a.mid};
    for(let i=0;i<13;i++)move(p,a.side*runSpeed*.12,0,can);
    assert.ok(Math.abs(p.x)>a.wall+4,a.key);
    move(p,-p.x,0,can);
    assert.ok(Math.abs(p.x)<.001);
    assert.ok(!can(a.wall*a.side,a.mid+1.73));
    for(const [x,z] of a.plan.blocks)assert.ok(!can(a.side*(a.wall-z),a.mid+a.side*x));
  }
});
test('Se alcanza cada objeto desde el eje de la galería sin atravesar obstáculos',()=>{
  for(const a of chambers){
    const seen=new Set([0]),pending=new Set(a.points),queue=[[0,0]];
    const step=.15;
    for(const [i,j] of queue){
      const x=i*step*a.side,z=a.mid+j*step;
      if(i*step>a.wall+.1){
        for(const obj of pending){
          const yaw=Math.atan2(x-obj.x,z-obj.z);
          if(findLeaf({x,z,yaw},a.points)===obj)pending.delete(obj);
        }
      }
      if(!pending.size)break;
      for(const [di,dj] of [[1,0],[0,1],[-1,0],[0,-1]]){
        const k=(i+di)*1024+j+dj;
        if(seen.has(k)||i+di<0||Math.abs(j+dj)>61)continue;
        if(!can(x+a.side*di*step,z+dj*step)||!can(x+a.side*di*step/2,z+dj*step/2))continue;
        seen.add(k);queue.push([i+di,j+dj]);
      }
    }
    assert.deepEqual([...pending].map(obj=>obj.id),[],a.key);
  }
});
test('Las placas conservan el verso de cada grabado publicado solo en el díptico',()=>{
  const scenes=rooms[3].works;
  assert.equal(scenes.length,28);
  assert.deepEqual([scenes[0].verse,scenes[1].verse,scenes[4].verse],['Bosque virgen,','lago de cisnes,','Taciturno y frío,']);
  assert.ok(rooms.filter(r=>r.i!==3).every(r=>r.works.every(w=>!w.verse)));
  const edition=readFileSync('editorial/colecciones.json','utf8');
  for(const item of scenes)assert.ok(edition.includes(JSON.stringify(item.verse)));
});
test('Quien ya desbloqueó la hora azul conserva la recompensa',()=>{
  const data=JSON.stringify(leaves.slice(0,23).map(([k])=>k));
  assert.ok(discoveries({getItem:()=>data}).legacy);
});
test('Los fragmentos se conservan sin duplicados. El álbum funciona con el almacenamiento bloqueado',()=>{
  let value='["otro","piano","piano"]';
  const storage={getItem:()=>value,setItem:(_,v)=>{value=v}};
  const album=discoveries(storage);
  assert.equal(album.found.size,1);
  assert.equal(album.add('piano'),false);
  assert.equal(album.add('otro'),false);
  assert.equal(condition('dia-de-pago',album.found),'cards');
  album.add('introduccion-al-poker');
  assert.equal(condition('dia-de-pago',album.found),'read');
  assert.equal(condition('el-mito-de-sisifo',album.found),'jump');
  assert.ok(!album.complete);
  for(const [id] of leaves)album.add(id);
  assert.ok(discoveries(storage).complete);
  assert.ok(discoveries().add('piano'));
});
test('La resolución se recupera solo tras una racha estable y respeta su límite',()=>{
  for(const mobile of [true,false]){
    const q=resolution(mobile,false);
    let time=1;
    for(let i=0;i<100;i++)q.sample(time+=60,true);
    assert.equal(q.scale,.58);
    for(let i=0;i<1500;i++)q.sample(time+=16.66,true);
    assert.equal(q.scale,1);
    for(let i=0;i<100;i++)q.sample(time+=98,false);
    assert.equal(q.scale,1);
  }
});
