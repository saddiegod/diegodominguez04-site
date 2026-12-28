import {fourth} from './lote.mjs';
import {pieces,mainWork} from './piezas.mjs';
import {additions} from './lote.mjs';
import {order} from './permanente.mjs';

export function home(c, collections, e) {
  const w=mainWork;
  const titles={album:'Hogar',pared:'Mi vida',pausa:'Volver, volver, volver',carta:'amour fou'};
  const works=order.map(key=>pieces.get('poema-'+key)||additions.get('poema-'+key));
  return `<main id="contenido" class="vestibule">
    <section class="proscenium">
      <div class="inscription">
        <h1><span>Museo</span> Diego<br> <em>Domínguez</em></h1>
        <a class="admission" href="/museo/sala/">Entrar al museo <span aria-hidden="true">⟶</span></a>
      </div>
      <figure>
        <div class="poster-art">
        <button data-study aria-label="Contemplar Naranja mecánica">
          <img src="${w.cover}" srcset="${w.cover.replace('.webp','-mini.webp')} 600w, ${w.cover} 1672w" sizes="(max-width:800px) 90vw, 47vw" alt="${w.alt}" width="1672" height="941" fetchpriority="high">
        </button></div>
        <figcaption><a href="${w.page}" data-permanent>Naranja <em>mecánica</em> <span>Leer poema</span></a></figcaption>
      </figure>
      <nav aria-label="Accesos del vestíbulo">
        <a href="#salas"><i aria-hidden="true">01</i> Exposiciones</a>
        <a href="/museo/coleccion/"><i aria-hidden="true">02</i> Colección permanente</a>
        <a href="/museo/recorrido/"><i aria-hidden="true">03</i> Recorrido completo</a>
      </nav>
    </section>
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
    <section class="fases-book"><div><h2>365 días, 365 poemas.</h2>
    <p>{{poem-count}} poemas · {{date-count}} / 365 días</p>
    <div class="fases-book-links"><a href="/365/">Abrir el libro</a><a href="/calendario/">Calendario</a><a href="/365/?azar">Al azar</a><a data-resume hidden>Continuar leyendo</a></div>
    </div><img src="/img/portada-sisifo-400.webp" alt="Sísifo" loading="lazy"></section>
  </main>`;
}

export function architecture(collections,e) {
  const colors=['#1b2036','#30362e','#233f3d','#44271b'];
  return `<nav class="arcade" aria-label="Salas">${collections.map((c,i)=>`
    <a href="${c.url}" style="--wall:${colors[i]||'#25201e'}">
      <div><img src="${c.portada}" alt=""></div><small>${c.numero}</small> ${e(c.titulo)}
    </a>`).join('')}</nav>`;
}
