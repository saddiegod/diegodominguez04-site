(()=>{
  const root=document.querySelector('#atrio');
  // Browsers carry the fragment through the redirect from the retired indexes.
  // Only translate their anchors. Existing editorial links keep their own hashes.
  const legacy=location.hash.match(/^#(?:salas|museo|pinturas|exposicion-00([1-4]))$/);
  if(legacy){
    const url=new URL(location.href);
    const names=['permanente','las-fases-de-la-luna','filosofando','sonrisa-y-tristeza','dios-ha-muerto'];
    const dest=location.hash==='#pinturas'?names[0]:names[legacy[1]];
    if(dest&&!url.searchParams.has('sala'))url.searchParams.set('sala',dest);
    url.hash='';
    history.replaceState(history.state,'',url);
  }
  const entering=!location.hash;
  // The existing gallery owns all deep links. Never allocate two WebGL contexts.
  addEventListener('hashchange',()=>{
    if(entering!==!location.hash)location.reload();
  });
  if(!entering)root.hidden=true;
  if(!entering)return;
  root.querySelector('.music-park').append(document.getElementById('sound'));
  const walk=root.querySelector('.paseo'),guide=root.querySelector('.guia');
  const switcher=root.querySelector('[data-edition]');
  function mode(flat){
    guide.hidden=!flat;
    walk.hidden=flat;
    switcher.textContent=flat?'Visita 3D':'Visita editorial';
    root.scrollTop=0;
  }
  function fallback(){
    root.removeAttribute("aria-busy");
    mode(true);
    switcher.hidden=true;
  }
  const canvas=walk.querySelector('canvas');
  let lost=false,ready=false;
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    lost=true;
    for(const dialog of walk.querySelectorAll('dialog[open]'))dialog.close();
    fallback();
    document.dispatchEvent(new CustomEvent('museum-air',{detail:{wind:0,water:0}}));
    document.dispatchEvent(new CustomEvent('museum-volume',{detail:1}));
    document.dispatchEvent(new CustomEvent('museum-score',{detail:'umbral'}));
    guide.querySelector('a')?.focus({preventScroll:true});
  });
  // iOS can reclaim a background tab's graphics context. Three restores
  // it in place. Keep the editorial page open and let the reader return.
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false;
    if(ready)switcher.hidden=false;
  });
  if(new URLSearchParams(location.search).has('editorial')||!window.WebGL2RenderingContext)return;
  root.setAttribute('aria-busy','true');
  // Let a slow connection opt out of WebGL without waiting for the panorama.
  switcher.hidden=false;
  switcher.onclick=()=>{root.dataset.flat='true';fallback()};
  import(root.dataset.engine).then(async({visit})=>{
    const redraw=await visit(root);
    root.removeAttribute('aria-busy');
    ready=true;
    switcher.hidden=lost;
    switcher.onclick=()=>{
      mode(guide.hidden);
      if(guide.hidden){
        root.dispatchEvent(new Event('museum-resume'));
        redraw();
        // WebKit may discard the first composite after a hidden canvas
        // regains its context. Redraw once after layout even with reduced motion.
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          if(!lost&&guide.hidden)redraw();
        }));
      }else{
        document.dispatchEvent(new CustomEvent('museum-volume',{detail:1}));
        document.dispatchEvent(new CustomEvent('museum-score',{detail:'umbral'}));
        document.dispatchEvent(new CustomEvent('museum-air',{detail:{wind:0,water:0}}));
      }
    };
    mode(lost||root.dataset.flat==='true'||root.scrollTop>0);
    redraw();
  }).catch(fallback);
})();
