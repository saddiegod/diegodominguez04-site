import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const article=path=>readFileSync(path,'utf8').split('<article class="editorial-text wrap">')[1].split('</article>')[0];
const lines=s=>[...s.matchAll(/<(p|h1|h2|a|small)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>m[2].replace(/<span class="(?:question|reply)">([^<]*)<\/span>/g,'$1'));
for(const work of ['la-huida','justicia-justa']){
 test(work+' conserva cada párrafo, salto y ancla del original',()=>{
   const path='/'+work+'/index.html';
   const source=article('src'+path),html=article('dist'+path);
   assert.deepEqual(lines(html),lines(source));
   assert.deepEqual(html.match(/(?:href|id)="[^"]+"/g),source.match(/(?:href|id)="[^"]+"/g));
   if(work==='la-huida'){
     assert.equal(html.split('class="verse"').length-1,18);
     assert.equal(html.split('class="forest-leaf"').length-1,4);
   }else{
     assert.equal(html.split('href="#').length-1,6);
     assert.ok(html.includes('class="question"')&&html.includes('class="reply"'));
   }
 });
}