import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceJump,animateDoor,createDoor,lobby,move,resetJump,runSpeed,takeoff,walkSpeed} from '../atrio/recorrido.mjs';

test('La parábola del salto es estable a 30, 60 y 120 cuadros y solo permite un impulso',()=>{
  for(const fps of [30,60,120]){
    const p={};
    resetJump(p);
    assert.ok(takeoff(p));
    for(let i=0;i<fps/3;i++)assert.equal(advanceJump(p,1/fps),false);
    assert.ok(Math.abs(p.jump-.9)<1e-6);
    assert.equal(takeoff(p),false);
    let landed=0;
    for(let i=0;i<fps/3;i++)if(advanceJump(p,1/fps))landed++;
    assert.equal(landed,1);
    assert.equal(p.jump,0);
    assert.ok(p.grounded);
    assert.ok(takeoff(p));
    resetJump(p);
    assert.equal(p.vertical,0);
    assert.equal(advanceJump(p,.1),false);
  }
});

test('Ni la carrera ni el salto anulan la colisión con columnas, mesas, bancas o puertas',()=>{
  const door=createDoor(0);
  const can=(x,z)=>lobby(x,z,door);
  for(const [x,z,dx,dz] of [[1.6,5.2,0,-5],[0,2,0,-4],[6.5,-8.5,0,-5],[13,23,0,-6],[12.4,12,0,-5]]){
    const p={x,z};
    assert.ok(can(x,z));
    resetJump(p);takeoff(p);advanceJump(p,.24);
    assert.ok(p.jump>0);
    move(p,dx,dz,can);
    assert.ok(Math.hypot(p.x-x,p.z-z)<Math.hypot(dx,dz)-.5);
    assert.ok(can(p.x,p.z));
    const before=p.z;
    move(p,0,1,can);
    assert.ok(p.z>before+.9);
  }
});

test('Se puede cruzar el pórtico y regresar corriendo sin quedar atrapado',()=>{
  assert.ok(runSpeed>walkSpeed&&walkSpeed>3.1);
  for(const dt of [1/60,1/30,.12]){
    const door=createDoor(0);
    const p={x:0,z:11};
    for(const sign of [-1,1]){
      for(let n=0;n<Math.ceil(3.1/dt);n++){
        move(p,0,sign*runSpeed*dt,(x,z)=>lobby(x,z,door));
        animateDoor(door,p,dt);
      }
      assert.ok(sign<0?p.z< -10:p.z>9);
    }
  }
});

test('La cámara no entra en la roca de Sísifo durante el salto',()=>{
  const door=createDoor(0);
  for(let i=0;i<=40;i++){
    const z=-7.38+1.74*i/40;
    const p={x:6.5,z};
    assert.ok(lobby(p.x,p.z,door));
    resetJump(p);takeoff(p);advanceJump(p,.32);
    move(p,1.5,0,(x,z)=>lobby(x,z,door));
    assert.ok(p.x>7.2&&p.x<=7.38);
    move(p,-1,0,(x,z)=>lobby(x,z,door));
    assert.ok(p.x<6.4);
  }
});

import {frameSeconds} from '../atrio/recorrido.mjs';
import {benches,support,nearestSeat} from '../atrio/bancas.mjs';
import {gallerySpace,layout} from '../atrio/plano.mjs';
import {readFileSync} from 'node:fs';
test('La reanudación no aplica el tiempo inactivo a los controles',()=>{
  assert.equal(frameSeconds(0,2300),1/60);
  assert.equal(frameSeconds(750,3000),1/60);
  assert.equal(frameSeconds(100,220),1/15);
  assert.equal(frameSeconds(100,110),.01);
});
test('El aterrizaje cubre todo el borde que impide avanzar a pie',()=>{
  const list=benches([{seats:[],annexes:[],start:-250}]);
  const garden=list[0],last=list.at(-1);
  assert.equal(support(list,garden.x,garden.z+.71),garden.h);
  assert.equal(support(list,garden.x,garden.z+.73),0);
  assert.equal(support(list,last.x,last.z-.69),last.h);
  assert.equal(support(list,last.x,last.z-.71),0);
});
test('Las bancas del temazcal solo están disponibles desde su lado del muro',()=>{
  const page=readFileSync('dist/museo/sala/index.html','utf8');
  const rooms=layout(JSON.parse(page.match(/data-gallery="([^"]+)"/)[1].replaceAll('&quot;','"')));
  const seats=benches(rooms);
  const s=seats.find(s=>s.annex==='temazcal'&&s.d<1&&s.w>2);
  const p={x:s.x-1,z:s.z-2,grounded:true};
  assert.equal(gallerySpace(rooms,p.x,p.z),true);
  assert.equal(nearestSeat(seats,p),undefined);
  p.z=s.z+.85;
  assert.equal(gallerySpace(rooms,p.x,p.z),true);
  assert.equal(nearestSeat(seats,p),s);
});

import {ending} from '../atrio/despedida.js';
test('Ambas bancas bajo las ventanas permiten sentarse, levantarse y saltar sin bloquear la entrada',()=>{
  const seats=benches([{seats:[],annexes:[],start:-250}]);
  const bench={},dialog={querySelector:()=>({})};
  const root={querySelector:s=>s==='[data-rest]'?bench:dialog,classList:{toggle(){},remove(){},add(){}}};
  const door=createDoor(0);
  for(const sign of [-1,1]){
    const p={x:sign*6.3,z:-9.84,yaw:0,pitch:.05};
    resetJump(p);
    const route=ending(root,{p,stop(){},wake(){}},seats);
    const allowed=(x,z)=>lobby(x,z,door,p.jump);
    assert.ok(allowed(p.x,p.z));
    move(p,0,-1,allowed);
    const origin={...p};
    assert.ok(p.z> -10.14);
    route.update(null,-150,0,false);
    assert.equal(bench.hidden,false);
    bench.onclick();
    for(let i=0;i<72;i++)route.update(null,-150,1/60,false);
    assert.ok(route.seated);
    assert.equal(p.x,sign*5.64);
    assert.equal(p.z,-10.72);
    assert.equal(bench.textContent,'Levantarse');
    bench.onclick();
    assert.ok(!route.seated);
    assert.deepEqual(p,origin);
    assert.ok(takeoff(p));advanceJump(p,.3);
    move(p,0,-.6,allowed);
    advanceJump(p,.4,support(seats,p.x,p.z));
    assert.ok(p.grounded);
    assert.equal(p.jump,.545);
    move(p,0,.93,allowed);
    advanceJump(p,.4,support(seats,p.x,p.z));
    assert.equal(p.jump,0);
  }
  assert.equal(nearestSeat(seats,{x:0,z:-10.72,grounded:true}),undefined);
});
