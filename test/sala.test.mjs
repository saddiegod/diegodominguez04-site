import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {order} from '../scripts/permanente.mjs';
import {additions} from '../scripts/lote.mjs';
import {pieces} from '../scripts/piezas.mjs';

const read=path=>readFileSync(path,'utf8');
const root='/museo/sala/';
const collections=JSON.parse(read('editorial/colecciones.json'));
const book=read('src/365/index.html');
const source=id=>book.split('id="'+id+'"')[1].split('</article>')[0];
const text=html=>html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const rooms=['',...collections.map(c=>c.slug+'/'),'dios-ha-muerto/'].map(path=>read('dist'+root+path+'index.html'));
const articles=html=>[...html.matchAll(/<article class="paper" id="([^"]+)">([\s\S]*?)<\/article>/g)].map(([,key,content])=>({
  key,content,src:content.match(/class="study" href="([^"]+)"/)[1],
  verses:text(content.split('class="verses">')[1].split(/<details\b|<a class="(?:edition|study)/)[0])
}));
function compare(id,group){
  const original=source(id);
  assert.equal(group.map(a=>a.verses).join(' '),text(original.split('class="reader-verses">')[1]),id);
  for(const item of group)assert.ok(item.content.includes(original.match(/<time.*?<\/time>/)[0]),id);
}

test('Plano, accesos, imágenes y lectura estática de las cinco salas',()=>{
  assert.ok(read('dist/museo/index.html').includes('href="'+root+'"'));
  assert.deepEqual(rooms.map(html=>articles(html).length),[14,5,7,28,3]);
  for(const html of rooms){
    assert.equal(html.match(/data-total=/g).length,5);
    assert.deepEqual([...html.matchAll(/class="entry" href="#([^"]+)"/g)].map(m=>m[1]),articles(html).map(w=>w.key));
    for(const [,path] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)){
      assert.ok(existsSync('dist'+path+(path.endsWith('/')?'index.html':'')),path);
    }
    for(const [,hash] of html.matchAll(/href="#([^"]+)"/g)){
      assert.ok(hash==='sala'||html.includes('id="'+hash+'"'),hash);
    }
  }
});
test('Catorce cuadros en orden, epílogo y tríptico con tres actos íntegros',()=>{
  assert.deepEqual(articles(rooms[0]).map(w=>w.key),order);
  assert.equal(order.at(-1),'mi-vida');
  assert.ok(rooms[4].includes('/img/piezas/dios-ha-muerto.webp'));
  assert.deepEqual(articles(rooms[4]).map(w=>w.key),[1,2,3].map(n=>'dios-ha-muerto-parte-'+n));
  for(const w of [...articles(rooms[0]),...articles(rooms[4])]){
    const id='poema-'+w.key;
    assert.equal(w.src,(pieces.get(id)||additions.get(id)).cover);
    compare(id,[w]);
  }
});
test('Exposiciones en orden, grabados, cuatro escenas del marco y las dos ediciones del díptico',()=>{
  for(const [i,c] of collections.entries()){
    const all=articles(rooms[i+1]);
    const base='/img/'+(i===0?'fases':c.slug)+'/';
    for(const p of c.piezas){
      if(p.paginas){
        for(const page of p.paginas){
          const item=all.shift();
          assert.equal(item.src,base+page.file.split('/').pop());
          assert.equal(item.verses,text(page.verse));
        }
      }else{
        const group=all.splice(0,p.escenas?.length||1);
        compare(p.poema,group);
        assert.deepEqual(group.map(w=>w.src),p.escenas?.map(scene=>base+scene.archivo)||[base+p.arte+'-cielo.svg']);
        assert.ok(group[0].content.includes(base+p.arte+'-grabado.svg'));
        if(!i)assert.ok(group[0].content.includes(base+p.arte+'-objeto.svg'));
      }
    }
    assert.equal(all.length,0);
  }
});
test('Entrada caminable, miniaturas diferidas y acceso a las ediciones originales',()=>{
  assert.match(read('dist/index.html'),/class="admission" href="\/museo\/sala\/">Entrar al museo/);
  for(const html of rooms){
    const thumbs=[...html.matchAll(/data-thumb="([^"]+)" alt=""><noscript><img loading="lazy" src="([^"]+)"/g)];
    assert.equal(thumbs.length,articles(html).length);
    for(const [,file,alternative] of thumbs)assert.equal(file,alternative);
    for(const {content} of articles(html)){
      const path=content.match(/class="edition" href="([^?#"]+)/)[1];
      assert.match(read('dist'+path+'index.html'),/\/js\/site\.js/,path);
    }
  }
});

test('Portada: obra, entrada caminable y tres accesos independientes',()=>{
  const front=read('dist/index.html');
  const poster=front.split('class="proscenium">')[1].split('</section>')[0];
  assert.match(poster,/class="admission" href="\/museo\/sala\/"/);
  assert.match(poster,/data-study[\s\S]*?src="\/img\/piezas\/perfido-lucido-ludico\.webp"/);
  assert.match(poster,/<figcaption><a href="\/365\/perfido-lucido-ludico\/"/);
  const paths=[...poster.split('<nav')[1].matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(paths,['#salas','/museo/coleccion/','/museo/recorrido/']);
  for(const path of paths.slice(1))assert.ok(existsSync('dist'+path+'index.html'));
  assert.deepEqual([...front.split('id="salas"')[1].split('</section>')[0].matchAll(/data-hall="(\d+)"/g)].map(m=>m[1]),['001','002','003','004']);
});

test('Alas, cédulas independientes y relato sin interpolación',()=>{
 const notes=JSON.parse(read('editorial/cedulas.json'));
 assert.equal(Object.keys(notes).length,58);
 assert.equal(new Set(Object.values(notes).map(note=>note.titulo)).size,58);
 assert.equal(new Set(Object.values(notes).map(note=>note.texto)).size,58);
 assert.ok(rooms[4].includes(notes.triptico.titulo));
 for(const [i,html] of rooms.entries()){
   assert.doesNotMatch(html,/provisional|mirada curatorial/i);
   assert.equal(html.match(/<details class="note"><summary>Mirada crítica editorial<\/summary>/g).length,[14,5,7,28,4][i]);
   assert.equal(html.match(/id="ala-/g).length,5);
   assert.ok(html.includes('/js/ambiente.js'));
   for(const {key,content} of articles(html)){
     const {titulo,texto,detalle}=notes[key];
     for(const field of [titulo,texto,detalle])assert.ok(content.includes(field),key);
     assert.ok(!content.includes('undefined'));
   }
 }
 assert.equal(new Set(articles(rooms[4]).map(a=>a.content.split('class="note"')[1].split('</details>')[0])).size,3);
});

test('La crítica editorial es opcional y corresponde a la pieza del visor',()=>{
 const html=rooms[0];
 const catalogue=JSON.parse(html.match(/data-gallery="([^"]+)"/)[1].replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&'));
 const notes=JSON.parse(read('editorial/cedulas.json'));
 const works=catalogue.flatMap(r=>r.works);
 assert.equal(works.length,57);
 for(const w of works)assert.deepEqual(w.critique,notes[w.key]);
 for(const room of rooms){
   assert.doesNotMatch(room,/La voz del cuadro|Leer placa/i);
   assert.match(room,/Mirada crítica editorial/);
 }
 assert.match(html,/<details class="critique"><summary>Mirada crítica editorial/);
 assert.match(html,/<details class="critique ensemble" hidden>/);
 assert.ok(html.includes(notes.triptico.detalle));
 assert.equal(new Set(Object.values(notes).map(n=>n.detalle)).size,58);
});
