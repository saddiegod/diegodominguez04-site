import {pieces} from './piezas.mjs';
import {order,texts} from './permanente.mjs';
import {additions,fourth} from './lote.mjs';
import {preparePages} from './museo.mjs';

const pad=n=>String(n).padStart(2,'0');
function fragment(html,bounds,index){
  let line=0;
  return [...html.matchAll(/<p>(.*?)<\/p>/gs)].map(([,stanza])=>{
    const lines=stanza.split('<br>\n').filter(()=>{
      const n=line++;
      return n>=bounds[index]&&n<bounds[index+1];
    });
    return lines.length?'<p>'+lines.join('<br>\n')+'</p>':'';
  }).join('\n');
}

export function roomPages(byId,collections,e){
  const rooms=[{titulo:'Sala principal',slug:''},...collections,{...fourth,slug:'dios-ha-muerto'}]
    .map(c=>({...c,url:'/museo/sala/'+(c.slug?c.slug+'/':''),items:[]}));
  function add(i,id,art){
    const p=byId(id);
    const verses=p.article.split('class="reader-verses">')[1].split('</article>')[0].trim();
    rooms[i].items.push({key:id.slice(6),title:p.titulo,body:verses.slice(0,verses.lastIndexOf('</div>')),
      date:p.article.match(/<time.*?<\/time>/)[0],page:p.art.page, ...art});
  }
  for(const k of order){
    const id='poema-'+k;
    add(0,id,pieces.get(id)||additions.get(id));
  }
  for(const [index,c] of collections.entries()){
    for(const p of c.piezas){
      const poem=byId(p.poema),base='/img/'+(index?c.slug:'fases')+'/';
      const art={cover:base+p.arte+'-cielo.svg',alt:p.descripcion};
      const print=[base+p.arte+'-grabado.svg',p.descripcionLamina||p.descripcion];
      if(index===0){
        const details=[[base+p.arte+'-objeto.svg',p.objetos],print];
        if(p.detalle)details.push([base+p.detalle.archivo,p.detalle.descripcion]);
        add(1,p.poema,{...art,details});
      }else if(index===1){
        if(!p.escenas)add(2,p.poema,{...art,caption:p.escena,details:[print]});
        else p.escenas.forEach((scene,j)=>{
          const details=[print];
          if(j===2)details.push([base+'pantalla.svg',scene.alt]);
          if(j===3)details.push([base+'personaje.svg','Fuera de la ilustración. Dentro de la página.']);
          add(2,p.poema,{key:p.poema.slice(6)+'-'+(j+1),caption:scene.titulo,
            cover:base+scene.archivo,alt:scene.alt,details,
            body:fragment(poem.article,[0,...p.fragmentos,Infinity],j)});
        });
      }else{
        for(const page of preparePages(p,poem.article,c.slug)){
          add(3,p.poema,{key:'escena-'+page.id,caption:page.id,cover:page.src,alt:page.alt,
            body:'<p>'+e(page.verse).replaceAll('\n','<br>')+'</p>',page:poem.art.page+'#'+page.id});
        }
      }
    }
  }
  for(const [id,w] of additions)if(w.act)add(4,id,{...w,caption:'Acto '+'I'.repeat(w.act),page:fourth.url+'#acto-'+w.act});
  return rooms.map((r,i)=>[r.url,render(r,i,rooms,e)]);
}

