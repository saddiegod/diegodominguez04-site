import {leaves} from './huellas.mjs';
export const clues=[
  ['amarillo','Girasoles','Mira los pétalos junto a la escalinata.'],
  ['tristeza','Agua','Observa la fuente desde el lado del mirador.'],
  ['si-supieras','Horizonte','Llega al centro de la baranda del mirador.'],
  ['objetos','Candados','Dos cierres al oeste del centro de la baranda.'],
  ['esperanza','Una fecha','Busca una placa en la banca al este del mirador.'],
  ['laberinto','Dos ases','Hay cartas y una manzana en la banca al este de la entrada.'],
  ['valentine','La hora','Mira el reloj entre las flores al este del camino.'],
  ['meliflua','Gerberas','Un macizo al oeste del camino, cerca del mirador.'],
  ['absurdo','Inscripción','Mira la pared izquierda de la rotonda desde dentro.'],
  ['el-mito-de-sisifo','Bronce','Salta ante la roca en el muro derecho de la rotonda.'],
  ['hogar','La ventana','Busca al golden y las aves en la sala de Hogar.'],
  ['antesala-de-mi-muerte','La pantalla','En Hogar, enciende la televisión.'],
  ['mirarte','Correspondencia','Busca un sobre al lado de la televisión.'],
  ['tenampa','Serenata','Acércate a la guitarra del Tenampa.'],
  ['introduccion-al-poker','La partida','Observa las cartas en la mesa del Tenampa.'],
  ['piano','Marfil','El piano del Tenampa y el ajedrez del pabellón comparten una lectura.'],
  ['mascaras-de-vitalidad','Dos caras','Mira las máscaras en la pista del circo.'],
  ['funcion-de-circo','La carpa','Acércate a la pista en miniatura.'],
  ['dia-de-pago','La apuesta','Encuentra primero la partida del Tenampa. Luego busca las monedas del circo.'],
  ['pretemazcal','El umbral','Salta dentro del círculo en la entrada de la casa del vapor.'],
  ['gato-egipcio','Siete vidas','El guardián de la izquierda en la casa del vapor.'],
  ['temazcal','Las piedras','Mira el vapor sobre la piedra volcánica.'],
  ['tutankamon','Oro','En la casa del vapor, descubre la máscara junto a las piedras.']
];
const ids=new Set(leaves.map(([id])=>id));
export const total=ids.size;
export function discoveries(store){
  const key='museo:hallazgos:v1',found=new Set();
  function refresh(){
    try{
      for(const id of JSON.parse(store.getItem(key)||'[]'))if(ids.has(id))found.add(id);
    }catch{}
  }
  refresh();
  return {found,refresh,get complete(){return found.size===total},add(id){
    refresh();
    if(!ids.has(id)||found.has(id))return false;
    found.add(id);
    try{store.setItem(key,JSON.stringify([...found]))}catch{}
    return true;
  }};
}
export function condition(id,found){
  if(found.has(id))return 'read';
  if(id==='pretemazcal'||id==='el-mito-de-sisifo')return 'jump';
  if(id==='dia-de-pago'&&!found.has('introduccion-al-poker'))return 'cards';
  return 'read';
}
