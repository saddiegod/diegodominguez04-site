import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clues,discoveries,total,condition} from '../atrio/secretos.mjs';
import {leaves,objects,findLeaf} from '../atrio/huellas.mjs';
import {gallerySpace,layout} from '../atrio/plano.mjs';
import {move,runSpeed} from '../atrio/recorrido.mjs';
import {resolution} from '../atrio/calidad.mjs';

const page=readFileSync('dist/museo/sala/index.html','utf8');
const rooms=layout(JSON.parse(page.match(/data-gallery="([^"]+)"/)[1].replaceAll('&quot;','"')));
const chambers=rooms.flatMap(r=>r.annexes);
const can=(x,z)=>gallerySpace(rooms,x,z);

test('Hay 23 poemas distintos en 4 salas laterales, rotonda y jardín, todos con pistas',()=>{
  assert.equal(chambers.length,4);
  const ids=new Set([...objects,...chambers.flatMap(a=>a.points)].map(i=>i.id));
  assert.equal(ids.size,23);
  assert.deepEqual(new Set(leaves.map(l=>l[0])),ids);
  assert.deepEqual(new Set(clues.map(l=>l[0])),ids);
  assert.equal(total,23);
});
test('Cada arco admite ida y vuelta corriendo y las vitrinas están protegidas',()=>{
  for(const a of chambers){
    const p={x:0,z:a.mid};
    for(let i=0;i<20;i++)move(p,a.side*runSpeed*.12,0,can);
    assert.ok(Math.abs(p.x)>a.wall+4&&Math.abs(p.x)<a.wall+4.26);
    for(const item of a.points){
      const jump=item.id==='pretemazcal';
      const q={x:a.side*(a.wall+(jump?1.06:3.26)),z:item.z,yaw:-a.side*Math.PI/2};
      assert.ok(can(q.x,q.z));
      assert.equal(findLeaf(q,a.points)?.id,item.id);
      if(!jump)assert.equal(can(item.x,item.z),false);
    }
    move(p,-p.x,0,can);
    assert.ok(Math.abs(p.x)<.001);
    assert.ok(!can(a.wall*a.side,a.mid+1.73));
  }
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
