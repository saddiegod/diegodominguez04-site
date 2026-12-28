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
 const page=sheet||book;
 const {preferences:prefs,savePreferences}=window.readingNotes;
 const panel=document.createElement('details');
 panel.className='type-panel';
 panel.innerHTML='<summary aria-label="Ajustes de lectura">Aa</summary><div class="type-tray"><strong>Lectura</strong></div>';
 const tray=panel.lastElementChild;
 const bar=book?one('[data-controls]'):one('.site-header');
 bar.classList.add('folio-bar');
 const settings=book?one('.reading-settings'):document.createElement('div');
 if(sheet){
   document.body.classList.add('leaf-page');
   settings.className='leaf-tools';
   settings.innerHTML='<button aria-label="Reducir letra">A−</button><button aria-label="Aumentar letra">A+</button>';
   function resize(d){
     prefs.size=Math.max(-2,Math.min(5,(Number(prefs.size)||0)+d));
     savePreferences();
     sheet.style.setProperty('--reading-size',1.15+prefs.size*.12+'rem');
   }
   settings.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>resize(i?1:-1));
   if(prefs.size)sheet.style.setProperty('--reading-size',1.15+prefs.size*.12+'rem');
 }else{
   bar.prepend(one('[data-exit]'));
   for(const [selector,arrow] of [['[data-previous]','←'],['[data-next]','→']]){
     const button=one(selector);
     button.setAttribute('aria-label',button.textContent);
     button.textContent=arrow;
   }
   const progress=one('.reader-book progress');
   bar.append(progress);
   document.addEventListener('poem:changed',()=>{panel.open=false});
 }
 if(book)bar.append(panel);
 else one('#sound').before(panel);
 tray.append(settings);
 function choice(key,label,values,initial,apply){
   const row=document.createElement('label');
   row.textContent=label;
   const select=document.createElement('select');
   select.setAttribute('aria-label',label);
   for(const [value,name] of Object.entries(values))select.add(new Option(name,value));
   select.value=Object.hasOwn(values,prefs[key])?prefs[key]:initial;
   select.onchange=()=>{
     prefs[key]=select.value;
     savePreferences();
     apply(select.value);
   };
   row.append(select);
   tray.append(row);
   apply(select.value);
 }
 choice('palette','Tema de lectura',{claro:'Marfil',sepia:'Sepia',oscuro:'Noche'},'claro',value=>{
   page.dataset.palette=value;
   if(sheet)document.body.dataset.paper=value;
 });
 choice('leading','Interlineado',{close:'Compacto',normal:'Natural',open:'Amplio'},'normal',v=>page.dataset.leading=v);
 choice('typeface','Tipografía',{serif:'Literaria',sans:'Sencilla'},'serif',v=>page.dataset.typeface=v);
 document.addEventListener('click',e=>{if(!panel.contains(e.target))panel.open=false});
 document.addEventListener('keydown',e=>{
   if(panel.open && e.key==='Escape'){
     e.stopPropagation();
     panel.open=false;
     panel.firstElementChild.focus();
   }
 },true);
});
