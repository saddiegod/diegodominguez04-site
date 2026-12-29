import {room,entrance as fourthEntrance,fourth} from './lote.mjs';
import {foyer} from './permanente.mjs';
import {front,wall} from './piezas.mjs';
import {home,architecture} from './salas.mjs';
import { preparePages, entrance, diptych, reader, correspondence, rooms, museumStyle, museumScript } from './museo.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { estilosFilosofando, isFilosofando, readerFilosofando } from './filosofando.mjs';

const read = file => readFileSync(file, 'utf8');
const template = read('src/_views/exposicion.html');
const manuscript = read('src/365/index.html');
const catalog = new Map(JSON.parse(read('data/poemas.json')).map(poem => [poem.id, poem]));
const source = new Map([...manuscript.matchAll(/<article\b[^>]*\bid="(poema-[^"]+)"[^>]*>[\s\S]*?<\/article>/g)]
  .map(([article, id]) => [id, article]));
const definitions = JSON.parse(read('editorial/colecciones.json'));
const asset = (collection, file) => `/img/${collection.estilo === 'lunar' ? 'fases' : collection.slug}/${file}`;
const book = '/365/';
const archive = '/obra/colecciones/';
const atlas = '/museo/';
const origin = 'https://diegodominguez2004.com';
const position = new Intl.NumberFormat('es-MX', { minimumIntegerDigits: 2 });
const monthName = new Intl.DateTimeFormat('es-MX', { month: 'long', timeZone: 'UTC' });

function loadCollections() {
  const figures = new Set();
  const collectionIds = new Set();
  return definitions.map(collection => {
    if (!/^[a-z][a-z0-9-]*$/.test(collection.slug) || collectionIds.has(collection.slug)) {
      throw new Error(`Colección inválida o duplicada: ${collection.slug}`);
    }
    collectionIds.add(collection.slug);
    if (!collection.piezas.length) throw new Error(`Colección vacía: ${collection.slug}`);
    const url = archive + collection.slug + '/';
    const month = monthName.format(new Date('2000-' + collection.fecha + 'T00:00:00Z'));
    const poemIds = new Set();
    const pieces = collection.piezas.map(piece => {
      const poem = catalog.get(piece.poema);
      const article = source.get(piece.poema);
      const heading = article?.match(/<h3[^>]*>([^<]+)<\/h3>/)?.[1];
      if (!poem || !article || poem.fecha !== piece.fecha ||
          !article.includes(`datetime="${poem.fecha}"`) || heading !== poem.titulo) {
        throw new Error(`Revisa el título, la fecha y el original de ${piece.poema}`);
      }
      if (poemIds.has(poem.id) || figures.has(piece.figura)) throw new Error(`Pieza duplicada: ${poem.id}`);
      poemIds.add(poem.id);
      figures.add(piece.figura);
      const slug = poem.id.slice(6);
      return {
        ...piece, poem, article, pages: piece.paginas && preparePages(piece,article,collection.slug), name: poem.titulo.split('/')[0].trim(),
        url: url + slug + '/', figureUrl: atlas + 'grabados/' + piece.figura + '/',
        art: (part) => asset(collection, `${piece.arte}-${part}.svg`),
      };
    });
    const assets = [collection.portada, collection.archivo, collection.constelacion?.cielo,
      ...pieces.flatMap(piece => {
        if (piece.pages) return [];
        if (!isFilosofando(collection)) return ['mini', 'cielo', 'objeto', 'grabado'].map(part => piece.art(part));
        const scenes = piece.escenas?.map(scene => asset(collection, scene.archivo));
        return [piece.art('grabado'), ...(scenes ?? [piece.art('cielo')])];
      }),
      ...pieces.filter(piece => piece.detalle).map(piece => asset(collection, piece.detalle.archivo))];
    for (const file of assets.filter(Boolean)) {
      if (!existsSync('src' + file)) throw new Error(`Falta el recurso ${file}`);
    }
    return { ...collection, pieces, url, month, label: 'Exposición ' + collection.numero };
  });
}

