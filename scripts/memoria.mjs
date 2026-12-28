// Cada fragmento pertenece a una sala distinta.
const marks=['27°','45′','11″ N','107°','38′','06″ O'];
export function memoria(url){
 const main=['/','/museo/','/museo/coleccion/','/obra/colecciones/dios-ha-muerto/','/365/hogar/','/ediciones/'];
 const idx=main.indexOf(url);
 const mark=marks[idx<0?[...url].reduce((v,c)=>v+c.charCodeAt(0),0)%marks.length:idx];
 const trace=`<span aria-hidden="true" class="engraving">${mark}</span>`;
 if(url==='/conoceme/')return trace;
 if(idx<0)return '';
 if(idx===2||idx===3||idx===5)return trace;
 return `<div class="memory-sign"><button aria-label="En memoria de Dora María" aria-haspopup="dialog"><span class="casement" aria-hidden="true"></span><em>Dora María</em></button>${trace}</div>
 <dialog class="remembrance" aria-label="En memoria de Dora María">
 <button aria-label="Cerrar homenaje">×</button>
 <img width="1254" height="1254" data-patio="/img/dora-maria.webp" alt="Dos pericos y dos canarios junto a una ventana abierta. Un golden descansa junto a la mesa con pan dulce.">
 <p>En memoria de mi abuelita<br><em>Dora María</em></p>
 <a href="${url==='/365/hogar/'?'/365/mi-vida/':'/365/hogar/'}">${url==='/365/hogar/'?'Mi vida':'Hogar'} →</a>
 </dialog>`;
}
