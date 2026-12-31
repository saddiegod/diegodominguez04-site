import {roomPages} from './sala.mjs';
import {additions,visit,epilogue,triptych,fourth} from './lote.mjs';
import {permanent,permanentOrder} from './permanente.mjs';
import {pieces,reading,mainWork} from './piezas.mjs';
import {readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs';
import {Resvg} from '@resvg/resvg-js';
import woff from 'wawoff2';

const read = f => readFileSync(f,'utf8');
const collections = JSON.parse(read('editorial/colecciones.json'));
const art = new Map();
const images = new Map();
for (const c of collections) {
  const url='/obra/colecciones/'+c.slug+'/';
  images.set(url,c.portada);
  if(c.destacada) images.set('/',c.portada);
  for(const p of c.piezas) {
    const page=url+p.poema.slice(6)+'/';
    const cover=p.paginas ? p.paginas.find(r=>r.number===p.portada).file.replace('aprobadas/','/img/'+c.slug+'/') :
      '/img/'+(c.estilo==='lunar'?'fases':c.slug)+'/'+p.arte+'-grabado.svg';
    art.set(p.poema,{page,cover,collection:c.numero,sequence:p.paginas?.length||p.escenas?.length||1});
    images.set(page,cover);
  }
}
images.set("/",mainWork.cover);
images.set("/ediciones/naranja/",mainWork.cover);
for(const [id,{page,cover,act}] of [...pieces,...additions])art.set(id,{page,cover,collection:act?fourth.numero:undefined,sequence:1});
const articles=[...read('src/365/index.html').matchAll(/<article\b[^>]*\bid="(poema-[^"]+)"[^>]*>[\s\S]*?<\/article>/g)];
export const poems=JSON.parse(read('data/poemas.json')).map((p,i)=>{
  const [article,id]=articles[i];
  if(id!==p.id || !article.includes('datetime="'+p.fecha+'"') || !article.replaceAll('&#x27;',"'").includes('>'+p.titulo+'</h3>')) throw Error('Fuente inconsistente '+id);
  const lines=article.split('class="reader-verses">')[1].split(/<br\s*\/?>|<\/p>/).map(x=>x.replace(/<[^>]*>/g,'').trim()).filter(Boolean);
  return {...p,article,lines,art:art.get(id),url:'/365/'+id.slice(6)+'/'};
});
if (poems.length!==articles.length || new Set(poems.map(p=>p.url)).size!==articles.length) throw Error('Revisar índice');
export const dates=new Set(poems.map(p=>p.fecha));
const fragmentIds='perfecta-contradiccion absoluto-amor-absurdo absurdo filosofando-4 el-mito-de-sisifo manifiesto-del-absurdo a-mi-yo-del-pasado round-1 round-2 round-3 demonios-internos interno-al-demonio silencio eterno-resplandor fondo sonrisa tristeza pasado renacimiento olvido-y-lamento bye depresion-el-tiempo-locura-todo a-dios filosofando-1 el-superhombre-jugando-a-ser-dios dios-ha-muerto-parte-1 dios-ha-muerto-parte-2 dios-ha-muerto-parte-3 amor-desde-la-razon mirarte belleza-inmarcesible lenguaje-del-amor altar-al-amar'.split(' ').map(key=>'poema-'+key);
const permanentIds=permanentOrder.map(key=>'poema-'+key);
const museumRoute='museo';
const museum={name:'Museo · Recorrido completo',ids:[
 ...collections.flatMap(c=>c.piezas.map(w=>w.poema)),...[...additions].filter(([,w])=>w.act).map(([id])=>id),...permanentIds
]};
const byId=id=>poems.find(p=>p.id===id);
// Sólo se serializan las dos páginas vecinas de cada itinerario disponible.

const tour=(id,key)=>{
  const p=byId(id);
  const act=additions.get(id)?.act;
  if(act && key===museumRoute) return fourth.url+'?ruta='+key+'#acto-'+act;
  return p.url+'?ruta='+key;
};

function paths(p){
  const paths={};
  function include(key,ids,label,index,url){
    const i=ids.indexOf(p.id);
    if(i<0)return;
    const side=d=>{
      const id=ids[i+d];
      if(!id)return null;
      const item=byId(id);
      const cover=item.art?.cover;
      return {title:item.titulo,url:url(id),cover};
    };
    paths[key]={label,index,position:i+1,total:ids.length,prev:side(-1),next:side(1)};
  }
  include('libro',poems.toSorted((a,b)=>a.fecha.localeCompare(b.fecha)).map(item=>item.id),'Libro','/365/#poemas',id=>byId(id).url);
  include('permanente',permanentIds,'Colección','/museo/coleccion/#'+p.id.slice(6),id=>tour(id,'permanente'));
  for(const c of collections){
    include('sala',c.piezas.map(w=>w.poema),'Sala '+c.numero,'/obra/colecciones/'+c.slug+'/',id=>byId(id).art.page);
  }
  include(museumRoute,museum.ids,'Museo','/museo/recorrido/',id=>tour(id,museumRoute));
  return paths;
}
function itinerary(e){
  const stops=museum.ids.filter(id=>!(additions.get(id)?.act>1));
  return `<section id="museo" class="museum-tour">
    <a href="/museo/">← Museo</a><h1>Recorrido completo</h1>
    <a href="/museo/sala/">Caminar por las salas →</a>
    <a class="begin-route" href="${tour(stops[0],museumRoute)}">Comenzar recorrido →</a>
    ${[...collections,fourth,{titulo:'Colección permanente'}].map(c=>{
      const ids=stops.filter(id=>byId(id).art?.collection===c.numero);
      return `<section><h2>${c.numero?c.numero+' · ':''}${e(c.titulo)}</h2>
        <ol>${ids.map(id=>{
          const chapel=additions.get(id)?.act;
          return `<li><a href="${chapel?fourth.url+'?ruta=museo':tour(id,museumRoute)}">${chapel?'Dios ha muerto · I – III':e(byId(id).titulo)}</a></li>`;
        }).join('')}</ol></section>`;
    }).join('')}</section>`;
}
const monthNames='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ');
const pad=n=>String(n).padStart(2,'0');
const script=name=>`<script src="/js/${name}.js" defer></script>`;
const extras=['reading-notes','feedback','pagina'].map(script).join('');
const readerCSS='<link rel="stylesheet" href="/css/reader.css">';
const book='365 días, 365 poemas.';
export function library(pages,e){
  for(const [url,html] of roomPages(byId,collections,e))pages.set(url,html);
  function page(url,title,html,js='',description=book){
    pages.set(url,`<!doctype html><html lang="es"><head><!-- head --><title>${e(title)} | Diego Domínguez</title>
      <meta name="description" content="${e(description)}">${readerCSS}<link rel="stylesheet" href="/css/editorial.css"></head>
      <body><a class="skip" href="#contenido">Saltar al contenido</a><!-- header -->
      <main id="contenido">${html}</main><!-- footer -->${script('site')}${js}</body></html>`);
  }
  const link=(p,label)=>p ? `<a href="${p.url}">${e(label||p.titulo)}</a>`:'';
  const illustrated=poems.filter(p=>p.art);
  page(fourth.url,fourth.titulo,triptych(byId).replace('class="chapel"',`class="chapel" data-tour="${museumRoute}" data-first-act="${museum.ids.indexOf('poema-dios-ha-muerto-parte-1')+1}" data-prev="${tour(museum.ids[collections.flatMap(c=>c.piezas).length-1],museumRoute)}" data-next="${tour(permanentIds[0],museumRoute)}"`),script('reading-notes'));
  images.set(fourth.url,fourth.portada);
  const sections=[['Obras individuales',undefined],...collections.map(c=>[c.titulo,c.numero])];
  page('/museo/coleccion/','Colección completa',`${permanent(poems,e)}<div id="series" class="promenade wrap">
    <header><h2>Exposiciones</h2><p>${illustrated.length} poemas ilustrados en el Museo</p></header>
    ${sections.slice(1).map(([title,number])=>`<section><h2>${number?'<small>'+number+'</small> ':''}${e(title)}</h2><div>
      ${illustrated.filter(p=>p.art.collection===number).map(p=>`<figure>
        <button data-study aria-label="Contemplar ${e(p.titulo)}"><img ${pieces.has(p.id)?`width="${pieces.get(p.id).dimensiones[0]}" height="${pieces.get(p.id).dimensiones[1]}"`:''} src="${p.art.cover.replace('.webp','-mini.webp')}" alt="${e(pieces.get(p.id)?.alt||p.titulo)}" loading="lazy"></button>
        <figcaption><a href="${p.url}">${e(p.titulo)} →</a>${p.article.match(/<time.*?<\/time>/)[0]}</figcaption></figure>`).join('')}
    </div></section>`).join('')}
    <section class="fourth-wing"><h2><small>004</small> Dios ha muerto</h2>
      <a href="${fourth.url}"><img loading="lazy" src="${fourth.portada}" alt="Tríptico de Dios ha muerto"><span>Recorrer los tres actos →</span></a>
    </section></div>`,script("reading-notes"));
  const calendar=[31,dates.has('02-29')?29:28,31,30,31,30,31,31,30,31,30,31].map((n,m)=>{
    const days=Array.from({length:n},(_,i)=>{
      const date=pad(m+1)+'-'+pad(i+1);
      const list=poems.filter(p=>p.fecha===date);
      return list.length ? list.map(p=>`<a href="${p.url}" title="${e(p.titulo)}" aria-label="${i+1} de ${monthNames[m]} · ${e(p.titulo)}">${i+1}</a>`).join(''):'<span aria-hidden="true"></span>';
    });
    return `<section><h2>${monthNames[m]}</h2><div>${days.join('')}</div></section>`;
  }).join('');
  page('/calendario/','Calendario literario',`<div class="wrap"><header class="atlas-heading"><h1>Calendario literario</h1>
    <p><a href="/365/">${book}</a> · ${dates.size} / 365</p></header><div class="annual">${calendar}</div></div>`);
  page('/cuaderno/','Mi cuaderno',`<div class="notebook"><h1>Mi cuaderno</h1><p>En este navegador · <a href="/365/#poemas">Índice</a></p>
    <a data-resume hidden>Continuar leyendo</a><div data-notes></div>
    <button data-export>Exportar cuaderno</button> <label>Importar cuaderno <input type="file" accept=".json" data-import></label>
    <p role="status"></p></div>`,script('cuaderno'));
  page('/museo/recorrido/','Recorrido completo',itinerary(e),'','Museo Diego Domínguez · Recorrido completo');
  page('/obra/como-veo-la-vida/','Cómo veo la vida a los 17 años',`<div class="editorial-text wrap"><a href="/obra/">Obra</a><h1>Cómo veo la vida a los 17 años</h1>
    <p>2022 · 184 páginas</p><img width="300" src="/img/como.webp" alt="Portada de Cómo veo la vida a los 17 años">
    <p>El inicio de mi arte. Primer libro de la colección. Pensamientos de la adolescencia, antes de que 365 se tomara el calendario.</p></div>`);
  images.set('/obra/como-veo-la-vida/','/img/og-como.jpg');
  for(const [i,p] of poems.entries()) {
    const nav=`<nav class="sheet-nav" aria-label="Libro" data-book-id="${p.id}" data-paths="${e(JSON.stringify(paths(p)))}">${link(poems[i-1],'← Anterior')}<a href="/365/#poemas">Índice</a><a href="/cuaderno/">Mi cuaderno</a>${link(poems[i+1],'Siguiente →')}</nav>`;
    const sheet=`<div class="sheet" id="original">${p.article.replace('<h3 ','<h1 ').replace('</h3>','</h1>')}</div>`;
    if(additions.has(p.id)){
      const w=additions.get(p.id);
      const navigation=w.key===epilogue||w.act?nav.replace(/<a [^>]+>(← Anterior|Siguiente →)<\/a>/g,''):nav;
      page(p.url,p.titulo,visit(p,w)+navigation,(w.key===epilogue?script('reading-notes')+script('pagina'):extras)+script('lote'));
      images.set(p.url,w.cover);
      continue;
    }
    if(pieces.has(p.id)){
      page(p.url,p.titulo,reading(p,byId,e)+nav,extras+script("piezas"));
      images.set(p.url,p.art.cover);
      continue;
    }
    if(!p.art) {
      page(p.url,p.titulo,sheet.replace('class="sheet"','class="sheet edition"').replace('<article ',`<article data-leaf="${String(p.folio??i+1).padStart(3,'0')}" `)+nav,extras,p.titulo+' · '+p.article.match(/<time[^>]*>(.*?)</)[1]+' · '+book);
      images.set(p.url,p);
      continue;
    }
    const original=pages.get(p.art.page);
    const folio=original.includes('data-folio=');
    const content=original.replace('</main>',`</main>${folio ? sheet : ''}${nav}`)
      .replace('<figure id="'+p.id+'">','<figure>')
      .replace('</body>',(folio ? extras : script('pagina'))+'</body>')
      .replace('</head>',(folio ? readerCSS : '')+'</head>');
    pages.set(p.art.page,content.replace('https://diegodominguez2004.com'+p.art.page,'https://diegodominguez2004.com'+p.url));
    pages.set(p.url,content.replace('https://diegodominguez2004.com'+p.art.page,'https://diegodominguez2004.com'+p.url));
    images.set(p.url,p.art.cover);
  }
  const exhibits=collections.map(c=>({
    number:c.numero,poems:c.piezas.length,
    works:c.piezas.reduce((n,p)=>n+(p.paginas?.length || (p.escenas?.length||1)+1+(c.estilo==='lunar'?2+Number(!!p.detalle):0)),0)
  }));
  exhibits.push({number:'004',poems:3,works:4});
  writeFileSync('dist/data/lecturas.json',JSON.stringify({exhibits,routes:[museum],texts:[],poems:poems.map(({article,lines,...p})=>p)}));
}

