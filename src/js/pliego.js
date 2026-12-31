// The illustrated pages keep their own styles and interactive objects. Only the
// book owns navigation, the participation form and the reader's bookmark.
window.createLeaf = (book, turn, exit) => {
  let frame, controller, observer;
  function clear(){
    controller?.abort();
    observer?.disconnect();
    if(frame){
      frame.parentElement?.classList.remove('illustrated','preparing');
      frame.remove();
      frame=null;
    }
  }
  function typography(){
    const doc=frame?.contentDocument;
    if(!doc?.querySelector('main'))return;
    const root=doc.documentElement.style;
    root.setProperty('--size',book.style.getPropertyValue('--reading-size'));
    root.setProperty('--spacing',({close:1.48,open:2})[book.dataset.leading]||1.7);
    doc.body.classList.toggle('sans',book.dataset.typeface==='sans');
    doc.body.dataset.paper=book.dataset.palette;
  }
  new MutationObserver(typography).observe(book,{attributes:true});
  async function open(poem, ready){
    if(!poem.dataset.art || new URLSearchParams(location.search).has('texto'))return;
    controller=new AbortController();
    const {signal}=controller;
    const leaf=frame=document.createElement('iframe');
    leaf.title=poem.querySelector('h3').textContent+' · Edición ilustrada';
    leaf.className='engraving-page';
    poem.classList.add('illustrated','preparing');
    poem.prepend(leaf);
    const timeout=setTimeout(()=>{if(frame===leaf)clear()},10000);
    signal.addEventListener('abort',()=>clearTimeout(timeout));
    try{
      const response=await fetch(poem.dataset.art,{signal});
      if(!response.ok||new URL(response.url).origin!==location.origin)throw Error();
      const source=new DOMParser().parseFromString(await response.text(),'text/html');
      const main=source.querySelector('main');
      if(signal.aborted)return;
      if(main?.matches('[data-folio]')){
        const sheet=source.querySelector('.sheet');
        const wrap=source.createElement('div');
        main.before(wrap);
        wrap.className='diptych';
        wrap.append(main,sheet);
        main.querySelector('[data-index]').textContent='Cuadros';
        main.querySelector('[href="#original"]').textContent='Poema completo';
        main.dataset.forward='otro poema';
      }
      const settings=main?.querySelector('[data-settings]');
      if(settings && main.hasAttribute('data-filo-reader'))settings.hidden=false;
      if(!source.querySelector('.reader-verses'))throw Error();
      const scripts=[...source.querySelectorAll('script[src]')].filter(s=>
        /^\/js\/(reading-notes|piezas|filosofando|museo|lote)\.js(\?|$)/.test(s.getAttribute('src')) &&
        !(poem.id==='poema-mi-vida' && s.src.includes('/lote.js')));
      source.querySelectorAll('script').forEach(s=>s.remove());
      source.body.replaceChildren(source.querySelector('.diptych')||main,...scripts);
      const style=source.createElement('style');
      style.textContent=`
        html,body{margin:0!important;padding:0!important;min-height:0!important;overflow-x:clip}
        main:not(.folio,.fases-reader),.diptych{display:flow-root}
        .diptych .folio{height:clamp(420px,98vw,740px);grid-template-rows:auto 1fr auto auto}
        .diptych .folio header h1{grid-column:2}
        .diptych .sheet{padding:2rem 6vw;margin:0 auto}
        .diptych .sheet header{display:none}
        .diptych .folio dialog nav{display:none}
        .piece-tools,.visit-tools,.sheet-nav,.fases-toolbar,.fases-pager,.corridor,.last-light,.farewell-link,
        .fases-controls>:not([data-filo-full],[data-filo-portal]),.folio>header>a,.acts,.leave-hall{display:none!important}
        .reader-verses,.reader-verses :is(p,.reader-column),.folio figcaption{
          font-size:var(--size)!important;line-height:var(--spacing)!important;overflow-wrap:anywhere}
        .sans :is(.reader-verses,.reader-verses p,.folio figcaption){font-family:Outfit,system-ui,sans-serif!important}
        body[data-paper=sepia] .reader-verses,body[data-paper=oscuro] .reader-verses{
          padding:1em;border-radius:3px;background:#efdfc4!important;color:#402c20!important}
        body[data-paper=oscuro] .reader-verses{background:#17231f!important;color:#eee8d8!important}
        body:is([data-paper=sepia],[data-paper=oscuro]) .reader-verses p{color:inherit!important}
        .fases-reader,.folio,.lienzo,.lienzo .interior{min-height:0!important}
        .fases-controls{position:static!important}
      `;
      source.head.append(style);
      leaf.onload=()=>{
        const doc=leaf.contentDocument;
        const content=doc?.querySelector('.diptych,main');
        if(!content||signal.aborted)return;
        clearTimeout(timeout);
        typography();
        const resize=()=>{
          const h=Math.ceil(content.getBoundingClientRect().bottom+doc.defaultView.scrollY);
          if(h>0 && h!==leaf.offsetHeight)leaf.style.height=h+'px';
        };
        observer=new ResizeObserver(resize);
        observer.observe(content);
        resize();
        poem.classList.remove('preparing');
        doc.fonts.ready.then(()=>{if(!signal.aborted){resize();ready()}});
        doc.addEventListener('work-turn',e=>turn(e.detail));
        doc.addEventListener('keydown',e=>{
          if(doc.querySelector('dialog[open]'))return;
          if(e.key==='Escape')exit();
          if(['ArrowLeft','ArrowRight'].includes(e.key)){
            e.preventDefault();e.stopPropagation();turn(e.key==='ArrowLeft'?-1:1);
          }
        },true);
        doc.addEventListener('click',e=>{
          book.querySelector('.type-panel').open=false;
          const a=e.target.closest('a');
          if(a&&!a.getAttribute('href')?.startsWith('#'))a.target='_blank';
        },true);
        let start;
        doc.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
        doc.addEventListener('touchend',e=>{
          if(!start||doc.querySelector('dialog[open]')||!doc.getSelection().isCollapsed||window.visualViewport?.scale>1)return;
          const end=e.changedTouches[0],dx=end.clientX-start.clientX;
          if(Math.abs(dx)>Math.max(55,2*Math.abs(end.clientY-start.clientY))){
            e.stopPropagation();turn(dx<0?1:-1);
          }
          start=null;
        },{capture:true,passive:true});
      };
      leaf.srcdoc='<!doctype html>'+source.documentElement.outerHTML;
    }catch{if(!signal.aborted)clear()}
  }
  return {open,clear};
};
