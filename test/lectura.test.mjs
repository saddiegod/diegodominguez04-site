import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('El lector y los folios comparten la edición de lectura sin alterar los diseños ilustrados',()=>{
  const read=file=>readFileSync(file,'utf8');
  const {poems}=JSON.parse(read('dist/data/lecturas.json'));
  const book=read('dist/365/index.html');
  const css=book.match(/\/css\/lectura\.css\?v=[a-f0-9]+/)[0];
  const verses=article=>article.split('class="reader-verses">')[1].split('</article>')[0].trim();
  for(const p of poems){
    const page=read('dist'+p.url+'index.html');
    assert.equal(page.includes(css),!p.art,p.id);
    if(!p.art)assert.equal(verses(page.split('id="'+p.id+'"')[1]),verses(book.split('id="'+p.id+'"')[1]),p.id);
  }
});
