import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(path,'utf8');
const html = read('dist/365/index.html');
const poems = JSON.parse(read('data/poemas.json'));

test('Índice del libro: cada folio lleva al poema original y muestra su fecha por separado',()=>{
  const entries = [...html.matchAll(/href="#(poema-[^"]+)" data-poem-link><span class="folio-no">(\d+)<\/span>.*?class="reader-day">(\d+) ([^<]+)</g)];
  assert.equal(entries.length,poems.length);
  assert.deepEqual(entries.map(m=>m[1]),poems.toSorted((a,b)=>a.fecha.localeCompare(b.fecha)).map(p=>p.id));
  entries.forEach(([,id,n,day,month])=>{
    const i = poems.findIndex(p=>p.id===id);
    const p = poems[i];
    assert.equal(id,p.id);
    assert.equal(Number(n),i+1);
    assert.equal(day,p.fecha.slice(3));
    assert.equal(month,'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ')[Number(p.fecha.slice(0,2))-1]);
  });
  assert.ok(html.includes('max="'+poems.length+'" value="0"'));
  assert.match(html,/href="\/cuaderno\/">Mi cuaderno/);
  assert.doesNotMatch(html,/class="mobile-index"/);
});