function render(r,i,rooms,e){
  const works=r.items;
  const label=n=>n?String(n).padStart(3,'0')+' · '+rooms[n].titulo:'Sala principal';
  const doors=i?[0,...(i>1?[i-1]:[]),...(i<rooms.length-1?[i+1]:[])]:rooms.slice(1).map((_,j)=>j+1);
  const image=(src,alt)=>`<img loading="lazy" src="${src}" alt="${e(alt)}">`;
  const thumb=src=>`<img loading="lazy" data-thumb="${src}" alt=""><noscript>${image(src,'')}</noscript>`;
  const study=(src,alt)=>`<a class="study" href="${src}" aria-label="Ampliar · ${e(alt)}">${image(src,alt)}</a>`;
  const title=w=>i===4?e(w.caption):e(w.title)+(w.caption?' · '+e(w.caption):'');
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(r.titulo)} | Museo Diego Domínguez</title>
<link rel="icon" href="/img/favicon.svg">
<link rel="stylesheet" href="/css/tipos.css"><link rel="stylesheet" href="/css/sala.css">
<script src="/js/arquitectura.js" defer></script><script src="/js/sala.js" defer></script></head>
<body data-hall="${i}">
<header><a href="/museo/">← Salir</a><button hidden data-home>Centrar</button><a href="#plano">Plano</a><a href="#lista">Índice</a></header>
<main>
<section id="room" hidden aria-label="${e(label(i))}">
  <div id="viewport" aria-hidden="true"></div>
  <a class="location" href="#lista">${e(label(i))}<span data-count></span></a>
  <p id="hint">Arrastra para explorar · Toca una obra</p>
  <nav class="rail" aria-label="Visita">
    <button data-step="-1" aria-label="Obra anterior">←</button>
    <div><button id="approach" aria-live="polite"></button><button id="zoom" hidden>Ampliar</button></div>
    <button data-step="1" aria-label="Obra siguiente">→</button>
  </nav>
</section>
<section id="plano" class="paper">
<small>Museo Diego Domínguez</small><h1>Plano del museo</h1>
<nav class="plan" aria-label="Salas">${rooms.map((s,j)=>`<a href="${i===j?'#sala':s.url}" ${i===j?'aria-current="location"':''} data-total="${s.items.length}"><small>${j?'00'+j:'Museo'}</small>${e(s.titulo)}<span>${i===j?'Estás aquí':''}</span></a>`).join('')}</nav>
<a href="#sala" data-back>Volver a la sala</a></section>
<section id="lista" class="paper"><small>${e(label(i))}</small><h1>${i===4?'Tríptico':'Lista de obras'}</h1>
<p data-count></p>
${i===4?study(fourth.portada,'Los tres actos en sus marcos dorados'):''}
${works.map((w,j)=>`<a class="entry" href="#${w.key}"><span>${pad(j+1)}</span>${thumb(w.cover.replace('.webp','-mini.webp'))}<em>${title(w)}</em></a>`).join('')}
${i===0?`<nav class="doors" aria-label="Poemas sin pintura"><h2>Colección permanente</h2>${texts.map(p=>`<a href="${p.url}">${e(p.titulo)}</a>`).join('')}</nav>`:''}
<nav class="doors" aria-label="Puertas">${doors.map(n=>`<a data-door="${n}" href="${rooms[n].url}">${e(label(n))}</a>`).join('')}</nav>
</section>
${works.map((w,j)=>`<article class="paper" id="${w.key}">
<small>${e(label(i))} · ${pad(j+1)} / ${pad(works.length)}</small>
${study(w.cover,w.alt)}<h2 tabindex="-1">${i===4?e(w.title):title(w)}</h2>${w.date}
<div class="verses">${w.body}</div>
${w.details?`<details><summary>Láminas y detalles</summary>${w.details.map(d=>study(...d)).join('')}</details>`:''}
${w.key==='mi-vida'?'<a class="study final-light" href="/img/piezas/ultima-luz.webp">Contemplar la última luz →<img hidden loading="lazy" alt="La última luz" src="/img/piezas/ultima-luz.webp"></a>':''}
<a class="edition" href="${w.page}${i?'':'?ruta=permanente'}">Edición ilustrada ↗</a>
<nav class="rail" aria-label="Lectura">
<a aria-label="Anterior" href="${j?'#'+works[j-1].key:'#lista'}">←</a>
<a href="#lista" data-back>Lista de obras</a>
<a aria-label="Siguiente" href="${j+1<works.length?'#'+works[j+1].key:'#lista'}">→</a>
</nav></article>`).join('')}
</main>
<dialog aria-label="Ampliación"><button>Cerrar ×</button><div><img alt=""></div></dialog>
</body></html>`;
}