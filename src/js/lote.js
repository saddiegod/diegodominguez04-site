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
 if(load)load.onclick=()=>one('.coverbtn').click();
 const last=one('.sunset');
 if(!last)return;
 const open=one('.last-light');
 function show(){
   if(!last.open)last.showModal();
 }
 open.onclick=()=>{
   history.pushState({...history.state,light:true},'','#ultima-luz');
   show();
 };
 function close(){
   if(history.state?.light)history.back();
   else{
     history.replaceState(null,'',location.pathname+location.search);
     last.close();
   }
 }
 last.querySelector('button').onclick=close;
 last.oncancel=e=>{e.preventDefault();close()};
 const sync=()=>location.hash==='#ultima-luz'?show():last.close();
 window.addEventListener('popstate',sync);
 sync();
})();
