(() => {
  const started = Date.now();
  let anonymous;
  try {
    anonymous = localStorage.getItem('365-votante') || crypto.randomUUID();
    localStorage.setItem('365-votante', anonymous);
  } catch { anonymous = crypto.randomUUID(); }

  const selections = new Map();
  const section = document.createElement('section');
  section.className = 'reader-feedback';
  section.innerHTML = `<div class="rating-block"><p id="rating-label">Calificar poema</p><div class="rating-options" role="radiogroup" aria-labelledby="rating-label"></div><p role="status" aria-live="polite"></p></div>
<details><summary>Dejar un comentario</summary><form><label>Comentario<textarea required name="body" maxlength="1000"></textarea></label><label>Nombre opcional<input name="name" maxlength="100"></label><label>Contacto opcional<input name="contact" maxlength="200"></label><div hidden><label>Sitio<input name="website" tabindex="-1" autocomplete="off"></label></div><button>Enviar comentario</button><p role="status"></p></form></details>
<a href="/reporte/">Ver reporte de lectura</a>`;
  const group = section.querySelector('.rating-options');
  const status = section.querySelector('.rating-block [role=status]');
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
    const id = poem.id, previous = selected, attempt = ++sequence;
    selected = value; selections.set(id, value); status.textContent = ''; paint();
    try {
      const response = await fetch('/api/rate', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({poem_id:id, stars:value, anon_id:anonymous, website:'', opened_at:started})
      });
      if (!response.ok) throw new Error();
      if (attempt === sequence && section.closest('[data-poem]')?.id === id) status.textContent = 'Gracias';
    } catch {
      if (attempt === sequence && section.closest('[data-poem]')?.id === id) {
        selected = previous; selections.set(id, previous); paint();
        status.textContent = 'No pudimos guardar tu calificación. Inténtalo de nuevo.';
      }
    }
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
    const message = form.querySelector('[role=status]'), submit = form.querySelector('button');
    submit.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(form));
      const response = await fetch('/api/comment', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...values, poem_id:section.closest('[data-poem]').id, opened_at:started})
      });
      if (!response.ok) throw new Error();
      form.reset(); message.textContent = 'Comentario recibido.';
    } catch { message.textContent = 'No pudimos enviar tu comentario. Inténtalo de nuevo.'; }
    finally { submit.disabled = false; }
  });
  function attach(poem) {
    if (!poem || section.parentNode === poem) return;
    sequence++; preview = 0; selected = selections.get(poem.id) || 0; paint();
    status.textContent = ''; form.reset(); form.querySelector('[role=status]').textContent = '';
    section.querySelector('details').open = false; poem.append(section);
  }
  document.addEventListener('poem:changed', event => attach(event.detail));
  attach(document.querySelector('[data-poem]:not([hidden])'));
})();
