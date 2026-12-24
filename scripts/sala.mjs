import {pieces} from './piezas.mjs';

export const selection=['antesala-de-mi-muerte','soliloquio','funcion-de-circo','piano','a-dios'];

export function roomPage(poems,escape){
  const works=selection.map(slug=>{
    const id='poema-'+slug;
    const poem=poems.find(p=>p.id===id);
    const painting=pieces.get(id);
    const date=poem.article.match(/<time.*?<\/time>/)[0];
    const verses=poem.article.split('class="reader-verses">')[1].split('</article>')[0];
    return {...painting,date,verses,title:escape(poem.titulo)};
  });
  const image=(w,small)=>`<img loading="lazy" src="${small?w.cover.replace('.webp','-mini.webp'):w.cover}" alt="${small?'':escape(w.alt)}" width="${w.dimensiones[0]}" height="${w.dimensiones[1]}">`;
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Sala de la colección permanente | Diego Domínguez</title>
<link rel="icon" href="/img/favicon.svg">
<link rel="stylesheet" href="/css/tipos.css"><link rel="stylesheet" href="/css/sala.css">
<script src="/js/sala.js" defer></script></head>
<body>
<header><a href="/museo/">← Salir</a><button hidden data-home>Centrar</button><a href="#lista">Lista de obras</a></header>
<main>
<section id="room" hidden aria-label="Sala de la colección permanente">
  <div id="viewport" aria-hidden="true"></div>
  <p id="hint">Desliza para mirar · Toca el piso para caminar</p>
  <nav class="rail" aria-label="Visita">
    <button data-step="-1" aria-label="Obra anterior">←</button>
    <button id="approach" aria-live="polite"></button>
    <button data-step="1" aria-label="Obra siguiente">→</button>
  </nav>
</section>
<section id="lista" class="paper"><small>Colección permanente</small><h1>Lista de obras</h1>
${works.map((w,i)=>`<a class="entry" href="#${w.key}"><span>0${i+1}</span>${image(w,true)}<em>${w.title}</em></a>`).join('')}
</section>
${works.map((w,i)=>`<article class="paper" id="${w.key}">
${image(w,false)}<h2 tabindex="-1">${w.title}</h2>${w.date}
<div class="verses">${w.verses}
<a class="edition" href="${w.page}?ruta=permanente">Edición ilustrada ↗</a>
<nav class="rail" aria-label="Lectura">
<a aria-label="Poema anterior" href="#${works[(i+works.length-1)%works.length].key}">←</a>
<a href="#lista" data-back>Lista de obras</a>
<a aria-label="Poema siguiente" href="#${works[(i+1)%works.length].key}">→</a>
</nav></article>`).join('')}
</main></body></html>`;
}