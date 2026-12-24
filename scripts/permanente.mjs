import {pieces} from './piezas.mjs';

import {additions,epilogue} from './lote.mjs';
import {readFileSync} from 'node:fs';
export const texts=JSON.parse(readFileSync('editorial/poemas-museo.json','utf8')).map(({titulo,lines})=>{
 const key=titulo.replaceAll(' ','-');
 return {titulo,lines,key,id:'poema-'+key,url:'/museo/poemas/'+key+'/'};
});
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

export const permanentOrder=[...order.slice(0,-1),...texts.map(t=>t.key),epilogue];

export function foyer(){
 return `<header class="atrium lobby"><div><small>Museo · Diego Domínguez</small><h1>Salas</h1></div>
   <nav aria-label="Visita"><a href="/museo/sala/">Entrar en la sala →</a><a href="/museo/coleccion/">Colección permanente →</a>
   <a href="/museo/recorrido/">Recorrido completo →</a><a hidden data-return></a></nav></header>`;
}
export function permanent(poems,e){
 const works=route.map(([slug,tone,frame])=>{
   const id='poema-'+slug;
   return {...(pieces.get(id)||additions.get(id)),...poems.find(p=>p.id===id),tone,frame};
 });
 if(works.length!==pieces.size+[...additions.values()].filter(w=>!w.act).length || new Set(order).size!==works.length || order.at(-1)!==epilogue || !order.includes('hogar'))throw Error('Revisar recorrido');
 works.splice(-1,0,...texts.map(t=>({...t,frame:'type-work',tone:'#41372b'})));
 const labels=works.map((w,i)=>`<div><a href="#${w.key}"><small>${String(i+1).padStart(2,'0')}</small> ${e(w.titulo)}</a><button data-save="${w.id}" aria-pressed="false" aria-label="Favorito · ${e(w.titulo)}">♡</button></div>`).join('');
 return `<section class="permanent" aria-label="Colección permanente">
 <header><a href="/museo/">← Museo</a><a href="#series">Exposiciones</a><details><summary>Índice de obras</summary><nav>${labels}<a href="#series">Exposiciones</a></nav></details></header>
 <div aria-live="polite">${works.map((w,i)=>`<figure data-work="${w.key}" class="${w.frame}" style="--tone:${w.tone}" ${i?'hidden':''}>
 ${!w.cover?`<a class="excerpt" href="${w.url}">${w.lines.slice(0,4).map(e).join('<br>')}</a>`:`<button data-study aria-label="Ampliar ${e(w.titulo)}"><img ${i?'data-paint':'src'}="${w.cover}" width="${w.dimensiones[0]}" height="${w.dimensiones[1]}" alt="${w.alt}"></button>`}
 <figcaption><div><small>Colección permanente · ${String(i+1).padStart(2,'0')} / ${works.length}</small>
 <h1><a href="${w.url}">${e(w.titulo)}</a></h1>
 <p>${w.key===epilogue?"Epílogo":"Diego Domínguez"}${w.article?' · '+w.article.match(/<time.*?<\/time>/)[0]:''}${i===0?' · 4 escenas':''}</p></div>
 <nav>${i?`<a href="#${works[i-1].key}" aria-label="Obra anterior">←</a>`:'<span></span>'}
 <a href="${w.url}">${w.key===epilogue?'Entrar':'Leer poema'}</a>
 ${w.key===epilogue?'<span></span>':`<a href="#${works[i+1].key}" aria-label="Obra siguiente">→</a>`}</nav></figcaption></figure>`).join('')}</div>
 <noscript>${works.map(w=>`<a href="${w.url}">${e(w.titulo)}</a>`).join(' · ')}</noscript></section>`;
}
