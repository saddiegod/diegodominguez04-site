(() => {
  const started=Date.now();
  let anonymous;
  try {
    anonymous=localStorage.getItem('365-votante') || crypto.randomUUID();
    localStorage.setItem('365-votante',anonymous);
  } catch { anonymous=crypto.randomUUID(); }
  const section=document.createElement('section');
  section.className='reader-feedback';
  section.innerHTML=`<form data-action="rate"><fieldset><legend>Calificar poema</legend><div class="rating-options"></div></fieldset><button>Guardar nota</button><p role="status"></p></form>
<details><summary>Dejar un comentario</summary><form data-action="comment"><label>Comentario<textarea required name="body" maxlength="1000"></textarea></label><label>Nombre opcional<input name="name" maxlength="100"></label><label>Contacto opcional<input name="contact" maxlength="200"></label><button>Enviar comentario</button><p role="status"></p></form></details>
<a href="/reporte/">Ver reporte de lectura</a>`;
  const choices=section.querySelector('.rating-options');
  for(let n=1;n<=5;n++){
    const label=document.createElement('label');
    label.innerHTML='<input type="radio" required name="stars" value="'+n+'"><span aria-hidden="true">★</span><span class="visually-hidden">'+n+' de 5 estrellas</span>';
    choices.append(label);
  }
  for(const form of section.querySelectorAll('form')){
    const trap=document.createElement('div');trap.hidden=true;
    trap.innerHTML='<label>Sitio<input name="website" tabindex="-1" autocomplete="off"></label>';form.append(trap);
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      const status=form.querySelector('[role=status]'), submit=form.querySelector('button');
      const values=Object.fromEntries(new FormData(form));
      const action=form.dataset.action;
      const poemId=section.closest('[data-poem]').id;
      const payload={...values,poem_id:poemId,opened_at:started};
      if(action==='rate'){payload.stars=Number(values.stars);payload.anon_id=anonymous;}
      submit.disabled=true;
      try{
        const response=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
        const data=await response.json();
        if(!response.ok) throw new Error(data.error);
        status.textContent=action==='rate'?'Calificación guardada.':'Comentario recibido.';
        if(action==='comment') form.reset();
      }catch(error){status.textContent=error instanceof SyntaxError?'Servicio no disponible.':error.message;}
      finally{submit.disabled=false;}
    });
  }
  function attach(poem) {
    if (!poem || section.parentNode===poem) return;
    section.querySelectorAll('form').forEach(form=>{form.reset();form.querySelector('[role=status]').textContent='';});
    section.querySelector('details').open=false;
    poem.append(section);
  }
  document.addEventListener('poem:changed',event=>attach(event.detail));
  attach(document.querySelector('[data-poem]:not([hidden])'));
})();
