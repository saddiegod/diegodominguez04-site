(() => {
  const poems = [...document.querySelectorAll("[data-poem]")];
  // The calendar is chronological. Existing folio numbers follow manuscript order.
  const byHash = new Map([...document.querySelectorAll("[data-poem-link]")].map(a=>[a.hash,a]));
  const links = poems.map(p=>byHash.get("#"+p.id));
  const folios=links.map((a,i)=>Number(a?.querySelector('.folio-no')?.textContent)||i+1);
  const readerHash = p => p.id === "poema-22" ? "#poema-titulo-22" : "#" + p.id;
  links.forEach((a,i)=>{a.hash=readerHash(poems[i])});
  const indexByHash = new Map(poems.map((poem, index) => ["#" + poem.id, index]));
  const months = [...document.querySelectorAll("[data-month]")];
  const controls = document.querySelector("[data-controls]");
  const previous = controls.querySelector("[data-previous]");
  const next = controls.querySelector("[data-next]");
  const position = controls.querySelector("[data-position]");
  const search = document.querySelector("[data-search]");
  const query = search.querySelector("input");
  const results = search.querySelector("[data-results]");
  const random = document.querySelector("[data-random]");
  const openBook = document.querySelector("[data-open-book]");
  const bookmark = "365-ultimo-poema";
  const dates = poems.map(poem => poem.querySelector("time").dateTime);
  const notes = window.readingNotes;
  const preferences = notes.preferences;
  let captureSelection;
  let active = 0;
  document.addEventListener("selectionchange", () => captureSelection?.());

  const book = controls.closest(".reader-book");
  const settings = document.querySelector(".reading-settings");
  const epigraph = document.querySelector("#epigrafe");
  let reading = false;
  const directory = document.querySelector("#poemas");
  const marker = document.querySelector("[data-mark]");
  const progress = book.querySelector("progress");
  const calendar=poems.map((_,i)=>i).sort((a,b)=>dates[a].localeCompare(dates[b]));
  const art=window.createLeaf(book,turn,()=>exitReading());
  const jump=document.createElement('button');
  jump.textContent='Índice';
  jump.className='jump';
  controls.append(jump);
  const finder=document.createElement('dialog');
  finder.className='finder';
  finder.setAttribute('aria-label','Índice del libro');
  finder.innerHTML=`<header><h2>Índice</h2><button class="shuffle">Al azar ↗</button><button class="close-index" aria-label="Cerrar índice">×</button></header>
    <input type="search" placeholder="Título, fecha o número" aria-label="Título, fecha o número">
    <div class="seasons"></div><div class="matches"></div>`;
  book.append(finder);
  const input=finder.querySelector('input');
  const matches=finder.querySelector('.matches');
  let chosen='';
  function renderMatches(){
    const term=fold(input.value);
    const date=term.match(/^(\d{1,2})[./-](\d{1,2})$/);
    const numeric=/^#?\d+$/.test(term);
    matches.replaceChildren();
    for(const i of calendar){
      const title=poems[i].querySelector('h3').textContent;
      const time=poems[i].querySelector('time').textContent;
      const match=date?dates[i]===date[2].padStart(2,'0')+'-'+date[1].padStart(2,'0'):
        numeric?Number(term.replace('#',''))===folios[i]||title===term:
        fold(title).includes(term)||fold(time).replace(' de ',' ').includes(term.replace(' de ',' ').replace(/^0/,''));
      if(!dates[i].startsWith(chosen)||!match)continue;
      const row=document.createElement('button');
      row.innerHTML='<small></small><span></span><small></small>';
      row.firstChild.textContent=String(folios[i]).padStart(3,'0');
      row.children[1].textContent=title+(poems[i].dataset.art?' ◇':'');
      row.lastChild.textContent=links[i].querySelector('.reader-day').textContent;
      if(i===active)row.setAttribute('aria-current','page');
      row.onclick=()=>{finder.close();select(i)};
      matches.append(row);
    }
    if(!matches.childElementCount)matches.textContent=chosen?'Sin poemas publicados este mes.':'Sin coincidencias.';
    matches.scrollTop=0;
    for(const b of finder.querySelectorAll('.seasons button'))b.setAttribute('aria-pressed',b.value===chosen);
  }
  for(const [i,label] of 'Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'.split(' ').entries()){
    const b=document.createElement('button');
    b.textContent=label;
    b.value=String(i+1).padStart(2,'0');
    b.onclick=()=>{input.value='';chosen=chosen===b.value?'':b.value;renderMatches()};
    finder.querySelector('.seasons').append(b);
  }
  input.oninput=()=>{chosen='';renderMatches()};
  input.onkeydown=e=>{if(e.key==='Enter'&&matches.childElementCount===1)matches.firstChild.click()};
  finder.querySelector('.close-index').onclick=()=>finder.close();
  finder.querySelector('.shuffle').onclick=()=>{finder.close();random.click()};
  document.querySelector('[data-explore]').onclick=e=>{
    e.preventDefault();
    jump.click();
  };
  jump.onclick=()=>{
    (reading?book:document.body).append(finder);
    input.value='';
    chosen=dates[active].slice(0,2);
    renderMatches();
    finder.showModal();
    matches.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  };
  let resuming;
  const offsets=new Map();
  function restoreOffset(){
    if(reading && offsets.has(active))book.scrollTop=offsets.get(active);
  }
  function showMarker(i){
    openBook.textContent = "Continuar leyendo";
    marker.textContent = "N.º " + folios[i] + "  ·  " + poems[i].querySelector("h3").textContent;
    marker.hidden = false;
  }
  book.dataset.palette = preferences.palette || "claro";
  let size = Number.isInteger(preferences.size) ? preferences.size : 0;
  // Only restore a position when the visitor explicitly resumes the book.
  const placeKey = "365-punto-de-lectura";
  function rememberPlace(){
    if(!reading || !epigraph.hidden)return;
    try{ if(localStorage.getItem(bookmark)!=="#"+poems[active].id)return; }catch{return}
    const text=poems[active].querySelector(".engraving-page,.reader-verses");
    const offset=controls.getBoundingClientRect().bottom-text.getBoundingClientRect().top;
    try {
      if(offset>0 && offset<text.offsetHeight){
        localStorage.setItem(placeKey,JSON.stringify({id:poems[active].id,fraction:offset/text.offsetHeight}));
      }else localStorage.removeItem(placeKey);
    } catch {}
  }
  window.addEventListener("pagehide",rememberPlace);
  function restoreBookmark(index){
    if(!reading || index!==active || book.scrollTop>0)return;
    let stored;
    try { stored=JSON.parse(localStorage.getItem(placeKey)); } catch { return; }
    if(stored?.id!==poems[index].id || !(stored.fraction>0 && stored.fraction<1))return;
    const text=poems[index].querySelector(".engraving-page,.reader-verses");
    book.scrollTop=text.getBoundingClientRect().top-controls.getBoundingClientRect().bottom+stored.fraction*text.offsetHeight;
  }
  function enterReading() {
    reading = true;
    document.body.classList.add("reading-mode");
    settings.hidden = false;
    book.scrollTop = 0;
    settings.closest("details")?.removeAttribute("open");
  }
  function exitReading({ preserveHash = false } = {}) {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    rememberPlace();
    offsets.set(active,book.scrollTop);
    finder.close();
    reading = false;
    document.body.classList.remove("reading-mode");
    settings.hidden = true;
    setFullScreenState(false);
    epigraph.hidden = true;
    if (!search.hidden) filter();
    if(mode==="favorites")renderIndex();
    showPoem(active);
    if (!preserveHash) {
      history.replaceState(null, "", location.pathname+location.search);
      window.scrollTo(0,0);
      openBook.focus({preventScroll:true});
    }
  }
  settings.querySelector("[data-exit]").onclick = () => exitReading();
  const fullScreen = settings.querySelector("[data-fullscreen]");
  function setFullScreenState(active) {
    fullScreen.textContent = active ? "Salir de pantalla completa" : "Pantalla completa";
    fullScreen.setAttribute("aria-pressed", String(active));
  }
  setFullScreenState(false);
  document.addEventListener("fullscreenchange", () => {
    setFullScreenState(document.fullscreenElement === book);
  });
  fullScreen.onclick = async () => {
    if (fullScreen.getAttribute("aria-pressed") === "true") {
      if (document.fullscreenElement === book) {
        try { await document.exitFullscreen(); } catch { return; }
      } else {
        exitReading();
      }
      setFullScreenState(false);
      return;
    }
    if (book.requestFullscreen && document.fullscreenEnabled) {
      try {
        await book.requestFullscreen();
        setFullScreenState(true);
        return;
      } catch { /* Continue in the viewport-sized reader. */ }
    }
    setFullScreenState(true);
    settings.closest("details")?.removeAttribute("open");
    controls.querySelector("summary")?.focus({ preventScroll: true });
  };
  settings.querySelectorAll("[data-size]").forEach(button => button.onclick = () => {
    size = Math.max(-2,Math.min(5,size + Number(button.dataset.size)));
    book.style.setProperty("--reading-size", (1.15 + size * .12) + "rem");
    preferences.size = size;
    notes.savePreferences();
  });
  book.style.setProperty("--reading-size", (1.15 + size * .12) + "rem");
  let touch;
  book.addEventListener("touchcancel",()=>{touch=null});
  book.addEventListener("touchstart", event => { touch = event.touches.length === 1 ? event.changedTouches[0] : null; },{passive:true});
  book.addEventListener("touchend", event => {
    if (window.visualViewport?.scale>1 || !epigraph.hidden || !reading || finder.open || !touch || event.changedTouches.length !== 1 || !window.getSelection()?.isCollapsed || event.target.closest("button,select,a,input,textarea,.type-panel,audio")) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    if (Math.abs(dx)>65 && Math.abs(end.clientY-touch.clientY)<40) turn(dx<0?1:-1);
  },{passive:true});

  function savedPoem() {
    try {
      return indexByHash.get(localStorage.getItem(bookmark));
    } catch {
      return undefined;
    }
  }

  function showPoem(index, { navigate = false, focus = false, remember = false } = {}) {
    if(reading && epigraph.hidden)offsets.set(active,book.scrollTop);
    resuming=undefined;
    art.clear();
    finder.close();
    poems[active].querySelectorAll("audio").forEach(player => player.pause());
    active = index;
    document.dispatchEvent(new CustomEvent("poem:changed",{detail:poems[index]}));
    epigraph.hidden = true;
    if (focus) enterReading();
    poems.forEach((poem, i) => { poem.hidden = i !== index; });
    links.forEach((link, i) => {
      if (i === index) {
        link.setAttribute("aria-current", "location");
        link.closest("details").open = true;
      } else {
        link.removeAttribute("aria-current");
      }
    });
    const page=calendar.indexOf(index);
    const following=poems[calendar[page+1]];
    previous.disabled = page === 0;
    next.disabled = !following;
    progress.value = page + 1;
    position.textContent = "N.º " + String(folios[index]).padStart(3,"0");
    position.title = "Posición cronológica " + (page+1) + " de " + poems.length;
    captureSelection = notes.attach(poems[index], updateReadingCount);
    // The same destination is reachable without a swipe at the end of a long poem.
    const more = document.createElement("button");
    more.className = "turn-leaf";
    more.textContent = following ? "Siguiente poema  →" : "Volver al índice";
    if(following){
      const title=document.createElement("em");
      title.textContent=following.querySelector("h3").textContent;
      more.append(title);
    }
    more.onclick = () => following ? turn(1) : jump.click();
    book.querySelector(".turn-leaf")?.remove();
    poems[index].querySelector(".reader-verses").after(more);
    notes.quietEnding(poems[index],more);
    const end=poems[index].querySelector(".ending");
    if(end)more.before(end);
    if(focus)art.open(poems[index],()=>{
      restoreOffset();
      if(resuming===index)restoreBookmark(index);
    });
    const anchor = readerHash(poems[index]);
    if (navigate && location.hash !== anchor) history.pushState(null, "", anchor);
    if (remember) {
      showMarker(index);
      try {
        localStorage.setItem(bookmark, "#" + poems[index].id);
      } catch {
        // Reading remains available when local storage is disabled.
      }
    }
    if (focus) {
      poems[index].querySelector("h3").focus({ preventScroll: true });
      restoreOffset();
    }
  }

  controls.hidden = search.hidden = random.hidden = false;
  function resolveHash(hash) {
    // El enlace numérico anterior sigue llevando al folio 022.
    if (hash === "#poema-22") return 21;
    if (hash === "#poema-titulo-22") return indexByHash.get("#poema-22");
    if (indexByHash.has(hash)) return indexByHash.get(hash);
    if (!/^#poema-[1-9]\d*$/.test(hash)) return undefined;
    const index = folios.indexOf(Number(hash.slice(7)));
    return poems[index] ? index : undefined;
  }
  const readingCount = document.createElement("p");
  readingCount.className = "reader-cover-edition";
  document.querySelector(".reader-cover-copy").append(readingCount);
  function updateReadingCount() {
    links.forEach((link,i)=>{
      const record = notes.entry(poems[i].id);
      const read = record.status === "read";
      link.classList.toggle("finished",read);
      link.setAttribute("aria-label", [folios[i], poems[i].querySelector("h3").textContent,
        poems[i].querySelector("time").textContent, poems[i].dataset.art && "Ilustrado",
        read && "Leído"].filter(Boolean).join(" · "));
    });
    const count = poems.filter(poem => notes.entry(poem.id).status === "read").length;
    readingCount.textContent = count ? count + " de " + poems.length + " leídos" : "";
    readingCount.hidden = !count;
  }
  function refreshToday() {
    const now = new Date();
    const date = [now.getMonth() + 1, now.getDate()].map(value => String(value).padStart(2, "0")).join("-");
    const today = document.querySelector("[data-today]");
    const value = key => Date.parse("2000-"+key);
    const distance = key => Math.min(Math.abs(value(key)-value(date)),366*86400000-Math.abs(value(key)-value(date)));
    const i = dates.reduce((best,key,j)=>distance(key)<distance(dates[best])?j:best,0);
    today.hidden = false;
    today.textContent = dates[i]===date ? "Poema de hoy" : "Fecha cercana · "+poems[i].querySelector("time").textContent;
    today.href = readerHash(poems[i]);
  }
  updateReadingCount();
  refreshToday();
  window.addEventListener("focus", refreshToday);
  const requested = resolveHash(location.hash);
  const saved = savedPoem();
  if (saved !== undefined) showMarker(saved);
  showPoem(requested ?? saved ?? 0, { focus: requested !== undefined, remember: requested !== undefined });

  const select = (index) => showPoem(index, { navigate: true, focus: true, remember: true });
  openBook.addEventListener("click", (event) => {
    event.preventDefault();
    const last = savedPoem();
    if (last !== undefined) {
      select(last);
      resuming=last;
      document.fonts.ready.then(()=>requestAnimationFrame(()=>{
        if(resuming===last&&!poems[last].classList.contains('preparing'))restoreBookmark(last);
      }));
      return;
    }
    enterReading();
    epigraph.hidden = false;
    poems[active].hidden = true;
    progress.value = 0;
    position.textContent = "Apertura";
    previous.disabled = true;
    next.disabled = false;
    epigraph.querySelector("h2").focus({preventScroll:true});
  });
  epigraph.querySelector("[data-start]").onclick = () => select(0);
  function turn(direction) {
    if(!epigraph.hidden){ if(direction>0)select(0); return; }
    const target = calendar[calendar.indexOf(active)+direction];
    if (!poems[target]) return;
    select(target);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      poems[target].animate([
        { opacity:.45, transform:"perspective(1100px) translateX("+direction*12+"%) rotateY("+direction*14+"deg)",filter:"brightness(.87)" },
        { opacity: 1, transform: "perspective(1100px) translateX(0) rotateY(0deg)" }
      ], { duration: 340, easing: "ease-out" });
    }
  }
  previous.addEventListener("click", () => turn(-1));
  next.addEventListener("click", () => turn(1));
  document.addEventListener("keydown", event => {
    if(finder.open||event.target.closest("[role=radio]"))return;
    if (event.key === "Escape" && reading) {
      const options=book.querySelector(".ending-options[open]");
      if(options){options.open=false;options.querySelector("summary").focus();return}
      exitReading();return;
    }
    if (!reading || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.target.closest("input,select,textarea,audio,[contenteditable],#index-panel")) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      turn(event.key === "ArrowRight" ? 1 : -1);
    }
  });
  random.addEventListener("click", () => {
    const offset = 1 + Math.floor(Math.random() * (poems.length - 1));
    select((active + offset) % poems.length);
  });

  if (new URLSearchParams(location.search).has("azar") && requested === undefined) {
    history.replaceState(null, "", location.pathname);
    random.click();
  }

  links.forEach((link, index) => link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    select(index);
  }));

  window.addEventListener("hashchange", () => {
    const index = resolveHash(location.hash);
    if (index !== undefined) {
      showPoem(index, { focus: true, remember: true });
    } else {
      if (reading) exitReading({ preserveHash: true });
      openIndexFromLink();
    }
  });

  const fold = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
  const searchable = poems.map((poem) => fold(poem.querySelector("h3").textContent + " " + poem.querySelector("time").textContent + " " + poem.querySelector(".reader-verses").textContent));
  const state = document.createElement("select");
  state.setAttribute("aria-label", "Estado de lectura");
  for (const [value, label] of [["", "Todos"], ["art", "Ilustrados"], ["read", "Leídos"], ["pending", "Pendientes"], ["favorite", "Favoritos"], ["unread", "Sin leer"]]) {
    state.add(new Option(label, value));
  }
  const facet = (label,options) => {
    const node = document.createElement('select');
    node.setAttribute('aria-label',label);
    node.add(new Option(label,''));
    options.forEach(([key,text])=>node.add(new Option(text,key)));
    node.onchange=filter;
    return node;
  };
  const monthFilter=facet('Todos los meses',Array.from({length:12},(_,i)=>[String(i+1).padStart(2,'0'),new Intl.DateTimeFormat('es',{month:'long'}).format(new Date(2000,i,1))]));
  const themeFilter=facet('Todos los temas',[...new Set(poems.flatMap(p=>p.dataset.themes.split('|')))].filter(Boolean).sort().map(t=>[t,t]));
  const filters = document.createElement("details");
  const summary = document.createElement("summary");
  const clear = document.createElement("button");
  clear.type = "button";
  clear.textContent = "Limpiar";
  clear.onclick = () => {
    query.value = state.value = monthFilter.value = themeFilter.value = "";
    filter();
    query.focus();
  };
  filters.append(summary,state,monthFilter,themeFilter);
  query.after(filters,clear);
  function filter() {
    const number=/^#?\d{1,3}$/.test(query.value.trim())?Number(query.value.trim().replace('#','')):null;
    const date=query.value.trim().match(/^(\d{1,2})\/(\d{1,2})$/);
    const normalized=date?date[2].padStart(2,"0")+"-"+date[1].padStart(2,"0"):query.value;
    const selected = [state,monthFilter,themeFilter].filter(s=>s.value).length;
    summary.textContent = selected ? "Filtros · " + selected : "Filtros";
    clear.hidden = !selected && !query.value;
    const words = fold(normalized).split(/\s+/).filter(Boolean);
    let count = 0;
    links.forEach((link, index) => {
      const record = notes.entry(poems[index].id);
      const matchesState = !state.value || (state.value==="art" && poems[index].dataset.art) || (state.value === "favorite" && record.favorite) ||
        (state.value === "unread" && record.status !== "read") || record.status === state.value;
      const match = matchesState && dates[index].startsWith(monthFilter.value) && (!themeFilter.value || poems[index].dataset.themes.split("|").includes(themeFilter.value)) && (number===null?words.every(word => searchable[index].includes(word)||dates[index].includes(word)):number===folios[index] || poems[index].querySelector("h3").textContent===query.value.trim());
      link.closest("li").hidden = !match;
      if (match) count++;
    });
    months.forEach((month) => {
      month.hidden = !month.querySelector("li:not([hidden])");
      month.open = words.length + state.value.length + themeFilter.value.length + monthFilter.value.length > 0 ? !month.hidden : month.contains(links[active]);
    });
    results.hidden = words.length === 0 && !state.value && !themeFilter.value && !monthFilter.value;
    results.textContent = count === 1 ? "1 poema encontrado" : count + " poemas encontrados";
  }
  query.addEventListener("input", filter);
  query.addEventListener("keydown",event=>{
    if(event.key!=='Enter')return;
    const visible=links.filter(a=>!a.closest('li').hidden);
    const ordinal=links[Number(query.value.trim())-1];
    if(visible.length===1 || visible.includes(ordinal)){
      event.preventDefault();
      (visible.length===1 ? visible[0] : ordinal).click();
    }
  });
  state.addEventListener("change", filter);
  const panel = document.querySelector("#index-panel");
  const menu = panel.querySelector(".index-modes");
  const catalog = panel.querySelector("#catalog");
  const all = panel.querySelector("[data-months]");
  // Use the existing shareable ?texto mode. Do not change stored preferences.
  const format = document.createElement("label");
  format.className = "book-format";
  const plain = document.createElement("input");
  plain.type = "checkbox";
  plain.checked = new URL(location.href).searchParams.has("texto");
  plain.onchange = () => {
    const url = new URL(location.href);
    if (plain.checked) url.searchParams.set("texto", "");
    else url.searchParams.delete("texto");
    history.replaceState(history.state, "", url);
  };
  format.append(plain,"Lectura continua sin ilustraciones");
  panel.insertBefore(format, catalog);
  let mode = "all";
  let month = Number(poems[active].querySelector("time").dateTime.slice(0, 2));
  let chosenDay = poems[active].querySelector("time").dateTime;
  const monthNames = "Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre".split(" ");
  function button(label, action) {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = label;
    el.addEventListener("click", action);
    return el;
  }
  function poemLink(i) {
    const a = document.createElement("a");
    a.href = readerHash(poems[i]);
    a.textContent = poems[i].querySelector("h3").textContent;
    a.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      select(i);
    });
    return a;
  }
  function renderIndex() {
    catalog.replaceChildren();
    search.hidden = all.hidden = mode !== "all";
    panel.querySelector(".constellations").hidden=mode!=="all";
    panel.dataset.view=mode;
    for (const b of menu.children) b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
    if (mode === "all") {
      filter();
      return;
    }
    if(mode==="mood"){
      const selection=document.querySelector("#feelings").content.cloneNode(true);
      for(const a of selection.querySelectorAll("[data-choice]")){
        const i=indexByHash.get("#"+a.dataset.choice);
        a.href=readerHash(poems[i]);
        a.addEventListener("click",event=>{
          if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
          event.preventDefault();
          select(i);
        });
      }
      catalog.append(selection);
      return;
    }
    if(mode==="favorites"){
      const saved=poems.flatMap((poem,i)=>notes.entry(poem.id).favorite?[poemLink(i)]:[]);
      catalog.append(...(saved.length?saved:["Todavía no has marcado ningún poema como favorito."]));
      return;
    }
    if (mode === "theme") {
      const groups = new Map();
      poems.forEach((p,i) => p.dataset.themes.split("|").forEach(name => {
        if (!groups.has(name)) groups.set(name, []);
        groups.get(name).push(i);
      }));
      for (const [name, indices] of groups) {
        const group = document.createElement("details");
        const heading = document.createElement("summary");
        heading.textContent = name + " · " + indices.length;
        group.append(heading, ...indices.map(poemLink));
        catalog.append(group);
      }
      return;
    }
    const picker = document.createElement("select");
    picker.setAttribute("aria-label", "Mes del calendario");
    monthNames.forEach((name,i) => picker.add(new Option(name, i+1)));
    picker.value = month;
    picker.onchange = () => { month = Number(picker.value); chosenDay = ""; renderIndex(); catalog.querySelector("select").focus(); };
    const grid = document.createElement("div");
    grid.className = "days-grid";
    for (const day of ["Lu","Ma","Mi","Ju","Vi","Sá","Do"]) {
      const label = document.createElement("small"); label.textContent = day; grid.append(label);
    }
    for (let d=1; d<=new Date(2025,month,0).getDate(); d++) {
      const key = [month,d].map(v=>String(v).padStart(2,"0")).join("-");
      const b = button(String(d), () => { const i = dates.indexOf(key); if (i < 0) return; chosenDay = key; renderIndex(); select(i); });
      b.disabled = !dates.includes(key); if(b.disabled) b.textContent="";
      b.setAttribute("aria-label", d + " de " + monthNames[month-1]);
      b.setAttribute("aria-pressed", String(key === chosenDay));
      if (d === 1) b.style.gridColumnStart = (new Date(2025,month-1,1).getDay()+6)%7+1;
      grid.append(b);
    }
    catalog.append(picker, grid);
    dates.forEach((key,i) => { if (key === chosenDay) catalog.append(poemLink(i)); });
  }
  menu.hidden = false;
  menu.querySelectorAll("button").forEach(b => b.onclick = () => {
    mode = b.dataset.mode;
    if(mode==="mood"||location.hash==="#emociones")history.replaceState(history.state,"",mode==="mood"?"#emociones":"#poemas");
    renderIndex();
  });
  function openIndexFromLink() {
    if(location.hash==="#emociones"){
      if(mode!=="mood"){mode="mood";renderIndex()}
      menu.querySelector('[data-mode="mood"]').focus({preventScroll:true});
      directory.scrollIntoView({block:"start"});
      return;
    }
    const matching = location.hash === "#constelaciones" || location.hash === "#poemas";
    if (!matching) return;
    if(location.hash==="#constelaciones"&&mode!=="all"){mode="all";renderIndex()}
    const target = location.hash === "#poemas" ? directory : document.querySelector("#constelaciones");
    const title=target===directory?document.querySelector('#reader-index-title'):target.querySelector('summary');
    if(!title.matches("summary"))title.tabIndex=-1;
    title.focus({preventScroll:true});
    target.scrollIntoView({block:"start"});
  }
  document.body.classList.add("book-ready");
  renderIndex();
  openIndexFromLink();

  const entry=new URL(location.href);
  if(!entry.hash&&entry.searchParams.has('continuar')){
    entry.searchParams.delete('continuar');
    history.replaceState(history.state,'',entry);
    if(saved!==undefined){
      const resume=()=>{if(!reading&&!location.hash)openBook.click()};
      if(document.readyState==='complete')resume();
      else window.addEventListener('load',resume,{once:true});
    }
  }

  const recordings = {
    "Más Normal de lo Normal": "https://music.apple.com/mx/album/1720511880",
    "El Tiempo Locura Todo": "https://music.apple.com/mx/album/1524341155",
    "El Futuro No Existe": "https://music.apple.com/mx/album/1458157277",
    "Háblame de Tú": "https://music.apple.com/mx/album/1331013492",
    "Háblate de Mí": "https://joseanlog.com/home"
  };
  for (const poem of poems) {
    if (poem.dataset.detail === "puertas") {
      for (const stanza of poem.querySelectorAll(".reader-column p")) {
        if (/^puerta [1-4]\b/i.test(stanza.textContent)) stanza.classList.add("door");
      }
    }
    if (poem.dataset.album) {
      const link = document.createElement("a");
      link.className = "poem-resource";
      link.href = recordings[poem.dataset.album];
      link.textContent = "Música referenciada · Jósean Log · " + poem.dataset.album;
      (poem.querySelector(".ending-options")||poem).append(link);
    }
    if (poem.dataset.authorAudio) {
      const note = document.createElement("section");
      note.className = "poem-resource";
      const title = document.createElement("h4"); title.textContent = "Nota del autor en audio";
      const audio = document.createElement("audio"); audio.controls = true; audio.preload = "none";
      audio.src = poem.dataset.authorAudio;
      note.append(title, audio);
      if (poem.dataset.transcript) {
        const transcript = document.createElement("details");
        const summary = document.createElement("summary"); summary.textContent = "Transcripción";
        transcript.append(summary, document.createTextNode(poem.dataset.transcript)); note.append(transcript);
      }
      (poem.querySelector(".ending-options")||poem).append(note);
    }
  }
})();
