import {build as bundle} from 'esbuild';
import {edition} from './novelas.mjs';
import {ensayos} from './ensayos.mjs';
import {memoria} from './memoria.mjs';
import { library, bookMarkup, dates, fragments, social, fonts } from './biblioteca.mjs';
import { readdirSync, readFileSync, mkdirSync, writeFileSync, cpSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { exhibitionPages } from './exposiciones.mjs';

const read = file => readFileSync(file, 'utf8');
const parts = Object.fromEntries(['head','header','footer'].map(name => [name, read('src/_partials/'+name+'.html')]));
const urls = [];
const versions = new Map();
const appendices = JSON.parse(read('editorial/apendices.json'));
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const publicLink = value => typeof value === 'string' && /^\/(?![\/\\])[^\s]*$/.test(value);
function appendix(url) {
  const items = (appendices[url]?.entradas ?? [])
    .filter(item => item.estado === 'confirmada' && publicLink(item.href) && item.titulo);
  if (!items.length) return '';
  const heading = url === '/justicia-justa/' ? 'Documentos disponibles' : 'Notas al margen';
  const list = items.map(item => '<li><a href="' + escape(item.href) + '">' +
    escape(item.titulo) + '</a></li>').join('');
  const visibility = appendices[url].discreto === true ? ' class="editorial-appendix editorial-appendix-discrete wrap"' : ' class="editorial-appendix wrap"';
  return '<aside' + visibility + '><details><summary>' + heading + '</summary><ul>' + list + '</ul></details></aside>';
}
const poemCount = JSON.parse(read('data/poemas.json')).length;
const origin = 'https://diegodominguez2004.com';
rmSync('dist', {recursive:true, force:true});
mkdirSync('dist');
const {outputFiles:[engine]}=await bundle({entryPoints:['atrio/visita.js'],bundle:true,format:'esm',minify:true,write:false,target:'es2020'});
const enginePath='/motor-'+createHash('sha256').update(engine.contents).digest('hex').slice(0,12)+'.js';
writeFileSync('dist'+enginePath,engine.contents);
await fonts();
function build(dir = '') {
  for (const item of readdirSync(join('src',dir),{withFileTypes:true})) {
    if ((!dir && ['tienda','compra-365','compra-como'].includes(item.name)) || item.name.startsWith('_')) continue;
    const name = dir ? dir + '/' + item.name : item.name;
    if(item.isDirectory()){build(name);continue;}
    const source = join('src',name);
    const destination = join('dist',name);
    if (name.endsWith('.html')) {
      const url = '/' + name.replace(/index\.html$/,'');
      let page = read(source);
      if (url === '/365/') {
        page = bookMarkup(page,escape).replaceAll('https://diegodominguez2004.com/"', 'https://diegodominguez2004.com/365/"');
      }
      writePage(url, destination, page, source);
    } else {
      mkdirSync(dirname(destination),{recursive:true});
      if (name === 'img/fases/anoxia-cielo.svg' || name === 'img/fases/orbita-cielo.svg') {
        writeFileSync(destination, read(source).replace('<!-- luna -->', () => read('editorial/luna.svg')));
      } else {
        cpSync(source,destination);
      }
    }
  }
}
function writePage(url, destination, html, source) {
  let page = html.replace('id="atrio"','id="atrio" data-engine="'+enginePath+'"').replace(/<!-- (head|header|footer) -->/g,(_, key)=>{
    if(key === "footer") return parts.footer.replace('class="site-footer">',()=>'class="site-footer">'+memoria(url));
    if(key !== "header") return parts[key];
    return parts.header.replaceAll('href="'+url+'">','href="'+url+'" aria-current="page">');
  });
  page = page.replace('<!-- editorial-appendix -->', () => appendix(url));
  page = page.replaceAll('{{poem-count}}', String(poemCount));
  page = page.replaceAll('{{date-count}}',String(dates.size));
  if(url==='/manifiesto/')page=page.replace('<!-- propuesta -->',()=>read('editorial/manifiesto-provisional.html'));
  if(url==='/blog/')page=page.replace('<!-- ensayos -->',()=>ensayos()+fragments());
  else if(/^\/blog\/[^/]+\/$/.test(url)){
    page=page.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,()=>ensayos(url));
  }
  const title=page.match(/<title>(.*?)<\/title>/)?.[1] || 'Diego Domínguez';
  const canonical=origin+url;
  const desc=page.match(/<meta name="description" content="([^"]+)"/)?.[1] || title;
  const img=origin+social(url,escape);
  if (url==='/365/' || url==='/archivo/')page=page.replace(/<meta property="og:url"[^>]+>/,`<meta property="og:url" content="${canonical}">`);
  const add=[];
  if(!page.includes('rel="canonical"')) add.push(`<link rel="canonical" href="${canonical}">`);
  if(!page.includes('meta name="description"')) add.push(`<meta name="description" content="${desc}">`);
  if(!page.includes('property="og:title"')) add.push(`<meta property="og:type" content="article"><meta property="og:title" content="${title}"><meta property="og:url" content="${canonical}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${img}">`);
  if(url.startsWith('/365/') || url.startsWith('/obra/')) add.push(`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':url==='/365/'?'Book':'CreativeWork',name:title.split(' | ')[0],url:canonical,inLanguage:'es',author:{'@type':'Person',name:'Diego Domínguez'}}).replaceAll('<','\\\\u003c')}</script>`);
  if(page.includes('class="visit"')||page.includes('class="triptych"'))add.push('<link rel="stylesheet" href="/css/lote.css">');
  if(/class="(painting |prints")/.test(page))add.push('<link rel="stylesheet" href="/css/piezas.css">');
  const work=page.match(/class="painting ([\w-]+)"/)?.[1];
  if(work && ['piano','psicopata-americano','perfido-lucido-ludico','meliflua-melopea-musitando'].includes(work))
    add.push(`<link rel="stylesheet" href="/css/${work}.css">`);
  if(['/365/','/365/valentine/','/cuaderno/','/404.html'].includes(url))
    page=page.replace('<head>','<head><script defer src="/js/folios.js"></script>');
  const poetry=url.startsWith('/365/') || page.includes('data-exhibition-reader') ? '<link rel="stylesheet" href="/css/poesia.css"><script defer src="/js/poesia.js"></script>' : '';
  if(!url.startsWith('/museo/sala/')&&!page.includes('class="point-page"')){
    page=page.replace('</head>','<link rel="stylesheet" href="/css/institucion.css"><script defer src="/js/institucion.js"></script></head>');
  }
  if(url.startsWith('/museo/sala/')) page=page.replace('</head>',add.join('\n')+'</head>');
  else page=page.replace('</head>',add.join('\n')+'<link rel="stylesheet" href="/css/nocturno.css"><link rel="stylesheet" href="/css/galeria.css">'+poetry+'<script defer src="/js/galeria.js"></script><script defer src="/js/ambiente.js"></script></head>');
  if(page.includes('class="site-footer"'))page=page.replace('</head>','<link rel="stylesheet" href="/css/umbral.css"><script src="/js/umbral.js" defer></script></head>');
  if(page.includes('class="site-footer"'))page=page.replace('</body>','<script src="/js/comun.js" defer></script></body>');
  if (url==='/') page=page
    .replaceAll('<a href="/museo/">Museo</a>','<a href="/museo/sala/">Museo</a>')
    .replace('<a href="/museo/sala/">Recorrer las salas</a>','<a href="/museo/">Índice del museo</a>')
    .replace(/<a class="wordmark"[^>]*>[\s\S]*?<\/a>/,'<a class="wordmark" href="/" aria-label="Diego Domínguez · Inicio">dd.</a>');
  if (url!=='/conoceme/' && !url.startsWith('/museo/sala/')) {
    page=page.replace('</head>','<link rel="stylesheet" href="/css/salas.css"></head>');
  }
  if(page.includes('class="imprint"')||page.includes('class="memory-sign signet"')){
    page=page.replace('</head>','<link rel="stylesheet" href="/css/margenes.css"></head>');
  }
  if(url==='/la-huida/'||url==='/justicia-justa/')page=edition(url,page);
  if(url==='/manifiesto/')page=page.replace('</head>','<link rel="stylesheet" href="/css/manifiesto.css"></head>');
  if(url.startsWith('/blog/'))page=page.replace('</head>','<link rel="stylesheet" href="/css/ensayos.css"></head>');
  if(url==='/365/')page=page.replace('</head>','<link rel="stylesheet" href="/css/libro.css"></head>');
  if(url==='/365/'||page.includes('class="sheet edition"'))page=page.replace('</head>','<link rel="stylesheet" href="/css/lectura.css"></head>');
  page = page.replace(/(href|src)="(\/(?:js|css)\/[^"?]+)"/g, (_,attr,path) => {
    if (!versions.has(path)) versions.set(path,createHash('sha256').update(read('src'+path)).digest('hex').slice(0,12));
    const version = versions.get(path);
    return attr+'="'+path+'?v='+version+'"';
  });
  mkdirSync(dirname(destination),{recursive:true});
  writeFileSync(destination,page);
  if (url.startsWith('/obra/colecciones/') && page.includes('<link rel="canonical" href="'+origin+'/365/')) return;
  if (!url.endsWith('/') || /^\/(punto|reporte|archivo)\//.test(url)) return;
  const date = source && execFileSync('git',['log','-1','--format=%cs','--',source],{encoding:'utf8'}).trim();
  urls.push('<url><loc>'+origin+url+'</loc>'+(date?'<lastmod>'+date+'</lastmod>':'')+'</url>');
}
build();
const pages=exhibitionPages(escape);
library(pages,escape);
for(const {id_editorial} of JSON.parse(read("editorial/piezas/MANIFIESTO.json")).obras){
  const name=id_editorial.slice(6)+'.png';
  cpSync('editorial/piezas/'+name,'dist/img/piezas/'+name);
}
for(const name of ['antesala-1.png','antesala-2.jpg','antesala-3.jpg','antesala-4.jpg']){
  cpSync('editorial/piezas/'+name,'dist/img/piezas/'+name);
}
for (const [url, page] of pages) {
  writePage(url, join('dist', url.slice(1), 'index.html'), page);
}
cpSync("data","dist/data",{recursive:true});
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('\n')+'</urlset>\n');

const glossary = [...read('src/glosario/index.html').matchAll(/<article class="entry-glos" id="([^"]+)">\s*<h2>([^<]+)<\/h2>/g)]
  .map(([, id, term]) => [term, id]);
writeFileSync('dist/data/glosario.json', JSON.stringify(glossary));
const publishedPoems = new Set(JSON.parse(read('data/poemas.json')).map(poem => poem.id));
const associations = JSON.parse(read('editorial/constelaciones.json'))
  .filter(entry => entry.estado === 'confirmada' && publishedPoems.has(entry.poema) && typeof entry.tema === 'string' && entry.tema.trim())
  .map(({ poema, tema }) => ({ poema, tema }));
writeFileSync('dist/data/constelaciones.json', JSON.stringify(associations));

for(const file of ['_headers','_redirects','_routes.json'])cpSync('server/'+file,'dist/'+file);