export function exhibitionPages(escape) {
  const collections = loadCollections();
  const featured = collections.filter(collection => collection.destacada);
  if (featured.length !== 1 || !featured[0].portada) throw new Error('Debe haber exactamente una exposición destacada con portada.');
  const pages = new Map();
  const e = escape;
  const picture = (src, alt = '', extra = '') => `<img src="${e(src)}" alt="${e(alt)}" ${extra}>`;
  const link = (url, label, attr = '') => `<a href="${e(url)}" ${attr}>${e(label)}</a>`;
  function page(url, title, description, bodyClass, content, { head = '', scripts = '' } = {}) {
    const values = {
      title: e(title + ' | Diego Domínguez'), description: e(description), canonical: e(origin + url),
      'body-class': bodyClass, content, 'head-extra': head + museumStyle, scripts: scripts + museumScript,
    };
    pages.set(url, template.replace(/{{([a-z-]+)}}/g, (_, key) => values[key]));
  }

  const lineup = collection => `<nav class="fases-lineup" aria-label="Poemas de la exposición">
    ${collection.pieces.map(piece => `<a href="${piece.url}">
      ${picture(piece.art('mini'))}<span>${e(piece.name)}</span>
    </a>`).join('')}
  </nav>`;

  const cover = (collection, home) => `<main class="fases-shell" id="contenido">
    <section class="fases-cover" aria-labelledby="exposicion-titulo">
      <p class="fases-kicker">${e(collection.label)} · ${e(collection.month)}</p>
      ${picture(collection.portada, collection.portadaAlt, 'class="fases-cover-art" fetchpriority="high"')}
      <h1 id="exposicion-titulo">${e(collection.titulo)}</h1>
      <p class="fases-subtitle">${e(collection.subtitulo)}</p>
      ${link(collection.pieces[0].url, home ? 'Entrar en la colección' : 'Empezar a leer', 'class="fases-entry"')}
      ${home ? `<p class="fases-origin">Una constelación de ${link(book, '365 días, 365 poemas')}.</p>` :
        `<p class="fases-origin">${e(collection.descripcion)}</p>`}
    </section>
    ${lineup(collection)}
    ${home ? `<section class="fases-book">
      <div>
        <p class="fases-kicker">La obra completa</p>
        <h2>365 días, 365 poemas.</h2>
        <p>Una obra en constante construcción.</p>
        <div class="fases-book-links">${link(book, 'Abrir el libro')} ${link(book + '?azar', 'Dejarlo al azar')}</div>
      </div>
      ${picture('/img/portada-sisifo-240.webp','Portada del libro con Sísifo empujando una roca','width="240" height="360" loading="lazy"')}
    </section>` : `<p class="fases-collection-links">${link(atlas+'#exposicion-001','Museo')} · ${link(archive,'Todas las colecciones')}</p>`}
  </main>`;

  const current = featured[0];
  page('/ediciones/naranja/', 'Naranja mecánica · Ediciones', 'Portada del Museo dedicada a Naranja mecánica.', 'fases-night fases-home gabinete',
    '<main id="contenido" class="vestibule">'+front()+'<p><a href="/ediciones/">Todas las ediciones</a></p></main>',
    {head:'<link rel="stylesheet" href="/css/piezas.css">'});
  page('/', "Museo", "Museo de Diego Domínguez. Exposiciones, poemas ilustrados y 365 días, 365 poemas.", "fases-night fases-home portada",
    home(current,collections,e,source), { head: '<script src="/js/lectura-anterior.js"></script>' });
  page(archive, 'Colecciones', 'Archivo editorial de colecciones ilustradas.', 'fases-ivory',
    `<main class="fases-shell atlas-shell" id="contenido">
      <header class="atlas-heading archive-heading"><p class="fases-kicker">Archivo editorial</p>
        <h1>Colecciones.</h1><p>Del libro al <a href="/museo/">Museo</a>.</p></header>
      <a class="catalogue-link" href="/museo/coleccion/">Colección completa →</a>${wall()}<div class="fases-archive">${fourthEntrance}${[...collections].reverse().map(collection => collection.estilo === "jade" ? `<article class="fases-archive-entry jade-entry"><div><p class="fases-kicker">Exposición 003</p><h2>:) y :(</h2></div>${diptych(collection,e)}<div>${link(collection.url,"Explorar colección")}</div></article>` : `<article class="fases-archive-entry${isFilosofando(collection) ? ' filo-archive-entry' : ''}">
        ${collection.archivo || collection.portada ? picture(collection.archivo || collection.portada, isFilosofando(collection) ? collection.portadaAlt : '') : ''}
        <div><p class="fases-kicker">${e(collection.label)}</p><h2>${e(collection.titulo)}</h2>
          <p>${collection.pieces.length} poemas${collection.ficha ? ' · ' + e(collection.ficha) : ''}</p>
          ${link(collection.url, 'Explorar colección')}</div>
      </article>`).join('')}</div>
    </main>`, { head: estilosFilosofando });

  for (const collection of collections) {
    const terrestrial = isFilosofando(collection);
    if (collection.estilo === 'jade') {
      page(collection.url,collection.titulo,collection.descripcion,'fases-night estilo-jade',entrance(collection,e,false));
      collection.pieces.forEach((piece,i)=>page(piece.url,piece.name,collection.descripcion,
        'fases-night estilo-jade reading-jade',reader(collection,piece,i,e)));
      continue;
    }
    if (terrestrial) {
      page(collection.url, collection.titulo, collection.descripcion, `fases-night estilo-${collection.estilo}`,
        `<main id="contenido" class="fases-shell filo-index">
          <p class="filo-back">${link(archive, 'Obra / Colecciones')}</p>
          <section class="filo-collection-hero" aria-labelledby="exposicion-titulo">
            <p class="fases-kicker">${e(collection.label)}</p>
            <h1 id="exposicion-titulo">${e(collection.titulo)}</h1>
            ${picture(collection.portada, collection.portadaAlt, 'class="filo-room-cover" width="590" height="312" fetchpriority="high"')}
            ${link(collection.pieces[0].url, 'Empezar a leer', 'class="fases-entry"')}
          </section>
          <section class="filo-poem-section" aria-labelledby="filo-poemas">
            <h2 id="filo-poemas">Poemas</h2>
            <ol class="filo-poem-grid">${collection.pieces.map(piece => `<li>
              <a href="${e(piece.url)}" aria-label="${e(piece.name + ' · ' + piece.escena)}">
                ${picture(piece.art('grabado'), '', 'width="400" height="530" loading="lazy"')}
                <span>${e(piece.escena)}</span>
              </a>
            </li>`).join('')}</ol>
          </section>
          <p class="fases-collection-links">${link(atlas + '#exposicion-' + collection.numero, 'Láminas en el Museo')}</p>
        </main>`, { head: estilosFilosofando });
    } else {
      page(collection.url, collection.titulo, collection.descripcion, `fases-night estilo-${collection.estilo}`, cover(collection, false));
    }
    collection.pieces.forEach((piece, index) => {
      const previous = collection.pieces[index - 1];
      const next = collection.pieces[index + 1];
      const pager = `<nav class="fases-pager" aria-label="Navegación entre poemas">
        ${previous ? link(previous.url, terrestrial ? '← Poema anterior' : '← Anterior', 'rel="prev"') : link(collection.url, 'Índice')}
        <ol>${collection.pieces.map(item => `<li>${link(item.url, item.name,
          `aria-label="${e(item.name)}"${item === piece ? ' aria-current="page"' : ''}`)}</li>`).join('')}</ol>
        ${next ? link(next.url, terrestrial ? 'Poema siguiente →' : 'Siguiente →', 'rel="next"') : link(collection.pieces[0].url, 'Volver al inicio', 'data-restart')}
      </nav>`;
      const filo = terrestrial ? readerFilosofando(piece, piece.article, { picture, e, link, next }) : null;
      const article = (filo?.text ?? piece.article).replace(/<h3([^>]*)>([^<]+)<\/h3>/, (_, attributes, title) =>
        `<h1${attributes}>${title.replace('/', '/<wbr>')}</h1>`)
        .replace(/<article([^>]*)>/, '$&<div class="fases-paper">')
        .replace('<div class="reader-verses">', (filo?.mode ?? '') + '<div class="reader-verses">')
        .replace('</article>', filo ? filo.controls + `</div>${pager}</article>` : `<div class="fases-objects">
          ${piece.detalle ? picture(asset(collection, piece.detalle.archivo), piece.detalle.descripcion, 'class="fases-object-secondary"') : ''}
          ${picture(piece.art('objeto'), piece.objetos, 'class="fases-object"')}
        </div></div>${pager}</article>`);
      page(piece.url, piece.poem.titulo, `${collection.titulo} · ${collection.label}`,
        `fases-night fases-reading estilo-${collection.estilo} fases-${piece.arte}`,
        `<main class="fases-reader${filo ? ' filo-reader' : ''}" id="contenido" data-exhibition-reader${filo ? ' ' + filo.data : ''}>
          <div class="fases-toolbar">
            ${link(collection.url,'Índice de la colección')}
            <span>${position.format(index + 1)} / ${position.format(collection.pieces.length)}</span>
            ${link(book + '?texto#' + piece.poem.id,'365 poemas')}
          </div>
          ${filo?.stage ?? picture(piece.art('cielo'), piece.descripcion, 'class="fases-reader-art" fetchpriority="high"')}
          ${article}
          <div class="fases-controls" data-settings hidden aria-label="Opciones de lectura">
            <button type="button" data-size="-1" aria-label="A− Disminuir tamaño de letra">A−</button>
            <button type="button" data-size="1" aria-label="A+ Aumentar tamaño de letra">A+</button>
            <button type="button" data-simple aria-pressed="false">Lectura simple</button>
            <label data-palette-control hidden><span class="sr-only">Tema de lectura</span>
              <select><option value="claro">Claro</option><option value="oscuro">Oscuro</option><option value="sepia">Sepia</option></select>
            </label>
            <button type="button" data-expand aria-pressed="false">Pantalla completa</button>
          </div>
        </main>`,
        {
          head: '<link rel="stylesheet" href="/css/reader.css">' + (filo?.style ?? ''),
          scripts: '<script src="/js/reading-notes.js" defer></script>\n<script src="/js/feedback.js" defer></script>\n<script src="/js/exposicion.js" defer></script>' + (filo?.script ?? ''),
        });
    });
  }

  const atlasHeader = (section) => {
    const menu = [['Salas', atlas], ['Colección completa',atlas+'coleccion/'], ['Atlas', atlas + 'constelaciones/'], ['Símbolos', atlas + 'simbolos/']];
    return `<header class="atlas-heading"><p class="fases-kicker">Diego Domínguez</p>
      <h1>Museo.</h1>
      <nav class="atlas-nav" aria-label="Vistas del Museo">${menu.map(([name, url]) => link(url, name,
        name === section ? 'aria-current="page"' : '')).join('')}</nav>
    </header>`;
  };
  const allPieces = collections.flatMap(collection => collection.pieces.map(piece => ({ ...piece, collection })));
  const frame = (piece) => piece.lamina ? `<figure class="atlas-figure filo-lamina">
    ${picture(piece.art('grabado'), piece.descripcionLamina, 'width="400" height="530" loading="lazy"')}
  </figure>` : `<figure class="atlas-figure">
    ${picture(piece.art('grabado'), piece.descripcion, 'width="280" height="250"')}
    <figcaption>Fig. ${e(piece.figura)}</figcaption></figure>`;

  const gallery = pieces => `<ul class="atlas-grid">${pieces.map(piece => `<li><a href="${piece.figureUrl}">${frame(piece)}
        <span>${e(piece.lamina ?? piece.name)}</span><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 11 11 3M5 3h6v6"/></svg></a></li>`).join('')}</ul>`;

  page(atlas, 'Museo · Salas', `${collections.length+1} salas`, 'fases-ivory',
    `<main class="museum" id="contenido">${foyer()}<div id="salas">${atlasHeader('Salas').replace('<h1>Museo.</h1>','<h2>Exposiciones</h2>')}
      ${architecture([...collections,fourth],e)}</div>${room}
      ${[...collections].reverse().map(c=>`<section class="room estilo-${c.estilo}" id="exposicion-${c.numero}">
        <p class="plate">${c.label}</p><h2>${link(c.url,c.titulo)}</h2>
        ${c.estilo==='jade' ? diptych(c,e)+correspondence(c,e) :
          (isFilosofando(c) ? rooms(c,e) : `<a href="/museo/constelaciones/" class="orbit">${picture(c.portada,c.portadaAlt)}Recorrer la constelación →</a>`) +
          gallery(allPieces.filter(p=>p.collection===c))}
        <p>${link(c.url,'Abrir colección →')}</p>
      </section>`).join('')}
      <details id="pinturas" class="reserve"><summary>Índice de la colección permanente</summary>${wall().replace('id="pinturas"','')}</details><p class="atlas-figure-links">${link(archive,'Colecciones')} · ${link('/obra/','Obra')}</p>
    </main>`, { head: estilosFilosofando });
  for (const piece of allPieces.filter(p=>!p.pages)) {
    const siblings = piece.collection.pieces;
    const after = siblings[(siblings.findIndex(p=>p.figura===piece.figura)+1)%siblings.length];
    page(piece.figureUrl, (piece.lamina ?? piece.name) + ' · Grabado', piece.descripcionLamina ?? piece.descripcion, 'fases-ivory',
      `<main class="fases-shell atlas-shell" id="contenido">
        <p class="atlas-return">${link(atlas+'#exposicion-'+piece.collection.numero, 'Museo / Sala '+piece.collection.numero)}</p>
        <header class="atlas-heading"><h1>${e(piece.lamina ?? piece.name)}</h1></header>
        <div class="atlas-enlarged">${frame(piece)}<button data-zoom>Ampliar cuadro</button></div>
        <p class="atlas-figure-links">${link(piece.url, 'Leer el poema')} · ${link(piece.collection.url, piece.collection.titulo)} · ${link(after.figureUrl,'Siguiente grabado →')}</p>
      </main>`, { head: piece.lamina ? estilosFilosofando : '' });
  }

  page(atlas + 'constelaciones/', 'Museo · Constelaciones', 'Poemas conectados en el Museo.', 'fases-ivory',
    `<main class="fases-shell atlas-shell" id="contenido">${atlasHeader('Atlas')}
      ${collections.filter(collection => collection.constelacion).map(collection => `<section class="atlas-constellation">
        <p class="fases-kicker">Constelación · ${e(collection.numero)}</p>
        <h2>${e(collection.titulo.replace(/\.$/, ''))}</h2>
        <div class="atlas-map" style="--map-image:url('${e(collection.constelacion.cielo)}')">
          ${collection.pieces.map((piece, index) => {
            const [x, y] = collection.constelacion.nodos[index];
            return `<a href="${piece.url}" class="atlas-node" style="--x:${x}%;--y:${y}%">
              <svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 0Q15 11 26 13Q15 15 13 26Q11 15 0 13Q11 11 13 0Z"/></svg>
              <span>${e(piece.name)}</span></a>`;
          }).join('')}
        </div>
        <p>${link(collection.url, 'Ver colección')}</p>
      </section>`).join('')}
      <p class="atlas-figure-links">${link(book + '#constelaciones', 'Explorar constelaciones de 365 poemas')}</p>
    </main>`);

  const symbols = [...new Set(allPieces.flatMap(piece => piece.simbolos))];
  page(atlas + 'simbolos/', 'Museo · Símbolos', 'Símbolos recurrentes de los poemas ilustrados.', 'fases-ivory',
    `<main class="fases-shell atlas-shell" id="contenido">${atlasHeader('Símbolos')}
      <div class="atlas-symbols">${symbols.map(symbol => `<details><summary>${e(symbol)}</summary><ul>
        ${allPieces.filter(piece => piece.simbolos.includes(symbol)).map(piece => `<li>${link(piece.url, piece.name)}</li>`).join('')}
      </ul></details>`).join('')}</div>
      <p class="atlas-figure-links">${link('/glosario/', 'Glosario de la obra')} · ${link('/museo/recorrido/', 'Recorrido completo')}</p>
    </main>`);
  return pages;
}
