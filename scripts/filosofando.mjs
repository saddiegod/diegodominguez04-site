import { readFileSync } from 'node:fs';

const directory = '/img/filosofando/';
const style = '<link rel="stylesheet" href="/css/filosofando.css">';
const script = '<script src="/js/filosofando.js" defer></script>';

export const isFilosofando = collection => collection.estilo === 'terrestre';
export const estilosFilosofando = style;

// Wrap the original HTML at the approved line boundaries, retaining every
// character, line break and stanza in the canonical full-text view.
function fragmentMarkup(article, starts, id) {
  let line = 0;
  let fragment = 0;
  const result = article.replace(/<p>([\s\S]*?)<\/p>/g, (_, stanza) => {
    let markup = '';
    let group = '';
    for (const verse of stanza.split(/(?<=<br>\n)/)) {
      if (line === starts[fragment]) {
        if (group) markup += `<span data-filo-fragment="${fragment}">${group}</span>`;
        group = '';
        fragment++;
      }
      group += verse;
      line++;
    }
    return `<p>${markup}<span data-filo-fragment="${fragment}">${group}</span></p>`;
  });
  if (fragment !== starts.length) throw new Error(`Fragmento fuera del texto canónico: ${id}`);
  return result;
}

export function readerFilosofando(piece, article, { picture, e, link, next }) {
  const scenes = piece.escenas;
  const count = piece.fragmentos?.length + 1 || 1;
  const frame = scenes ? scenes.map(({ archivo, alt, alto }, index) =>
    picture(directory + archivo, alt,
      `width="630" height="${alto}" data-filo-title="${e(scenes[index].titulo)}" data-filo-frame="${index}"${index ? ' hidden' : ' fetchpriority="high"'}`)).join('')
    : picture(piece.art('cielo'), piece.descripcion, 'fetchpriority="high"');
  const caption = scenes?.[0].titulo ?? piece.escena;
  const portal = piece.portal ? `<svg viewBox="0 0 590 322" class="filo-portal" aria-hidden="true">
    <path d="M112 64Q93 69 84 123T57 204"/>
    <circle cx="112" cy="64" r="5"/><circle cx="57" cy="204" r="7"/>
  </svg>` : '';
  const escapeBand = scenes ? `<div class="filo-exterior" data-filo-exterior hidden>
    <div class="filo-personaje" role="img" aria-label="El personaje sale de la ilustración y sonríe hacia el lector.">
      ${readFileSync('src' + directory + 'personaje.svg', 'utf8')}
    </div>
    <p>Fuera de la ilustración.<br>Dentro de la página.</p>
  </div>` : '';

  const stage = `<figure class="fases-reader-art filo-figure" data-filo-art>
    <div class="filo-frame">${frame}${portal}</div>
    <figcaption data-filo-caption tabindex="-1">${e(caption)}</figcaption>
    ${scenes ? `<details class="filo-pantalla" data-filo-phone hidden>
      <summary>Ampliar la pantalla del celular</summary>
      ${picture(directory + 'pantalla.svg', scenes[2].alt, 'width="108" height="181" loading="lazy"')}
    </details>` : ''}
    ${piece.portal ? '<button type="button" class="filo-portal-control" data-filo-portal aria-pressed="false" hidden>De la planta a las palmeras</button>' : ''}
  </figure>${escapeBand}`;

  const controls = count > 1 ? `<div data-filo-controls hidden>
    <p class="filo-indicacion" data-filo-hint></p>
    <div class="filo-acciones" role="group" aria-label="Controles del fragmento">
      <button type="button" data-filo-prev>Fragmento anterior</button>
      <button type="button" data-filo-next>Continuar al fragmento 2</button>
      <button type="button" data-filo-restart hidden>Volver al principio</button>
    </div>
    ${piece.arte === 'museo' && next ? `<p data-filo-return hidden>${link(next.url, 'Volver al cuarto en Filosofando 4')}</p>` : ''}
  </div>` : '';
  const mode = count > 1 ? `<div class="filo-modo" data-filo-mode hidden>
    <button type="button" data-filo-full>Leer poema completo</button>
    <div class="filo-progreso">
      <p data-filo-status tabindex="-1"></p>
      <progress data-filo-progress max="${count}" value="1" aria-label="Progreso del fragmento"></progress>
    </div>
  </div>` : '';
  const text = piece.fragmentos ? fragmentMarkup(article, piece.fragmentos, piece.poem.id) : article;

  return {
    stage, controls, mode, text, style, script,
    data: `data-filo-reader data-filo-count="${count}"${scenes ? ' data-filo-scenes data-stage-navigation' : ''}`,
  };
}
