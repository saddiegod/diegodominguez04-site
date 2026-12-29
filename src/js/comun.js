(() => {
  const index=document.querySelector('.chapter-index');
  if(!index)return;
  const entries=[...index.querySelectorAll('a')];
  let scheduled=false;
  function track(){
    const current=entries.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=innerHeight*.4).at(-1);
    for(const item of entries){
      if(item===current)item.setAttribute('aria-current','location');
      else item.removeAttribute('aria-current');
    }
    scheduled=false;
  }
  addEventListener('scroll',()=>{
    if(!scheduled){scheduled=true;requestAnimationFrame(track)}
  },{passive:true});
  track();
})();
(() => {
  const resume=document.querySelector('[data-resume]');
  if(resume){
    resume.href='/365/?continuar';
    const refresh=()=>{
      try {resume.hidden=!/^#poema-[a-z0-9-]+$/.test(localStorage.getItem('365-ultimo-poema'))}catch{}
    };
    refresh();
    addEventListener('pageshow',refresh);
    addEventListener('storage',refresh);
  }
  const daily=document.querySelector('[data-daily]');
  if(daily){
    const picks=daily.querySelectorAll('template');
    const now=new Date();
    const day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
    daily.querySelector('time').textContent=now.toLocaleDateString('es-MX',{day:'numeric',month:'long'});
    daily.append(picks[day%picks.length].content.cloneNode(true));
    daily.hidden=false;
  }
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
    document.querySelector('[data-share]').onclick=async()=>{
      const quote=quotes[current];
      const url=quote.querySelector('a').href;
      const text=quote.querySelector('blockquote').textContent+' — '+quote.querySelector('a').textContent.replace(' ↗','');
      try{
        if(navigator.share)await navigator.share({text,url});
        else {await navigator.clipboard.writeText(text+' '+url);status.textContent='Fragmento copiado.';}
      }catch(error){if(error.name!=='AbortError')status.textContent=url;}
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
(() => {
  const opened_at=Date.now();
  async function send(url,body){
    const response=await fetch('/api/'+url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,opened_at})});
    if(!response.ok)throw Error();
  }
  const confirm=document.querySelector('[data-confirm]');
  const match=location.hash.match(/^#(confirm|cancel)=([a-f0-9]{64})$/);
  if(confirm&&match){
    history.replaceState(null,'',location.pathname);
    const [,action,token]=match;
    const btn=document.createElement('button');
    btn.textContent=action==='confirm'?'Confirmar suscripción':'Cancelar suscripción';
    confirm.append(btn);
    btn.onclick=async()=>{
      btn.disabled=true;
      try{
        await send('exhibitions',{action,token});
        confirm.textContent=action==='confirm'?'Suscripción confirmada.':'Suscripción cancelada.';
      }catch{btn.disabled=false;btn.textContent='Enlace vencido o no disponible. Reintentar';}
    };
  }
  const letter=document.querySelector('[data-letter]');
  if(letter){
    letter.hidden=false;
    letter.onsubmit=async e=>{
      e.preventDefault();
      const btn=letter.querySelector('button'),status=letter.querySelector('[role=status]');
      btn.disabled=true;
      try{
        await send('comment',{kind:'letter',...Object.fromEntries(new FormData(letter))});
        letter.reset();status.textContent='Carta recibida.';
      }catch{status.textContent='No se pudo enviar. Puedes usar el enlace de correo.';}
      finally{btn.disabled=false;}
    };
  }
  const box=document.querySelector('[data-letters]');
  if(!box)return;
  box.ontoggle=async()=>{
    if(!box.open||box.querySelector('form'))return;
    const msg=box.querySelector('p');
    msg.textContent='Consultando disponibilidad…';
    try{
      const r=await fetch('/api/exhibitions');
      if(!r.ok||!(await r.json()).available)throw Error();
      const form=document.createElement('form');
      form.innerHTML='<label>Correo<input name="email" type="email" required maxlength="254"></label><label><input type="checkbox" name="consent" required> Acepto recibir solo avisos de nuevas exposiciones. Puedo cancelar en cada correo.</label><label hidden>Web<input name="website" tabindex="-1" autocomplete="off"></label><button>Solicitar confirmación</button>';
      msg.before(form);msg.textContent='';
      form.onsubmit=async e=>{
        e.preventDefault();
        const button=form.querySelector('button');button.disabled=true;
        try{
          await send('exhibitions',{...Object.fromEntries(new FormData(form)),consent:form.elements.consent.checked});
          msg.textContent='Si aún no estás suscrito, revisa tu correo para confirmar.';form.reset();
        }catch{msg.textContent='No se pudo completar la solicitud. Inténtalo más tarde.';}
        finally{button.disabled=false;}
      };
    }catch{msg.textContent='Suscripciones no disponibles por ahora.';}
  };
})();
