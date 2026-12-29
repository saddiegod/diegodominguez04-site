import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(f,'utf8');
test('Las nueve selecciones remiten a los folios y primeros versos originales',()=>{
 const choices=JSON.parse(read('editorial/emociones.json'));
 const book=read('dist/365/index.html');
 const original=read('src/365/index.html');
 const ids=JSON.parse(read('data/poemas.json')).map(p=>p.id);
 assert.equal(new Set(choices.map(c=>c.nombre)).size,9);
 for(const {nombre,poemas} of choices){
   assert.equal(new Set(poemas).size,3);
   const group=book.split('<summary>'+nombre+'</summary>')[1].split('</details>')[0];
   for(const slug of poemas){
     const id='poema-'+slug;
     const first=original.split('id="'+id+'"')[1].split('class="reader-verses">')[1].split(/<br\s*\/?>|<\/p>/)[0].replace(/<[^>]*>/g,'').trim();
     const number=String(ids.indexOf(id)+1).padStart(3,'0');
     const entry=group.split('data-choice="'+id+'">')[1].split('</a>')[0];
     assert.ok(entry.startsWith('<small>'+number+'</small>')&&entry.includes('<em>'+first+'</em>'),id);
   }
 }
});