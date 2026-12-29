import {readFileSync} from 'node:fs';

// Las páginas individuales siguen siendo la fuente de cada ensayo.
const entradas=[
  ['el-gran-gatsby','2026-02-25','Cine','El Gran Gatsby'],
  ['19-dias-y-500-noches','2026-02-24','Música','19 días y 500 noches']
];

export function ensayos(permalink){
  const single=!!permalink;
  const contents=entradas.map(([slug,date,section,name],i)=>{
    const url='/blog/'+slug+'/';
    const source=readFileSync('src'+url+'index.html','utf8');
    const title=source.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1];
    const caption=source.match(/class="crumb">.*?<\/a> \/ (.*?)<\/p>/)?.[1];
    const body=source.match(/<div class="article-body[^>]*>([\s\S]*?)<\/div>\s*<nav class="article-nav"/)?.[1];
    const figure=body?.match(/<figure class="lead-figure">[\s\S]*?<\/figure>/)?.[0];
    if(!title||!body||!figure||!caption)throw Error('Ensayo incompleto '+slug);
    const text=body.replace(figure,'');
    const copy=single?text:text.replaceAll('<h2>','<h3>').replaceAll('</h2>','</h3>');
    const next=entradas[i+1];
    const other=entradas[(i+1)%entradas.length];
    const nav=single?
      `<a href="/blog/#${slug}">Volver a Fragmentos</a><a href="/blog/${other[0]}/">${other[3]} →</a>`:
      `<a href="${url}">Enlace al ensayo</a><a href="#${next?next[0]:'contenido'}">${next?'Siguiente ensayo ↓':'Volver arriba ↑'}</a>`;
    const display=title.replace(': ',': <em>')+(title.includes(': ')?'</em>':'');
    const article=`<article class="essay" id="${slug}">
      <header class="essay-opener">
        <div><span>${section}</span><time datetime="${date}">${caption}</time>
        ${single?`<h1>${display}</h1>`:`<h2><a href="${url}">${display}</a></h2>`}</div>
        ${!single&&i?figure:figure.replace('loading="lazy"','fetchpriority="high"')}
      </header>
      <div class="essay-copy">${copy}</div>
      <nav aria-label="Navegación de ${name}">${nav}</nav>
    </article>`;
    return {url,article,archive:`<a href="#${slug}"><time datetime="${date}">${caption.split(' · ')[0]}</time>${name}</a>`};
  });
  if(single){
    const item=contents.find(essay=>essay.url===permalink);
    if(!item)throw Error('Ensayo sin entrada '+permalink);
    return `<main id="contenido" class="journal single"><header><a href="/blog/">← Fragmentos</a><span>Diego Domínguez</span></header>${item.article}</main>`;
  }
  const issue=new Intl.DateTimeFormat('es-MX',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(entradas[0][1]));
  return `<header><div><span>Ensayos de Diego Domínguez</span><span>${issue}</span></div>
    <h1>Fragmentos</h1>
    <nav aria-label="Índice de ensayos">${contents.map(item=>item.archive).join('')}</nav>
    </header>`+contents.map(item=>item.article).join('\n');
}