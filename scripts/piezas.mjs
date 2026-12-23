import {additions} from './lote.mjs';
import {readFileSync} from 'node:fs';
const works=JSON.parse(readFileSync('editorial/piezas/MANIFIESTO.json')).obras;
const alt=[
 'Planos translúcidos de color ciruela convergen en un destello ámbar',
 'Dos edades del mismo hombre frente a frente en la penumbra de una mesa',
 'En el camerino vacío, una nariz roja y una mochila ante el espejo',
 'Un espejo dorado repite el gabinete entre la luna, la carpa y una máscara',
 'Un altar de luz frente al reclinatorio vacío y una escultura inacabada',
 'Piano cubista entre olas, partituras y una pieza de ajedrez',
 'Una sala suspendida y un umbral iluminado',
 'Una terraza nocturna con un hombre y un perro dormido',
 'Un banquete blanco frente al disco naranja y la cruz',
 'Remolinos de lavanda, azul y rosa pálido'
];
export const pieces=new Map(works.map(({id_editorial:id,poema,dimensiones},i)=>{
 const key=id.slice(6);
 return [id,{key,poema,alt:alt[i],dimensiones,cover:`/img/piezas/${key}.webp`,page:`/365/${key}/`}];
}));
export const mainWork=pieces.get('poema-perfido-lucido-ludico');
function painting({cover,alt,dimensiones:[w,h]},small=false){
 const mini=cover.replace('.webp','-mini.webp');
 return `<img width="${w}" height="${h}" alt="${alt}" src="${small?mini:cover}" ${small?'loading="lazy"':`srcset="${mini} 600w, ${cover} ${w}w" sizes="(max-width:760px) 92vw, 60vw" fetchpriority="high"`}>`;
}
export function wall(home=false){
 const titles={album:'Hogar',pared:'Mi vida',pausa:'Volver, volver, volver',carta:'amour fou'};
 const recent=[...additions.values()].filter(w=>!w.act);
 const catalog=[...pieces.values(),...recent.filter(w=>w.key!=='mi-vida'),...recent.filter(w=>w.key==='mi-vida')].filter(w=>!home||w!==mainWork);
 return `<section class="prints" id="pinturas"><h2>Poemas ilustrados</h2><div>${catalog.map(w=>`<a href="${w.page}">${painting(w,true)}<span>${w.poema||titles[w.style]}</span></a>`).join('')}</div></section>`;
}
export function front(){
 const w=mainWork;
 return `<section class="mechanic">
 <div class="edition"><a href="/museo/">Museo</a><i></i><span>Diego Domínguez</span></div>
 <h1>Naranja <em>mecánica</em></h1>
 <div class="cinema"><button data-study aria-label="Contemplar Naranja mecánica">${painting(w)}</button></div>
 <nav aria-label="Accesos principales"><a href="/museo/coleccion/">Colección</a><a href="${w.page}">Leer el poema →</a><a href="/365/">365 poemas</a></nav>
 </section>`;
}

function interior(k,lines,title,date){
 if(k==='antesala-de-mi-muerte'){
   const cuts=[0,16,30,37,42];
   if(lines.length!==42)throw Error(k);
   const scenes=['La inmovilidad','La fortuna inesperada','El mundo invertido','La llegada'];
   const descriptions=['Un hombre frente a tres pantallas en una sala oscura','Una mano ofrece billetes junto al girasol','Un cielo invertido sobre el pavimento mojado','Una mujer llega al velatorio'];
   const images=scenes.map((name,i)=>`<figure ${i?'hidden':''}><button data-study aria-label="Ampliar ${name}"><img width="1672" height="941" src="/img/piezas/antesala-${i+1}.webp" alt="${descriptions[i]}" ${i?'loading="lazy"':'fetchpriority="high"'}></button><figcaption>${i+1} / 4 · ${name}</figcaption></figure>`).join('');
   const parts=scenes.map((_,i)=>`<p>${lines.slice(cuts[i],cuts[i+1]).join('<br>\n')}</p>`).join('\n');
   return `<div class="chamber" data-chamber>${images}<div><header><h1 tabindex="-1">${title}</h1>${date}</header>
   <div class="reader-verses"><div class="reader-column" aria-live="polite">${parts}</div></div>
   <nav aria-label="Escenas" hidden><button>← Anterior</button><button>Continuar →</button><a href="/museo/#pinturas">Museo →</a></nav></div></div>`;
 }
 const template=readFileSync('editorial/piezas/'+k+'.html','utf8');
 let count=0;
 const html=template.replace('{{title}}',title).replace('{{date}}',date)
  .replace(/{{(\d+)(?::([^}]+))?}}/g,(_,i,word)=>{
    if(+i!==count++ || word&&!lines[i].includes(word))throw Error(k+' '+i);
    return word?lines[i].replace(word,`<span class="accent">${word}</span>`):lines[i];
  });
 if(count!==lines.length)throw Error(k);
 return `<div class="surface">${html}</div>`;
}

