import {readFileSync} from 'node:fs';
const works=JSON.parse(readFileSync('editorial/piezas/MANIFIESTO.json')).obras;
const alt=[
 'Planos translúcidos de color ciruela convergen en un destello ámbar',
 'Dos edades del mismo hombre frente a frente en la penumbra de una mesa',
 'En el camerino vacío, una nariz roja y una mochila ante el espejo',
 'Un espejo dorado repite el gabinete entre la luna, la carpa y una máscara',
 'Un altar de luz frente al reclinatorio vacío y una escultura inacabada'
];
export const pieces=new Map(works.map(({id_editorial:id,poema,dimensiones},i)=>{
 const key=id.slice(6);
 return [id,{key,poema,alt:alt[i],dimensiones,cover:`/img/piezas/${key}.webp`,page:`/365/${key}/`}];
}));
export const mainWork=pieces.get('poema-absurdo');
function painting({cover,alt,dimensiones:[w,h]},small=false){
 const mini=cover.replace('.webp','-mini.webp');
 return `<img width="${w}" height="${h}" alt="${alt}" src="${small?mini:cover}" ${small?'loading="lazy"':`srcset="${mini} 600w, ${cover} ${w}w" sizes="(max-width:760px) 92vw, 52vw" fetchpriority="high"`}>`;
}
export function wall(home=false){
 return `<section class="prints" id="pinturas"><h2>Poemas ilustrados</h2><div>${[...pieces.values()].filter(w=>!home||w!==mainWork).map(w=>`<a href="${w.page}">${painting(w,true)}<span>${w.poema}</span></a>`).join('')}</div></section>`;
}
export function front(){
 const w=mainWork;
 return `<section class="cabinet">
 <div><a class="inscription" href="/museo/">Museo &nbsp; / &nbsp; Obra destacada</a>
 <h1>${w.poema}</h1>
 <blockquote>La poesía es el<br>lienzo que habla,<br>y el lienzo es la<br>poesía en silencio.</blockquote>
 <a class="enter-piece" href="${w.page}">Leer el poema <span>⟶</span></a></div>
 <button class="goldframe" data-study aria-label="Contemplar absurdo">${painting(w)}</button>
 </section><nav class="passage"><a href="/museo/">Salas del Museo</a><a href="/museo/coleccion/">Colección completa</a><a href="/365/">365 poemas</a></nav>${wall(true)}`;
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
 const text=`<div class="reader-verses"><div class="reader-column">${body}</div></div>`;
 return `<div class="piece-tools"><a href="/museo/#pinturas">← Museo</a><a href="/365/?texto#${p.id}">Libro</a>
 <button data-step-size="-1" aria-label="A− Reducir letra">A−</button><button data-step-size="1" aria-label="A+ Aumentar letra">A+</button>
 <button data-expand aria-pressed="false">Pantalla completa</button></div>
 <article id="${p.id}" data-poem><div id="original" class="painting ${k}"><div class="canvas">${k==='soliloquio'?`<div>${title}${text}</div>`:aside+text}${after}</div></div></article>
 <dialog id="echo-note" aria-labelledby="echo-heading"><form method="dialog"><button autofocus>Cerrar ×</button></form><h2 id="echo-heading">Eco de lectura</h2><p></p><a></a></dialog>`;
}
