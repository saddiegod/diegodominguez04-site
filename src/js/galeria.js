(() => {
  // Keep the reading controls in their original DOM and preserve their handlers.
  for(const bar of document.querySelectorAll('.piece-tools,.fases-controls,.reading-settings')){
    const keys=[...bar.querySelectorAll('[data-step-size],[data-size]')];
    if(!keys.length)continue;
    const toggle=document.createElement('button');
    toggle.textContent='Aa';
    toggle.className='type-toggle';
    toggle.setAttribute('aria-label','Aa · Tamaño de letra');
    const reveal=visible=>{
      keys.forEach(key=>key.hidden=!visible);
      toggle.setAttribute('aria-expanded',String(visible));
    };
    keys[0].before(toggle);
    reveal(false);
    toggle.onclick=()=>reveal(keys[0].hidden);
    bar.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&!keys[0].hidden){
        event.stopPropagation();
        reveal(false);
        toggle.focus();
      }
    });
  }

  const paintings=document.querySelectorAll(['fases','filosofando','piezas','sonrisa-y-tristeza']
    .map(folder=>`main img:not([src$="perro.png"])[src^="/img/${folder}/"]`).concat('main img[data-paint]').join(','));
  if(!paintings.length)return;
  const viewer=document.createElement('dialog');
  viewer.className='loupe';
  viewer.setAttribute('aria-label','Contemplar pintura');
  viewer.innerHTML=`<div class="glass"><img alt="" draggable="false"></div>
    <div class="lens-bar">
      <button data-pure aria-label="Solo obra, toca la imagen para volver" title="Solo pintura">⛶</button><button data-less aria-label="Alejar">−</button>
      <button data-reset aria-label="Restablecer escala">100%</button>
      <button data-more aria-label="Acercar">+</button>
      <a data-original download></a><a data-png download>PNG</a>
      <a data-visit hidden>Abrir obra ↗</a><button data-close autofocus aria-label="Cerrar visor">×</button>
    </div><span role="status" class="sr-only"></span>`;
  document.body.append(viewer);
  const find=s=>viewer.querySelector(s),glass=find('.glass'),image=find('img');
  const original=find('[data-original]'),png=find('[data-png]'),reset=find('[data-reset]');
  const pointers=new Map();
  let factor=1,x=0,y=0,trigger,returnY,token=0,blob;
  const clamp=(v,bound)=>Math.min(bound,Math.max(-bound,v));
  function draw(){
    x=clamp(x,Math.max(0,(image.offsetWidth*factor-glass.clientWidth)/2));
    y=clamp(y,Math.max(0,(image.offsetHeight*factor-glass.clientHeight)/2));
    image.style.transform=`translate(${x}px,${y}px) scale(${factor})`;
    reset.textContent=Math.round(100*factor)+'%';
    glass.style.cursor=factor>1?'grab':'zoom-in';
  }
  function zoom(value,cx,cy){
    const rect=glass.getBoundingClientRect();
    const next=Math.max(1,Math.min(8,value));
    const dx=cx===undefined?0:cx-rect.left-rect.width/2;
    const dy=cy===undefined?0:cy-rect.top-rect.height/2;
    x=dx+(x-dx)*next/factor;
    y=dy+(y-dy)*next/factor;
    factor=next;
    draw();
  }
  // Rasterize only on request. Keep SVG filters, alpha and the native viewBox.
  png.tabIndex=0;
  png.setAttribute('role','button');
  png.onkeydown=e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();png.click()}
  };
  png.onclick=async event=>{
    if(png.hasAttribute('href'))return;
    event.preventDefault();
    if(png.getAttribute('aria-busy')==='true')return;
    png.setAttribute('aria-busy','true');
    png.textContent='…';
    const id=token;
    try{
      const res=await fetch(original.href);
      if(!res.ok)throw Error();
      const svg=new DOMParser().parseFromString(await res.text(),'image/svg+xml').documentElement;
      const {width,height}=svg.viewBox.baseVal;
      const c=document.createElement('canvas');
      c.width=Math.round(3000*width/Math.max(width,height));
      c.height=Math.round(3000*height/Math.max(width,height));
      svg.setAttribute('width',c.width);
      svg.setAttribute('height',c.height);
      const raster=new Image();
      raster.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
      await raster.decode();
      c.getContext('2d').drawImage(raster,0,0);
      const data=await new Promise(resolve=>c.toBlob(resolve));
      if(id!==token)return;
      blob=URL.createObjectURL(data);
      png.href=blob;
      png.click();
    }catch{
      if(id===token)find('[role=status]').textContent='No se pudo crear el PNG. El SVG sigue disponible.';
    }finally{
      if(id===token){png.removeAttribute('aria-busy');png.textContent='PNG'}
    }
  };
  function open(source,control){
    const visit=find('[data-visit]');
    const destination=control.matches('a')?control:control.closest('[data-work],.proscenium')?.querySelector('figcaption a');
    visit.hidden=!destination;
    if(destination)visit.href=destination.href;
    trigger=control;returnY=scrollY;
    const path=new URL(source.src).pathname.replace('-mini.webp','.webp');
    const svg=path.endsWith('.svg');
    const name=path.split('/').pop().split('.')[0];
    image.src=path;image.alt=source.alt||'Pintura';
    original.hidden=!svg;
    original.href=path;
    original.download=name+'.svg';
    original.textContent='SVG';
    png.download=name+'.png';
    png.textContent='PNG';
    png.setAttribute('aria-label','Descargar PNG');
    original.setAttribute('aria-label','Descargar SVG original');
    png.removeAttribute('aria-busy');
    if(svg)png.removeAttribute('href');
    else if(name==="dios-ha-muerto"||/^antesala-[234]$/.test(name)){
      png.href=path.replace('.webp','.jpg');
      png.download=name+'.jpg';
      png.textContent='JPG';
      png.setAttribute('aria-label','Descargar JPG');
    }else png.href=path.replace('.webp','.png');
    find('[role=status]').textContent='';
    viewer.showModal();
    zoom(1);
  }
  const pure=find('[data-pure]');
  pure.textContent='Solo obra';
  const restoreBar=()=>{
    viewer.classList.remove('absolute-art');
    pure.focus({preventScroll:true});
    if(document.fullscreenElement===viewer.parentElement&&ownScreen)document.exitFullscreen().catch(()=>{});
    ownScreen=false;
  };
  let ownScreen=false;
  pure.onclick=async()=>{
    zoom(1);
    viewer.classList.add('absolute-art');
    viewer.focus();
    if(!document.fullscreenElement&&document.body.requestFullscreen){
      try{await document.body.requestFullscreen();ownScreen=true}catch{}
    }
  };
  document.addEventListener('fullscreenchange',()=>{
    if(ownScreen&&!document.fullscreenElement)restoreBar();
  });
  glass.addEventListener('click',()=>{if(viewer.classList.contains('absolute-art'))restoreBar()});
  viewer.onclose=()=>{
    if(viewer.classList.contains('absolute-art'))restoreBar();
    token++;
    pointers.clear();
    if(blob)URL.revokeObjectURL(blob);
    image.removeAttribute('src');
    trigger.focus({preventScroll:true});
    window.scrollTo({top:returnY,behavior:'instant'});
  };
  image.onload=draw;
  find('[data-close]').onclick=()=>viewer.close();
  find('[data-more]').onclick=()=>zoom(factor*1.5);
  find('[data-less]').onclick=()=>zoom(factor/1.5);
  reset.onclick=()=>zoom(1);
  viewer.onkeydown=e=>{
    e.stopPropagation();
    if(viewer.classList.contains('absolute-art')&&['Escape','Enter',' '].includes(e.key)){e.preventDefault();restoreBar();return}
    if(e.key==='+'||e.key==='=')zoom(factor*1.5);
    if(e.key==='-')zoom(factor/1.5);
    if(e.key==='0')zoom(1);
    if(e.key.startsWith('Arrow')){
      e.preventDefault();
      x+=({ArrowLeft:70,ArrowRight:-70}[e.key]||0);
      y+=({ArrowUp:70,ArrowDown:-70}[e.key]||0);
      draw();
    }
  };
  glass.addEventListener('wheel',e=>{
    e.preventDefault();
    zoom(factor*Math.exp(-e.deltaY*.002),e.clientX,e.clientY);
  },{passive:false});
  glass.ondblclick=e=>zoom(factor>1?1:2.5,e.clientX,e.clientY);
  glass.onpointerdown=e=>{
    glass.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
  };
  glass.onpointermove=e=>{
    const prev=pointers.get(e.pointerId);
    if(!prev)return;
    pointers.set(e.pointerId,e);
    const peer=[...pointers.values()].find(p=>p.pointerId!==e.pointerId);
    if(peer){
      const distance=p=>Math.hypot(peer.clientX-p.clientX,peer.clientY-p.clientY);
      zoom(factor*distance(e)/Math.max(1,distance(prev)),(peer.clientX+e.clientX)/2,(peer.clientY+e.clientY)/2);
    }else{
      x+=e.clientX-prev.clientX;y+=e.clientY-prev.clientY;draw();
    }
  };
  glass.onlostpointercapture=glass.onpointerup=glass.onpointercancel=e=>pointers.delete(e.pointerId);
  window.addEventListener('resize',()=>{if(viewer.open)draw()});
  for(const zoomButton of document.querySelectorAll('.atlas-enlarged [data-zoom]')){
    zoomButton.onclick=()=>open(zoomButton.parentElement.querySelector('img'),zoomButton);
  }
  for(const pic of paintings){
    if(pic.closest(".rewind,.arcade,.directory,.sunset,.triptych nav,#exposicion-004,.wings,.prints,.fourth-wing,.remembrance"))continue;
    const button=pic.closest('[data-zoom],[data-study]');
    const link=pic.closest('a');
    const target=button||pic;
    pic.classList.add('inspect-art');
    if(link){
      link.setAttribute('aria-keyshortcuts','v');
      link.addEventListener('keydown',event=>{
        if(event.key==='v'&&!event.ctrlKey&&!event.metaKey&&!viewer.open)open(pic,link);
      });
    }
    if(!button&&!link){
      pic.tabIndex=0;
      pic.setAttribute('role','button');
      pic.setAttribute('aria-label','Ampliar · '+(pic.alt||'Pintura'));
      pic.onkeydown=e=>{
        if(['Enter',' '].includes(e.key)){e.preventDefault();open(pic,pic)}
      };
    }
    target.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
      e.preventDefault();
      open(pic,button||link||pic);
    });
  }
})();
