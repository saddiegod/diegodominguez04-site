import {pieces} from './piezas.mjs';

import {additions,epilogue} from './lote.mjs';
const route=[
 ['antesala-de-mi-muerte','#83512e','bronze'],
 ['soliloquio','#815e49',''],
 ['psicopata-americano','#47596c',''],
 ['perfido-lucido-ludico','#ab4218',''],
 ['funcion-de-circo','#772336','bronze'],
 ['absurdo','#7f5c30','bronze'],
 ['introspeccion','#664370',''],
 ['piano','#356268',''],
 ['meliflua-melopea-musitando','#a789ba','light'],
 ['a-dios','#675242','bronze'],
 ...[...additions.values()].filter(w=>!w.act&&w.key!==epilogue).map(w=>[w.key,({album:'#627450',pausa:'#23516a',carta:'#8e3943'})[w.style]||'#80532e','']),
 [epilogue,'#b0783c','bronze']
];
export const order=route.map(([key])=>key);

export function foyer(){
 const w=pieces.get('poema-antesala-de-mi-muerte');
 return `<section class="atrium">
  <div class="arch"><button data-study aria-label="Contemplar Antesala de mi muerte"><img src="${w.cover}" srcset="${w.cover.replace('.webp','-mini.webp')} 600w, ${w.cover} 1672w" sizes="(max-width:760px) 94vw, 63vw" width="${w.dimensiones[0]}" height="${w.dimensiones[1]}" fetchpriority="high" alt="${w.alt}"></button>
  <a href="${w.page}">Antesala de mi muerte <span>10 de junio</span></a></div>
  <header><small>Diego Domínguez</small><h1>Museo</h1>
  <a href="#salas"><i>I</i> Exposiciones</a>
  <a href="/museo/coleccion/"><i>II</i> Colección permanente</a>
  <a href="/recorridos/#museo"><i>III</i> Recorrido completo</a><a hidden data-return></a></header></section>`;
}
export function permanent(poems,e){
 const works=route.map(([slug,tone,frame])=>{
   const id='poema-'+slug;
   return {...(pieces.get(id)||additions.get(id)),...poems.find(p=>p.id===id),tone,frame};
 });
 if(works.length!==pieces.size+[...additions.values()].filter(w=>!w.act).length || new Set(order).size!==works.length || order.at(-1)!==epilogue || !order.includes('hogar'))throw Error('Revisar recorrido');
 const labels=works.map((w,i)=>`<a href="#${w.key}"><small>${String(i+1).padStart(2,'0')}</small> ${e(w.titulo)}</a>`).join('');
 return `<section class="permanent" aria-label="Colección permanente">
 <header><a href="/museo/">← Museo</a><a href="#series">Exposiciones</a><details><summary>Índice de obras</summary><nav>${labels}<a href="#series">Exposiciones</a></nav></details></header>
 <div aria-live="polite">${works.map((w,i)=>`<figure data-work="${w.key}" class="${w.frame}" style="--tone:${w.tone}" ${i?'hidden':''}>
 <button data-study aria-label="Ampliar ${e(w.titulo)}"><img ${i?'data-paint':'src'}="${w.cover}" width="${w.dimensiones[0]}" height="${w.dimensiones[1]}" alt="${w.alt}"></button>
 <figcaption><div><small>Colección permanente · ${String(i+1).padStart(2,'0')} / ${works.length}</small>
 <h1><a href="${w.url}">${e(w.titulo)}</a></h1>
 <p>${w.key===epilogue?"Epílogo":"Diego Domínguez"} · ${w.article.match(/<time.*?<\/time>/)[0]}${i===0?' · 4 escenas':''}</p></div>
 <nav>${i?`<a href="#${works[i-1].key}" aria-label="Pintura anterior">←</a>`:''}
 <a href="${w.url}">${w.key===epilogue?'Entrar':'Leer poema'}</a><button data-save="${w.id}" aria-pressed="false" aria-label="Favorito">♡</button>
 ${w.key===epilogue?'':`<a href="#${works[i+1].key}" aria-label="Pintura siguiente">→</a>`}</nav></figcaption></figure>`).join('')}</div>
 <noscript>${works.map(w=>`<a href="${w.url}">${e(w.titulo)}</a>`).join(' · ')}</noscript></section>`;
}
