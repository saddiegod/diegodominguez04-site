import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');

test('Manifiesto identifica y separa la propuesta de la nota original',()=>{
 const html=read('dist/manifiesto/index.html');
 const draft=read('editorial/manifiesto-provisional.html');
 const original=read('src/manifiesto/index.html').match(/<p>.*?<\/p>/)[0];
 assert.ok(html.includes(draft)&&draft.includes('Versión editorial provisional'));
 assert.equal(html.split(original).length,2);
 assert.ok(html.indexOf(original)>html.indexOf('</article>'));
 const ids=[...draft.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,8);
 for(const id of ids)assert.ok(html.includes('id="'+id+'"'),id);
});