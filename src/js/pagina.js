(() => {
  const one=s=>document.querySelector(s);
  const nav=one('[data-book-id]');
  const id=nav.dataset.bookId;
  const article=document.getElementById(id);
  const finale=id==='poema-mi-vida';
  const options=JSON.parse(nav.dataset.paths);
  const route=new URLSearchParams(location.search).get('ruta');
  const requested=route==='6'?'museo':route;
  const path=Object.hasOwn(options,requested)?options[requested]:
    (location.pathname.startsWith('/obra/')&&options.sala)||options.libro||options.permanente;
  const {prev,next,label,index,position,total}=path;
  const painting=options.permanente;
  const plain=article?.closest('.sheet.edition');
  const folio=one('[data-folio]');
  const chamber=one('[data-chamber]');
  const exhibition=one('[data-exhibition-reader]');
  try {
    if(options.libro)localStorage.setItem('365-ultimo-poema','#'+id);
    if(painting)localStorage.setItem('museo:pintura',id.slice(6));
  } catch {}
  if(requested==='museo'&&options.museo&&window===window.top){
    try{
      const previous=Number(localStorage.getItem('museo:lectura'));
      if(position===previous+1)localStorage.setItem('museo:lectura',String(position));
      if(finale&&previous>=total-1)localStorage.setItem('museo:lectura-completa','1');
    }catch{}
  }
  if(finale){
    nav.hidden=true;
    return;
  }
  if(!exhibition){
    document.addEventListener('selectionchange',window.readingNotes.attach(article,()=>{}));
    if(plain){
      const more=document.createElement('a');
      more.className='turn-leaf';
      more.href=next?.url||index;
      more.textContent=next?'Siguiente poema  →':'Volver al índice';
      if(next){
        const title=document.createElement('em');
        title.textContent=next.title;
        more.append(title);
      }
      article.querySelector('.reader-verses').after(more);
      window.readingNotes.quietEnding(article,more);
    }else{
      const drawer=document.createElement('details');
      drawer.className='margins';
      drawer.innerHTML='<summary>Cuaderno y opciones</summary>';
      drawer.append(...article.querySelectorAll('.reading-notes,.reader-feedback'));
      article.append(drawer);
    }
  }
  const line=document.createElement('nav');
  line.className='route-line';
  line.setAttribute('aria-label','Recorrido · '+label);
  function link(text,href,description){
    const a=document.createElement('a');
    a.href=href;
    a.textContent=text;
    a.title=description;
    a.setAttribute('aria-label',description);
    line.append(a);
    return a;
  }
  if(prev)link('←',prev.url,'Anterior · '+prev.title);
  link(label+'  '+position+' / '+total,index,'Índice · '+label+' · '+position+' de '+total);
  if(next)link('→',next.url,'Siguiente · '+next.title);
  if(painting&&path!==painting)link(options.libro?'Ver pintura':'Colección',painting.index,options.libro?'Contemplar la pintura':'Colección permanente');
  if(folio){
    folio.querySelector('dialog nav').append(line);
  }else if(exhibition){
    const pager=one('.fases-pager');
    pager.before(line);
    pager.hidden=true;
  }else{
    const header=one('.site-header .nav-collection-mobile');
    header.replaceWith(line);
    if(chamber&&next){
      const end=chamber.querySelector('nav a');
      end.href=next.url;
      end.textContent='Siguiente obra →';
    }
    const tools=one('.piece-tools,.visit-tools');
    if(tools){
      const drawer=article.querySelector('.margins');
      if(painting){
        const cover=tools.querySelector('a');
        cover.href=painting.index;
        cover.textContent='Ver pintura';
      }
      drawer.querySelector('summary').after(tools);
    }
  }
  // The manuscript remains available alongside a museum or exhibition route.
  if(!plain&&!folio&&!exhibition)article.querySelector('.margins').before(line.cloneNode(true));
  if(!options.libro||path===options.libro)nav.hidden=true;
  else{
    const more=document.createElement('details');
    more.className='margins';
    more.innerHTML='<summary>Orden del libro</summary>';
    nav.before(more);
    more.append(nav);
  }
  const turn=d=>{
    const item=d<0?prev:next;
    if(!item)return false;
    location.assign(item.url);
    return true;
  };
  document.addEventListener('work-turn',event=>{
    if(turn(event.detail))event.preventDefault();
  });
  if(folio){
    folio.dataset.hasPrevious=prev?'yes':'';
    if(prev)folio.querySelector('[data-prev]').disabled=false;
    if(next){
      folio.dataset.end=next.url;
      folio.dataset.forward=next.title;
    }
  }
  const busy=target=>one('dialog[open],.nav-open')||!getSelection().isCollapsed||
    target.closest('input,textarea,select,[role=radio],[contenteditable],.reading-notes');
  if(!folio&&!chamber&&!exhibition){
    document.addEventListener('keydown',e=>{
      if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||busy(e.target))return;
      if(['ArrowLeft','ArrowRight'].includes(e.key)&&turn(e.key==='ArrowRight'?1:-1))e.preventDefault();
    });
    let start;
    article.addEventListener('touchstart',e=>{
      start=e.touches.length===1&&!busy(e.target)&&!e.target.closest('button,a,summary')?e.touches[0]:null;
    },{passive:true});
    article.addEventListener('touchcancel',()=>start=null);
    article.addEventListener('touchend',e=>{
      const t=e.changedTouches[0],from=start;
      start=null;
      if(!from||busy(e.target)||window.visualViewport?.scale>1)return;
      const dx=t.clientX-from.clientX;
      if(Math.abs(dx)>Math.max(64,2*Math.abs(t.clientY-from.clientY)))turn(dx<0?1:-1);
    },{passive:true});
  }
  const key='posicion:'+location.pathname+':'+label;
  function remember(){
    try{
      sessionStorage.setItem(key,String(scrollY));
      const text=article?.querySelector('.reader-verses');
      if(options.libro&&!painting&&!exhibition&&text?.offsetHeight&&localStorage.getItem('365-ultimo-poema')==='#'+id){
        const fraction=-text.getBoundingClientRect().top/text.offsetHeight;
        if(fraction>0&&fraction<1)localStorage.setItem('365-punto-de-lectura',JSON.stringify({id,fraction}));
        else localStorage.removeItem('365-punto-de-lectura');
      }
    }catch{}
  }
  addEventListener('pagehide',remember);
  addEventListener('pageshow',async event=>{
    if(!event.persisted&&!location.hash){
      await document.fonts.ready;
      let y;
      try{y=Number(sessionStorage.getItem(key))}catch{}
      if(y>0&&!scrollY)requestAnimationFrame(()=>scrollTo({top:y,behavior:'instant'}));
    }
    if(next?.cover&&!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType)){
      const img=new Image();
      img.fetchPriority='low';
      img.src=next.cover;
    }
  });
})();
