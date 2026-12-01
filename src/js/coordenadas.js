(() => {
  const cards = [...document.querySelectorAll("[data-wiki]")];
  const api = new URL("https://es.wikipedia.org/w/api.php");
  api.search = new URLSearchParams({
    action:"query", prop:"pageimages", piprop:"thumbnail|name", pilicense:"free",
    pithumbsize:"640", format:"json", formatversion:"2", origin:"*",
    redirects:"1", titles: cards.map(card => card.dataset.wiki).join("|")
  });
  fetch(api).then(response => {
    if (!response.ok) throw new Error("Fotografías no disponibles");
    return response.json();
  }).then(data => {
    const aliases = new Map([...(data.query.normalized || []), ...(data.query.redirects || [])].map(item => [item.from,item.to]));
    const pages = new Map(data.query.pages.map(page => [page.title,page]));
    for (const card of cards) {
      let title = card.dataset.wiki;
      for (let depth=0; depth<3 && aliases.has(title); depth++) title = aliases.get(title);
      const page = pages.get(title);
      if (!page?.thumbnail || !page.pageimage) continue;
      const photo = new Image();
      photo.alt = "";
      photo.loading = "lazy";
      photo.addEventListener("load", () => card.classList.add("has-photo"));
      photo.addEventListener("error", () => { photo.remove(); credit.remove(); });
      const credit = document.createElement("a");
      credit.className = "coordinate-credit";
      credit.href = "https://es.wikipedia.org/wiki/Archivo:" + encodeURIComponent(page.pageimage);
      credit.textContent = "ⓘ";
      credit.setAttribute("aria-label","Autoría y licencia de la fotografía");
      card.querySelector(".coordinate-link").prepend(photo);
      card.append(credit);
      photo.src = page.thumbnail.source;
    }
  }).catch(() => {});
})();
