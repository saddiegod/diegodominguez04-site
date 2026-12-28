(() => {
  const panel = document.querySelector(".constellations");
  const poems = [...document.querySelectorAll("[data-poem]")];
  const groups = new Map();
  for (const poem of poems) {
    for (const theme of poem.dataset.themes.split("|").filter(Boolean)) {
      if (!groups.has(theme)) groups.set(theme, []);
      groups.get(theme).push(poem);
    }
  }
  const linkTo = poem => {
    const link = document.createElement("a");
    link.href = poem.id==="poema-22" ? "#poema-titulo-22" : "#" + poem.id;
    link.textContent = poem.querySelector("h3").textContent;
    return link;
  };
  const target = panel.querySelector("[data-constellations]");
  panel.hidden = !groups.size;
  const exhibition = document.createElement("a");
  exhibition.href = "/museo/constelaciones/";
  exhibition.textContent = "Las fases de la luna en el Museo";
  panel.insertBefore(exhibition, target);
  function openFromLink() {
    if (location.hash === "#constelaciones") panel.open = true;
  }
  window.addEventListener("hashchange", openFromLink);
  openFromLink();
  panel.addEventListener("toggle", async () => {
    if (!panel.open || target.childElementCount) return;
    target.textContent = "Cargando conceptos…";
    const pending = document.createElement("span");
    pending.hidden = true;
    target.append(pending);
    try {
      const response = await fetch("/data/constelaciones.json");
      if (response.ok) {
        for (const { poema, tema } of await response.json()) {
          const match = poems.find(poem => poem.id === poema);
          if (!match) continue;
          if (!groups.has(tema)) groups.set(tema, []);
          if (!groups.get(tema).includes(match)) groups.get(tema).push(match);
        }
      }
    } catch { /* Existing themes are still available. */ }
    target.replaceChildren();
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 240 120");
    svg.setAttribute("aria-hidden", "true");
    const concepts = [...groups.entries()];
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Concepto");
    select.add(new Option("Elegir un concepto", ""));
    const results = document.createElement("ul");
    const nodes = new Map();
    function choose(theme) {
      select.value = theme;
      results.replaceChildren();
      for (const [name, node] of nodes) node.classList.toggle("selected", name === theme);
      for (const poem of groups.get(theme) || []) {
        const item = document.createElement("li");
        item.append(linkTo(poem));
        results.append(item);
      }
    }
    const coords = concepts.map((_, index) => {
      const angle = index * Math.PI * 2 / concepts.length;
      return [120 + 98 * Math.cos(angle), 60 + 45 * Math.sin(angle)];
    });
    const make = (tag, attrs) => {
      const element = document.createElementNS(svg.namespaceURI, tag);
      Object.entries(attrs).forEach(([name, value]) => element.setAttribute(name, value));
      svg.append(element);
      return element;
    };
    concepts.forEach(([, list], i) => {
      for (let j = i + 1; j < concepts.length; j++) {
        if (!concepts[j][1].some(poem => list.includes(poem))) continue;
        make("line", { x1: coords[i][0], y1: coords[i][1], x2: coords[j][0], y2: coords[j][1] });
      }
    });
    concepts.forEach(([name], i) => {
      select.add(new Option(name, name));
      const dot = make("circle", { cx: coords[i][0], cy: coords[i][1], r: 5 });
      const title = document.createElementNS(svg.namespaceURI, "title");
      title.textContent = name;
      dot.append(title);
      dot.addEventListener("click", () => choose(name));
      nodes.set(name, dot);
    });
    select.addEventListener("change", () => choose(select.value));
    target.append(svg, select, results);
  });
  let glossary;
  document.addEventListener("poem:changed", ({ detail: poem }) => {
    if (poem.querySelector(".literary-notes")) return;
    const outer = document.createElement("details");
    outer.className = "literary-notes";
    const summary = document.createElement("summary");
    summary.textContent = "Glosario y conexiones";
    outer.append(summary);
    outer.addEventListener("toggle", async () => {
      if (!outer.open || outer.childElementCount > 1) return;
      const body = document.createElement("div");
      outer.append(body);
      const related = [...new Set(poem.dataset.themes.split("|").flatMap(theme => groups.get(theme) || []))]
        .filter(other => other !== poem).slice(0, 4);
      for (const other of related) body.append(linkTo(other));
      try {
        glossary ??= fetch("/data/glosario.json").then(response => {
          if (!response.ok) throw Error("Glosario no disponible");
          return response.json();
        });
        const entries = await glossary;
        const words = new Set(poem.querySelector(".reader-column").textContent.toLowerCase().match(/[\p{L}]+/gu));
        for (const [term, id] of entries) {
          if (!words.has(term.toLowerCase())) continue;
          const link = document.createElement("a");
          link.href = "/glosario/#" + id;
          link.textContent = term;
          body.append(link);
        }
      } catch { glossary = undefined; }
      if (!body.childElementCount) body.textContent = "Sin entradas relacionadas.";
    });
    poem.append(outer);
  });
})();
