(() => {
  const resume=document.querySelector('[data-resume]');
  try {
    const id=localStorage.getItem('365-ultimo-poema');
    if(resume && /^#poema-[a-z0-9-]+$/.test(id)){
      resume.href='/365/'+id.slice(7)+'/';resume.hidden=false;
    }
  } catch {}
  const rail=document.querySelector('.rail');
  document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
    const width=rail.children[1]?.offsetLeft-rail.children[0].offsetLeft || rail.clientWidth;
    const end=rail.scrollWidth-rail.clientWidth;
    const d=Number(b.dataset.step);
    rail.scrollTo({left:d>0&&rail.scrollLeft>=end-1?0:d<0&&rail.scrollLeft<=1?end:rail.scrollLeft+width*d,
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  const quotes=[...document.querySelectorAll('[data-quote]')];
  if(quotes.length){
    let current=0;
    const status=document.querySelector('.fragment-picker [role=status]');
    document.querySelector('[data-other]').onclick=()=>{
      quotes[current].hidden=true;
      current=(current+1)%quotes.length;
      quotes[current].hidden=false;
      status.textContent='';
    };
    document.querySelector('[data-keep]').onclick=()=>{
      const quote=quotes[current];
      const text=quote.querySelector('blockquote').textContent;
      try{
        const key='365-cuaderno-v1';
        const notes=JSON.parse(localStorage.getItem(key)||'{}');
        const record=notes[quote.dataset.quote]??={verses:[],status:'',favorite:false};
        if(!record.verses.some(v=>v.text===text)) record.verses.push({text,start:0});
        localStorage.setItem(key,JSON.stringify(notes));
        status.textContent='Guardado en Mi cuaderno.';
      }catch{status.textContent='No se pudo guardar en este navegador.'}
    };
  }
})();
