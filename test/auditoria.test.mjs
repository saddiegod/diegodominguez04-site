import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {localDB} from './local-d1.mjs';
import {databases,store} from '../server/lib/d1.mjs';
import {report} from '../server/lib/store.mjs';

const legacy='poema-valentine-s-day',id='poema-valentine';
test('El folio 045 recupera notas y marcadores sin sobrescribir cambios posteriores',()=>{
  const data=new Map([['365-cuaderno-v1',JSON.stringify({[legacy]:{favorite:true}})],
    ['365-estrellas-v1',JSON.stringify({[legacy]:3,[id]:5})],['365-ultimo-poema','#'+legacy]]);
  const localStorage={getItem:key=>data.get(key)??null,setItem:(k,v)=>data.set(k,v)};
  const code=readFileSync('dist/js/folios.js','utf8');
  runInNewContext(code,{window:{},localStorage,location:{pathname:'/365/',hash:''}});
  assert.ok(JSON.parse(data.get('365-cuaderno-v1'))[id].favorite);
  assert.equal(JSON.parse(data.get('365-estrellas-v1'))[id],5);
  assert.equal(data.get('365-ultimo-poema'),'#'+id);
  for(const path of ['365/index.html','365/valentine/index.html','cuaderno/index.html','404.html'])
    assert.ok(readFileSync('dist/'+path,'utf8').includes('/js/folios.js'),path);
});
test('El informe agrupa los votos del folio 045 por lector sin modificar la base',async t=>{
  const db=localDB();
  t.after(()=>db.close());
  await databases.run(db,async()=>{
    const ratings={[legacy]:{a:3,b:4},[id]:{a:5}};
    await store().setJSON('ratings',ratings);
    const stats=await report();
    assert.deepEqual(stats.poems,[{poem_id:id,count:2,avg:4.5}]);
    assert.deepEqual(await store().get('ratings',{type:'json'}),ratings);
  });
});