function feelings(e){
  const routes=JSON.parse(read('editorial/emociones.json'));
  return '<template id="feelings"><section class="feelings"><h3>¿Cómo te sientes hoy?</h3>'+
    routes.map(({nombre,nota,poemas})=>{
      const leaves=poemas.map(key=>{
        const work=byId('poema-'+key);
        if(!work)throw Error('Poema ausente en emociones '+key);
        const number=String(poems.indexOf(work)+1).padStart(3,'0');
        return `<a href="#${work.id}" data-choice="${work.id}"><small>${number}</small><span>${e(work.titulo)}<em>${work.lines[0]}</em></span></a>`;
      });
      return `<details name="sentir"><summary>${e(nombre)}</summary><p>${e(nota)}</p>${leaves.join('')}</details>`;
    }).join('')+'</section></template>';
}

export function bookMarkup(html,e){
  const curated=JSON.parse(read('editorial/seleccion.json'));
  const choice=curated.length?'<details><summary>Selección del autor</summary>'+curated.map(id=>{
    const p=byId(id);
    return `<a href="${p.url}">${e(p.titulo)}</a>`;
  }).join(' · ')+'</details>':'';
  const links=choice+'<details class="book-links"><summary>Explorar</summary><nav><a href="/calendario/">Calendario</a><a href="/museo/recorrido/">Recorrido completo</a></nav></details>';
  const months=monthNames.map((month,i)=>{
    const entries=poems.filter(p=>p.fecha.startsWith(pad(i+1)+'-')).sort((a,b)=>a.fecha.localeCompare(b.fecha));
    if(!entries.length)return '';
    return `<details data-month><summary>${month} <span>${entries.length}</span></summary><ol>${entries.map(p=>
      `<li><a href="#${p.id}" data-poem-link><span class="folio-no">${String(p.folio??poems.indexOf(p)+1).padStart(3,'0')}</span><span>${e(p.titulo)}${p.art?'<small title="Ilustrado" aria-label="Ilustrado"> ◇</small>':''}</span><span class="reader-day">${p.fecha.slice(3)} ${month.slice(0,3).toLowerCase()}</span></a></li>`).join('')}</ol></details>`;
  }).join('');
  return html.replace(/(<div class="reader-months" data-months>)[\s\S]*?<\/div>/,(_,tag)=>tag+months+'</div>')
    .replace('<div id="catalog"></div>',()=>'<div id="catalog"></div>'+feelings(e))
    .replace('<button data-mode="day">Por día</button><button data-mode="theme">Por tema</button><button data-mode="all">Todos</button>',
      '<button data-mode="all">Todos</button><button data-mode="mood">Emoción</button><button data-mode="day">Día</button><button data-mode="theme">Tema</button><button data-mode="favorites">Favoritos</button>')
    .replace('<details class="constellations"', '<details id="constelaciones" class="constellations"')
    .replace('aria-label="Reducir letra"','aria-label="A− Reducir letra"')
    .replace('aria-label="Aumentar letra"','aria-label="A+ Aumentar letra"')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'')
    .replace(/Absurdo · 365 Días, 365 Poemas|365 días, 365 poemas (?=\|)/g,book+' ')
    .replace(/<section class="wrap reader-works">[\s\S]*?<\/section>/,'')
    .replace('<aside class="reader-index">','<aside class="reader-index"><div class="book-directory">'+links+'<a href="/cuaderno/">Mi cuaderno</a></div>')
    .replace(/<button [^>]*class="mobile-index"[^>]*>.*?<\/button>/,'')
    .replace('<img class="reader-jacket"', '<a class="binding" href="#poemas" aria-label="Ir al índice del libro"><img class="reader-jacket"')
    .replace('width="400" height="600">','width="400" height="600"></a>')
    .replace('26vw, (max-width: 760px) 160px, 256px','50vw, (max-width: 760px) 190px, 320px')
    .replace('<div class="reader-cover-actions">','<p data-mark hidden></p><div class="reader-cover-actions">')
    .replace('<div class="reader-book">','<div class="reader-book"><progress aria-label="Posición en el libro" max="'+poems.length+'" value="0"></progress>')
    .replace(/<div class="palette-options"[\s\S]*?<\/div>/,'')
    .replaceAll('Buscar por título o fecha','Título, fecha, verso o número').replace('Buscar título o fecha','Título, verso, fecha o número')
    .replace(/<article class="reader-poem" id="([^"]+)"/g,(tag,id)=>art.has(id)?tag+' data-art="'+byId(id).url+'"':tag+` data-leaf="${String(byId(id).folio??poems.indexOf(byId(id))+1).padStart(3,'0')}"`);
}

