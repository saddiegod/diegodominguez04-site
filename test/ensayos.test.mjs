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
