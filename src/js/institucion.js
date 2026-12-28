document.addEventListener('DOMContentLoaded',()=>{
 const one=s=>document.querySelector(s);
 const get=k=>{try{return localStorage.getItem('museo:'+k)}catch{}};
 const put=(k,v)=>{try{localStorage.setItem('museo:'+k,v)}catch{}};
 const path=location.pathname;
 const room=path.match(/^\/obra\/colecciones\/([^/]+)\/$/);
 if(room)put('sala',room[1]);
 for(const link of document.querySelectorAll('[data-permanent],.permanent figure a[href^="/365/"],.reserve a[href^="/365/"]')){
   link.search='?ruta=permanente';
   if(link.closest('[data-work="mi-vida"]'))link.hash='epitafio';
 }
 const foyer=one('.atrium');
 if(foyer){
   if(location.hash==='#pinturas')one('.reserve').open=true;
   const resume=one('[data-return]');
   const key=get('pintura');
   const work=[...document.querySelectorAll('.reserve a')].find(a=>a.pathname==='/365/'+key+'/');
   if(work){
     resume.href='/museo/coleccion/#'+key;
     resume.textContent='Retomar · '+work.textContent;
     resume.hidden=false;
   }
   const last=[...document.querySelectorAll('.room h2 a')].find(a=>a.pathname==='/obra/colecciones/'+get('sala')+'/');
   if(last){
     const link=last.cloneNode(true);
     link.textContent='Última sala · '+link.textContent;
     resume.after(link);
   }
 }
 const stage=one('.permanent');
 if(stage){
   const works=[...stage.querySelectorAll('figure')];
   const menu=stage.querySelector('details');
   let index=0,serial=0;
   const pic=i=>works[i].querySelector('img');
   async function prepare(i){
     const img=pic(i);
     if(!img)return;
     if(!img.src)img.src=img.dataset.paint;
     return img.decode();
   }
   async function change(){
     const token=++serial;
     const key=location.hash.slice(1);
     if(['sin-sentido','ego','22'].includes(key)){location.replace('/365/'+key+'/');return}
     const oldAct=key.match(/^dios-ha-muerto-parte-([123])$/);
     if(oldAct){location.replace('/obra/colecciones/dios-ha-muerto/#acto-'+oldAct[1]);return}
     if(key==='series'){stage.removeAttribute('aria-busy');menu.open=false;document.querySelector('#series').scrollIntoView();return}
     const i=Math.max(0,works.findIndex(f=>f.dataset.work===key));
     const focused=works[index].contains(document.activeElement);
     const label=document.activeElement.getAttribute('aria-label');
     menu.open=false;
     stage.setAttribute('aria-busy','true');
     try{await prepare(i)}catch{
       if(token!==serial)return;
       stage.removeAttribute('aria-busy');
       if(i!==index){menu.open=true;return}
     }
     if(token!==serial)return;
     stage.removeAttribute("aria-busy");
     works[index].hidden=true;
     index=i;
     const work=works[i];
     work.hidden=false;
     stage.style.setProperty('--glow',work.style.getPropertyValue('--tone'));
     stage.classList.toggle('pale',work.classList.contains('light'));
     put('pintura',work.dataset.work);
     if(focused) (work.querySelector('a[aria-label="'+label+'"]')||work.querySelector('button,a')).focus({preventScroll:true});
     for(const link of menu.querySelectorAll('a')) {
       if(link.hash==='#'+work.dataset.work)link.setAttribute('aria-current','step');
       else link.removeAttribute('aria-current');
     }
     if(key)window.scrollTo({top:0,behavior:'instant'});
     if(!navigator.connection?.saveData&&i+1<works.length)prepare(i+1).catch(()=>{});
   }
   for(const b of stage.querySelectorAll('[data-save]')){
     const notes=window.readingNotes;
     if(!notes)continue;
     const record=notes.entry(b.dataset.save);
     const paint=()=>{b.setAttribute('aria-pressed',String(record.favorite));b.textContent=record.favorite?'♥':'♡'};
     paint();
     b.onclick=()=>{record.favorite=!record.favorite;notes.saveEntries();paint()};
   }
   const turn=d=>{
     const requested=works.findIndex(f=>f.dataset.work===location.hash.slice(1));
     const target=works[(requested<0?index:requested)+d];
     if(target)location.hash=target.dataset.work;
   };
   stage.addEventListener('click',event=>{
     const link=event.target.closest('a');
     if(link?.hash===location.hash&&menu.contains(link))menu.open=false;
   });
   addEventListener('hashchange',change);
   addEventListener('keydown',e=>{
     if(e.key==='Escape')menu.open=false;
     if(e.defaultPrevented||e.shiftKey||e.ctrlKey||!getSelection().isCollapsed||one('dialog[open],.nav-open')||menu.open||e.altKey||e.metaKey||e.target.matches('input')||stage.getBoundingClientRect().bottom<innerHeight/2)return;
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
   });
   let start;
   stage.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
   stage.addEventListener('touchend',e=>{
     if(!start||menu.open||window.visualViewport?.scale>1||!getSelection().isCollapsed)return;
     const t=e.changedTouches[0],dx=t.clientX-start.clientX;
     if(Math.abs(dx)>Math.max(55,2*Math.abs(t.clientY-start.clientY)))turn(dx<0?1:-1);
   },{passive:true});
   change();
 }
 const sheet=one('.sheet.edition');
 const book=one('.reader-book');
 if(!sheet&&!book)return;
 const prefs=window.readingNotes.preferences;
 const controls=sheet?document.createElement('div'):one('.reading-settings');
 if(sheet){
   controls.className='leaf-tools';
   controls.innerHTML='<a href="/365/#poemas">Índice</a><button aria-label="A− Disminuir letra">A−</button><button aria-label="A+ Aumentar letra">A+</button>';
   sheet.append(controls);
   const resize=d=>{
     prefs.size=Math.max(-2,Math.min(5,(Number(prefs.size)||0)+d));
     window.readingNotes.savePreferences();
     sheet.style.setProperty('--reading-size',1.15+prefs.size*.12+'rem');
     fit();
   };
   controls.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>resize(i?1:-1));
   if(prefs.size)sheet.style.setProperty('--reading-size',1.15+prefs.size*.12+'rem');
 }
 const theme=document.createElement('select');
 theme.setAttribute('aria-label','Tema de lectura');
 for(const t of ['oscuro','claro','sepia'])theme.add(new Option(t[0].toUpperCase()+t.slice(1),t));
 controls.append(theme);
 theme.value=prefs.palette||'oscuro';
 function apply(){
   (sheet||book).dataset.palette=theme.value;
   if(sheet)document.body.dataset.paper=theme.value;
 }
 theme.onchange=()=>{prefs.palette=theme.value;window.readingNotes.savePreferences();apply()};
 apply();
 function fit(){
   const leaf=one('[data-leaf]:not([hidden])');
   if(!leaf)return;
   leaf.classList.remove('short','compact-leaf','fit-leaf');
   if(innerWidth>900)return;
   const text=leaf.querySelector('.reader-verses');
   const height=window.visualViewport?.height||innerHeight;
   const reserved=sheet?sheet.getBoundingClientRect().top+scrollY:leaf.getBoundingClientRect().top-book.getBoundingClientRect().top+book.scrollTop;
   const fits=()=>text.getBoundingClientRect().bottom-leaf.getBoundingClientRect().top<height-reserved-18;
   if(fits())leaf.classList.add('short');
   else {
     leaf.classList.add('compact-leaf');
     if(!fits()&&!prefs.size){
       leaf.classList.add('fit-leaf');
       if(!fits())leaf.classList.remove('fit-leaf');
     }
     if(!fits()&&text.offsetHeight>height*1.25)leaf.classList.remove('compact-leaf');
   }
 }
 if(sheet)document.body.classList.add('leaf-page');
 if(book)new MutationObserver(fit).observe(book,{subtree:true,attributes:true,attributeFilter:['hidden','style']});
 window.visualViewport?.addEventListener('resize',fit);
 addEventListener('resize',fit);
 document.fonts.ready.then(fit);
 fit();
});
