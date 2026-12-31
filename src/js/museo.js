(() => {
  const folio = document.querySelector('[data-folio]');
  if (!folio) return;
  const find = selector => folio.querySelector(selector);
  const index = find('dialog');
  index.querySelector('[href="#original"]').onclick = () => index.close();
  const links = [...index.querySelectorAll('ol a')];
  const image = find('figure img');
  const verse = find('figcaption');
  const next = find('[data-next]');
  const prev = find('[data-prev]');
  const key = 'museo:'+folio.dataset.folio;
  function read(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function save(k,v) { try { localStorage.setItem(k,v); } catch {} }
  let page;
  let ticket=0;
  async function show(i, update = true) {
    const request=++ticket;
    if(i<0)return document.dispatchEvent(new CustomEvent('work-turn',{detail:-1,cancelable:true}));
    if (i >= links.length && window.frameElement) return document.dispatchEvent(new CustomEvent('work-turn',{detail:1}));
    if (i >= links.length) return location.assign(folio.dataset.end);
    const link = links[i];
    const last = i === links.length-1;
    if(page!==undefined&&image.getAttribute('src')!==link.dataset.src){
      const buffer=new Image();
      buffer.src=link.dataset.src;
      try{await buffer.decode()}catch{return}
      if(ticket!==request)return;
    }
    if (update && !window.frameElement) history.replaceState(null,'',link.hash);
    save(key,link.hash);
    links[page]?.removeAttribute('aria-current');
    page = i;
    link.setAttribute('aria-current','step');
    const echoes = {
      '#004': [['El cuarto','/obra/colecciones/filosofando/filosofando-1/'],
        ['La luna','/obra/colecciones/las-fases-de-la-luna/'],
        ['13 minutos','/museo/grabados/004/']],
      '#015': [['La luna','/obra/colecciones/las-fases-de-la-luna/']],
      '#016': [['El lienzo','../sonrisa/#015'],['La luna','/obra/colecciones/las-fases-de-la-luna/']],
      '#029': [['La galería','../sonrisa/#004'],['La luna','/obra/colecciones/las-fases-de-la-luna/']]
    };
    const echo = find('[data-echo]');
    echo.hidden = !echoes[link.hash];
    echo.replaceChildren('En este cuadro ');
    for (const [label,url] of echoes[link.hash] || []) {
      const a = document.createElement('a');
      a.textContent = label;
      a.href = url;
      echo.append(' · ',a);
    }
    const dusk=(folio.dataset.folio==='poema-sonrisa'?i:15+i)/27;
    document.body.style.setProperty('--dusk',Math.min(100,Math.round(dusk*100))+'%');
    image.src = link.dataset.src;
    image.alt = link.dataset.alt;
    verse.textContent = link.querySelector('span').textContent;
    find('output').textContent = (i+1)+' / '+links.length;
    find('progress').value = i+1;
    prev.disabled = i===0&&!folio.dataset.hasPrevious;
    next.textContent = last ? (folio.dataset.end.endsWith('#016') ? ':( →' : 'Sala →') : '→';
    next.setAttribute('aria-label',last ? (folio.dataset.end.endsWith('#016') ? 'Continuar a :(' : 'Volver a la exposición') : 'Cuadro siguiente');
    if(last&&folio.dataset.forward){
      next.textContent='→';
      next.setAttribute('aria-label','Continuar a '+folio.dataset.forward);
    }
    if (update && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      find('figure').animate([{opacity:.45},{opacity:1}],{duration:340});
    }
    if(navigator.connection?.saveData)return;
    for (const adjacent of [links[i+1]]) {
      if (adjacent) new Image().src = adjacent.dataset.src;
    }
  }
  function restore() {
    const hash = (location.hash === '#original' ? '' : location.hash) || read(key);
    if(hash!=='#original') show(Math.max(0,links.findIndex(a=>a.hash===hash)),false);
  }
  image.addEventListener('click',event=>{
    const {left,top,width,height}=image.getBoundingClientRect();
    const scale=Math.min(width/720,height/392);
    const x=(event.clientX-left-(width-720*scale)/2)/scale;
    const y=(event.clientY-top-(height-392*scale)/2)/scale;
    const areas={
      '#004':[[85,130,222,212,0],[236,102,482,235,1],[501,130,639,212,2]],
      '#015':[[375,146,578,278,0]],
      '#016':[[64,172,266,286,1]],
      '#029':[[168,50,550,240,1]]
    };
    const hit=areas[links[page].hash]?.find(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d);
    if(hit){
      event.stopPropagation();
      find('[data-echo]').querySelectorAll('a')[hit[4]].click();
    }
  });
  restore();
  window.addEventListener('hashchange',restore);
  prev.onclick = () => show(page-1);
  next.onclick = () => show(page+1);
  find('[data-index]').onclick = () => {
    index.showModal();
    links[page].focus();
  };
  links.forEach((a,i)=>a.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    index.close();
    show(i);
  });
  document.addEventListener('keydown',event=>{
    if (event.target.closest('input,textarea,select,[role=radio]') || folio.getBoundingClientRect().bottom < innerHeight/2 || document.querySelector('dialog[open],.nav-open')|| !getSelection().isCollapsed || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      show(page+(event.key==='ArrowRight'?1:-1));
    }
  });
  let start;
  folio.addEventListener('touchstart',e=>{
    start = !index.open && e.touches.length===1 && window.visualViewport?.scale<=1 ? e.touches[0] : null;
  },{passive:true});
  folio.addEventListener('touchcancel',()=>{start=null;});
  folio.addEventListener('touchend',e=>{
    if (!start) return;
    const end = e.changedTouches[0];
    const dx = end.clientX-start.clientX;
    const dy = end.clientY-start.clientY;
    start = null;
    if (Math.abs(dx)>48 && Math.abs(dx)>2*Math.abs(dy)) show(page+(dx<0?1:-1));
  },{passive:true});
})();
