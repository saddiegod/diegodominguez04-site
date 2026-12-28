function openRoom(){
  const $=s=>document.querySelector(s);
  const room=$('#room'),view=$('#viewport'),list=$('#lista'),plan=$('#plano');
  if(getComputedStyle(view).position!=='fixed'){
    if(document.readyState!=='complete')addEventListener('load',openRoom,{once:true});
    return;
  }
  const home=$('[data-home]'), action=$('#approach'), hint=$('#hint'),zoom=$('#zoom');
  const works=[...document.querySelectorAll('article')];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,hypot,atan2}=Math;
  const dialog=$('dialog');
  function study(link){
    if(!dialog.showModal){location.href=link.href;return}
    const img=dialog.querySelector('img');
    img.src=link.href;img.alt=link.querySelector('img').alt;
    img.classList.remove('large');
    dialog.showModal();
    dialog.querySelector('div').scrollTo(0,0);
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.querySelector('img').onclick=e=>{
    const box=dialog.querySelector('div');
    if(e.target.classList.toggle('large')){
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
  const canvas=document.createElement('canvas');
  if(!window.PointerEvent||typeof galleryEngine!=='function')return revealList();
  view.append(canvas);
  const hall=Number(document.body.dataset.hall),eye=212;
  const wrap=a=>atan2(sin(a),cos(a));
  const entries=[...list.querySelectorAll('.entry')];
  const doors=[...list.querySelectorAll('[data-door]')];
  // Clockwise bays, starting on the north wall. Door indices never enter the poem sequence.
  const [width,rows,doorSlots]=[
    [6,3,[5,8,14,17]],[2,2,[3,6,7]],[3,2,[3,6,9]],
    [12,4,[12,26,30,31]],[3,2,[4,6,8,9]]
  ][hall]||[4,3,doors.map((_,i)=>3+i*3)];
  const portals=doorSlots.slice();
  while(portals.length<doors.length)portals.push(portals.at(-1)+1);
  const cols=Math.max(width,Math.ceil((entries.length+portals.length+(hall===4?1:0))/2)-rows);
  const X=cols*300,Z=rows*300;
  let render;
  try{render=galleryEngine(canvas,hall,X,Z)}catch(err){console.warn(err);return revealList()}
  if(!render)return revealList();
  const surfaces=[],paintings=[];
  let next=0;
  for(let wall=0;wall<4;wall++){
    const a=wall*PI/2,nx=Math.round(sin(a)),nz=-Math.round(cos(a));
    const length=wall%2?rows:cols,dist=wall%2?X:Z;
    for(let j=0;j<length;j++){
      const slot=surfaces.length;
      const door=doors[portals.indexOf(slot)%doors.length];
      const altar=hall===4&&slot===0;
      const index=door||altar||next===entries.length?-1:next++;
      const side=600*(j+.5-length/2);
      const image=altar?list.querySelector('.study img'):entries[index]?.querySelector('img');
      const title=altar?'Dios ha muerto':door?.textContent||entries[index]?.querySelector('em').textContent||'';
      const s={a,nx,nz,x:nx*dist-nz*side,z:nz*dist+nx*side,slot,index,image,title,door,altar};
      if(image){
        s.request=()=>{
          if(!image.hasAttribute('src'))image.src=image.dataset.thumb;
          image.loading='eager';
        };
        if(!altar)paintings.push(s);
        image.addEventListener('load',()=>{
          if(!room.hidden){if(s===near)resize();else schedule()}
        });

      }
      surfaces.push(s);
    }
  }
  const origin=surfaces[0];
  const returnKey='sala:camara:'+location.pathname;
  let prior;
  function remember(){
    try{sessionStorage.setItem(returnKey,JSON.stringify({x,z,yaw,slot:near?.slot,prior}))}catch{}
  }
  function restore(){
    try{
      const state=JSON.parse(sessionStorage.getItem(returnKey));
      if(!state||![state.x,state.z,state.yaw].every(Number.isFinite)||Math.abs(state.x)>X-180||Math.abs(state.z)>Z-180)return;
      ({x,z,yaw,prior}=state);
      near=surfaces[state.slot];hint.hidden=true;
    }catch{}
  }
  function arrival(){
    const tall=innerWidth<innerHeight;
    const offset=tall?172:365,distance=tall?540:665;
    return [origin.x+offset,-Z+distance,-Math.atan2(offset-30,distance)];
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

  const horizon=.485;
  function project(){
    if(!canvas.width||!canvas.height||failed)return;
    try{
      render({x,z,yaw,horizon,focal:focal*canvas.width/view.clientWidth,eye,surfaces,near});
    }catch(error){console.warn(error);fallback()}
  }

  const plaque=document.createElement('span');
  plaque.className='plaque';
  plaque.setAttribute('aria-hidden','true');
  room.append(plaque);
  let caption;
  function draw(){
    active=intersect(0).s;
    project();
    if(!active.image&&!active.door){
      active=surfaces.reduce((best,s)=>s.image||s.door?(
        Math.abs(wrap(atan2(s.x-x,z-s.z)-yaw))<Math.abs(wrap(atan2(best.x-x,z-best.z)-yaw))?s:best):best,origin);
    }
    if(failed)return;
    if(near&&near===active){
      room.style.setProperty('--plaque-y',(horizon*view.clientHeight+(near.h/2+6)*focal/(distance(near)-3))+'px');
    }
    const label=active.door?'Atravesar':near===active?(active.altar?'Comenzar':'Leer'):'Acercarse';
    const key=active.slot+label;
    if(key===caption)return;
    caption=key;
    zoom.hidden=near!==active;
    plaque.hidden=zoom.hidden;
    plaque.textContent=active.title;
    home.textContent=near&&prior?'Retroceder':'Centrar';
    const next=paintings[active.index+1];
    if(next&&!navigator.connection?.saveData)next.request();
    action.textContent=active.title;
    const sub=document.createElement('small');
    sub.textContent=(active.altar?'Tríptico · ':active.door?'':(active.index+1)+' / '+works.length+' · ')+label;
    action.append(sub);
  }
  function resize(){
    if(!view.clientWidth||!view.clientHeight)return;
    const ratio=Math.min(2,devicePixelRatio,1800/Math.max(view.clientHeight,view.clientWidth));
    canvas.width=Math.round(view.clientWidth*ratio);
    canvas.height=Math.round(view.clientHeight*ratio);
    focal=Math.min(view.clientWidth*.925,view.clientHeight*.89);
    if(near){
      const d=distance(near);
      x=near.x-near.nx*d;z=near.z-near.nz*d;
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
  function distance(s){
    const ar=s.image.naturalWidth/s.image.naturalHeight||1.6;
    const width=Math.min(411,277*ar);
    return 15+Math.max((width+44)*focal/(view.clientWidth*.89),(width/ar+126)*focal/Math.max(145,view.clientHeight-130),210);
  }
  function approach(s){
    if(s.door){
      remember();
      const preload=document.createElement('link');
      preload.rel='prefetch';preload.href=s.door.href;document.head.append(preload);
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
      move(s.x-s.nx*distance(s),s.z-s.nz*distance(s),s.a,s);
    }
  }
  function step(d){
    const from=pending||active;
    if(hall===4&&((from.index===2&&d===1)||(from.index===0&&d===-1))){approach(origin);return}
    const i=from.index<0?(d>0?0:works.length-1):(from.index+d+works.length)%works.length;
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
    const stride=dy*1.3;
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
    if(s.image&&Math.abs(side)<=s.w/2+25&&h>=-38-s.h/2-25&&h<=s.h/2+35)approach(s);
    if(s.door&&Math.abs(side)<=166&&h>=-276)approach(s);
  };
  home.onclick=()=>move(...(near&&prior?prior:arrival()));
  const rail=room.querySelector('.rail');
  let touch;
  rail.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
  rail.addEventListener('touchend',e=>{
    if(!touch)return;
    const t=e.changedTouches[0],dx=t.clientX-touch.clientX;
    if(Math.abs(dx)>Math.max(43,2*Math.abs(t.clientY-touch.clientY))){
      e.preventDefault();step(dx<0?1:-1);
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
    selection=paintings[i];
    location.hash='sala';
  }));
  function route(initial=false){
    const previous=reading;
    reading=works.findIndex(w=>'#'+w.id===location.hash);
    stop();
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
      const w=works[reading];
      if(previous<0&&!(near?.altar&&reading===0)&&near!==paintings[reading]){
        const s=paintings[reading];
        yaw=s.a;near=s;hint.hidden=true;
      }
      w.querySelector('h2').focus({preventScroll:true});
    }else if(menu||map){
      (map?plan:list).querySelector('a').focus({preventScroll:true});
    }else{
      resize();
      if(selection){
        if(selection!==near)approach(selection);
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
    if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key==='Escape'){if(room.hidden)location.hash=failed?'lista':'sala';else home.click();return}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      const d=e.key==='ArrowRight'?1:-1;
      if(reading>=0)location.replace('#'+(works[reading+d]?.id||'lista'));
      else if(!room.hidden)step(d);
      return;
    }
    if(room.hidden)return;
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();walk(e.key==='ArrowUp'?160:-160,0);
    }
    if(['a','d','w','s'].includes(e.key.toLowerCase())){
      const key=e.key.toLowerCase();
      walk(key==='w'?145:key==='s'?-145:0,key==='a'?-145:key==='d'?145:0);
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
openRoom();