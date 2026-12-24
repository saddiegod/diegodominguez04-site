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
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx||!window.PointerEvent||typeof elevation!=='function')return;
  view.append(canvas);

  const hall=Number(document.body.dataset.hall),eye=212;
  const wrap=a=>atan2(sin(a),cos(a));
  const entries=[...list.querySelectorAll('.entry')];
  const doors=[...list.querySelectorAll('[data-door]')];
  // Clockwise bays, starting on the north wall. Door indices never enter the poem sequence.
  const [cols,rows,portals,start]=[
    [6,3,[5,8,14,17],0],[2,2,[3,6,7],0],[3,2,[3,6,9],0],
    [12,4,[12,26,30,31],0],[3,2,[4,6,8,9],0]
  ][hall];
  const X=cols*300,Z=rows*300;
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
        if(!altar)paintings.push(s);
        image.addEventListener('load',()=>{
          s.texture=null;
          if(!room.hidden)schedule();
        });
        image.loading='eager';
      }
      surfaces.push(s);
    }
  }
  const origin=surfaces[start];
  const entrance=hall===0?[origin.x+415,-Z+700,-.39]:hall===4?[origin.x+45,-Z+580,-.065]:[origin.x+150,-Z+685,-.16];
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

  function project(){
    if(!canvas.width||!canvas.height)return;
    const w=canvas.width,h=canvas.height,k=w/view.clientWidth;
    const horizon=h*.46,f=focal*k;
    const base=ctx.createLinearGradient(0,0,0,h);
    const [top,floorColor]=[['#483325','#8b6646'],['#060c20','#273660'],['#17203a','#473833'],
      [active?.index>=22?'#142039':'#535332',active?.index>=22?'#42536c':'#8a804e'],['#1c1214','#65514a']][hall];
    base.addColorStop(0,top);base.addColorStop(.46,'#090a0b');base.addColorStop(1,floorColor);
    ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
    const glow=ctx.createRadialGradient(w/2,h*.77,0,w/2,h*.77,h*.39);
    glow.addColorStop(0,hall===1?'#8ebaf940':'#e7ae693f');glow.addColorStop(1,'#180a0544');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    const sn=sin(yaw),cs=cos(yaw);
    // Project the parquet seams, clipping at the bottom of the screen.
    const floor=(sx,sy)=>{
      const depth=eye*f/(sy-horizon),side=(sx-w/2)*depth/f;
      return [x+depth*sn+side*cs,z-depth*cs+side*sn];
    };
    ctx.strokeStyle='#1e100997';ctx.lineWidth=k;
    ctx.beginPath();
    const far=horizon+eye*f/(2*hypot(X,Z));
    for(let axis=0;axis<2;axis++){
      const step=hall===1||hall===4?120:axis?132:54;
      for(let n=-(axis?Z:X);n<=(axis?Z:X);n+=step){
        const line=[];
        const corners=[[0,h],[w,h],[w,far],[0,far]];
        corners.forEach(([a,b],i)=>{
          const [d,e]=corners[(i+1)%4];
          const p=floor(a,b)[axis],q=floor(d,e)[axis];
          if((p<n)===(q<n))return;
          const t=(n-p)/(q-p);
          const sy=horizon+1/((1-t)/(b-horizon)+t/(e-horizon));
          line.push([a+(d-a)*t,sy]);
        });
        if(line.length===2){ctx.moveTo(...line[0]);ctx.lineTo(...line[1])}
      }
    }
    ctx.stroke();
    const visible=new Set();
    // Reflected light beneath each bay on polished stone or wooden flooring.
    ctx.save();
    ctx.translate(0,2*horizon);
    ctx.scale(1,-1);
    ctx.globalAlpha=hall===1?.29:hall===4?.19:.13;
    for(let px=0;px<w;px+=4){
      const {s,depth,side}=intersect((px+2-w/2)/f);
      visible.add(s);
      if(!s.texture)s.texture=elevation(s,hall);
      const scale=f/depth;
      ctx.drawImage(s.texture,Math.max(0,Math.min(708,354+1.2*side)),0,12,840,
        px,horizon-912*scale,4,700*scale);
    }
    ctx.restore();
    const stride=Math.max(1,Math.round(k*(drag?1.35:.7)));
    for(let px=0;px<w;px+=stride){
      const {s,depth,side}=intersect((px+stride*.5-w/2)/f);
      const scale=f/depth;
      if(!s.texture)s.texture=elevation(s,hall);
      const width=Math.min(32,1.2*stride/scale);
      const sx=Math.max(0,Math.min(720-width,360+1.2*side-width/2));
      ctx.drawImage(s.texture,sx,0,width,840,px,horizon-488*scale,stride,700*scale);
    }
    // Keep only nearby elevations between frames, particularly in the 28-scene gallery.
    for(const s of surfaces)if(s.texture&&!visible.has(s)&&hypot(x-s.x,z-s.z)>1600){
      s.texture.width=0;s.texture=null;
    }
    const shade=ctx.createRadialGradient(w/2,h*.46,Math.min(w,h)*.25,w/2,h*.46,hypot(w,h)*.56);
    shade.addColorStop(0,'transparent');shade.addColorStop(1,'#06050a99');
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
  }

  let caption;
  function draw(){
    active=intersect(0).s;
    project();
    if(!active.image&&!active.door){
      active=surfaces.reduce((best,s)=>s.image||s.door?(
        Math.abs(wrap(atan2(s.x-x,z-s.z)-yaw))<Math.abs(wrap(atan2(best.x-x,z-best.z)-yaw))?s:best):best,origin);
    }
    const label=active.door?'Atravesar':near===active?(active.altar?'Comenzar':'Leer'):'Acercarse';
    const key=active.slot+label;
    if(key===caption)return;
    caption=key;
    zoom.hidden=near!==active;
    action.textContent=active.title;
    const sub=document.createElement('small');
    sub.textContent=(active.altar?'Tríptico · ':active.door?'':(active.index+1)+' / '+works.length+' · ')+label;
    action.append(sub);
  }
  function resize(){
    const ratio=Math.min(2,devicePixelRatio,1920/view.clientWidth);
    canvas.width=Math.round(view.clientWidth*ratio);
    canvas.height=Math.round(view.clientHeight*ratio);
    focal=Math.min(view.clientWidth*.84,view.clientHeight*.72);
    draw();
  }
  function stop(){
    cancelAnimationFrame(animation);canvas.style.opacity=1;
    pending=null;
  }
  function move(tx,tz,angle,focus=null,enter=null){
    stop();
    hint.hidden=true;
    const clamp=(n,max)=>Math.max(255-max,Math.min(max-255,n));
    const dx=clamp(tx,X)-x,dz=clamp(tz,Z)-z,da=wrap(angle-yaw);
    const start=performance.now(),ox=x,oz=z,oa=yaw;
    const far=hypot(dx,dz)>1100||Math.abs(da)>1.9;
    const duration=motion.matches?0:far?360:Math.min(700,270+Math.abs(da)*90+hypot(dx,dz)*.42);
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
  function approach(s){
    if(s.door){
      const preload=document.createElement('link');
      preload.rel='prefetch';preload.href=s.door.href;document.head.append(preload);
      move(s.x-s.nx*255,s.z-s.nz*255,s.a,null,s.door);
    }else if(s.image){
      if(s.altar&&near===s){location.hash=works[0].id;return}
      if(near===s){location.hash=works[s.index].id;return}
      move(s.x-s.nx*385,s.z-s.nz*385,s.a,s);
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
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,moved:false};
    view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)<7&&!drag.moved)return;
    drag.moved=true;
    near=null;
    hint.hidden=true;
    yaw=wrap(drag.a-dx*1.8/view.clientWidth);
    schedule();
  };
  view.onpointercancel=view.onlostpointercapture=()=>{drag=null;schedule()};
  view.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const tap=drag;
    drag=null;schedule();
    if(tap.moved||hypot(e.clientX-tap.x,e.clientY-tap.y)>12)return;
    // Ray from the camera to the closest wall or the floor.
    const u=(tap.x-view.clientWidth/2)/focal,v=(tap.y-view.clientHeight*.46)/focal;
    const {s,depth,side}=intersect(u);
    const h=v*depth;
    if(h>=eye){
      const stride=Math.min(eye/v,300/hypot(1,u));
      return walk(stride,u*stride);
    }
    if(s.image&&Math.abs(side)<=s.w/2+25&&Math.abs(h+38)<=s.h/2+25)approach(s);
    if(s.door&&Math.abs(side)<=166&&h>=-210)approach(s);
  };
  home.onclick=()=>move(...entrance);
  zoom.onclick=()=>study((active.altar?list:works[active.index]).querySelector('.study'));
  action.onclick=()=>approach(active);
  for(const b of room.querySelectorAll('[data-step]'))b.onclick=()=>step(+b.dataset.step);


  const positions=new Map();
  let reading=-1,failed=false;
  function route(initial=false){
    const previous=reading;
    reading=works.findIndex(w=>'#'+w.id===location.hash);
    stop();
    const map=location.hash==='#plano';
    const menu=!map&&(location.hash==='#lista'||(failed&&reading<0));
    room.hidden=menu||map||reading>=0;
    list.hidden=!menu;
    home.hidden=room.hidden;
    const close=$('header a:last-child');
    close.textContent=menu&&!failed?'Volver':'Lista de obras';
    close.href=menu&&!failed?'#sala':'#lista';
    close.hidden=menu&&failed;
    for(const a of document.querySelectorAll('[data-back]')){
      a.href=failed?'#lista':'#sala';a.textContent=failed?'Lista de obras':'Volver a la sala';
    }
    if(reading>=0){
      const w=works[reading];
      if(previous<0&&!(near?.altar&&reading===0)&&near!==paintings[reading]){
        const s=paintings[reading];
        x=s.x-s.nx*385;z=s.z-s.nz*385;yaw=s.a;near=s;hint.hidden=true;
      }
      w.querySelector('h2').focus({preventScroll:true});
    }else if(menu||map){
      (map?plan:list).querySelector('a').focus({preventScroll:true});
    }else{
      resize();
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
    if(e.key==='Home')home.click();
  });
  canvas.addEventListener('contextlost',()=>{
    failed=true;
    if(reading<0)location.hash='lista';
    route();
  });
  route(true);
  if(window.ResizeObserver)new ResizeObserver(()=>{if(!room.hidden)resize()}).observe(view);
}
openRoom();