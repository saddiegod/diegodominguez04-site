export const fourth={numero:'004',titulo:'Dios ha muerto',url:'/obra/colecciones/dios-ha-muerto/',portada:'/img/piezas/dios-ha-muerto.webp',label:'Exposición 004'};
export const epilogue='mi-vida';
const inventory=[
 ['dios-ha-muerto-parte-1','evangelio','Un hombre arrodillado ante la figura de Dios bajo la bóveda',1024,1536],
 ['dios-ha-muerto-parte-2','precio','Judas besa la mano de Dios mientras recibe monedas',1024,1536],
 ['dios-ha-muerto-parte-3','imagen','El humano esculpe a su creador',1024,1536],
 ['amour-fou','carta','Una mesa entre terciopelo y sombras en la caverna',1672,941],
 ['volver-volver-volver','pausa','La habitación, el FIFA y una noche lluviosa',1536,1024],
 ['hogar','album','Luz del patio sobre los libros y el pozole junto al tocadiscos',1536,1024],
 [epilogue,'pared','Pasillo del Museo con las obras del recorrido',1671,941]
];
export const additions=new Map(inventory.map(([key,style,alt,...dimensiones],i)=>['poema-'+key,{
 key,style,alt,dimensiones,cover:`/img/piezas/${key}.webp`,page:`/365/${key}/`,act:i<3?i+1:0
}]));
const acts=[...additions.values()].filter(w=>w.act);
export const entrance=`<article class="fases-archive-entry"><a href="${fourth.url}"><img loading="lazy" src="${fourth.portada}" alt="Tríptico en una iglesia de piedra"></a><div><p class="fases-kicker">Exposición 004</p><h2>Dios ha muerto</h2><p>3 actos</p><a href="${fourth.url}">Explorar colección</a></div></article>`;
export const room=`<section class="room" id="exposicion-004"><p class="plate">Exposición 004</p><h2><a href="${fourth.url}">Dios ha muerto</a></h2><a class="orbit" href="${fourth.url}"><img loading="lazy" src="${fourth.portada}" alt="Tríptico en una iglesia de piedra">Abrir colección →</a></section>`;
function picture(w){
 const [width,height]=w.dimensiones;
 return `<img class="mini cover" width="${width}" height="${height}" src="${w.cover}" srcset="${w.cover.replace('.webp','-mini.webp')} 600w, ${w.cover} ${width}w" sizes="(max-width:650px) 96vw, ${w.act?'340px':'48vw'}" alt="${w.alt}">`;
}
export function triptych(byId){
 const title='Dios ha muerto';
 const path=n=>n?'#acto-'+n:'#portada';
 const rom=['','I','II','III'];
 return `<div class="chapel">
 <nav class="transom" aria-label="Colección 004"><a href="/museo/#exposicion-004">← Museo</a>
 <a href="#portada">004 <span>· ${title}</span></a>
 <div>${acts.map(w=>`<a aria-label="Acto ${rom[w.act]}" href="${path(w.act)}">${rom[w.act]}</a>`).join('')}</div></nav>
 <section id="portada" class="nave" tabindex="-1">
 <h1>${title}</h1>
 <div class="retablo"><button data-study aria-label="Contemplar el tríptico"><img fetchpriority="high" src="${fourth.portada}" alt="Los tres actos en sus marcos dorados"></button>
 ${acts.map(w=>`<a href="${path(w.act)}" aria-label="Entrar al acto ${rom[w.act]}" style="--panel:${w.act-1}"></a>`).join('')}</div>
 <a href="#acto-1">Iniciar recorrido →</a><button class="study-all" hidden>Ampliar tríptico</button>
 </section>
 ${acts.map(w=>{
 const p=byId('poema-'+w.key);
 return `<section id="acto-${w.act}" class="panel-act" tabindex="-1" aria-labelledby="act-title-${w.act}">
 <button data-study aria-label="Ampliar pintura del acto ${rom[w.act]}"><img loading="lazy" src="${w.cover}" width="1024" height="1536" alt="${w.alt}"></button>
 <article><h2 id="act-title-${w.act}">${p.lines[0]}</h2>
 <p>${p.lines.slice(1).join(' ')}</p>
 <nav><a href="${path(w.act-1)}" aria-label="Volver a ${w.act===1?'portada':'acto '+rom[w.act-1]}">←</a>
 <a href="${w.page}" aria-label="Abrir acto ${rom[w.act]} en el libro">Libro</a>
 <button data-scale="-1" aria-label="Reducir letra">A−</button><button data-scale="1" aria-label="Aumentar letra">A+</button>
 <a href="${path((w.act+1)%4)}">${w.act===3?'Volver al tríptico':'Acto '+rom[w.act+1]} →</a></nav></article></section>`;
 }).join('')}</div>`;
}
function stanzas(p){
 return `<div class="reader-verses"><div class="reader-column">${[...p.article.matchAll(/<p>(.*?)<\/p>/gs)].map(m=>`<p class="stanza">${m[1]}</p>`).join('\n')}</div></div>`;
}
function menu(p){
 const titles=['Antipasti','Intermezzo','Primi piatti','Secondi piatti','Dolci'];
 const blocks=[...p.article.matchAll(/<p>(.*?)<\/p>/gs)];
 return `<div class="reader-verses"><div class="reader-column">${blocks.map(([_,text],i)=>{
  const title=`<h2 lang="it">${titles[i]}</h2>`;
  if(i===4)return `<div class="dessert">${title}${text.split(' ').map((word,n)=>`<span style="--i:${n}">${word}</span>`).join(' ')}</div>`;
  return (i?'<div class="separator" aria-hidden="true">◆</div>':'')+`<section class="course">${title}${text.split('<br>').map(line=>`<div class="verse"><span>${line.replace(/amour fou|lobo domesticado|loco atado/g,'<em>$&</em>')}</span><i aria-hidden="true"></i></div>`).join('')}</section>`;
 }).join('\n')}</div></div>`;
}
function interior(p,w,date){
 switch(w.style){
 case 'album': return `<div class="interior"><article class="sleeve"><div class="left">${picture(w)}<div class="caption"><h1>Hogar</h1>${date}</div></div><div class="paper"><div class="poem-text">${stanzas(p)}</div><footer class="label">Diego Domínguez</footer></div></article></div>`;
 case 'pausa': return `<div class="interior pause"><header class="gamebar"><span class="micro"><span class="pauseicon" aria-hidden="true"><i></i><i></i></span>Partida en pausa</span><span class="micro">Viernes por la noche</span></header><div class="grid"><aside class="game"><button class="coverbtn" type="button" data-study aria-label="Contemplar la pintura completa">${picture(w)}</button><div class="content">${date}<h1>Volver, volver, volver</h1><button class="load" type="button" data-open aria-haspopup="dialog">Cargar recuerdo</button>
 <dialog class="rewind" aria-labelledby="saved-night">
 <form method="dialog"><button aria-label="Volver al poema" autofocus>×</button></form>
 <small id="saved-night">Partida guardada · Viernes por la noche</small>
 ${picture(w)}
 <blockquote>${p.lines[2]}</blockquote>
 <p role="status"></p><button type="button" data-replay>Reanudar la partida</button></dialog></div></aside><section class="reading"><div class="poem-text">${stanzas(p)}</div><div class="song"><span class="note" aria-hidden="true">♪</span><span><span class="micro">Referencia musical</span><br><em>Vicente Fernández · Volver, volver</em></span></div></section></div></div>`;
 case 'carta': return `<div class="leather"><div class="interior"><header><div class="crest" aria-hidden="true">AF</div><div class="kicker">RISTORANTE ITALIANO</div><h1>AMOUR FOU</h1><span hidden>${date}</span><div class="kicker">RISTORANTE CLASSICO</div></header>${menu(p)}</div></div>`;
 case 'pared': return `<section class="corridor" aria-label="Pasillo del museo">
 <a class="leave-hall" href="/museo/coleccion/#hogar">← Colección</a><small>Epílogo</small><button data-study aria-label="Contemplar el pasillo">${picture(w)}</button>
 <a href="#epitafio">Entrar a la última sala →</a></section>
 <div id="epitafio" tabindex="-1" class="interior"><article><h1>Mi vida</h1>${date}${stanzas(p)}</article></div>`;
 default:return `<div class="interior">${picture(w)}<article><header><small>${date}</small></header>
 <div class="reader-verses"><div class="reader-column"><h1>${p.lines[0]}</h1>
 ${w.act===3?'<hr>':''}<p class="poem-text">${p.lines.slice(1).join(' ')}</p></div></div></article></div>`;
 }
}
const light=`<a class="farewell-link" hidden href="/museo/sala/?sala=mi-vida">Caminar por el último pasillo →</a><button class="last-light" hidden aria-haspopup="dialog">Contemplar la última luz →</button>
 <dialog class="sunset" aria-label="La última luz"><img src="/img/piezas/ultima-luz.webp" fetchpriority="low" alt="La cúpula del Museo entre árboles al atardecer">
 <nav><button>← Mi vida</button><a download href="/img/piezas/ultima-luz.png">Descargar</a><a href="/museo/">Volver al Museo</a></nav></dialog>`;
