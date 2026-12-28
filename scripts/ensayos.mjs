import {readFileSync} from 'node:fs';

// La página individual sigue siendo la fuente de cada ensayo.
const entradas=[
  ['el-gran-gatsby','2026-02-25'],
  ['19-dias-y-500-noches','2026-02-24']
];

export function ensayos(){
  return entradas.map(([slug,date],i)=>{
    const url='/blog/'+slug+'/';
    const source=readFileSync('src'+url+'index.html','utf8');
    const title=source.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1];
    const caption=source.match(/class="crumb">.*?<\/a> \/ (.*?)<\/p>/)?.[1];
    const body=source.match(/<div class="article-body[^>]*>([\s\S]*?)<\/div>\s*<nav class="article-nav"/)?.[1];
    const figure=body?.match(/<figure class="lead-figure">[\s\S]*?<\/figure>/)?.[0];
    if(!title||!body||!figure||!caption)throw Error('Ensayo incompleto: '+slug);
    const text=body.replace(figure,'').replaceAll('<h2>','<h3>').replaceAll('</h2>','</h3>');
    const next=entradas[i+1];
    return `<article class="essay" id="${slug}">
      <time datetime="${date}">${caption}</time>
      <h2><a href="${url}">${title}</a></h2>
      ${i?figure:figure.replace('loading="lazy"','fetchpriority="high"')}
      <div class="essay-copy">${text}</div>
      <nav aria-label="Navegación de ${title}"><a href="${url}">Enlace al ensayo</a>
      <a href="#${next?next[0]:'contenido'}">${next?'Siguiente ensayo ↓':'Volver arriba ↑'}</a></nav>
    </article>`;
  }).join('\n');
}
