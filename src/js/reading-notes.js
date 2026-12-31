(() => {
  const key = "365-cuaderno-v1";
  const preferenceKey = "365-preferencias-v1";
  let entries = {};
  let preferences = {};
  try {
    entries = JSON.parse(localStorage.getItem(key)) || {};
    preferences = JSON.parse(localStorage.getItem(preferenceKey)) || {};
  } catch { /* The reader remains usable without storage. */ }
  const entry = id => entries[id] ??= { status: "", favorite: false, verses: [] };
  function save(storageKey, value) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
  function verseRange(column, start, length) {
    const range = new Range();
    const walker = document.createTreeWalker(column, NodeFilter.SHOW_TEXT);
    let offset = 0;
    let started = false;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const end = offset + node.length;
      if (!started && end > start) {
        range.setStart(node, start - offset);
        started = true;
      }
      if (started && end >= start + length) {
        range.setEnd(node, start + length - offset);
        return range;
      }
      offset = end;
    }
    return null;
  }

  function attach(poem, onChange) {
    const existing = poem.querySelector(".reading-notes");
    if (existing) existing.remove();
    const record = entry(poem.id);
    const columns = [...poem.querySelectorAll(".reader-column")];
    const notes = document.createElement("section");
    notes.className = "reading-notes";
    notes.setAttribute("aria-label", "Cuaderno de lectura");
    const controls = document.createElement("div");
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    const saved = document.createElement("div");
    let selection;
    function action(label, run, parent = controls) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.onclick = run;
      parent.append(button);
      return button;
    }
    function persist() {
      const stored = save(key, entries);
      status.textContent = stored ? "" : "El navegador solo conservará estas notas durante esta visita.";
      render();
      onChange();
    }
    function toggleState(value) {
      record.status = record.status === value ? "" : value;
      persist();
    }
    action("Antología", () => { record.anthology = !record.anthology; persist(); }).className="anthology";
    const favorite = action("Favorito", () => { record.favorite = !record.favorite; persist(); });
    favorite.className="favorite";
    const read = action("Leído", () => toggleState("read"));
    const pending = action("Pendiente", () => toggleState("pending"));
    action("Compartir", async () => {
      const url = new URL(poem.dataset.url || "/365/" + poem.id.slice(6) + "/", location.origin).href;
      try {
        if (navigator.share) await navigator.share({ title: poem.querySelector("h1, h3").textContent, url });
        else {
          await navigator.clipboard.writeText(url);
          status.textContent = "Enlace copiado.";
        }
      } catch (error) {
        if (error.name !== "AbortError") status.textContent = url;
      }
    });
    action("Copiar selección", async () => {
      if (!selection) { status.textContent = "Selecciona primero un fragmento del poema."; return; }
      try {
        await navigator.clipboard.writeText(selection.text);
        status.textContent = "Fragmento copiado.";
      } catch { status.textContent = "Puedes copiar el fragmento con el menú de selección del navegador."; }
    });
    action("Guardar y subrayar", () => {
      if (!selection) { status.textContent = "Selecciona primero un fragmento del poema."; return; }
      if (!record.verses.some(verse => (verse.column ?? 0) === (selection.column ?? 0) && verse.start === selection.start && verse.text === selection.text)) {
        record.verses.push(selection);
        persist();
      }
      status.textContent ||= "Fragmento guardado.";
    });
    function render() {
      controls.querySelector(".anthology").setAttribute("aria-pressed", String(!!record.anthology));
      favorite.setAttribute("aria-pressed", String(record.favorite));
      read.setAttribute("aria-pressed", String(record.status === "read"));
      pending.setAttribute("aria-pressed", String(record.status === "pending"));
      saved.replaceChildren();
      const ranges = [];
      record.verses.forEach((verse, i) => {
        const quote = document.createElement("blockquote");
        quote.textContent = verse.text;
        saved.append(quote);
        action("Quitar fragmento " + (i + 1), () => {
          record.verses.splice(i, 1);
          persist();
          controls.querySelector("button").focus();
        }, saved);
        const column = columns[verse.column ?? 0];
        const range = column && verseRange(column, verse.start, verse.text.length);
        if (range?.toString() === verse.text) ranges.push(range);
      });
      if (window.Highlight && window.CSS?.highlights) CSS.highlights.set("saved-verses", new Highlight(...ranges));
    }
    notes.append(controls, status, saved);
    poem.append(notes);
    render();
    return () => {
      const current = getSelection();
      if (!current || current.isCollapsed || !current.rangeCount) return;
      const range = current.getRangeAt(0);
      const index = columns.findIndex(column => column.contains(range.commonAncestorContainer));
      if (index < 0) { selection = undefined; return; }
      const column = columns[index];
      const before = new Range();
      before.selectNodeContents(column);
      before.setEnd(range.startContainer, range.startOffset);
      selection = { start: before.toString().length, text: range.toString() };
      if (index) selection.column = index;
    };
  }
  function quietEnding(poem,more){
    const notes=poem.querySelector(".reading-notes");
    if(!notes)return;
    const existing=poem.querySelector(".ending");
    const extra=poem.querySelectorAll(".literary-notes,.poem-resource");
    existing?.remove();
    const foot=document.createElement("footer");
    foot.className="ending";
    const options=document.createElement("details");
    options.className="ending-options";
    const summary=document.createElement("summary");
    summary.textContent="Opciones";
    foot.append(notes.querySelector(".favorite"),options);
    options.append(summary,notes,...extra);
    more.after(foot);
    if(poem.closest(".reader-book")&&poem.querySelector(".reader-feedback"))more.before(poem.querySelector(".reader-feedback"));
    else if(poem.querySelector(".reader-feedback"))options.append(poem.querySelector(".reader-feedback"));
  }

  window.readingNotes = { quietEnding, entry, attach, saveEntries:()=>save(key,entries), preferences, savePreferences: () => save(preferenceKey, preferences) };
})();
