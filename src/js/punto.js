(() => {
  const locked=document.querySelector('#unlock'), point=document.querySelector('#point');
  const status=locked.querySelector('[role=status]');
  async function showPoint() {
    const response=await fetch('/api/punto',{cache:'no-store'});
    if(!response.ok)return false;
    const data=await response.json();
    const title=document.createElement('h1'); title.textContent=data.point;
    const texture=document.createElement('pre'); texture.setAttribute('aria-hidden','true');
    texture.textContent=data.decoration.join('\n');
    point.replaceChildren(title,texture);
    locked.hidden=true; point.hidden=false;
    return true;
  }
  const password = locked.elements.password;
  const button = locked.querySelector('button');
  password.disabled = button.disabled = false;
  showPoint().catch(() => {});

  locked.addEventListener('submit',async event=>{
    event.preventDefault();
    button.disabled=true;
    try {
      const response=await fetch('/api/unlock',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:locked.elements.password.value})});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error);
      locked.reset();
      if(!await showPoint())throw new Error('No se pudo abrir la sección.');
    } catch(error) { status.textContent=error instanceof SyntaxError?'Servicio no disponible.':error.message; }
    finally{button.disabled=false;}
  });
})();
