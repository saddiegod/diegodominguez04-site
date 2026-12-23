import {fourth} from './lote.mjs';
import {front,wall} from './piezas.mjs';

const picture = c => `<img src="${c.portada}" alt="${c.portadaAlt}" loading="lazy">`;
function miniature(c) {
  const images = c.pieces.filter(p=>p.pages).map(p=>p.pages.find(r=>r.number===p.portada).src);
  return images.length ? images.map(src=>`<img src="${src}" loading="lazy" alt="">`).join('') : picture(c);
}

export function home(c, collections, e) {
  return `<main id="contenido" class="vestibule">
    ${front()}
    <nav class="threshold" aria-label="Visitar el Museo"><a href="#salas">Colección 004 ↓</a><a href="#pinturas">Poemas ilustrados ↓</a></nav>
    <section class="wings" id="salas" aria-label="Exposiciones">
      <a class="altarpiece" href="${fourth.url}">
        <img width="1672" height="941" src="${fourth.portada}" alt="Tríptico bajo la luz de la bóveda">
        <div><small>Colección 004</small><h2>Dios ha muerto</h2><span>Recorrer los tres actos →</span></div>
      </a>
      <div class="halls">${collections.map(x=>`<a href="${x.url}"><div>${miniature(x)}</div><small>${x.numero}</small> ${e(x.titulo)}</a>`).join('')}</div>
    </section>
    ${wall(true)}
    <section class="fases-book"><div><h2>365 días, 365 poemas.</h2>
    <p>{{poem-count}} poemas · {{date-count}} / 365 días</p>
    <div class="fases-book-links"><a href="/365/">Abrir el libro</a><a href="/calendario/">Calendario</a><a href="/365/?azar">Al azar</a><a data-resume hidden>Continuar leyendo</a></div>
    </div><img src="/img/portada-sisifo-400.webp" alt="Sísifo" loading="lazy"></section>
  </main>`;
}

export function architecture(collections,e) {
  return `<nav class="arcade" aria-label="Plano del Museo">${collections.map((c,i)=>{
    const key='luz'+i;
    const color=['#c2cbec','#dfc792','#d8adbc','#edaa55'][i%4];
    return `<a href="#exposicion-${c.numero}" aria-label="Sala ${c.numero} · ${e(c.titulo)}">
      <svg viewBox="0 0 340 365" aria-hidden="true">
        <defs>
          <linearGradient id="${key}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".2"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>
          <radialGradient id="${key}pared" cy="0" r="1"><stop stop-color="${color}" stop-opacity=".34"/><stop offset="1" stop-color="${color}" stop-opacity=".025"/></radialGradient>
        </defs>
        <g stroke="${color}" stroke-width=".6" stroke-opacity=".56" fill="none">
          <path d="M0 28H340V302H0Z M18 302V46H322V302 M0 28L64 82H276L340 28 M0 302L64 260H276L340 302"/>
          <path fill="url(#${key}pared)" d="M64 260V82H276V260Z"/>
          <path d="M64 260L8 350M276 260L332 350M0 326H340" opacity=".42"/>
          <path d="M102 56H238" stroke-width="2"/>
          <path fill="url(#${key})" stroke="none" d="M102 56H238L301 260H39Z"/>
          <path fill="url(#${key})" stroke="none" d="M65 260H275L339 365H1Z"/>
          <rect x="83" y="117" width="174" height="100" fill="#101118"/>
          <image href="${c.portada}" x="86" y="120" width="168" height="94" preserveAspectRatio="xMidYMid meet"/>
          <path d="M150 233H190M120 288H220V293H120ZM127 293V308M213 293V308" />
        </g>
      </svg><small>${c.numero}</small> ${e(c.titulo)}</a>`;
  }).join('')}</nav>`;
}
