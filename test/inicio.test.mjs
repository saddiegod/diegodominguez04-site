import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=file=>readFileSync(file,'utf8');

test('Una lámina al día, con sus dos primeros versos y sin adelantar el final',()=>{
 const home=read('dist/index.html');
 const book=read('src/365/index.html');
 const daily=home.split('data-daily hidden>')[1].split('</section>')[0];
 const entries=[...daily.matchAll(/<template><a data-permanent href="\/365\/([^"]+)\/">\s*<img loading="lazy" src="([^"]+)"[^>]*>\s*<div><h2>[^<]+<\/h2><blockquote>(.*?)<\/blockquote>/g)];
 assert.equal(new Set(entries.map(m=>m[1])).size,12);
 for(const [,id,picture,quote] of entries){
  assert.ok(!['mi-vida','perfido-lucido-ludico'].includes(id));
  assert.ok(existsSync('dist'+picture)&&existsSync('dist/365/'+id+'/index.html'));
  const verses=book.split('id="poema-'+id+'"')[1].split('class="reader-column">')[1].split('</article>')[0];
  assert.equal(quote.split('<br>').length,2);
  assert.ok(verses.replace(/<[^>]+>/g,'').replace(/\s/g,'').startsWith(quote.replace('<br>','').replace(/\s/g,'')));
 }
});

test('Inicio lleva al paseo desde la fachada, el botón y ambos menús sin un índice intermedio',()=>{
 const home=read('dist/index.html');
 const main=home.split('class="forecourt">')[1].split('<figure>')[0];
 const visit='/museo/sala/';
 for(const name of ['portico','admission']){
  assert.ok(main.includes(`class="${name}" href="${visit}"`));
 }
 assert.match(main,/src="\/img\/atrio\/portico\.webp"[^>]*fetchpriority="high"/);
 for(const name of ['Principal','Menú']){
  const nav=home.split(`aria-label="${name}">`)[1].split('</nav>')[0];
  assert.ok(nav.includes(`href="${visit}">Museo</a>`));
  assert.ok(nav.includes('href="/museo/coleccion/"'));
  assert.doesNotMatch(nav,/Índice del museo|Recorrido completo/);
 }
 assert.ok(!existsSync('dist/museo/index.html'));
 assert.match(read('dist'+visit+'index.html'),/id="atrio" data-engine=/);
 assert.doesNotMatch(home,/src="\/motor-/);
});
