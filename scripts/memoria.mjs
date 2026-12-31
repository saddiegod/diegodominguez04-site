// Cada fragmento pertenece a una sala distinta.
const marks=['27°','45′','11″ N','107°','38′','06″ O'];
const crossReferences=new Map([
 ['/365/eon/',[4,'/365/laberinto/','laberinto']],
 ['/365/cancionero/',[1,'/365/renacimiento/','renacimiento']],
 ['/365/laberinto/',[5,'/conoceme/','Diego']],
 ['/blog/',[0,'/365/cancionero/','cancionero']],
 ['/365/estado-mental/',[3,'/365/eon/','eón']],
 ['/365/renacimiento/',[2,'/365/estado-mental/','estado mental']]
]);
export function memoria(url){
 const main=['/','/obra/colecciones/','/museo/coleccion/','/obra/colecciones/dios-ha-muerto/','/365/hogar/','/ediciones/'];
 const idx=main.indexOf(url);
 const mark=marks[idx<0?[...url].reduce((v,c)=>v+c.charCodeAt(0),0)%marks.length:idx];
 const trace=`<span aria-hidden="true" class="engraving">${mark}</span>`;
 if(url==='/conoceme/')return trace;
 if(crossReferences.has(url)){
   const [i,dest,title]=crossReferences.get(url);
   return `<a class="imprint" href="${dest}" aria-label="${title}"><span aria-hidden="true">${marks[i]}</span></a>`;
 }
 const small=url==='/365/'||url==='/archivo/';
 if(idx<0&&!small)return '';
 if(idx===2||idx===3||idx===5)return trace;
 const window=small?
   '<span class="birds" aria-hidden="true"><i></i><i></i></span>':
   '<span class="casement" aria-hidden="true"></span><em>Dora María</em>';
 return `<div class="memory-sign${small?' signet':''}"><button aria-label="En memoria de Dora María" aria-haspopup="dialog">${window}</button>${small?'':trace}</div>
 <dialog class="remembrance" aria-label="En memoria de Dora María">
 <button aria-label="Cerrar homenaje">×</button>
 <img width="1254" height="1254" data-patio="/img/dora-maria.webp" alt="Dos pericos y dos canarios junto a una ventana abierta. Un golden descansa junto a la mesa con pan dulce.">
 <p>En memoria de mi abuelita<br><em>Dora María</em></p>
 <a href="${url==='/365/hogar/'?'/365/mi-vida/':'/365/hogar/'}">${url==='/365/hogar/'?'Mi vida':'Hogar'} →</a>
 </dialog>`;
}
