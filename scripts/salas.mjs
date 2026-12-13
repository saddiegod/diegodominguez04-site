import {diptych} from './museo.mjs';

const picture = c => `<img src="${c.portada}" alt="${c.portadaAlt}" loading="lazy">`;
function miniature(c) {
  const images = c.pieces.filter(p=>p.pages).map(p=>p.pages.find(r=>r.number===p.portada).src);
  return images.length ? images.map(src=>`<img src="${src}" loading="lazy" alt="">`).join('') : picture(c);
}

export function home(c, collections, e) {
  return `<main id="contenido" class="vestibule">
    <header><a class="plate" href="${c.url}">${c.label}</a><h1>${e(c.titulo).replace(' y ',' <i>y</i> ')}</h1></header>
    ${c.pieces[0].pages ? diptych(c,e) : `<a class="central-art" href="${c.url}">${picture(c).replace('loading="lazy"','fetchpriority="high"')}</a>`}
    <nav class="doorways" aria-label="Exposición en curso"><a href="${c.url}">Entrar a la exposición →</a><a href="/museo/">Museo</a><a href="/365/">365 poemas</a></nav>
    <section class="shelf">
      <header><h2><a href="/museo/">Museo</a></h2>
      <button aria-label="Sala anterior" data-step="-1">←</button><button aria-label="Sala siguiente" data-step="1">→</button></header>
      <div class="rail" tabindex="0" aria-label="Exposiciones">${collections.map(x=>`<a href="${x.url}" class="estilo-${x.estilo}">
        <div>${miniature(x)}</div><small>${x.numero}</small> ${e(x.titulo)}</a>`).join('')}</div>
    </section>
    <section class="fases-book"><div><h2>365 días, 365 poemas.</h2>
    <p>{{poem-count}} poemas · {{date-count}} / 365 días</p>
    <div class="fases-book-links"><a href="/365/">Abrir el libro</a><a href="/calendario/">Calendario</a><a href="/365/?azar">Al azar</a><a data-resume hidden>Continuar leyendo</a></div>
    </div><img src="/img/portada-sisifo-400.webp" alt="Sísifo" loading="lazy"></section>
  </main>`;
}

export function architecture(collections,e) {
  return `<nav class="arcade" aria-label="Plano del Museo">${collections.map((c,i)=>{
    const key='luz'+i;
    const color=['#c2cbec','#dfc792','#d8adbc'][i%3];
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
