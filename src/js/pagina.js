(() => {
  const nav=document.querySelector('[data-book-id]');
  const id=nav.dataset.bookId;
  const article=document.getElementById(id);
  try { localStorage.setItem('365-ultimo-poema','#'+id); } catch {}
  if (!document.querySelector('[data-exhibition-reader]')) {
    document.addEventListener('selectionchange',window.readingNotes.attach(article,()=>{}));
  }
  if (!document.querySelector('[data-folio],[data-chamber],[data-exhibition-reader]')) {
    const turn = direction=>{
      const link=[...nav.querySelectorAll('a')].find(a=>a.textContent.includes(direction>0?'Siguiente':'Anterior'));
      if(link) location.assign(link.href);
    };
    document.addEventListener('keydown',e=>{
      if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('button,input,textarea,select'))return;
      if(['ArrowLeft','ArrowRight'].includes(e.key))turn(e.key==='ArrowRight'?1:-1);
    });
    let x,y;
    article.addEventListener('touchstart',e=>{
      x=e.touches.length===1 && !e.target.closest('button,input,textarea,a') ? e.touches[0].clientX:null;
      y=e.touches[0].clientY;
    },{passive:true});
    article.addEventListener('touchend',e=>{
      const t=e.changedTouches[0];
      if(x!=null && window.visualViewport?.scale<=1 && Math.abs(t.clientX-x)>70 && Math.abs(t.clientY-y)<35) turn(t.clientX<x?1:-1);
      x=null;
    },{passive:true});
  }
  const route=new URLSearchParams(location.search).get('ruta');
  if(route!==null) fetch('/data/lecturas.json').then(r=>r.json()).then(({routes,poems})=>{
    const path=routes[route];
    if(!path?.ids?.includes(id)) return;
    const at=path.ids.indexOf(id);
    const line=document.createElement('nav');
    line.className='sheet-nav';
    line.setAttribute('aria-label','Recorrido');
    const link=(text,url)=>{
      const a=document.createElement('a');a.textContent=text;a.href=url;line.append(a);
    };
    const stop=(i,label)=>{
      const p=poems.find(p=>p.id===path.ids[i]);
      if(p)link(label+p.titulo,p.url+'?ruta='+route);
    };
    stop(at-1,'← ');
    link(path.name+' · '+(at+1)+' / '+path.ids.length,'/recorridos/#ruta-'+route);
    stop(at+1,'→ ');
    nav.before(line);
  }).catch(()=>{});
})();
