# diegodominguez04.com

Sitio editorial de Diego Domínguez. El poemario se lee en `/365/`. El sitio incluye `/libro/`, `/blog/` y sus artículos, `/la-huida/`, `/justicia-justa/`, `/glosario/`, `/conoceme/`, `/tienda/`, páginas de compra y avisos legales.

Netlify aplica las redirecciones declaradas en `netlify.toml`. Los originales de trabajo se guardan en `.local/`.

## Arquitectura y desarrollo

Las páginas, imágenes y código del navegador viven en `src/`. El build de Node combina los partials de `src/_partials/`, genera el sitemap y publica `dist/`. Las funciones de Netlify están en `netlify/functions/`, la migración en `supabase/migrations/` y el catálogo público de poemas en `data/poemas.json`.

```sh
node scripts/build.mjs
python3 -m http.server 4173 --directory dist
npx netlify-cli dev
```

Mantén el despliegue continuo de Netlify vinculado al repositorio de GitHub y usa Node 22 o posterior. Configura en Netlify las variables de `.env.example` para el entorno de Functions. En local usa una copia ignorada `.env`. Los valores de ejemplo están vacíos. `NOTIFY_FROM` debe ser un remitente de un dominio verificado en Resend. `NOTIFY_EMAIL` es el destinatario. Usa secretos aleatorios distintos para `IP_SALT` y `SESSION_SECRET`. Consulta `NOTAS.md` para preparar Supabase y probar el servicio.

## Exposiciones y Atlas

La portada del sitio muestra la exposición que tiene `destacada: true` en `editorial/colecciones.json`. El lector del libro está en `/365/` y los enlaces anteriores con `/#poema-…` se conservan.

Para añadir una exposición, registra una entrada en `editorial/colecciones.json` con su slug, ficha, portada, estilo y piezas en orden. Usa los identificadores y fechas de `data/poemas.json`. El build toma los versos y el título directamente del manuscrito en `src/365/index.html` y comprueba las fechas antes de publicar. Cada pieza necesita miniatura, cielo, objeto y grabado separados, además de un número de figura único. Guarda los SVG de nuevas exposiciones en `src/img/<slug>/` y agrega su paleta en `src/css/exposicion.css`.

Al destacar otra exposición, marca la anterior como `destacada: false`. Sus rutas y sus grabados siguen disponibles. Registra asociaciones a símbolos únicamente cuando estén verificadas en los versos o en las ilustraciones aprobadas. Si añades un mapa de constelación, incluye una coordenada porcentual por pieza, en el mismo orden de lectura.

Ejecuta `node scripts/build.mjs` antes de solicitar el despliegue de prueba. Mientras la rama siga sin integrar, Netlify puede generar una vista previa sin cambiar producción.
