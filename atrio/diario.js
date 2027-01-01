import {discoveries,total,condition} from './secretos.mjs';

const effects=detail=>document.dispatchEvent(new CustomEvent('museum-effect',{detail}));
const actions={
  'antesala-de-mi-muerte':'Encender la tele','hogar':'Saludar al golden','mirarte':'Abrir la carta',
  tenampa:'Examinar la guitarra','introduccion-al-poker':'Voltear las cartas',piano:'Tocar el piano',
  'funcion-de-circo':'Abrir el telón','mascaras-de-vitalidad':'Mirar las máscaras',
  'dia-de-pago':'Girar la moneda','gato-egipcio':'Acercarse al gato',temazcal:'Verter agua en las piedras',
  tutankamon:'Mirar el oro',purgar:'Avivar el fuego',esencias:'Abrir la vasija',andromeda:'Mirar la luna',
  'mi-huella':'Observar las flores','zona-de-paz':'Seguir al pez','altar-al-amar':'Encender las velas',
  mama:'Destapar la olla',familia:'Acercarse a la mesa',sabios:'Abrir el libro',javier:'Tomar café',
  '2074':'Leer el papel',sabina:'Brindar',cancionero:'Abrir la caja',tahur:'Girar el comodín',
  'meliflua-melopea-musitando':'Probar el mezcal',fondo:'Acercarse a la barra',
  'extra-extra':'Leer el periódico','artimanas-liricales':'Mirar las ruedas',
  'loco-enjaulado':'Explorar la jaula','tragicomedia-griega':'Tomar el laurel','eternas-bellas-artes':'Examinar el atril'
};
export function diary(root,player,storage,night){
  const find=s=>root.querySelector(s);
  const album=find('.album'),badge=find('[data-log]'),letter=find('.letter'),seal=find('.seal');
  const pages=new Map([...letter.querySelectorAll('section')].map(el=>[el.dataset.leaf,el]));
  const log=discoveries(storage);
  const reward=root.querySelectorAll('[data-night]');
  const keys=document.createElement('div'),audio=document.createElement('button');
  keys.className='ivories';keys.role='group';keys.setAttribute('aria-label','Piano');
  const sound=find('#sound');
  function syncAudio(){audio.hidden=sound.getAttribute('aria-pressed')==='true'}
  audio.className='enable-keys';audio.textContent='Activar sonido';audio.onclick=()=>sound.click();
  new MutationObserver(syncAudio).observe(sound,{attributes:true,attributeFilter:['aria-pressed']});
  syncAudio();
  for(const [n,key] of ['Do','Re','Mi','Fa','Sol','La','Si','Do'].entries()){
    const button=document.createElement('button');
    button.textContent=key;
    button.setAttribute('aria-label',key+(n===7?' agudo':''));
    button.onclick=()=>effects('key:'+n);
    keys.append(button);
  }
  pages.get('piano').querySelector('a').before(audio,keys);
  function refresh(){
    const count=log.found.size;
    badge.querySelector('b').textContent=count+' / '+total;
    badge.setAttribute('aria-label','Secretos encontrados, '+count+' de '+total);
    album.querySelector('p').textContent=log.complete?'El jardín te espera en la hora azul.':count+' de '+total+' encontrados · Reúne todos para ver el jardín en la hora azul.';
    const progress=album.querySelector('progress');
    progress.max=total;progress.value=count;
    for(const button of reward){
      button.hidden=!(log.complete||log.legacy);
      button.textContent=player.p.night?'Regresar al jardín de día':'La hora azul · Visitar el jardín';
    }
  }
  for(const button of reward)button.onclick=()=>{
    if(!log.complete&&!log.legacy)return;
    if(album.open)album.close();if(letter.open)letter.close();
    night();refresh();
  };
  refresh();
  addEventListener('storage',e=>{if(e.key==='museo:hallazgos:v1'){log.refresh();refresh()}});
  badge.onclick=()=>{player.stop();refresh();album.showModal();album.scrollTop=0};
  album.onclose=player.wake;
  const mode=item=>condition(item.id,log.found);
  const label=item=>{
    if(mode(item)==='jump')return 'Salta para descubrir';
    if(mode(item)==='cards')return 'Pista de la moneda';
    return log.found.has(item.id)&&!['piano','temazcal'].includes(item.id)?'Volver a leer':actions[item.id]||'Leer fragmento';
  };
  let round=0;
  function open(item,leaping=false){
    if(!leaping&&mode(item)==='jump'){
      if(player.p.grounded)find('[data-jump]').click();
      return;
    }
    if(mode(item)==='cards'){
      badge.click();
      album.querySelector('p').textContent='La partida del Tenampa te dará la pista que falta.';
      return;
    }
    player.stop();
    const fresh=log.add(item.id);
    if(fresh)effects('secret');
    for(const [id,page] of pages)page.hidden=id!==item.id;
    seal.textContent=(fresh?'✦  Descubierto':'✦  Encontrado')+'  ·  '+log.found.size+' / '+total;
    if(item.id==='temazcal'){
      const verses=pages.get('temazcal').querySelectorAll('blockquote');
      verses.forEach((q,i)=>q.hidden=i!==round);
      seal.textContent='Puerta '+(round+1)+' de 4 · '+log.found.size+' / '+total;
      round=(round+1)%verses.length;
    }
    refresh();letter.showModal();letter.scrollTop=0;
  }
  return {open,label,mode,openAfterJump:item=>open(item,true)};
}
