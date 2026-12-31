import test from 'node:test';
import assert from 'node:assert/strict';
import {benches,support,nearestSeat} from '../atrio/bancas.mjs';
import {advanceJump,move,resetJump,takeoff,lobby,createDoor} from '../atrio/recorrido.mjs';
import {gallerySpace,layout} from '../atrio/plano.mjs';
import {readFileSync} from 'node:fs';
const page=readFileSync('dist/museo/sala/index.html','utf8');
const rooms=layout(JSON.parse(page.match(/data-gallery="([^"]+)"/)[1].replaceAll('&quot;','"')));
const seats=benches(rooms);
test('Una banca frena al caminar. Se puede saltar, caer sobre ella y bajar en ambos lados',()=>{
  for(const s of seats.filter(s=>!s.final&&!s.annex)){
    const vertical=s.w<s.d;
    for(const dir of [-1,1])for(const fps of [15,30,60]){
      const dx=vertical?dir:0,dz=vertical?0:dir;
      const p={x:s.x-dx*1.35,z:s.z-dz*1.35};
      resetJump(p);
      const can=(x,z)=>gallerySpace(rooms,x,z,p.jump)??lobby(x,z,createDoor(0),p.jump);
      move(p,dx*1.4,dz*1.4,can);
      assert.equal(support(seats,p.x,p.z),0);
      assert.equal(nearestSeat(seats,p),s);
      takeoff(p);
      for(let j=0;j<fps;j++){
        advanceJump(p,1/fps,support(seats,p.x,p.z));
        if(j/fps>.18&&j/fps<.43)move(p,dx*3/fps,dz*3/fps,can);
      }
      assert.ok(p.grounded&&p.jump===s.h);
      move(p,dx,dz,can);
      for(let j=0;j<fps;j++)advanceJump(p,1/fps,support(seats,p.x,p.z));
      assert.ok(p.grounded&&p.jump===0);
    }
  }
});
