(()=>{
  const root=document.querySelector('#atrio');
  const entering=!location.hash;
  // The existing gallery owns all deep links. Never allocate two WebGL contexts.
  addEventListener('hashchange',()=>{
    if(entering!==!location.hash)location.reload();
  });
  if(!entering)root.hidden=true;
  if(!entering)return;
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
  canvas.addEventListener('webglcontextlost',fallback);
  if(new URLSearchParams(location.search).has('editorial')||!window.WebGL2RenderingContext)return;
  root.setAttribute('aria-busy','true');
  import(root.dataset.engine).then(async({visit})=>{
    const redraw=await visit(root);
    root.removeAttribute('aria-busy');
    switcher.hidden=false;
    switcher.onclick=()=>{
      mode(guide.hidden);
      if(guide.hidden)redraw();
    };
    mode(root.scrollTop>0);
    redraw();
  }).catch(fallback);
})();