const bench=`<a class="bench" href="/museo/coleccion/#mi-vida" aria-label="Banca dedicada a la abuelita de Diego · Ir al epílogo"><svg width="144" height="46" viewBox="0 0 144 46" aria-hidden="true"><ellipse cx="72" cy="39" rx="71" ry="5" fill="#372412" opacity=".3"/><path fill="#87613f" d="M22 18h100l12 7H10z"/><path fill="#bc986b" d="M10 25h124v4H10zM21 29h5v10h-5zM118 29h5v10h-5z"/><path stroke="#ecc27c" d="M64 27h16"/></svg>En memoria de Dora María · Mi vida →</a>`;
export function visit(p,w){
 const date=p.article.match(/<time.*?<\/time>/)[0];
 const {act,key}=w;
 const next=acts[act];
 const after=act?`<nav class="acts">${act>1?`<a href="${acts[act-2].page}">← Acto ${'I'.repeat(act-1)}</a>`:''}
 <a href="${fourth.url}">${next?'Colección 004':'Finalizar · Volver a 004'}</a>${next?`<a href="${next.page}">Acto ${'I'.repeat(act+1)} →</a>`:''}</nav>`:
 key===epilogue?light:key==='hogar'?bench:'';
 return `<div data-poem id="${p.id}" class="visit"><div class="lienzo ${w.style}">${interior(p,w,date)}</div>${after}
 <div class="visit-tools">${key===epilogue?'<a href="#pasillo">← Pasillo</a>':""}<a ${key===epilogue?'hidden':''} href="${act?fourth.url+"#acto-"+act:"/museo/coleccion/#"+key}">${act?"Recorrer la colección":"Ver portada"}</a><button data-font="-1" aria-label="Reducir letra">A−</button><button data-font="1" aria-label="Aumentar letra">A+</button><a href="/365/?texto#${p.id}">Solo texto</a></div></div>`;
}
