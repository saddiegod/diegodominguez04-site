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