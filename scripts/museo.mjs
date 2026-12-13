import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const museumStyle = '<link rel="stylesheet" href="/css/museo.css">';
export const museumScript = '<script src="/js/museo.js" defer></script>';
const pad = n => String(n).padStart(3, '0');
const dates = ['3 de abril','4 de abril'];
const books = '/365/#';

export function preparePages(piece, article, slug) {
  const first = piece.poema === 'poema-sonrisa';
  const pages = piece.paginas.map((row, i) => {
    const expected = first ? i+1 : i+16+(i>=7 ? 1 : 0);
    const src = '/img/' + slug + '/' + row.file.split('/').pop();
    if (row.date !== piece.fecha || row.page !== i+1 || row.number !== expected ||
        createHash('sha256').update(readFileSync('src'+src)).digest('hex') !== row.sha256) {
      throw new Error('Revisar cuadro ' + row.number);
    }
    return {...row, src, id:pad(row.number)};
  });
  const text = article.split('class="reader-verses">')[1].replace(/<[^>]+>/g,'').trim().split('\n');
  const verses = pages.flatMap(row => row.verse.split('\n'));
  // El cierre ilustrado del 4 de abril es distinto del manuscrito. Ver README.
  const variant = ['Nervio en tu voz me hace pensar,','pensar en tu voz provoca mis nervios.',
    'Calmar la tensión ayudará?', '¿Ocultar mis sentimientos ayudará?'];
  if (pages.length !== (first ? 15 : 13) || verses.length !== (first ? 16 : 15) ||
      text.length !== verses.length || text.some((line,i) => line !== verses[i] && (first || line !== variant[i-11]))) {
    throw new Error('Revisar edición de ' + piece.poema);
  }
  return pages;
}

const cover = p => p.pages.find(row => row.number === p.portada);
export function diptych(c, e) {
  return `<div class="diptych">${c.pieces.map((p,i)=>`
    <a href="${p.url}" aria-label="Leer ${p.name}, ${dates[i]}">
      <img width="720" height="392" src="${cover(p).src}" alt="${e(p.descripcion)}">
      <span><b>${p.name}</b> <i>${dates[i]}</i> <em aria-hidden="true">↗</em></span>
    </a>`).join('')}</div>`;
}

export function entrance(c,e,home) {
  return `<main class="vestibule" id="contenido">
    <header><a class="plate" href="/museo/#exposicion-003">Museo &nbsp; / &nbsp; Exposición 003</a>
      <h1>:) <i>y</i> :(</h1>
    </header>
    ${diptych(c,e)}
    <nav class="doorways" aria-label="Visita">
      <a href="${home ? c.url : c.pieces[0].url+'#001'}">${home ? 'Explorar la exposición' : 'Leer desde el inicio'} →</a>
      <a href="/museo/${home ? '' : '#exposicion-003'}">${home ? 'Entrar al Museo' : 'Correspondencias en el Museo'}</a>
    </nav>
    ${home ? `<section class="fases-book">
      <div><p class="fases-kicker">La obra completa</p><h2>365 días, 365 poemas.</h2>
      <div class="fases-book-links"><a href="/365/">Abrir el libro</a><a href="/365/?azar">Dejarlo al azar</a></div></div>
      <img src="/img/portada-sisifo-240.webp" alt="Sísifo empujando una roca" width="240" height="360" loading="lazy">
    </section>` : `<p><a href="/obra/colecciones/">Todas las colecciones</a> · <a href="/365/">365 días, 365 poemas</a></p>`}
  </main>`;
}

export function reader(c,p,index,e) {
  const first = p.pages[0];
  const next = c.pieces[index+1];
  return `<main class="folio" id="contenido" data-folio="${p.poema}" data-end="${next ? next.url+'#016' : c.url}">
    <header><a href="/museo/#exposicion-003">← Sala 003</a>
      <h1>${p.name} <time datetime="${p.fecha}">${dates[index]}</time></h1>
      <button data-index>Índice</button>
    </header>
    <figure id="${p.poema}">
      <button data-zoom aria-label="Ampliar cuadro"><img src="${first.src}" alt="${e(first.alt)}" fetchpriority="high"></button>
      <figcaption aria-live="polite" aria-atomic="true">${e(first.verse)}</figcaption>
    </figure>
    <div class="turn">
      <button aria-label="Cuadro anterior" data-prev>←</button>
      <output>1 / ${p.pages.length}</output>
      <button data-next aria-label="Cuadro siguiente">→</button>
    </div>
    <progress max="${p.pages.length}" value="1" aria-label="Progreso"></progress>
    <dialog aria-label="Índice de lectura"><form method="dialog"><button>Cerrar ×</button></form>
      <nav><a href="${c.url}">Exposición 003 · :) y :(</a>
      <a href="${books+p.poema}">Versión del libro · Cuaderno y comentarios</a></nav>
      <aside hidden data-echo></aside>
      <label>Tema <select><option value="jade">Jade</option><option value="claro">Claro</option><option value="sepia">Sepia</option><option value="oscuro">Oscuro</option></select></label>
      <ol>${p.pages.map(r=>`<li><a href="#${r.id}" data-src="${r.src}" data-alt="${e(r.alt)}"><small>${r.id}</small><span>${e(r.verse)}</span></a></li>`).join('')}</ol>
    </dialog>
    <noscript><a href="${books+p.poema}">Leer en el libro</a></noscript>
  </main>`;
}

// Dos recorridos independientes. Cada escala abre una obra en su contexto.
export function correspondence(c,e) {
  const works = c.pieces.flatMap(p=>p.pages.map(row=>({...row,url:p.url+'#'+row.id})));
  const pairs = [['Agua',1,19],['Cisnes y danza',2,6],['Distancia',9,26],['Cartas',10,11],['Luz',13,14],['Reflejos',20,21]];
  return `<div class="echoes"><h3>Correspondencias</h3>
    ${pairs.map(([label,a,b],i)=>`<details ${i===0?'open':''}><summary>${label}</summary>
      <div class="pair">${[a,b].map(id=>{
        const w=works.find(r=>r.number===id);
        return `<a href="${w.url}"><img loading="lazy" width="720" height="392" src="${w.src}" alt="${e(w.alt)}">Cuadro ${w.id} ↗</a>`;
      }).join('')}</div></details>`).join('')}
    <details><summary>Índice de los 28 cuadros</summary><div class="numbers">${works.map(w=>`<a href="${w.url}">${w.id}</a>`).join('')}</div></details></div>`;
}

export function rooms(c,e) {
  const stops=['El cuarto · La planta','La calle · La simulación','La galería · La conciencia','El regreso · El marco'];
  return `<div class="rooms"><h3>Desde la cama</h3>
    ${c.pieces.map((p,i)=>`<details ${i===0?'open':''}><summary>${stops[i]}</summary>
      <a href="${p.url}"><img loading="lazy" src="${i===3?'/img/filosofando/marco-1.svg':p.art('cielo')}" alt="${e(p.descripcion)}">Entrar en ${e(p.name)} →</a>
    </details>`).join('')}</div>`;
}