const echoes=[
 ['Contradicción','perfecta-contradiccion'],['prestidigitador','perfecta-contradiccion'],
 ['Astromelia','romanticismo'],['anhedonia','mal-augurio'],['cenit','buscando-el-cenit'],
 ['purgar','purgar'],['boreal','pasado'],['Evidente vidente miente','pseudo-amor'],
 ['odio el caos, tu mirarme','odio-el-caos-tu-mirarme'],['Inefables instantes infinitos','introspeccion'],
 ['absoluto amor absurdo','absoluto-amor-absurdo'],['No, no, no. No','2074'],['Mamá, sal de mi','2074']
];
function dialogue(lines,lookup,e){
 const ends=[0,6,7,11,15,17,27,31,39,41,43,46,50,56,60,87,90];
 return ends.slice(0,-1).map((start,i)=>{
   const side=/^(AD|D) /.exec(lines[start])?.[1]||'';
   let body=lines.slice(start,ends[i+1]).join('<br>\n').replace(/^(AD|D) /,'<b>$1</b> ');
   echoes.forEach(([quote,slug],j)=>{
     if(!body.includes(quote))return;
     const source=lookup('poema-'+slug);
     if(slug!=='2074'&&![source.titulo,...source.lines].some(t=>t.toLowerCase().includes(quote.toLowerCase())))throw Error(quote);
     body=body.replace(quote,`<button id="eco-${j}" class="echo" data-target="${source.url}" data-name="${e(source.titulo)}" aria-haspopup="dialog">${quote}</button>`);
   });
   return `<p class="turn-${i} ${side}">${body}</p>`;
 }).join('\n');
}
export function reading(p,lookup,e){
 const w=pieces.get(p.id),k=w.key;
 const date=p.article.match(/<time.*?<\/time>/)[0];
 const title=`<header><small>365 días, 365 poemas</small><h1 tabindex="-1">${e(p.titulo)}</h1>${date}</header>`;
 const lines=p.lines.map(e);
 let body=p.article.match(/<p>[\s\S]*?<\/p>/g).join('\n').replace(/<\/?strong>/g,'');
 if(k==="a-dios")body=body.replace("sin vivir?<br>","sin vivir?</p><p>");
 let aside=title,after='';
 if(k==='soliloquio'){
   body=[0,4,8].map(i=>'<p>'+lines.slice(i,i+4).join('<br>\n')+'</p>').join('\n');
   after=`<figure>${painting(w)}<figcaption>Pasado <i></i> Futuro</figcaption></figure>`;
 }
 if(k==='funcion-de-circo')aside=`<div>${title}<img class="pista" src="/img/piezas/pista.svg" alt="Una nariz roja en la pista ovalada vacía"><small>28 / 02</small></div>`;
 if(k==='absurdo'){
   aside=`<div class="mirror">${title}<div class="goldframe">${painting(w)}</div><small>Ecos en los versos</small><em>Selecciona una palabra subrayada.</em></div>`;
   body=dialogue(lines,lookup,e);
 }
 const custom=works.slice(5).some(w=>w.id_editorial===p.id);
 const text=`<div class="reader-verses"><div class="reader-column">${body}</div></div>`;
 return `<div class="piece-tools"><a href="/museo/#pinturas">← Museo</a><a href="/365/?texto#${p.id}">Libro</a>
 <button data-step-size="-1" aria-label="A− Reducir letra">A−</button><button data-step-size="1" aria-label="A+ Aumentar letra">A+</button>
 <button data-expand aria-pressed="false">Pantalla completa</button></div>
 <article id="${p.id}" data-poem><div id="original" class="painting ${k}"><div class="canvas">${custom?interior(k,lines,e(p.titulo),date):k==='soliloquio'?`<div>${title}${text}</div>`:aside+text}${after}</div></div></article>
 <dialog id="echo-note" aria-labelledby="echo-heading"><form method="dialog"><button autofocus>Cerrar ×</button></form><h2 id="echo-heading">Eco de lectura</h2><p></p><a></a></dialog>`;
}
