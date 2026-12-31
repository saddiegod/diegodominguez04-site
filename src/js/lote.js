(()=>{
 const one=s=>document.querySelector(s);
 const work=one('.visit');
 const notes=window.readingNotes;
 const paper=one('.lienzo');
 let step=Number(notes.preferences.museoSize)||0;
 function resize(){
   paper.style.setProperty('--step',step*2+'px');
 }
 for(const button of work.querySelectorAll('[data-font]'))button.onclick=()=>{
   step=Math.max(-1,Math.min(7,step+Number(button.dataset.font)));
   notes.preferences.museoSize=step;
   notes.savePreferences();
   resize();
 };
 resize();
 try{localStorage.setItem('museo:pintura',work.id.slice(6))}catch{}
 const route=new URLSearchParams(location.search).get('ruta');
 if(route && /^\d+$/.test(route)){
   for(const a of work.querySelectorAll('.acts a[href^="/365/"]'))a.search='?ruta='+route;
 }
 const load=one('[data-open]');
 if(load){
   const memory=one('.rewind');
   const again=one('[data-replay]');
   const message=memory.querySelector('[role=status]');
   const quote=memory.querySelector('blockquote');
   const lines=[...work.querySelectorAll('.stanza')];
   const first=quote.textContent;
   load.onclick=()=>{
     message.textContent='';
     quote.textContent=first;
     again.textContent='Reanudar la partida';
     memory.showModal();
   };
   again.onclick=()=>{
     if(message.textContent){memory.close();return}
     quote.textContent=lines[1].innerText.split('\n')[0];
     message.textContent='La habitación sigue ahí. Esa noche ya pasó.';
     again.textContent='Volver al poema';
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
       quote.animate([{opacity:0},{opacity:1}],{duration:720});
     }
   };
 }
 const last=one('.sunset');
 if(!last)return;
 const open=one('.last-light');
 const epitaph=one('#epitafio');
 const hall=one('.corridor');
 const tools=one('.visit-tools');
 let complete=false;
 try{complete=localStorage.getItem('museo:lectura-completa')==='1'}catch{}
 const link=one('.farewell-link');
 link.hidden=!complete;
 const sync=(focus=false)=>{
   const outside=complete&&location.hash==='#ultima-luz';
   const reading=outside||location.hash==='#epitafio';
   hall.hidden=reading;
   epitaph.hidden=tools.hidden=!reading;
   open.hidden=!complete||!reading;
   if(outside){
     if(!last.open)last.showModal();
   }else{
     last.close();
     if(focus){
       scrollTo({top:0,behavior:'instant'});
       (reading?epitaph:hall.querySelector('a[href="#epitafio"]')).focus({preventScroll:true});
     }
   }
 };
 open.onclick=()=>{location.hash='ultima-luz'};
 const close=()=>{location.replace('#epitafio')};
 last.querySelector('button').onclick=close;
 last.oncancel=e=>{e.preventDefault();close()};
 last.querySelector('img').onclick=()=>last.classList.toggle('quiet');
 last.addEventListener('keydown',()=>last.classList.remove('quiet'));
 window.addEventListener('hashchange',()=>sync(true));
 addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.target.closest?.('input,textarea,select,audio,[contenteditable],[role=slider]'))return;
   if(e.altKey||e.ctrlKey||e.metaKey||one('dialog[open],.nav-open')||!getSelection().isCollapsed)return;
   if(e.key==='ArrowRight'&&(complete||!hall.hidden))location.hash=hall.hidden?'ultima-luz':'epitafio';
   if(e.key==='ArrowLeft'&&hall.hidden)location.hash='pasillo';
 });
 sync();
})();
