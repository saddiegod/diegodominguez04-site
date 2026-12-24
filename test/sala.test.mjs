import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {pieces} from '../scripts/piezas.mjs';

const read=path=>readFileSync(path,'utf8');
test('Sala caminable: las cinco obras se pueden leer desde el HTML sin motor gráfico',()=>{
  const html=read('dist/museo/sala/index.html');
  const book=read('src/365/index.html');
  assert.match(read('dist/museo/index.html'),/href="\/museo\/sala\/"/);
  assert.match(html,/href="\/museo\/"/);
  assert.equal(html.match(/class="entry"/g).length,5);
  for(const slug of ['antesala-de-mi-muerte','soliloquio','funcion-de-circo','piano','a-dios']){
    const id='poema-'+slug;
    const {key,cover,page}=pieces.get(id);
    const article=html.split('<article class="paper" id="'+key+'">')[1].split('</article>')[0];
    assert.ok(html.includes('class="entry" href="#'+key+'"'));
    const original=book.split('id="'+id+'"')[1].split('</article>')[0];
    assert.ok(article.includes(original.split('class="reader-verses">')[1].trim()),slug);
    assert.ok(article.includes(original.match(/<time.*?<\/time>/)[0]));
    assert.ok(article.includes('src="'+cover+'"'));
    assert.ok(existsSync('dist'+cover)&&existsSync('dist'+cover.replace('.webp','-mini.webp')));
    assert.ok(existsSync('dist'+page+'index.html'));
  }
});