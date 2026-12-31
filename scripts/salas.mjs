import {fourth} from './lote.mjs';
import {pieces,mainWork} from './piezas.mjs';
import {additions} from './lote.mjs';
import {order} from './permanente.mjs';

export function home(c, collections, e, source) {
  const w=mainWork;
  const titles={album:'Hogar',pared:'Mi vida',pausa:'Volver, volver, volver',carta:'amour fou'};
  const works=order.map(key=>pieces.get('poema-'+key)||additions.get('poema-'+key));
  // El vestíbulo no adelanta el epílogo ni repite el cartel de entrada.
  const today=works.flatMap((piece,i)=>{
    if(['mi-vida','perfido-lucido-ludico'].includes(order[i]))return [];
    const poem=source.get('poema-'+order[i]);
    const lines=poem.split('class="reader-column">')[1].split('</p>')[0]
      .split('<br>').slice(0,2).map(line=>line.replace(/<[^>]+>/g,'').trim());
    return `<template><a data-permanent href="${piece.page}">
      <img loading="lazy" src="${piece.cover.replace('.webp','-mini.webp')}" alt="${e(piece.alt||'')}">
      <div><h2>${e(piece.poema||titles[piece.style])}</h2><blockquote>${lines.join('<br>')}</blockquote>
      <span>Leer la obra <i aria-hidden="true">↗</i></span></div></a></template>`;
  }).join('');
  return `<main id="contenido" class="vestibule">
    <section class="proscenium">
      <div class="forecourt">
        <h1><span>Museo literario</span> Diego<br> <em>Domínguez</em></h1>
        <a class="portico" href="/museo/sala/" aria-label="Entrar por el pórtico del museo">
          <svg class="meridian" aria-hidden="true" viewBox="0 0 500 440" fill="none" stroke="currentColor">
            <g stroke-width=".55" opacity=".55">
              <ellipse cx="250" cy="211" rx="314" ry="132" transform="rotate(-32 250 211)"/>
              <ellipse cx="250" cy="211" rx="314" ry="132" transform="rotate(32 250 211)" stroke-dasharray="1 5"/>
            </g>
            <g stroke-width="1.15">
              <path d="M38 21q0 13-9 13 9 0 9 13 0-13 9-13-9 0-9-13Z M430-5q0 10-7 10 7 0 7 10 0-10 7-10-7 0-7-10Z"/>
              <circle cx="10" cy="88" r="2"/><circle cx="398" cy="28" r="1"/><circle cx="467" cy="64" r="2"/>
            </g>
          </svg>
          <div><img src="/img/atrio/portico.webp" width="1280" height="800" alt="" fetchpriority="high"></div>
        </a>
        <div class="invitation">
          <a class="admission" href="/museo/sala/">Entrar al museo <span aria-hidden="true">⟶</span></a>
          <small>Recorrido libre en 3D</small>
        </div>
      </div>
      <figure>
        <div class="poster-art">
        <button data-study aria-label="Contemplar Naranja mecánica">
          <img src="${w.cover}" srcset="${w.cover.replace('.webp','-mini.webp')} 600w, ${w.cover} 1672w" sizes="(max-width:800px) 100px, 9vw" alt="${w.alt}" width="1672" height="941" loading="lazy">
        </button></div>
        <figcaption><a href="${w.page}" data-permanent>Naranja <em>mecánica</em> <span>Leer poema</span></a></figcaption>
      </figure>
      <nav aria-label="Accesos del vestíbulo">
        <a href="#salas"><i aria-hidden="true">01</i> Exposiciones</a>
        <a href="/museo/coleccion/"><i aria-hidden="true">02</i> Colección permanente</a>
        <a href="/museo/recorrido/"><i aria-hidden="true">03</i> Recorrido completo</a>
      </nav>
    </section>
    <section data-daily hidden><p>Obra del día <time></time></p>${today}</section>
    <section id="salas" class="directory">
      <h2>Exposiciones</h2>
      ${[...collections,fourth].map(room=>`<a href="${room.url}" data-hall="${room.numero}">
        <small>${room.numero}</small><span>${e(room.titulo)}</span>
        <img src="${room.portada.replace('.webp','-mini.webp')}" loading="lazy" alt="">
        <b aria-hidden="true"></b></a>`).join('')}
    </section>
    <section id="pinturas" class="directory">
      <h2><a href="/museo/coleccion/">Colección permanente →</a></h2>
      <details><summary>Índice de pinturas</summary>
      ${works.map(w=>`<a data-permanent href="${w.page}"><img width="96" height="64" src="${w.cover.replace('.webp','-mini.webp')}" loading="lazy" alt=""><span>${w.poema==='Naranja mecánica'?'Naranja <em>mecánica</em>':e(w.poema||titles[w.style])}</span></a>`).join('')}
      </details>
    </section>
    <section class="frontispiece">
      <a href="/365/" aria-label="Abrir 365 días, 365 poemas"><img src="/img/portada-sisifo-400.webp" alt="Sísifo" loading="lazy"></a>
      <div><p>El libro &nbsp; / &nbsp; {{poem-count}} poemas</p><h2>365 días,<br><em>365 poemas.</em></h2>
      <a data-resume hidden>Continuar leyendo</a>
      <nav aria-label="Lectura"><a href="/365/">Abrir el libro</a><a href="/calendario/">Calendario</a><a href="/365/?azar">Al azar</a></nav>
      </div>
    </section>
  </main>`;
}

export function architecture(collections,e) {
  const colors=['#1b2036','#30362e','#233f3d','#44271b'];
  return `<nav class="arcade" aria-label="Salas">${collections.map((c,i)=>`
    <a href="${c.url}" style="--wall:${colors[i]||'#25201e'}">
      <div><img src="${c.portada}" alt=""></div><small>${c.numero}</small> ${e(c.titulo)}
    </a>`).join('')}</nav>`;
}