export function fragments(){
  return `<section class="fragment-picker" aria-label="Versos"><div aria-live="polite">${[...fragmentIds,...museum.ids.filter(id=>byId(id).art)].map((id,i)=>{
    const p=byId(id);
    const quote=p.lines.slice(0,2).join('\n');
    return `<div data-quote="${id}" ${i?'hidden':''}><blockquote>${quote}</blockquote><a href="${p.url}">${p.titulo} ↗</a></div>`;
  }).join('')}</div><button data-other>Otro fragmento</button><button data-keep>Guardar en Mi cuaderno</button><button data-share>Compartir</button><p role="status"></p></section>`;
}

export async function fonts() {
mkdirSync('dist/data',{recursive:true});
mkdirSync('dist/fonts',{recursive:true});
mkdirSync('dist/social',{recursive:true});
for(const family of ['outfit','fraunces','source-serif-4']){
  const path='node_modules/@fontsource/'+family+'/';
  cpSync(path+'LICENSE','dist/fonts/'+family+'.txt');
  for(const style of family==='outfit'?['normal']:['normal','italic']){
    cpSync(path+'files/'+family+'-latin-400-'+style+'.woff2','dist/fonts/'+family+'-'+style+'.woff2');
  }
}
font=await woff.decompress(readFileSync('dist/fonts/fraunces-normal.woff2'));
}
let font;
export function social(url,e){
  const item=images.get(url);
  if(!item) return '/img/og-365.jpg';
  if(typeof item==='string' && !item.endsWith('.svg')) return item;
  const filename='/social/'+(item.id || item.split('/').slice(-2).join('-').slice(0,-4))+'.png';
  const artLayer=typeof item==='string' ? read('dist'+item).replace(/<svg\b[^>]*>/,s=>`<svg x="40" y="25" width="1120" height="580" viewBox="${s.match(/viewBox="([^"]+)"/)[1]}" xmlns="http://www.w3.org/2000/svg">`) :
    [item.titulo,'Diego Domínguez'].map((line,i)=>`<text fill="#efe7d7" text-anchor="middle" font-family="Fraunces" x="600" y="${i?452:306}" font-size="${i?35:Math.min(88,1560/line.length)}">${e(line)}</text>`).join('');
  const svg=`<svg xmlns:xlink="http://www.w3.org/1999/xlink" xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#18161e"/>${artLayer}</svg>`;
  writeFileSync('dist'+filename,new Resvg(svg,{font:{fontBuffers:[Buffer.from(font)],loadSystemFonts:false,defaultFontFamily:'Fraunces'}}).render().asPng());
  return filename;
}
