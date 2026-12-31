import {clues,discoveries,total,condition} from './secretos.mjs';

const effects=detail=>document.dispatchEvent(new CustomEvent('museum-effect',{detail}));
const actions={
  'antesala-de-mi-muerte':'Encender la tele','hogar':'Saludar al golden','mirarte':'Abrir la carta',
  tenampa:'Examinar la guitarra','introduccion-al-poker':'Voltear las cartas',piano:'Tocar el piano',
  'funcion-de-circo':'Abrir el telón','mascaras-de-vitalidad':'Mirar las máscaras',
  'dia-de-pago':'Girar la moneda','gato-egipcio':'Acercarse al gato',temazcal:'Observar el vapor',
  tutankamon:'Mirar el oro'
};
export function diary(root,player,storage,night){
  const find=s=>root.querySelector(s);
  const album=find('.album'),badge=find('[data-log]'),letter=find('.letter'),seal=find('.seal');
  const pages=new Map([...letter.querySelectorAll('section')].map(el=>[el.dataset.leaf,el]));
  const log=discoveries(storage),entries=[];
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
      button.hidden=!log.complete;
      button.textContent=player.p.night?'Regresar al jardín de día':'La hora azul · Visitar el jardín';
    }
    for(const [id,row,label] of entries){
      row.classList.toggle('found',log.found.has(id));
      row.querySelector('summary').textContent=log.found.has(id)?'✦  '+pages.get(id).querySelector('h2').textContent:label;
    }
  }
  for(const [index,[id,title,hint]] of clues.entries()){
    const item=document.createElement('details');
    item.innerHTML='<summary></summary><p></p>';
    item.querySelector('p').textContent=hint;
    const read=pages.get(id).querySelector('a').cloneNode(true);
    item.append(read);find('.stamps').append(item);
    entries.push([id,item,String(index+1).padStart(2,'0')+'   '+title]);
  }
  for(const button of reward)button.onclick=()=>{
    if(!log.complete)return;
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
    return log.found.has(item.id)&&item.id!=='piano'?'Volver a leer':actions[item.id]||'Leer fragmento';
  };
  function open(item,leaping=false){
    if(!leaping&&mode(item)==='jump'){
      if(player.p.grounded)find('[data-jump]').click();
      return;
    }
    if(mode(item)==='cards'){
      badge.click();
      const row=entries.find(([id])=>id===item.id)[1];row.open=true;row.scrollIntoView({block:'center'});
      return;
    }
    player.stop();
    const fresh=log.add(item.id);
    if(fresh)effects('secret');
    for(const [id,page] of pages)page.hidden=id!==item.id;
    seal.textContent=(fresh?'✦  Descubierto':'✦  Encontrado')+'  ·  '+log.found.size+' / '+total;
    refresh();letter.showModal();letter.scrollTop=0;
  }
  return {open,label,mode,openAfterJump:item=>open(item,true)};
}
