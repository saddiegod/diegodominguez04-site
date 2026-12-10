if (/^#(?:poemas|constelaciones|poema-[a-z0-9-]+)$/.test(location.hash)) {
  location.replace("/365/" + location.search + location.hash);
}
