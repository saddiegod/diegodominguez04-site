// One catalogue supplies both the rotunda and the non-WebGL edition.
export function entrance(rooms,e){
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
    <div class="portada"><a href="/museo/">← Salir</a><button hidden data-edition>Visita editorial</button></div>
    <div class="paseo" hidden>
      <canvas tabindex="0" aria-label="Exterior y vestíbulo. Arrastra para mirar. Usa las flechas para caminar o pulsa Entrar."></canvas>
      <div class="paso"><p aria-live="polite">Museo Diego Domínguez</p>
      <button data-cross>Entrar al museo <span>→</span></button>
      <small>Arrastra para mirar</small></div>
      <button data-out hidden>Volver al exterior</button>
    </div>
    <section class="guia">
      <div class="frontispicio"><small>Museo literario</small><h1>Diego<br><i>Domínguez</i></h1></div>
      <nav aria-label="Visita editorial">${links}</nav>
    </section>
  </section>`;
}
