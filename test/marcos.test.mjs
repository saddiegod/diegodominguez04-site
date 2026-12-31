import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {poems} from '../scripts/biblioteca.mjs';
import {roomPages} from '../scripts/sala.mjs';
import {layout,floor} from '../atrio/plano.mjs';
import {opening,moulding} from '../atrio/marco.mjs';

const collections=JSON.parse(readFileSync('editorial/colecciones.json'));
const [[,page]]=roomPages(id=>poems.find(p=>p.id===id),collections,s=>String(s).replaceAll('"','&quot;'));
const rooms=layout(JSON.parse(page.match(/data-gallery="([^"]+)"/)[1].replaceAll('&quot;','"')));

test('Los 57 vanos respetan las proporciones del original, incluso en miniatura',()=>{
  const works=rooms.flatMap(r=>r.works);
  assert.equal(works.length,57);
  for(const room of rooms)for(const work of room.works){
    const bytes=readFileSync('src'+work.cover);
    let dimensions;
    if(work.cover.endsWith('.svg')){
      dimensions=bytes.toString().match(/viewBox="[^"]*? ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
    }else{
      // The catalogue uses lossy WebP. Check its keyframe dimensions
      // independently of the editorial manifest.
      assert.equal(bytes.toString('ascii',12,16),'VP8 ');
      dimensions=[26,28].map(i=>bytes.readUInt16LE(i)&0x3fff);
    }
    assert.deepEqual(work.size,dimensions,work.key);
    const {width,height,y,rim}=opening(room,work.size);
    assert.ok(Math.abs(width/height-dimensions[0]/dimensions[1])<1e-9,work.key);
    assert.ok(width+2*rim<room.bay-.75,work.key);
    assert.ok(y-height/2-rim-.37>floor,work.key);
  }
});

test('Las molduras a inglete empiezan en el borde sin invadir el lienzo',()=>{
  for(const room of rooms)for(const work of room.works){
    const frame=opening(room,work.size);
    const {width,height}=frame;
    const rings=[];
    moulding({put:g=>rings.push(g.attributes.position),box(){}},room,frame);
    for(const ring of rings){
      for(let i=0;i<ring.count;i++){
        assert.ok(Math.abs(ring.getX(i))>=width/2-1e-6,work.key);
        assert.ok(Math.abs(ring.getY(i))>=height/2-1e-6,work.key);
      }
    }
    for(const i of [0,6,12,18]){
      assert.ok(Math.abs(Math.abs(rings[0].getX(i))-width/2)<1e-6,work.key);
      assert.ok(Math.abs(Math.abs(rings[0].getY(i))-height/2)<1e-6,work.key);
      assert.equal(rings[0].getZ(i),0);
    }
  }
});
