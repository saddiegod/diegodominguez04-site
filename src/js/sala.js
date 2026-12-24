function openRoom(){
  if(!window.PointerEvent)return;
  const $=s=>document.querySelector(s);
  const room=$('#room'), view=$('#viewport'), list=$('#lista');
  if(getComputedStyle(view).position!=='fixed'){
    if(document.readyState!=='complete')addEventListener('load',openRoom,{once:true});
    return;
  }
  const home=$('[data-home]'), action=$('#approach'), hint=$('#hint');
  const works=[...document.querySelectorAll('article')];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,hypot,atan2}=Math;
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return;
  view.append(canvas);
  const radius=520,eye=204,tau=2*PI;
  const wrap=a=>atan2(sin(a),cos(a));
  const surfaces=works.concat(null).map((article,i)=>{
    const a=i*tau/(works.length+1);
    const title=article?.querySelector('h2').textContent||'Salida';
    const image=list.querySelectorAll('img')[i];
    const height=image?26+368*image.getAttribute('height')/image.getAttribute('width'):375;
    const texture=document.createElement('canvas');
    texture.width=1204;texture.height=1040;
    const s={a,x:sin(a),z:-cos(a),title,texture,height,image};
    if(image){
      image.addEventListener('load',()=>{paint(s);if(!room.hidden)draw()});
      image.loading='eager';
    }
    paint(s);
    return s;
  });

  // Cache the six elevations. Only the projection changes while walking.
  function paint({texture,title,image,height}){
    const c=texture.getContext('2d');
    c.setTransform(2,0,0,2,0,0);
    function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
    const light=c.createRadialGradient(301,114,10,301,130,365);
    light.addColorStop(0,'#928363');light.addColorStop(.63,'#354840');light.addColorStop(1,'#13211f');
    rect(light,0,0,602,520);
    for(const y of [0,444]){
      rect('#211913',0,y,602,76);
      for(const offset of [4,10,38,43,65,72])rect('#987448',0,y+offset,602,2);
      for(let x=5;x<602;x+=74){
        rect('#554131',x,y+12,70,24);rect('#2c2018',x+2,y+14,66,20);
      }
    }
    for(const x of [0,578]){
      rect('#241e17',x,0,24,520);
      for(let j=3;j<24;j+=6)rect('#756045',x+j,0,2,520);
    }
    c.textAlign='center';
    if(!image){
      c.beginPath();c.arc(301,268,112,PI,tau);c.lineTo(413,520);c.lineTo(189,520);
      c.fillStyle='#080e0e';c.fill();c.strokeStyle='#977344';c.lineWidth=10;c.stroke();
      c.fillStyle='#f6db9b';c.font='26px Georgia';c.fillText(title,301,324);
      return;
    }
    c.shadowColor='#ffe5af';c.shadowBlur=36;
    rect('#ffe3aa',235,106,132,5);
    c.shadowColor='#000c';c.shadowOffsetY=18;
    const top=285-height/2;
    rect('#19120d',104,top,394,height);
    c.shadowColor='transparent';
    for(const [i,color] of [[0,'#b58c50'],[3,'#382718'],[6,'#99713e'],[8,'#442e18'],[11,'#c9a361']]){
      rect(color,104+i,top+i,394-2*i,height-2*i);
    }
    if(image.naturalWidth)c.drawImage(image,117,top+13,368,height-26);
    rect('#d4bc8a',206,447,190,27);
    c.fillStyle='#251e16';c.font='italic 15px Georgia';c.fillText(title,301,466);
  }

  // Cast a horizontal ray per strip. Vertical lines stay vertical at eye level.
  function project(){
    if(!canvas.width||!canvas.height)return;
    const w=canvas.width,h=canvas.height,k=w/view.clientWidth;
    const horizon=h*.46,f=focal*k;
    const base=ctx.createLinearGradient(0,0,0,h);
    base.addColorStop(0,'#64523c');base.addColorStop(.46,'#150e09');base.addColorStop(1,'#865f40');
    ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
    const glow=ctx.createRadialGradient(w/2,h*.77,0,w/2,h*.77,h*.39);
    glow.addColorStop(0,'#e7ae693f');glow.addColorStop(1,'#180a0544');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    const sn=sin(yaw),cs=cos(yaw);
    // Project the parquet seams, clipping at the bottom of the screen.
    const floor=(sx,sy)=>{
      const depth=eye*f/(sy-horizon),side=(sx-w/2)*depth/f;
      return [x+depth*sn+side*cs,z-depth*cs+side*sn];
    };
    ctx.strokeStyle='#1e100997';ctx.lineWidth=k;
    ctx.beginPath();
    const far=horizon+eye*f/920;
    for(let axis=0;axis<2;axis++){
      const step=axis?112:42;
      for(let n=-630;n<=630;n+=step){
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
    for(let px=0;px<w;px++){
      const u=(px+.5-w/2)/f;
      const {s,depth,side}=intersect(u);
      const scale=f/depth;
      const width=Math.min(6,2/scale);
      ctx.drawImage(s.texture,Math.max(0,Math.min(1204-width,602+2*side-width/2)),0,width,1040,
        px,horizon-316*scale,1,520*scale);
    }
  }
  function intersect(u){
    const dx=sin(yaw)+u*cos(yaw),dz=-cos(yaw)+u*sin(yaw);
    let depth=Infinity,s;
    for(const surface of surfaces){
      const dot=dx*surface.x+dz*surface.z;
      if(dot<=0)continue;
      const t=(radius-x*surface.x-z*surface.z)/dot;
      if(t<depth){depth=t;s=surface}
    }
    const side=-(x+dx*depth)*s.z+(z+dz*depth)*s.x;
    return {s,depth,side};
  }
  // The camera stays inside all six half-planes, including during interpolation.
  let x=162,z=100,yaw=-.19,focal=0,active=0,near=-1,animation=0,drag;
  let pending=-1,caption='';
  function draw(){
    project();
    let best=Infinity;
    surfaces.forEach((s,i)=>{
      const dx=s.x*radius-x,dz=s.z*radius-z;
      const offset=Math.abs(wrap(atan2(dx,-dz)-yaw));
      if(offset<best){best=offset;active=i}
    });
    const label=near===active?'Leer poema':active===works.length?'Salir':'Acercarse';
    const key=active+label;
    if(key!==caption){
      caption=key;
      action.textContent=surfaces[active].title;
      const sub=document.createElement('small');
      sub.textContent=label;
      action.append(sub);
    }
  }
  function resize(){
    const ratio=Math.min(2,devicePixelRatio,1920/view.clientWidth);
    canvas.width=Math.round(view.clientWidth*ratio);
    canvas.height=Math.round(view.clientHeight*ratio);
    focal=Math.min(view.clientWidth*.86,view.clientHeight*.65);

    draw();
  }
  function stop(){
    cancelAnimationFrame(animation);
    pending=-1;
  }
  function move(tx,tz,angle,focus=-1){
    stop();
    hint.hidden=true;
    const dx=tx-x,dz=tz-z,da=wrap(angle-yaw);
    let fraction=1;
    for(const s of surfaces){
      const outward=dx*s.x+dz*s.z;
      if(outward>0)fraction=Math.min(fraction,(radius-265-x*s.x-z*s.z)/outward);
    }
    const start=performance.now(),ox=x,oz=z,oa=yaw;
    const duration=motion.matches?0:Math.min(720,310+Math.abs(da)*125+hypot(dx,dz)*.6);
    near=-1;
    pending=focus;
    function tick(now){
      const t=duration?Math.min(1,(now-start)/duration):1;
      const k=t*t*(3-2*t);
      x=ox+k*dx*fraction;
      z=oz+k*dz*fraction;
      yaw=oa+k*da;
      if(t<1)animation=requestAnimationFrame(tick);
      else{near=focus;pending=-1;yaw=wrap(angle)}
      draw();
    }
    tick(start);
  }
  function approach(i){
    if(i===works.length){location.assign('/museo/');return}
    if(near===i){location.hash=works[i].id;return}
    const s=surfaces[i];
    move(s.x*160,s.z*160,s.a,i);
  }
  function step(d){
    const from=pending>=0?pending:active;
    const i=from===works.length&&d>0?0:(from+d+works.length)%works.length;
    const s=surfaces[i];
    move(160*s.x,160*s.z,s.a,i);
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
    near=-1;
    hint.hidden=true;
    yaw=wrap(drag.a-dx*1.8/view.clientWidth);
    draw();
  };
  view.onpointercancel=view.onlostpointercapture=()=>{drag=null};
  view.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const tap=drag;
    drag=null;
    if(tap.moved||hypot(e.clientX-tap.x,e.clientY-tap.y)>12)return;
    // Ray from the camera to the closest wall or the floor.
    const u=(tap.x-view.clientWidth/2)/focal,v=(tap.y-view.clientHeight*.46)/focal;
    const {s,depth,side}=intersect(u);
    const h=v*depth;
    if(h>=eye){
      const stride=Math.min(eye/v,165/hypot(1,u));
      return walk(stride,u*stride);
    }
    if(s.image){
      if(Math.abs(side)<=197&&Math.abs(h+31)<=s.height/2+6)approach(surfaces.indexOf(s));
    }else if(Math.abs(side)<=123&&h>=-171)location.assign('/museo/');
  };
  home.onclick=()=>move(0,0,0);
  action.onclick=()=>approach(active);
  for(const b of room.querySelectorAll('[data-step]'))b.onclick=()=>step(+b.dataset.step);

  for(const a of document.querySelectorAll('[data-back]')){
    a.href='#sala';
    a.textContent='Volver a la sala';
  }
  let reading=-1,failed=false;
  const positions=new Map();
  addEventListener('scroll',()=>{
    if(reading>=0&&location.hash==='#'+works[reading].id)positions.set(reading,scrollY);
  });
  function route(initial=false){
    reading=works.findIndex(w=>'#'+w.id===location.hash);
    stop();
    const menu=location.hash==='#lista'||(failed&&reading<0);
    room.hidden=menu||reading>=0;
    list.hidden=!menu;
    home.hidden=room.hidden;
    document.querySelector('header a:last-child').textContent=menu?'Volver a la sala':'Lista de obras';
    document.querySelector('header a:last-child').href=menu?'#sala':'#lista';
    if(failed){
      document.querySelector('header a:last-child').hidden=menu;
      for(const a of document.querySelectorAll('[data-back]')){
        a.href='#lista';a.textContent='Lista de obras';
      }
    }
    if(reading>=0){
      const w=works[reading];
      if(!failed&&near!==reading){
        const s=surfaces[reading];
        stop();x=s.x*160;z=s.z*160;yaw=s.a;near=reading;hint.hidden=true;
      }
      w.querySelector('h2').focus({preventScroll:true});
    }else if(menu){
      list.querySelector('.entry').focus({preventScroll:true});
    }else{
      resize();
      if(!initial)action.focus({preventScroll:true});
    }
    scrollTo(0,positions.get(reading)||0);
  }
  addEventListener('hashchange',()=>route());
  addEventListener('resize',()=>{if(!room.hidden)resize()});
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(failed&&e.key==='Escape'){location.hash='lista';return}
    if(e.key==='Escape'){if(room.hidden)location.hash='sala';else home.click();return}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      const d=e.key==='ArrowRight'?1:-1;
      if(reading>=0)location.replace('#'+works[(reading+d+works.length)%works.length].id);
      else if(!room.hidden)step(d);
      return;
    }
    if(room.hidden)return;
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();walk(e.key==='ArrowUp'?90:-90,0);
    }
    if(e.key==='Home')home.click();
  });
  canvas.addEventListener('contextlost',()=>{
    stop();
    failed=true;
    if(reading<0)location.hash='lista';
    route();
  });
  route(true);
  if(window.ResizeObserver){
    new ResizeObserver(()=>{if(!room.hidden)resize()}).observe(view);
  }
}
openRoom();