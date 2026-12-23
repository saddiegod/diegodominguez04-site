// Cada fragmento pertenece a una sala distinta.
const marks=['27°','45′','11″ N','107°','38′','06″ O'];
const bird=`<svg viewBox="0 0 110 114" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path d="M4 78Q46 80 103 66M82 71Q90 61 94 60M87 65Q86 53 99 50Q97 60 87 65M90 69Q99 58 107 62Q101 70 90 69"/>
<g class="plumage"><path fill="#172b24" d="M39 62L14 110Q27 105 51 70L32 106Q41 101 58 69M32 75Q43 19 56 14Q75 3 84 22L75 34Q78 65 57 71Z"/>
<path fill="#354d3c" d="M25 82Q42 29 56 32Q78 35 52 65Q42 76 25 82Z"/>
<path d="M33 72Q49 62 58 45M34 66Q48 56 53 44M40 54L48 44M59 32Q68 39 74 36M56 28Q65 34 72 32M22 100L36 79"/>
<path fill="currentColor" d="M80 20Q96 24 82 38Q84 29 75 29Z"/>
<circle cx="70" cy="21" r="4"/><circle fill="currentColor" cx="70" cy="21" r="1"/>
<path d="M50 70L47 76M60 70L59 74M44 78Q47 71 51 78M55 76Q58 70 63 76"/></g></svg>`;
export function memoria(url){
 const main=['/','/museo/','/museo/coleccion/','/obra/colecciones/dios-ha-muerto/','/365/hogar/','/365/mi-vida/'];
 const idx=main.indexOf(url);
 const mark=marks[idx<0?[...url].reduce((v,c)=>v+c.charCodeAt(0),0)%marks.length:idx];
 const trace=`<span aria-hidden="true" class="engraving">${mark}</span>`;
 if(idx<0 && !['/365/','/obra/','/blog/','/cuaderno/','/obra/colecciones/'].includes(url))return trace;
 return `<div class="memory-sign"><button aria-label="En memoria de Dora María" aria-haspopup="dialog">${bird}</button>${trace}</div>
 <dialog class="remembrance" aria-label="En memoria de Dora María">
 <button aria-label="Cerrar homenaje">×</button>
 <img width="1536" height="1024" data-patio="/img/piezas/hogar.webp" alt="La luz del patio de Hogar">
 <p>En memoria de mi abuelita<br><em>Dora María</em></p>
 <a href="${url==='/365/hogar/'?'/365/mi-vida/':'/365/hogar/'}">${url==='/365/hogar/'?'Mi vida':'Hogar'} →</a>
 </dialog>`;
}
