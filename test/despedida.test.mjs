import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {memory,finalSpace} from '../atrio/memoria.mjs';

const rooms=Array.from({length:6},(_,i)=>({start:-20*i,end:-20*i-20,works:[{key:String(i)}]}));
function walk(history,r){
  for(let z=r.start;z>r.end;z-=.25)history.update(z);
}

test('Los atajos no completan las salas. Una pausa no borra el paseo',()=>{
  const data=new Map();
  const store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const history=memory(rooms,store);
  history.update(rooms.at(-1).start-1);
  for(const r of rooms)history.update(r.end+1);
  assert.equal(history.complete(),false);
  for(const r of rooms.slice(0,4))walk(history,r);
  const resumed=memory(rooms,store);
  assert.equal(resumed.complete(),false);
  walk(resumed,rooms[4]);
  assert.ok(resumed.complete());
  assert.equal(data.get("museo:lectura-completa"),"1");
  assert.ok(memory(rooms,store).complete());
});

test('Se puede terminar sin almacenamiento local y también desde el recorrido editorial',()=>{
  const history=memory(rooms);
  assert.equal(history.complete(),false);
  for(const r of rooms.slice(0,-1))walk(history,r);
  assert.ok(history.complete());
  assert.ok(memory(rooms,{getItem:k=>k==='museo:lectura-completa'?'1':null}).complete());
});

test('La banca deja libre el centro. Solo se puede salir al abrirse el epitafio',()=>{
  for(let d=1.2;d<29.5;d+=.1)assert.ok(finalSpace(0,d,true));
  assert.equal(finalSpace(-1.9,23.6,true),false);
  assert.equal(finalSpace(2,17,true),false);
  assert.equal(finalSpace(0,29,false),false);
  assert.equal(finalSpace(2,29,true),false);
});

test('El calendario conserva los folios históricos y el título del 14 de febrero',()=>{
  const {poems}=JSON.parse(readFileSync('dist/data/lecturas.json','utf8'));
  assert.equal(poems.length,191);
  assert.deepEqual(poems.filter(p=>p.fecha==='02-14').map(p=>p.titulo),['Valentine']);
  const folios=poems.map((p,i)=>p.folio??i+1);
  assert.equal(new Set(folios).size,191);
  assert.ok(!folios.includes(175));
  assert.equal(poems[folios.indexOf(176)].id,'poema-dias');
  assert.equal(folios.at(-1),192);
});

test('El recorrido no consulta localStorage en cada cuadro y recoge el avance de otra pestaña',()=>{
  let calls=0,flag=null;
  const history=memory(rooms,{getItem(k){calls++;return k==='museo:lectura-completa'?flag:null}});
  const initial=calls;
  for(let frame=0;frame<900;frame++){
    history.update(-22);
    assert.equal(history.complete(),false);
  }
  assert.equal(calls,initial);
  flag='1';history.refresh();
  assert.equal(history.complete(),true);
});
