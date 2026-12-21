(() => {
  const reader = document.querySelector("[data-exhibition-reader]");
  const poem = reader.querySelector("[data-poem]");
  const settings = reader.querySelector("[data-settings]");
  const simple = settings.querySelector("[data-simple]");
  const palette = settings.querySelector("[data-palette-control]");
  const themes = palette.querySelector("select");
  const expand = settings.querySelector("[data-expand]");
  const { attach, preferences, savePreferences } = window.readingNotes;
  const pager = poem.querySelector(".fases-pager");
  const previous = pager.querySelector("[rel=prev]");
  const next = pager.querySelector("[rel=next], [data-restart]");
  let size = Number.isInteger(preferences.size) ? preferences.size : 0;

  function setSize() {
    reader.style.setProperty("--fases-reading-size", (1.18 + size * .12) + "rem");
    settings.querySelector("[data-size='-1']").disabled = size <= -2;
    settings.querySelector("[data-size='1']").disabled = size >= 5;
  }
  function setSimple(active) {
    reader.toggleAttribute("data-simple-mode", active);
    palette.hidden = !active;
    simple.setAttribute("aria-pressed", String(active));
    simple.textContent = active ? "Ver ilustración" : "Lectura simple";
  }
  function setExpanded(active) {
    expand.setAttribute("aria-pressed", String(active));
    expand.textContent = active ? "Salir de pantalla completa" : "Pantalla completa";
  }
  function setFallback(active) {
    reader.toggleAttribute("data-expanded", active);
    document.body.classList.toggle("fases-expanded", active);
    setExpanded(active);
  }

  themes.value = ["claro", "oscuro", "sepia"].includes(preferences.palette) ? preferences.palette : "claro";
  reader.dataset.palette = themes.value;
  setSize();
  setSimple(preferences.exhibitionSimple === true);
  settings.hidden = false;

  settings.querySelectorAll("[data-size]").forEach(button => button.onclick = () => {
    size = Math.max(-2, Math.min(5, size + Number(button.dataset.size)));
    preferences.size = size;
    setSize();
    savePreferences();
  });
  simple.onclick = () => {
    preferences.exhibitionSimple = !reader.hasAttribute("data-simple-mode");
    setSimple(preferences.exhibitionSimple);
    savePreferences();
  };
  themes.onchange = () => {
    reader.dataset.palette = preferences.palette = themes.value;
    savePreferences();
  };
  expand.onclick = async () => {
    if (document.fullscreenElement === reader) {
      try { await document.exitFullscreen(); } catch { /* The browser still controls fullscreen. */ }
      return;
    }
    if (reader.hasAttribute("data-expanded")) { setFallback(false); return; }
    if (document.fullscreenEnabled && reader.requestFullscreen) {
      try { await reader.requestFullscreen(); return; } catch { /* iOS can use the viewport reader. */ }
    }
    setFallback(true);
    expand.focus({ preventScroll: true });
  };
  document.addEventListener("fullscreenchange", () => setExpanded(document.fullscreenElement === reader));

  const turnStory = direction => !reader.dispatchEvent(new CustomEvent('story-turn',{detail:direction,cancelable:true}));
  const capture = attach(poem, () => {});
  document.addEventListener("selectionchange", capture);
  const extras = document.createElement("details");
  extras.className = "fases-extras";
  const summary = document.createElement("summary");
  summary.textContent = "Cuaderno, valoraciones y comentarios";
  extras.append(summary, ...poem.querySelectorAll(".reading-notes, .reader-feedback"));
  poem.append(extras);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && reader.hasAttribute("data-expanded")) {
      setFallback(false);
      expand.focus();
      return;
    }
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.target.closest("a,button,input,select,textarea,summary,[contenteditable]") ||
        !window.getSelection()?.isCollapsed) return;
    const destination = { ArrowLeft: previous, ArrowRight: next }[event.key];
    if (event.key.startsWith("Arrow") && ["ArrowLeft","ArrowRight"].includes(event.key) && turnStory(event.key==="ArrowRight"?1:-1)) { event.preventDefault(); return; }
    if (destination) {
      event.preventDefault();
      location.assign(destination.href);
    }
  });
  let swipeStart;
  reader.addEventListener("touchstart", event => {
    swipeStart = !event.target.closest("input,textarea,button,select,a") && event.touches.length === 1 && window.visualViewport?.scale <= 1 ? event.touches[0] : undefined;
  }, { passive: true });
  reader.addEventListener("touchend", event => {
    if (!swipeStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - swipeStart.clientX;
    const dy = touch.clientY - swipeStart.clientY;
    swipeStart = undefined;
    if (Math.abs(dx) > 65 && Math.abs(dy) < 35) {
      if (turnStory(dx<0?1:-1)) return;
      const destination = dx > 0 ? previous : next;
      if (destination) location.assign(destination.href);
    }
  }, { passive: true });
})();
