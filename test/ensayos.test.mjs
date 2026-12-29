import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('Fragmentos conserva íntegros ambos ensayos y sus créditos en orden',()=>{
  const html=readFileSync('dist/blog/index.html','utf8');
  const essays=html.split('<article class="essay" id="').slice(1);
  assert.equal(essays.length,2);
  for(const [i,id] of ['el-gran-gatsby','19-dias-y-500-noches'].entries()){
    const src=readFileSync('src/blog/'+id+'/index.html','utf8');
    const body=src.split('<div class="article-body')[1].split('<nav class="article-nav"')[0];
    const actual=essays[i].split('</article>')[0];
    assert.ok(actual.startsWith(id+'"') && actual.includes('href="/blog/'+id+'/"'));
    const parts=s=>s.match(/<(p|h[23])\b[^>]*>[\s\S]*?<\/\1>/g);
    assert.ok(actual.includes(body.match(/<figcaption>.*?<\/figcaption>/s)[0]));
    assert.deepEqual(parts(actual).slice(1),parts(body.replaceAll('h2>','h3>')));
  }
});

test('Los enlaces individuales mantienen el texto, las fechas y la fotografía acreditada',()=>{
  for(const [slug,date] of [['el-gran-gatsby','2026-02-25'],['19-dias-y-500-noches','2026-02-24']]){
    const original=readFileSync('src/blog/'+slug+'/index.html','utf8');
    const page=readFileSync('dist/blog/'+slug+'/index.html','utf8');
    const body=original.split('<div class="article-body')[1].split('<nav class="article-nav"')[0];
    const parts=s=>s.match(/<(p|h2)\b[^>]*>[\s\S]*?<\/\1>/g);
    assert.deepEqual(parts(page.split('<div class="essay-copy">')[1].split('</article>')[0]),parts(body));
    assert.ok(page.includes('<time datetime="'+date+'">')&&page.includes(body.match(/<figcaption>.*?<\/figcaption>/s)[0]));
    if(slug.startsWith('19-')){
      assert.ok(page.includes('Federico Carranza Carvajal')&&page.includes('CC BY-SA 2.0'));
      assert.ok(readFileSync('dist/img/sabina-medellin.jpg').equals(readFileSync('src/img/sabina-medellin.jpg')));
    }
  }
});
