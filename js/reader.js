(() => {
  const poems = [...document.querySelectorAll("[data-poem]")];
  const links = [...document.querySelectorAll("[data-poem-link]")];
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
  let active = 0;

  function savedPoem() {
    try {
      return indexByHash.get(localStorage.getItem(bookmark));
    } catch {
      return undefined;
    }
  }

  function showPoem(index, { navigate = false, focus = false, remember = false } = {}) {
    active = index;
    poems.forEach((poem, i) => { poem.hidden = i !== index; });
    links.forEach((link, i) => {
      if (i === index) {
        link.setAttribute("aria-current", "location");
        link.closest("details").open = true;
      } else {
        link.removeAttribute("aria-current");
      }
    });
    previous.disabled = index === 0;
    next.disabled = index === poems.length - 1;
    position.textContent = (index + 1) + " de " + poems.length;
    const anchor = "#" + poems[index].id;
    if (navigate && location.hash !== anchor) history.pushState(null, "", anchor);
    if (remember) {
      try {
        localStorage.setItem(bookmark, anchor);
      } catch {
        // Reading remains available when local storage is disabled.
      }
    }
    if (focus) {
      poems[index].querySelector("h3").focus({ preventScroll: true });
      controls.closest(".reader-book").scrollIntoView({ block: "start" });
    }
  }

  controls.hidden = search.hidden = random.hidden = false;
  const requested = indexByHash.get(location.hash);
  const saved = savedPoem();
  if (saved !== undefined) openBook.textContent = "Continuar leyendo";
  showPoem(requested ?? saved ?? 0, { focus: requested !== undefined, remember: requested !== undefined });

  const select = (index) => showPoem(index, { navigate: true, focus: true, remember: true });
  openBook.addEventListener("click", (event) => {
    event.preventDefault();
    select(active);
  });
  previous.addEventListener("click", () => select(active - 1));
  next.addEventListener("click", () => select(active + 1));
  random.addEventListener("click", () => {
    const offset = 1 + Math.floor(Math.random() * (poems.length - 1));
    select((active + offset) % poems.length);
  });

  links.forEach((link, index) => link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    select(index);
  }));

  window.addEventListener("hashchange", () => {
    const index = indexByHash.get(location.hash);
    if (index !== undefined) showPoem(index, { focus: true, remember: true });
  });

  const fold = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
  const searchable = poems.map((poem) => fold(poem.querySelector("h3").textContent + " " + poem.querySelector("time").textContent));
  query.addEventListener("input", () => {
    const words = fold(query.value).split(/\s+/).filter(Boolean);
    let count = 0;
    links.forEach((link, index) => {
      const match = words.every((word) => searchable[index].includes(word));
      link.closest("li").hidden = !match;
      if (match) count++;
    });
    months.forEach((month) => {
      month.hidden = !month.querySelector("li:not([hidden])");
      month.open = words.length > 0 ? !month.hidden : month.contains(links[active]);
    });
    results.hidden = words.length === 0;
    results.textContent = count === 1 ? "1 poema encontrado" : count + " poemas encontrados";
  });
})();
