import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join,relative} from 'node:path';

const origin='https://diegodominguez2004.com';
const files=readdirSync('dist',{recursive:true,withFileTypes:true})
  .filter(entry=>entry.isFile())
  .map(entry=>'/'+relative('dist',join(entry.parentPath,entry.name)).replaceAll('\\','/'));
const routes=new Set(files);
const pages=new Map();

for(const file of files.filter(path=>path.endsWith('.html'))){
  const route=file.replace(/index\.html$/,'');
  const html=readFileSync('dist'+file,'utf8');
  routes.add(route);
  pages.set(route,html);
}

test('Cada página generada tiene identificadores únicos',()=>{
  assert.ok(pages.size>0);
  for(const [path,html] of pages){
    const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,path);
  }
});

// Estas vistas se activan mediante el fragmento de la URL en lugar de un id.
function hasDestination(path,html,hash){
  if(html.includes(' id="'+hash+'"'))return true;
  if(path==='/museo/coleccion/')return html.includes('data-work="'+hash+'"');
  if(path.startsWith('/museo/sala/'))return hash==='sala'&&html.includes('id="room"');
  if(path==='/365/mi-vida/')return hash==='pasillo'&&html.includes('class="corridor"');
  return /\/(sonrisa|tristeza)\/$/.test(path)&&/^\d{3}$/.test(hash)
    &&html.includes('href="#'+hash+'" data-src=');
}

test('Enlaces, imágenes, recursos y fragmentos apuntan a destinos internos válidos',()=>{
  const missing=new Set();
  function check(from,ref){
    const url=new URL(ref,origin+from);
    if(url.origin!==origin)return;
    const path=decodeURIComponent(url.pathname);
    const route=path.replace(/index\.html$/,'');
    const hash=decodeURIComponent(url.hash.slice(1));
    if(!routes.has(path)||(hash&&pages.has(route)&&!hasDestination(route,pages.get(route),hash))){
      missing.add(from+' → '+ref);
    }
  }
  for(const [path,html] of pages){
    for(const [,ref] of html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g))check(path,ref);
    for(const [,set] of html.matchAll(/\ssrcset="([^"]+)"/g)){
      for(const option of set.split(','))check(path,option.trim().split(/\s+/)[0]);
    }
  }
  for(const path of files.filter(path=>path.endsWith('.css'))){
    const css=readFileSync('dist'+path,'utf8');
    for(const [,ref] of css.matchAll(/url\(['"]?([^()"']+)['"]?\)/g))check(path,ref);
  }
  assert.deepEqual([...missing],[]);
});
test('El museo abre la sala 3D y los índices retirados redirigen a ella',()=>{
  const redirects=readFileSync('dist/_redirects','utf8').split('\n');
  const sitemap=readFileSync('dist/sitemap.xml','utf8');
  for(const from of ['/museo/','/museo/recorrido/']){
    assert.ok(!pages.has(from));
    assert.ok(!sitemap.includes(origin+from+'</loc>'));
    for(const url of [from,from.slice(0,-1),from+'index.html'])assert.ok(redirects.includes(url+' /museo/sala/ 301'),url);
  }
  for(const [path,html] of pages){
    assert.doesNotMatch(html,/Recorrido completo|ruta=museo|href="\/museo\/(?:recorrido\/)?[#"]/i,path);
    if(html.includes('id="nav-overlay"')){
      const menu=html.split('aria-label="Menú">')[1].split('</nav>')[0];
      const footer=html.split('aria-label="Enlaces secundarios">')[1].split('</nav>')[0];
      assert.ok(menu.includes('href="/museo/sala/"'),path);
      assert.ok(menu.includes('href="/museo/coleccion/"'),path);
      assert.ok(menu.includes('href="/punto/"'),path);
      for(const route of ['glosario','correspondencia','musica']){
        const link='href="/'+route+'/"';
        assert.ok(!menu.includes(link)&&footer.includes(link),path+' · '+route);
      }
    }
  }
  for(const path of ['/obra/','/punto/','/ediciones/naranja/']){
    const main=pages.get(path).split('<main')[1].split('</main>')[0];
    assert.match(main,/href="\/museo\/sala\/">[← ]*Museo</,path);
  }
  assert.match(pages.get('/museo/sala/'),/href="\/">← Salir/);
});
