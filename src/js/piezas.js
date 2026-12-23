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

(() => {
  const room=document.querySelector('.chamber');
  if(!room)return;
  const nav=room.querySelector('nav');
  const [prev,next,end]=nav.children;
  const images=[...room.querySelectorAll('figure img')];
  let current=0,start,ticket=0;
  const ready=i=>{
    images[i].loading='eager';
    return images[i].decode();
  };
  function show(i){
    current=Math.min(3,Math.max(0,i));
    try{sessionStorage.setItem('antesala:escena',current)}catch{}
    room.querySelectorAll('figure,p').forEach((el,n)=>el.hidden=n%4!==current);
    prev.disabled=!current;
    next.hidden=current===3;
    end.hidden=!next.hidden;
    nav.hidden=false;
    if(current<3&&!navigator.connection?.saveData)ready(current+1).catch(()=>{});

  }
  const move=async d=>{
    const i=current+d,request=++ticket;
    if(!images[i])return document.dispatchEvent(new CustomEvent('work-turn',{detail:d,cancelable:true}));
    try{await ready(i)}catch{
      if(request===ticket)nav.setAttribute('aria-label','No se pudo cargar la pintura. Vuelve a intentarlo.');
      return;
    }
    if(request!==ticket)return;
    show(i);
    room.closest('.painting').scrollIntoView({behavior:'instant'});
    if(document.activeElement===document.body)(current===3?end:next).focus({preventScroll:true});
  };
  prev.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open],.nav-open')||!getSelection().isCollapsed||e.target.closest('input,textarea,select,[contenteditable]'))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  });
  room.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
  room.addEventListener('touchend',e=>{
    if(!start||window.visualViewport?.scale>1||window.getSelection().toString())return;
    const t=e.changedTouches[0],dx=t.clientX-start.clientX;
    if(Math.abs(dx)>Math.max(50,Math.abs(t.clientY-start.clientY)*1.5))move(dx<0?1:-1);
  });
  try{current=Number(sessionStorage.getItem('antesala:escena'))||0}catch{}
  show(current);
})();
