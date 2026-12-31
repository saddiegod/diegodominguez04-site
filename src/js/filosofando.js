(() => {
  const reader = document.querySelector("[data-filo-reader]");
  const find = selector => reader.querySelector(selector);
  const art = find("[data-filo-art]");
  const compact = matchMedia("(max-width: 620px), (max-width: 960px) and (max-height: 500px) and (pointer: coarse)");
  const settings = find("[data-settings]");
  const modePanel = find("[data-filo-mode]");
  const toggle = find("[data-filo-full]");

  if (toggle) settings.prepend(toggle);
  const portal = find("[data-filo-portal]");
  if (portal) {
    portal.hidden = false;
    portal.onclick = () => {
      const active = art.toggleAttribute("data-portal-visible");
      portal.setAttribute("aria-pressed", String(active));
    };
  }

  const count = Number(reader.dataset.filoCount);
  if (count < 2) return;

  const fragmentSpans = [...reader.querySelectorAll("[data-filo-fragment]")];
  const stanzas = [...new Set(fragmentSpans.map(span => span.parentElement))];
  const sheets = [...reader.querySelectorAll(".reader-sheet")];
  const frames = [...reader.querySelectorAll("[data-filo-frame]")];
  const caption = find("[data-filo-caption]");
  const band = find("[data-filo-exterior]");
  const phone = find("[data-filo-phone]");
  const controls = find("[data-filo-controls]");
  const status = find("[data-filo-status]");
  const progress = find("[data-filo-progress]");
  const hint = find("[data-filo-hint]");
  const previous = find("[data-filo-prev]");
  const next = find("[data-filo-next]");
  const restart = find("[data-filo-restart]");
  const returnToRoom = find("[data-filo-return]");
  const param = frames.length ? "escena" : "fragmento";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let animation;
  let state;

  function fromURL() {
    const params = new URL(location.href).searchParams;
    const index = Number(params.get(param)) - 1;
    return {
      index: Number.isInteger(index) && index >= 0 && index < count ? index : 0,
      full: params.get("lectura") === "completa",
    };
  }

  function escapeFrame() {
    const avatar = band.querySelector(".filo-personaje");
    if (motion.matches || !avatar.animate) return;
    const picture = frames.at(-1).getBoundingClientRect();
    const final = avatar.getBoundingClientRect();
    const startX = picture.left + picture.width / 2 - final.left - final.width / 2;
    const startY = picture.bottom - final.top - final.height * .7;
    avatar.classList.add("filo-saliendo");
    animation = avatar.animate([
      { transform: `translate(${startX}px, ${startY}px) scale(.69, .8)` },
      { transform: `translate(${startX * .57}px, -7px) scale(.88)`, offset: .53 },
      { transform: "translate(0, 0) scale(.82, 1)", offset: .79 },
      { transform: "translate(0, 0) scale(1)" },
    ], { duration: 940, easing: "cubic-bezier(.28,.64,.24,1)" });
    animation.onfinish = () => avatar.classList.remove("filo-saliendo");
  }

  function render({ focus = false, animate = false } = {}) {
    const { index, full } = state;
    const simple = reader.hasAttribute("data-simple-mode");
    const escaped = Boolean(band && index === count - 1 && !simple);
    const entering = escaped && band.hidden;
    const fragmentMode = !full && !simple;
    const final = index === count - 1;
    reader.toggleAttribute("data-filo-escaped", escaped);
    for (const span of fragmentSpans) span.hidden = fragmentMode && Number(span.dataset.filoFragment) !== index;
    for (const stanza of stanzas) stanza.hidden = !stanza.querySelector("[data-filo-fragment]:not([hidden])");
    for (const sheet of sheets) sheet.hidden = !sheet.querySelector("p:not([hidden])");

    modePanel.hidden = simple;
    toggle.hidden = simple;
    controls.hidden = simple || (full && !frames.length);
    status.textContent = full
      ? (frames.length ? `Poema completo · Escena ${index + 1} de ${count}` : "Poema completo")
      : `Fragmento ${index + 1} de ${count}`;
    progress.value = index + 1;
    progress.hidden = full;
    toggle.textContent = full ? "Leer por fragmentos" : "Leer poema completo";
    hint.hidden = full && !escaped;
    const remaining = count - index - 1;
    hint.textContent = full ? "El personaje está fuera de la ilustración."
      : final ? "Fin del poema." : `El poema continúa. Queda${remaining === 1 ? "" : "n"} ${remaining} fragmento${remaining === 1 ? "" : "s"}.`;
    previous.disabled = index === 0;
    previous.textContent = full ? "Escena anterior" : "Fragmento anterior";
    next.hidden = final;
    next.textContent = frames.length && index === count - 2 ? "Sacarlo de la simulación"
      : full ? `Continuar a la escena ${index + 2}` : `Continuar al fragmento ${index + 2}`;
    restart.hidden = !final;
    if (returnToRoom) returnToRoom.hidden = !final;

    if (band) {
      if(frames[index+1])frames[index+1].loading='eager';
      frames.forEach((frame, number) => { frame.hidden = number !== index; });
      phone.hidden = index !== count - 2;
      if (phone.hidden) phone.open = false;
      caption.textContent = frames[index].dataset.filoTitle;
      band.hidden = !escaped;
      if (!escaped) {
        animation?.cancel();
        band.querySelector(".filo-personaje").classList.remove("filo-saliendo");
      }
    }

    if (focus) {
      const target = entering ? caption : status;
      target.focus({ preventScroll: true });
      const showArt = compact.matches && !simple;
      const destination = showArt ? (reader.classList.contains("composed") ? reader : art) : entering ? band : target;
      destination.scrollIntoView({ block: showArt ? "start" : "nearest", behavior: "instant" });
    }
    if (entering && animate) escapeFrame();
  }

  let request=0;
  async function setState(index, full, options) {
    const ticket=++request;
    if(frames[index]&&!frames[index].complete){
      frames[index].loading='eager';
      try{await frames[index].decode()}catch{return}
      if(ticket!==request)return;
    }
    const url = new URL(location.href);
    if (index) url.searchParams.set(param, index + 1);
    else url.searchParams.delete(param);
    if (full) url.searchParams.set("lectura", "completa");
    else url.searchParams.delete("lectura");
    if (!window.frameElement) history.pushState(null, "", url);
    state = { index, full };
    render(options);
  }

  reader.addEventListener('story-turn', event => {
    if (reader.hasAttribute('data-simple-mode') || (state.full && !frames.length)) return;
    const target = state.index + event.detail;
    if (target < 0 || target >= count) return;
    event.preventDefault();
    setState(target, state.full, { focus:true, animate:true });
  });
  previous.onclick = () => setState(state.index - 1, state.full, { focus: true });
  next.onclick = () => setState(state.index + 1, state.full, { focus: true, animate: true });
  restart.onclick = () => setState(0, state.full, { focus: true });
  toggle.onclick = () => setState(state.index, !state.full, { focus: compact.matches });
  // The illustrated reader switches simple mode independently of this story.
  new MutationObserver(() => render()).observe(reader, { attributes: true, attributeFilter: ["data-simple-mode"] });
  window.addEventListener("popstate", () => {
    request++;
    state = fromURL();
    render();
  });
  state = fromURL();
  render();
})();
