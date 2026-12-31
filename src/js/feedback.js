(() => {
  const started = Date.now();
  let anonymous;
  try {
    anonymous = localStorage.getItem('365-votante') || crypto.randomUUID();
    localStorage.setItem('365-votante', anonymous);
  } catch { anonymous = crypto.randomUUID(); }

  const votesKey='365-estrellas-v1';
  function localVotes(){try{return JSON.parse(localStorage.getItem(votesKey))||{};}catch{return {};}}
  const selections = new Map(Object.entries(localVotes()));
  const section = document.createElement('section');
  section.className = 'reader-feedback';
  section.innerHTML = `<div class="rating-block"><p id="rating-label">Calificar poema</p><div class="rating-options" role="radiogroup" aria-labelledby="rating-label"></div><p role="status" aria-live="polite"></p></div>
<details><summary>Comentario privado al autor</summary><form><label>Comentario<textarea required name="body" maxlength="1000"></textarea></label><label>Nombre opcional<input name="name" maxlength="100"></label><label>Contacto opcional<input name="contact" maxlength="200"></label><div hidden><label>Sitio<input name="website" tabindex="-1" autocomplete="off"></label></div><button>Enviar comentario</button><p role="status"></p></form><a data-mail>Escribir desde mi correo</a></details>
<a href="/reporte/">Ver reporte de lectura</a>`;
  const participation=document.createElement('details');
  participation.innerHTML='<summary>Calificar, comentar o ver el reporte</summary>';
  participation.append(...section.children);
  section.append(participation);
  const group = section.querySelector('.rating-options');
  const status = section.querySelector('.rating-block [role=status]');
  const average=document.createElement('p');
  group.after(average);
  let results;
  async function stats(id,refresh=false){
    if(refresh)results=null;
    try{
      results??=fetch('/api/report').then(r=>{if(!r.ok)throw Error();return r.json()});
      const data=await results;
      if(section.closest('[data-poem]')?.id!==id)return;
      const row=data.poems.find(p=>p.poem_id===id);
      average.textContent=row?Number(row.avg).toFixed(2)+' / 5 · '+row.count+(Number(row.count)===1?' voto':' votos'):'Sin valoraciones';
    }catch{
      results=null;
      if(section.closest('[data-poem]')?.id===id)average.textContent='Promedio no disponible.';
    }
  }
  const stars = [];
  let selected = 0, preview = 0, sequence = 0;
  function paint() {
    stars.forEach((star, index) => {
      const value = index + 1;
      star.classList.toggle('filled', value <= (preview || selected));
      star.setAttribute('aria-checked', String(value === selected));
      star.tabIndex = value === (selected || 1) ? 0 : -1;
    });
  }
  async function save(value) {
    const poem = section.closest('[data-poem]');
    if (!poem) return;
    if(group.hasAttribute('aria-busy'))return;
    group.setAttribute('aria-busy','true');
    const id = poem.id, previous = selected, attempt = ++sequence;
    selected = value; selections.set(id, value); status.textContent = ''; paint();
    try {
      const response = await fetch('/api/rate', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({poem_id:id, stars:value, anon_id:anonymous, website:'', opened_at:started})
      });
      if (!response.ok) throw new Error();
      const votes=localVotes();votes[id]=value;
      try{localStorage.setItem(votesKey,JSON.stringify(votes));}catch{}
      if (attempt === sequence && section.closest('[data-poem]')?.id === id){
        status.textContent='Gracias';stats(id,true);
      }
    } catch {
      selections.set(id,previous);
      if (attempt === sequence && section.closest('[data-poem]')?.id === id) {
        selected = previous; paint();
        status.textContent = 'No pudimos guardar tu calificación. Inténtalo de nuevo.';
      }
    } finally { group.removeAttribute('aria-busy'); }
  }
  for (let value = 1; value <= 5; value++) {
    const star = document.createElement('button');
    star.type = 'button'; star.textContent = '★';
    star.setAttribute('role', 'radio'); star.setAttribute('aria-label', value + (value === 1 ? ' estrella' : ' estrellas') + ' de 5');
    star.addEventListener('click', () => save(value));
    star.addEventListener('pointerenter', () => { preview = value; paint(); });
    star.addEventListener('focus', () => { preview = value; paint(); });
    star.addEventListener('blur', () => { preview = 0; paint(); });
    star.addEventListener('keydown', event => {
      const delta = {ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1}[event.key];
      if (!delta) return;
      event.preventDefault();
      const next = (value - 1 + delta + 5) % 5 + 1;
      stars[next - 1].focus(); save(next);
    });
    stars.push(star); group.append(star);
  }
  group.addEventListener('pointerleave', () => { preview = 0; paint(); });
  const form = section.querySelector('form');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const original=section.closest("[data-poem]");
    const message = form.querySelector('[role=status]'), submit = form.querySelector('button');
    submit.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(form));
      const response = await fetch('/api/comment', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...values, poem_id:section.closest('[data-poem]').id, opened_at:started})
      });
      if (!response.ok) throw new Error();
      if(section.closest('[data-poem]')!==original)return;
      form.reset(); message.textContent = 'Comentario recibido.';
    } catch { if(section.closest('[data-poem]')===original)message.textContent = 'No pudimos enviar tu comentario. Inténtalo de nuevo.'; }
    finally { submit.disabled = false; }
  });
  function attach(poem) {
    if(poem?.id==='poema-mi-vida'&&!poem.closest('.reader-book')){section.remove();return}
    if (!poem || section.parentNode === poem) return;
    sequence++; preview = 0; selected = selections.get(poem.id) || 0; paint();
    average.textContent='';
    participation.ontoggle=()=>{if(participation.open) stats(poem.id)};
    const direct=section.querySelector('[data-mail]');
    direct.href='mailto:dominguezdiego2004@gmail.com?subject='+encodeURIComponent('Comentario · '+poem.querySelector('h1,h3').textContent);
    status.textContent = ''; form.reset(); form.querySelector('[role=status]').textContent = '';
    section.querySelectorAll('details').forEach(d=>d.open=false); if(poem.closest('.reader-book')&&poem.querySelector('.ending'))poem.querySelector('.ending').before(section);else (poem.querySelector('.ending-options')||poem).append(section);
  }
  document.addEventListener('poem:changed', event => attach(event.detail));
  attach(document.querySelector('[data-poem]:not([hidden])'));
})();
