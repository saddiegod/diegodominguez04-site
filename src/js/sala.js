function openRoom(){
  const $=s=>document.querySelector(s);
  const room=$('#room'),view=$('#viewport'),list=$('#lista'),plan=$('#plano');
  if(getComputedStyle(view).position!=='fixed'){
    if(document.readyState!=='complete')addEventListener('load',openRoom,{once:true});
    return;
  }
  const home=$('[data-home]'), action=$('#approach'), hint=$('#hint'),zoom=$('#zoom');
  const works=[...document.querySelectorAll('article')];
  const prefetched=new Set();
  function canPrefetch(){
    const connection=navigator.connection;
    return !connection?.saveData&&!['slow-2g','2g'].includes(connection?.effectiveType);
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,hypot,atan2}=Math;
  const dialog=$('#study'),detail=$('#study div button'),full=detail.querySelector('img');
  function study(link){
    if(!dialog.showModal){location.href=link.href;return}
    full.src=link.href;full.alt=link.querySelector('img').alt;
    detail.setAttribute('aria-label','Ver en detalle · '+full.alt);
    detail.setAttribute('aria-pressed','false');
    dialog.showModal();
    dialog.querySelector('div').scrollTo(0,0);
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    if(!dialog.open)full.removeAttribute('src');
  });
  detail.onclick=()=>{
    const box=detail.parentElement;
    const enlarge=detail.getAttribute('aria-pressed')!=='true';
    detail.setAttribute('aria-pressed',String(enlarge));
    if(enlarge){
      box.scrollTo((box.scrollWidth-box.clientWidth)/2,(box.scrollHeight-box.clientHeight)/2);
    }
  };
  for(const link of document.querySelectorAll('.study'))link.onclick=e=>{
    if(dialog.showModal){e.preventDefault();study(link)}
  };
  const storage='visita:'+location.pathname;
  let seen=new Set();
  try{seen=new Set(JSON.parse(sessionStorage.getItem(storage)||'[]'))}catch{}
  function progress(){
    const remaining=works.length-seen.size;
    for(const label of document.querySelectorAll('[data-count]'))label.textContent=remaining?'Sin abrir · '+remaining:'Todas abiertas';
    for(const entry of list.querySelectorAll('.entry')){
      const done=seen.has(entry.hash);
      entry.classList.toggle('read',done);
      entry.setAttribute('aria-label',entry.querySelector('em').textContent+(done?' · Abierta':' · Sin abrir'));
    }
    for(const link of plan.querySelectorAll('[data-total]')){
      let count=seen.size;
      if(!link.hasAttribute('aria-current')){
        try{count=JSON.parse(sessionStorage.getItem('visita:'+link.pathname)||'[]').length}catch{count=0}
      }
      link.querySelector('span').textContent=(link.hasAttribute('aria-current')?'Estás aquí · ':'')+count+' / '+link.dataset.total;
    }
  }
  function record(){
    if(works.some(w=>'#'+w.id===location.hash)){
      seen.add(location.hash);
      try{sessionStorage.setItem(storage,JSON.stringify([...seen]))}catch{}
    }
    progress();
  }
  record();
  addEventListener('hashchange',record);
  addEventListener('pageshow',progress);
  const previews=[...list.querySelectorAll('[data-thumb]')];
  function revealList(){
    for(const img of previews)if(!img.hasAttribute('src'))img.src=img.dataset.thumb;
  }
  const hall=Number(document.body.dataset.hall),eye=212;
  const label=$('#label'),medallion=$('#medallion'),captionText=$('#caption');
  const sheet=medallion.querySelector('section'),illustration=sheet.querySelector('img');
  const [back,forward]=medallion.querySelectorAll('footer button');
  const catalogue=hall===4?[list,...works]:works;
  let page,opened;
  function displayNote(n){
    page=Math.min(catalogue.length-1,Math.max(0,n));
    const source=catalogue[page],art=source.querySelector('.study');
    const note=source.querySelector('.note');
    illustration.alt=art.querySelector('img').alt;
    illustration.src=art.href;
    illustration.decoding="async";
    sheet.querySelector('figcaption').textContent=source===list?'Dios ha muerto · Tríptico':
      hall===4?'Dios ha muerto · '+entries[page-1].querySelector('em').textContent:source.querySelector('h2').textContent;
    $('#noteTitle').textContent=note.querySelector('h3').textContent;
    const paragraphs=note.querySelectorAll('p');
    sheet.querySelectorAll('aside p').forEach((p,j)=>p.textContent=paragraphs[j].textContent);
    medallion.querySelector('footer span').textContent=(page+1)+' / '+catalogue.length;
    back.disabled=page===0;forward.disabled=page===catalogue.length-1;
    sheet.scrollTop=0;
  }
  medallion.querySelector('button').onclick=()=>medallion.close();
  medallion.addEventListener('close',()=>{
    illustration.removeAttribute('src');
    if(opened===page||room.hidden)return;
    const index=page-(hall===4?1:0);
    if(zoneFor(index)!==wing)changeWing(zoneFor(index),index);
    else if(near!==(index<0?origin:paintings[index]))approach(index<0?origin:paintings[index]);
    action.focus({preventScroll:true});
  });
  back.onclick=()=>displayNote(page-1);
  forward.onclick=()=>displayNote(page+1);
  medallion.addEventListener('click',event=>{
    if(event.target!==medallion)return;
    const rect=medallion.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)medallion.close();
  });
  medallion.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();displayNote(page+(e.key==='ArrowLeft'?-1:1));
    }
  };
  label.onclick=()=>openPlate(active);
  function openPlate(work){
    opened=work.altar?0:work.index+(hall===4?1:0);
    displayNote(opened);
    medallion.showModal();
  };
  const resume=$('#resume');
  try{
    const last=localStorage.getItem('museo:volver');
    if([...plan.querySelectorAll('[data-total]')].some(l=>l.pathname===last)){
      resume.href=last+'#regreso';resume.hidden=false;
    }
  }catch{}
  const canvas=document.createElement('canvas');
  if(!window.PointerEvent||typeof galleryEngine!=='function')return revealList();
  view.append(canvas);
  const wrap=a=>atan2(sin(a),cos(a));
  const entries=[...list.querySelectorAll('.entry')];
  const doors=[...list.querySelectorAll('[data-door]')];
  // Each room owns its geometry. Work indices remain global to preserve saved links.
  const wings=[...plan.querySelectorAll('.wings a')];
  const spans=[0,2,6,9,13,entries.length];
  const zoneFor=i=>hall?0:Math.max(0,spans.findLastIndex(n=>i>=n));
  const surfaces=[],paintings=[];
  let cols,rows,X,Z,origin,wing,render;
  // Leave room for a tablet inside each bay, clear of the pilasters at ±265.
  const plate={gap:26,width:70,height:105,top:285};
  const offsetX=(plate.gap+plate.width-15)/2;
  function measure(s){
    const ar=s.image.naturalWidth/s.image.naturalHeight||1.6;
    s.w=Math.min(330,277*ar);s.h=s.w/ar;
    s.plate.left=s.w/2+plate.gap;
  }
  function install(zone){
    wing=zone;
    const gate=n=>({textContent:wings[n].firstElementChild.textContent+' · '+wings[n].lastChild.textContent,wing:n});
    // Each bay is 600 units wide. Hang the works clockwise from the central axis.
    const permanent=[
      [5,7,[2,14],[4,0,8,11,16,20],[gate(1),...doors,gate(1)]],
      [7,5,[3,9,15,21],[6,12,18,0],[gate(2),doors[1],doors[3],gate(0)]],
      [5,5,[2,8,16],[5,12,19],[gate(3),doors[0],gate(1)]],
      [5,7,[2,8,14,20],[5,11,17,23],[doors[3],doors[2],gate(4),gate(2)]],
      [3,9,[1],[7,13,19],[gate(3),gate(0),gate(3)]]
    ];
    const [w,d,hang,slots,targets=doors]=hall?[
      null,
      [7,7,[3,9,14,20,25],[6,17,0]],
      [5,9,[2,6,10,16,20,23,26],[4,13,18]],
      [11,19,Array.from({length:28},(_,n)=>5+2*n),[0,16,30,46]],
      [5,9,[9,16,23],[5,13,19,27]]
    ][hall]:permanent[zone];
    cols=w;rows=d;X=w*300;Z=d*300;
    const start=hall?0:spans[wing];
    surfaces.length=0;
    for(let wall=0;wall<4;wall++){
      const a=wall*PI/2,nx=Math.round(sin(a)),nz=-Math.round(cos(a));
      const length=wall%2?rows:cols,dist=wall%2?X:Z;
      for(let j=0;j<length;j++){
        const slot=surfaces.length;
        const door=targets[slots.indexOf(slot)%targets.length];
        const altar=hall===4&&slot===2;
        const side=600*(j+.5-length/2);
        const position=hang.indexOf(slot);
        const index=position<0?-1:start+position;
        const image=altar?list.querySelector('.study img'):entries[index]?.querySelector('img');
        const title=altar?'Dios ha muerto':door?.textContent||entries[index]?.querySelector('em').textContent||'';
        const s={a,nx,nz,x:nx*dist-nz*side,z:nz*dist+nx*side,slot,index,image,title,door,altar};
        if(image){
          const note=(altar?list:works[index]).querySelector('.note');
          s.plate={...plate,lines:['Mirada crítica editorial',note.querySelector('h3').textContent,'Leer crítica ↗']};
          measure(s);
          s.request=()=>{
            if(!image.hasAttribute('src'))image.src=image.dataset.thumb;
            image.loading='eager';
          };
          if(!altar)paintings[index]=s;
          image.onload=()=>{measure(s);if(!room.hidden){if(s===near)resize();else schedule()}};
        }
        surfaces.push(s);
      }
    }
    origin=surfaces[Math.floor(w/2)];
    if(!hall){
      room.querySelector('.location').firstChild.textContent=wings[wing].lastChild.textContent;
      wings.forEach((a,i)=>a.classList.toggle('here',i===wing));
      document.body.dataset.wing=wing;
    }
    if(render)render.configure(X,Z,wing);
  }
  install(0);
  try{render=galleryEngine(canvas,hall,X,Z)}catch(err){console.warn(err);return revealList()}
  if(!render)return revealList();
  function changeWing(zone,index){
    stop();install(zone);caption=null;prior=null;near=null;
    [x,z,yaw]=arrival();
    if(index!=null){near=paintings[index];yaw=near.a;near.request()}
    resize();remember();
    if(!motion.matches)canvas.animate([{opacity:.05},{opacity:1}],{duration:380});
  }
  const returnKey='sala:camara:'+location.pathname;
  let prior;
  function remember(){
    try{
      const state=JSON.stringify({x,z,yaw,slot:near?.slot,prior,wing,plan:2});
      sessionStorage.setItem(returnKey,state);
      localStorage.setItem(returnKey,state);
      localStorage.setItem('museo:volver',location.pathname);
    }catch{}
  }
  function restore(){
    try{
      const state=JSON.parse(sessionStorage.getItem(returnKey)||localStorage.getItem(returnKey));
      if(!hall&&wings[state?.wing]&&wing!==state.wing)install(state.wing);
      if(state&&state.plan!==2){[x,z,yaw]=arrival();return}
      if(!state||![state.x,state.z,state.yaw].every(Number.isFinite)||Math.abs(state.x)>X-180||Math.abs(state.z)>Z-180)return;
      ({x,z,yaw,prior}=state);
      near=surfaces[state.slot]?.image?surfaces[state.slot]:null;hint.hidden=true;
    }catch{}
  }
  function arrival(){
    const tall=innerWidth<innerHeight;
    const offset=hall===1||hall===4||wing===4?0:tall?124:288;
    const distance=hall===4?1060:hall===1?960:tall?830:990;
    return [origin.x+offset,-Z+distance,-Math.atan2(offset,distance)];
  }
  const entrance=arrival();
  let [x,z,yaw]=entrance;
  let focal=0,active,near,drag,animation,redraw,pending;
  function schedule(){
    if(!redraw)redraw=requestAnimationFrame(()=>{redraw=0;if(!room.hidden)draw()});
  }
  function intersect(u){
    const dx=sin(yaw)+u*cos(yaw),dz=-cos(yaw)+u*sin(yaw);
    const tx=dx?((dx>0?X:-X)-x)/dx:Infinity;
    const tz=dz?((dz>0?Z:-Z)-z)/dz:Infinity;
    const depth=Math.min(tx,tz);
    const wall=tx<tz?(dx>0?1:3):(dz>0?2:0);
    const offset=[0,cols,cols+rows,2*cols+rows][wall];
    const end=[cols,cols+rows,2*cols+rows,surfaces.length][wall];
    const side=[X+x+depth*dx,Z+z+depth*dz,X-x-depth*dx,Z-z-depth*dz][wall];
    const j=Math.min(end-offset-1,Math.max(0,Math.floor(side/600)));
    return {s:surfaces[offset+j],depth,side:side-600*j-300};
  }

  let horizon=hall===3?.417:hall===1||hall===4?.555:.485;
  function project(){
    if(!canvas.width||!canvas.height||failed)return;
    try{
      render({x,z,yaw,horizon,focal:focal*canvas.width/view.clientWidth,eye,surfaces,near,active});
    }catch(error){console.warn(error);fallback()}
  }

  let caption;
  function atEntrance(){
    const [ax,az,angle]=arrival();
    return hypot(ax-x,az-z)<2&&Math.abs(wrap(yaw-angle))<.01;
  }
  function draw(){
    active=intersect(0).s;
    if(!active.image&&!active.door){
      active=surfaces.reduce((best,s)=>s.image||s.door?(
        Math.abs(wrap(atan2(s.x-x,z-s.z)-yaw))<Math.abs(wrap(atan2(best.x-x,z-best.z)-yaw))?s:best):best,origin);
    }
    project();
    if(failed)return;
    if(near&&near===active){
      room.style.setProperty('--plaque-y',(horizon*view.clientHeight+(near.h/2+6)*focal/(distance(near)-3))+'px');
    }
    const label=active.door?'Atravesar':near===active?(active.altar?'Comenzar':'Leer'):'Acercarse';
    const key=wing+":"+active.slot+label+Boolean(pending)+atEntrance();
    if(key===caption)return;
    caption=key;
    zoom.hidden=near!==active;
    $('#label').hidden=!active.image||!!pending||!medallion.showModal;
    const story=hall===3&&active.image&&!pending;
    captionText.hidden=!story;
    if(story){
      captionText.replaceChildren(...works[active.index].querySelector('.verses').cloneNode(true).childNodes);
      seen.add('#'+works[active.index].id);
      try{sessionStorage.setItem(storage,JSON.stringify([...seen]))}catch{}
      progress();
      hint.hidden=true;
    }
    if(hall===3&&active.image)document.dispatchEvent(new CustomEvent('score',{detail:active.index<15?2:3}));
    if(hall===2)room.classList.toggle('outside',active.index===6);
    home.textContent=near&&prior?'Retroceder':atEntrance()?'Panorámica':'Centrar';
    const next=paintings[active.index+1];
    if(next&&zoneFor(next.index)===wing&&canPrefetch())next.request();
    action.textContent=active.title;
    const sub=document.createElement('small');
    sub.textContent=(active.altar?'Tríptico · ':active.door?'':(active.index+1)+' / '+works.length+' · ')+label;
    action.append(sub);
  }
  function resize(){
    if(!view.clientWidth||!view.clientHeight)return;
    if(hall===3)horizon=view.clientWidth>view.clientHeight?.47:.417;
    const ratio=Math.min(2,devicePixelRatio,1800/Math.max(view.clientHeight,view.clientWidth));
    const width=Math.round(view.clientWidth*ratio),height=Math.round(view.clientHeight*ratio);
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
    focal=Math.min(view.clientWidth*.84,view.clientHeight*.89);
    if(near){
      const d=distance(near);
      [x,z]=position(near,d);
    }
    draw();
  }
  function stop(){
    cancelAnimationFrame(animation);canvas.style.opacity=1;
    pending=null;
  }
  function move(tx,tz,angle,focus=null,enter=null){
    stop();
    hint.hidden=true;
    const clamp=(n,max)=>Math.max(185-max,Math.min(max-185,n));
    const dx=clamp(tx,X)-x,dz=clamp(tz,Z)-z,da=wrap(angle-yaw);
    const start=performance.now(),ox=x,oz=z,oa=yaw;
    const far=hypot(dx,dz)>1100||Math.abs(da)>1.9;
    const duration=motion.matches?0:far?320:Math.min(540,215+Math.abs(da)*75+hypot(dx,dz)*.36);
    if(focus&&!near&&!prior)prior=[x,z,yaw];
    if(!focus)prior=null;
    near=null;
    pending=focus;
    function tick(now){
      const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1;
      const k=far?Number(t>=.5):t*t*(3-2*t);
      if(far)canvas.style.opacity=Math.abs(2*t-1);
      x=ox+k*dx;z=oz+k*dz;yaw=oa+k*da;
      if(t<1)animation=requestAnimationFrame(tick);
      else{near=focus;pending=null;yaw=wrap(angle)}
      draw();
      if(t===1&&enter)location.assign(enter.href);
    }
    tick(start);
  }
  function position(s,d){
    return [s.x-s.nx*d-s.nz*offsetX,s.z-s.nz*d+s.nx*offsetX];
  }
  function distance(s){
    measure(s);
    const margin=view.clientHeight<=540?130:hall===3?260:215;
    const fitWidth=(s.w+30+2*offsetX)*focal/(view.clientWidth*.89);
    const fitHeight=(s.h+126)*focal/Math.max(145,view.clientHeight-margin);
    return Math.min(2*(s.nx?X:Z)-185,15+Math.max(fitWidth,fitHeight,210));
  }
  function approach(s){
    if(s.door){
      if(s.door.wing!=null){changeWing(s.door.wing);return}
      dispatchEvent(new Event('museum-exit'));
      remember();
      if(canPrefetch()&&!prefetched.has(s.door.href)){
        prefetched.add(s.door.href);
        const preload=document.createElement('link');
        preload.rel='prefetch';preload.href=s.door.href;document.head.append(preload);
      }
      move(s.x-s.nx*255,s.z-s.nz*255,s.a,null,s.door);
    }else if(s.image){
      if(near===s){
        const item=works[s.altar?0:s.index];
        seen.add('#'+item.id);
        try{sessionStorage.setItem(storage,JSON.stringify([...seen]))}catch{}
        progress();remember();
        const url=new URL(item.querySelector('.edition').href);
        url.searchParams.delete('ruta');
        url.searchParams.set('visita',location.pathname);
        const scene=item.id.match(/^filosofando-4-(\d+)$/);
        if(scene)url.searchParams.set('escena',scene[1]);
        location.assign(url.href);return;
      }
      s.request();
      move(...position(s,distance(s)),s.a,s);
    }
  }
  function step(d){
    const from=pending||active;
    if(hall===4&&((from.index===2&&d===1)||(from.index===0&&d===-1))){approach(origin);return}
    const i=from.index<0?(d>0?0:works.length-1):(from.index+d+works.length)%works.length;
    if(hall===3&&i===0&&from.index===works.length-1){location.hash='lista';return}
    if(zoneFor(i)!==wing)return changeWing(zoneFor(i),i);
    approach(paintings[i]);
  }
  function walk(forward,right){
    move(x+forward*sin(yaw)+right*cos(yaw),z-forward*cos(yaw)+right*sin(yaw),yaw);
  }

  view.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||window.visualViewport?.scale>1)return;
    stop();
    drag={ox:x,oz:z,id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,moved:false};
    view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    const dy=drag.y-e.clientY;
    if(hypot(dx,dy)<7&&!drag.moved)return;
    drag.moved=true;
    near=null;
    hint.hidden=true;
    prior=null;
    yaw=wrap(drag.a-dx*2.25/view.clientWidth);
    const stride=dy*2.35;
    x=Math.max(185-X,Math.min(X-185,drag.ox+stride*sin(drag.a)));
    z=Math.max(185-Z,Math.min(Z-185,drag.oz-stride*cos(drag.a)));
    schedule();
  };
  view.onpointercancel=view.onlostpointercapture=()=>{drag=null;schedule()};
  view.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const tap=drag;
    drag=null;schedule();
    if(tap.moved||hypot(e.clientX-tap.x,e.clientY-tap.y)>12)return;
    // Ray from the camera to the closest wall or the floor.
    const u=(tap.x-view.clientWidth/2)/focal,v=(tap.y-view.clientHeight*horizon)/focal;
    const {s,depth,side}=intersect(u);
    const h=v*depth;
    if(h>=eye){
      const stride=Math.min(eye/v,300/hypot(1,u));
      return walk(stride,u*stride);
    }
    if(s.plate&&medallion.showModal){
      const p=s.plate;
      const y=eye-h;
      if(side>=p.left-5&&side<=p.left+p.width+8&&y<=p.top+6&&y>=p.top-p.height-6)return openPlate(s);
    }
    if(s.image&&Math.abs(side)<=s.w/2+25&&h>=-38-s.h/2-25&&h<=s.h/2+35)approach(s);
    if(s.door&&Math.abs(side)<=166&&h>=-276)approach(s);
  };
  home.onclick=()=>{
    if(!near&&atEntrance())move(0,Math.min(Z-290,850),0);
    else move(...(near&&prior?prior:arrival()));
  };
  const rail=room.querySelector('.rail');
  let touch;
  rail.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
  rail.addEventListener('touchcancel',()=>{touch=null},{passive:true});
  rail.addEventListener('touchend',e=>{
    if(!touch)return;
    const t=e.changedTouches[0],dx=t.clientX-touch.clientX;
    if(Math.abs(dx)>Math.max(43,2*Math.abs(t.clientY-touch.clientY))){
      if(e.cancelable)e.preventDefault();
      step(dx<0?1:-1);
    }
    touch=null;
  },{passive:false});
  zoom.onclick=()=>study((active.altar?list:works[active.index]).querySelector('.study'));
  action.onclick=()=>approach(active);
  for(const b of room.querySelectorAll('[data-step]'))b.onclick=()=>step(+b.dataset.step);


  if(location.hash==='#regreso'||performance.getEntriesByType('navigation')[0]?.type==='back_forward')restore();
  addEventListener('pagehide',remember);
  addEventListener('pageshow',e=>{if(e.persisted&&!room.hidden)resize()});
  const positions=new Map();
  let reading=-1,failed=false,selection;
  // Keep each hash as a shareable, script-independent reading link.
  entries.forEach((link,i)=>link.addEventListener('click',e=>{
    if(failed||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    selection=i;
    location.hash='sala';
  }));
  function route(initial=false){
    const previous=reading;
    reading=works.findIndex(w=>'#'+w.id===location.hash);
    stop();
    if(medallion.open)medallion.close();
    const map=location.hash==='#plano';
    const menu=!map&&(location.hash==='#lista'||(failed&&reading<0));
    room.hidden=menu||map||reading>=0;
    list.hidden=!menu;
    if(menu)revealList();
    home.hidden=room.hidden;
    const close=$('header a:last-child');
    close.textContent=menu&&!failed?'Volver':'Índice';
    close.href=menu&&!failed?'#sala':'#lista';
    close.hidden=menu&&failed;
    for(const a of document.querySelectorAll('[data-back]')){
      a.href=failed?'#lista':'#sala';a.textContent=failed?'Lista de obras':'Volver a la sala';
    }
    if(reading>=0){
      if(zoneFor(reading)!==wing){install(zoneFor(reading));prior=null;near=null}
      const w=works[reading];
      if(previous<0&&!(near?.altar&&reading===0)&&near!==paintings[reading]){
        const s=paintings[reading];
        yaw=s.a;near=s;hint.hidden=true;
      }
      w.querySelector('h2').focus({preventScroll:true});
    }else if(menu||map){
      (map?plan:list).querySelector('a').focus({preventScroll:true});
    }else{
      const jump=location.hash.match(/^#ala-([0-4])$/);
      if(jump&&!hall)changeWing(+jump[1]);
      else resize();
      if(selection!=null){
        if(zoneFor(selection)!==wing)changeWing(zoneFor(selection),selection);
        else if(paintings[selection]!==near)approach(paintings[selection]);
        selection=null;
      }
      if(!initial)action.focus({preventScroll:true});
    }
    scrollTo(0,positions.get(reading)||0);
  }
  addEventListener('scroll',()=>{
    if(reading>=0&&location.hash==='#'+works[reading].id)positions.set(reading,scrollY);
  });
  addEventListener('hashchange',()=>route());
  addEventListener('resize',()=>{if(!room.hidden)resize()});
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.target.closest?.('input,textarea,select,audio,[contenteditable],[role=slider]'))return;
    if(dialog.open||medallion.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key==='Escape'){if(room.hidden)location.hash=failed?'lista':'sala';else if(!atEntrance())home.click();return}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      const d=e.key==='ArrowRight'?1:-1;
      if(reading>=0)location.replace('#'+(works[reading+d]?.id||'lista'));
      else if(!room.hidden)step(d);
      return;
    }
    if(room.hidden)return;
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();walk(e.key==='ArrowUp'?270:-270,0);
    }
    if(['a','d','w','s'].includes(e.key.toLowerCase())){
      const key=e.key.toLowerCase();
      walk(key==='w'?245:key==='s'?-245:0,key==='a'?-245:key==='d'?245:0);
    }
    if(e.key==='Home')home.click();
  });
  function fallback(){
    failed=true;
    if(reading<0)location.hash='lista';
    route();
  }
  canvas.addEventListener('webglcontextlost',fallback);
  route(true);
  if(window.ResizeObserver)new ResizeObserver(()=>{if(!room.hidden)resize()}).observe(view);
}
// Named exhibition entrances join the continuous building. Keep historical
// fragments (works, index and floor plan) in their original document.
if(!document.querySelector('#atrio')&&!location.hash&&!location.search&&window.WebGL2RenderingContext){
  const slug=location.pathname.split('/').filter(Boolean).at(-1);
  location.replace('/museo/sala/?sala='+encodeURIComponent(slug));
}else if(!document.querySelector('#atrio')||location.hash)openRoom();