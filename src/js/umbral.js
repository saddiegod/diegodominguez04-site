(()=>{
 const find=s=>document.querySelector(s);
 const memory=find('.remembrance');
 if(memory){
   const opener=find('.memory-sign button'),image=memory.querySelector('img');
   opener.onclick=()=>{
     if(!image.src)image.src=image.dataset.patio;
     memory.showModal();
   };
   memory.querySelector('button').onclick=()=>memory.close();
   memory.addEventListener('click',e=>{
     const r=memory.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)memory.close();
   });
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!reduced.matches && 'IntersectionObserver' in window){
   const light=new IntersectionObserver(entries=>{
     for(const {isIntersecting,target} of entries)if(isIntersecting){
       target.classList.add('lit-wall');
       light.unobserve(target);
     }
   },{threshold:0.08});
   document.querySelectorAll('.wings>a,.halls>a,.prints a,.museum .room,.fourth-wing').forEach(el=>light.observe(el));
 }
 if(!reduced.matches && matchMedia('(pointer:fine)').matches){
   for(const wall of document.querySelectorAll('.altarpiece,.chapel,.museum #exposicion-004')){
     wall.addEventListener('pointermove',e=>{
       const bounds=wall.getBoundingClientRect();
       wall.style.setProperty('--spot',100*(e.clientX-bounds.left)/bounds.width+'%');
     });
     wall.addEventListener('pointerleave',()=>wall.style.removeProperty('--spot'));
   }
 }
 const room=find('.chapel');
 if(!room)return;
 const expand=find('.study-all');
 expand.hidden=false;
 expand.onclick=()=>find('.retablo button').click();
 const pages=[...room.querySelectorAll('section')];
 const touring=[room.dataset.tour,'6'].includes(new URLSearchParams(location.search).get('ruta'));
 if(touring){
   const forward=find('#acto-3 nav a:last-child');
   forward.href=room.dataset.next;
   forward.textContent='Colección permanente →';
   const back=document.createElement('a');
   back.href=room.dataset.prev;
   back.textContent='← Sala 003';
   find('.nave').append(back);
 }
 let current=0,scale=0;
 try{scale=Number(localStorage.getItem('004:size'))||0}catch{}
 function size(delta){
   scale=Math.max(-1,Math.min(7,scale+delta));
   room.style.setProperty('--increment',scale*2+'px');
   try{localStorage.setItem('004:size',scale)}catch{}
 }
 size(0);
 room.querySelectorAll('[data-scale]').forEach(b=>b.onclick=()=>size(+b.dataset.scale));
 function show(focus){
   current=Math.max(0,pages.findIndex(page=>'#'+page.id===location.hash));
   pages.forEach((p,i)=>p.hidden=i!==current);
   for(const a of room.querySelectorAll('.transom a[href^="#"]')){
     if(a.hash==='#'+pages[current].id)a.setAttribute('aria-current','step');
     else a.removeAttribute('aria-current');
   }
   if(focus){
     pages[current].focus({preventScroll:true});
     window.scrollTo({top:0,behavior:'instant'});
   }
   if(touring&&current)try{
     const n=Number(room.dataset.firstAct)+current-1;
     if(Number(localStorage.getItem('museo:lectura'))===n-1)localStorage.setItem('museo:lectura',String(n));
   }catch{}
   if(current)try{localStorage.setItem('365-ultimo-poema','#poema-dios-ha-muerto-parte-'+current)}catch{}
   const next=pages[current+1]?.querySelector('img');
   if(next&&!navigator.connection?.saveData){next.fetchPriority='low';next.loading='eager'}
 }
 show(!!location.hash);
 addEventListener('hashchange',()=>show(true));
 const move=d=>{
   if(find('dialog[open],.nav-open')||!getSelection().isCollapsed)return;
   if(!pages[current+d]){
     if(touring)location.assign(d>0?room.dataset.next:room.dataset.prev);
     return;
   }
   location.hash=pages[current+d].id;
 };
 addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
   if(e.key==='ArrowRight')move(1);
   if(e.key==='ArrowLeft')move(-1);
 });
 let start;
 room.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
 room.addEventListener('touchend',e=>{
   if(!start||window.visualViewport?.scale>1||!getSelection().isCollapsed)return;
   const t=e.changedTouches[0],dx=t.clientX-start.clientX;
   if(Math.abs(dx)>Math.max(60,2*Math.abs(t.clientY-start.clientY)))move(dx<0?1:-1);
   start=null;
 },{passive:true});
})();
