import {readFileSync} from 'node:fs';

import {leaves} from '../atrio/huellas.mjs';

function keepsakes(e){
  const manuscript=readFileSync('src/365/index.html','utf8');
  const entries=JSON.parse(readFileSync('data/poemas.json','utf8'));
  return leaves.map(([key,start,count])=>{
    const id='poema-'+key;
    const n=entries.findIndex(d=>d.id===id);
    const poem=manuscript.split('id="'+id+'"')[1].split('</article>')[0];
    const full=poem.split('class="reader-verses">')[1].split(/<br\s*\/?>|<\/p>/)
      .map(line=>line.replace(/<[^>]*>/g,'').trim());
    const lines=full.slice(start,start+count);
    const doors=key==='temazcal'?[[17,3],[38,5],[62,3]].map(([n,k])=>'<blockquote hidden>'+full.slice(n,n+k).join('<br>')+'</blockquote>').join(''):'';
    if(lines.length!==count||lines.some(line=>!line))throw Error('Fragmento incompleto en '+id);
    return `<section hidden data-leaf="${key}"><small>365 días, 365 poemas · ${String(entries[n].folio??n+1).padStart(3,'0')}</small>
      <h2>${e(entries[n].titulo)}</h2><blockquote>${lines.join('<br>')}</blockquote>${doors}
      <a target="_blank" rel="noopener" href="/365/#${id}">Leer en el libro ↗</a></section>`;
  }).join('');
}

// One catalogue supplies both the rotunda and the non-WebGL edition.
export function entrance(rooms,e,notes){
  const collection=rooms.map((room,i)=>({
    name:i?room.titulo:'Colección permanente',url:room.url,
    works:room.items.map(({key,cover,alt,title,caption,page,dimensiones,verse})=>{
      // Keep the frame stable even while only a rounded thumbnail is available.
      // Raster dimensions come from the catalogue. For SVGs, respect the full
      // viewBox, including drawings with a non-zero origin.
      const size=dimensiones??readFileSync('src'+cover,'utf8')
        .match(/\bviewBox\s*=\s*["']([^"']+)["']/)?.[1].trim().split(/[\s,]+/).slice(2).map(Number);
      if(size?.length!==2||!size.every(n=>Number.isFinite(n)&&n>0))throw Error('Dimensiones inválidas en '+cover);
      return {key,cover,alt,title,caption,verse,page,size,critique:notes[key]};
    })
  }));
  const links=rooms.map((room,i)=>{
    const w=room.items[i===0?6:0];
    const name=i?room.titulo:'Colección permanente';
    const excerpt=w.body.replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,'').trim().split(/\n+/).slice(0,2).join('<br>');
    const path=i?room.url:'';
    return `<section>
      <a class="lamina" href="${path}#${w.key}"><img alt="${e(w.alt||w.title)}" loading="lazy" src="${w.cover}"></a>
      <div><small>${['I','II','III','IV','V'][i]}</small><h2>${e(name)}</h2>
      <blockquote>${excerpt}</blockquote>
      <a href="${path}#${w.key}">Leer la obra ↗</a>
      <a href="${path}#lista">Ver la sala →</a></div></section>`;
  }).join('');
  return `<section id="atrio" aria-label="Entrada al museo">
    <div class="portada"><a href="/">← Salir</a><button hidden data-edition>Visita editorial</button></div>
    <div class="music-park"></div>
    <div class="paseo" hidden data-gallery="${e(JSON.stringify(collection))}">
      <button data-map>Plano</button>
      <button data-log aria-haspopup="dialog" aria-label="Secretos encontrados"><span aria-hidden="true">✦</span> <b></b></button>
      <dialog class="album" aria-label="Cuaderno de visita">
        <form method="dialog"><button aria-label="Cerrar secretos">×</button></form>
        <div class="album-top"><small>MUSEO DIEGO DOMÍNGUEZ</small><h2>Cuaderno de visita</h2><p></p><progress aria-label="Secretos encontrados"></progress></div>
        <button data-night hidden>La hora azul · Visitar el jardín</button>
      </dialog>
      <dialog class="directory" aria-label="Salas del museo">
        <form method="dialog"><button aria-label="Cerrar salas">×</button></form>
        <h2>Plano del museo</h2><div class="destinations" aria-label="Jardines"></div><nav></nav>
      </dialog>
      <button data-rest hidden>Sentarse</button>
      <dialog class="epitaph" aria-labelledby="final-title">
        <form method="dialog"><button aria-label="Volver a la habitación">×</button></form>
        <div><small>Epitafio</small><h2 id="final-title">Mi vida</h2>
        ${rooms[0].items.find(w=>w.key==='mi-vida').body}
        <button data-finish>Dejar entrar la luz</button></div>
      </dialog>
      <dialog class="last-view" aria-label="La última luz">
        <form method="dialog"><button aria-label="Volver al jardín">×</button></form>
        <img src="/img/piezas/ultima-luz.webp" loading="lazy" alt="El museo al atardecer">
        <a href="/">Volver al inicio →</a>
      </dialog>
      <dialog class="letter" aria-label="Un fragmento del libro">
        <form method="dialog"><button aria-label="Volver al paseo">×</button></form>
        <div class="seal" aria-live="polite"></div>
        ${keepsakes(e)}
        <button data-night hidden>La hora azul · Visitar el jardín</button>
      </dialog>
      <dialog class="view-art" aria-labelledby="art-name">
        <form method="dialog"><button aria-label="Volver al recorrido">×</button></form>
        <div class="art-scroll"><a class="enlarge" target="_blank" rel="noopener"><img alt=""></a>
          <h2 id="art-name"></h2><p class="art-part"></p>
          <p class="dedication" hidden>En memoria de mi abuelita<br><em>Dora María</em></p>
          <details><summary>Leer en la sala</summary><div class="art-body"></div></details>
          <details class="critique"><summary>Mirada crítica editorial</summary>
            <section><h3></h3><p></p><p></p></section>
          </details>
          <details class="critique ensemble" hidden><summary>Lectura del tríptico</summary>
            <section><small>Mirada crítica editorial</small><h3>${e(notes.triptico.titulo)}</h3><p>${e(notes.triptico.texto)}</p><p>${e(notes.triptico.detalle)}</p></section>
          </details>
          <a class="read-art">Edición ilustrada ↗</a>
        </div>
      </dialog>
      <canvas tabindex="0" aria-label="Jardines, vestíbulo y salas. Arrastra para mirar. Usa las flechas o el control circular para caminar."></canvas>
      <div class="paso"><p aria-live="polite">Museo Diego Domínguez</p>
      <button hidden data-cross>Explorar las salas <span>→</span></button>
      <small>Arrastra para mirar</small></div>
      <div class="brujula" aria-label="Control de movimiento" role="group"><span></span></div>
      <button data-north aria-label="Mirar al frente" title="Mirar al frente">↑</button>
    </div>
    <section class="guia">
      <div class="frontispicio"><small>Museo literario</small><h1>Diego<br><i>Domínguez</i></h1></div>
      <nav aria-label="Visita editorial">${links}</nav>
    </section>
  </section>`;
}
