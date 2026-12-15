(() => {
  const notes=window.readingNotes;
  const art=document.querySelector('.painting');
  function resize(delta){
    const n=Math.min(5,Math.max(-2,(Number(notes.preferences.size)||0)+delta));
    art.style.setProperty('--zoom',1+n*.1);
    if(delta){notes.preferences.size=n;notes.savePreferences()}
  }
  resize(0);
  for(const button of document.querySelectorAll('[data-step-size]'))button.onclick=()=>resize(+button.dataset.stepSize);
  const expand=document.querySelector('[data-expand]');
  function focusMode(full){
    document.body.classList.toggle('solo-piece',full);
    expand.setAttribute('aria-pressed',String(full));
    expand.textContent=full?'Salir':'Pantalla completa';
  }
  expand.onclick=async()=>{
    if(document.fullscreenElement)return document.exitFullscreen();
    if(document.body.classList.contains('solo-piece'))return focusMode(false);
    focusMode(true);
    try {await document.documentElement.requestFullscreen()} catch {}
  };
  document.addEventListener('fullscreenchange',()=>focusMode(!!document.fullscreenElement));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!document.querySelector('dialog[open]'))focusMode(false);
  });
  const dialog=document.getElementById('echo-note');
  for(const button of art.querySelectorAll('.echo')){
    button.onclick=()=>{
      const {target,name}=button.dataset;
      dialog.querySelector('p').textContent=name==='2074'?'En «2074», la madre cambia las palabras que Diego le dicta.':'Este fragmento evoca «'+name+'».';
      const link=dialog.querySelector('a');
      link.textContent='Leer «'+name+'» ↗';
      link.href=target;
      link.target='_blank';
      link.rel='noopener';
      dialog.showModal();
    };
  }
  if(art.classList.contains('introspeccion')&&'IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){art.classList.add('ordered');observer.disconnect()}
    },{threshold:.5});
    observer.observe(art.querySelector('p:last-child'));
  }
})();
