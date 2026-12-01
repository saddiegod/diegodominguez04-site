# diegodominguez04.com

Sitio editorial de Diego Domínguez. El poemario se lee en `/`. El sitio incluye `/libro/`, `/blog/` y sus artículos, `/la-huida/`, `/justicia-justa/`, `/glosario/`, `/conoceme/`, `/tienda/`, páginas de compra y avisos legales.

Netlify aplica las redirecciones declaradas en `netlify.toml`. Los originales de trabajo se guardan en `.local/`.

## Arquitectura y desarrollo

Las páginas, imágenes y código del navegador viven en `src/`. El build de Node combina los partials de `src/_partials/`, genera el sitemap y publica `dist/`. Las funciones de Netlify están en `netlify/functions/`, la migración en `supabase/migrations/` y el catálogo público de poemas en `data/poemas.json`.

```sh
node scripts/build.mjs
python3 -m http.server 4173 --directory dist
npx netlify-cli dev
```

Mantén el despliegue continuo de Netlify vinculado al repositorio de GitHub y usa Node 22 o posterior. Configura en Netlify las variables de `.env.example` para el entorno de Functions. En local usa una copia ignorada `.env`. Los valores de ejemplo están vacíos. `NOTIFY_FROM` debe ser un remitente de un dominio verificado en Resend. `NOTIFY_EMAIL` es el destinatario. Usa secretos aleatorios distintos para `IP_SALT` y `SESSION_SECRET`. Consulta `NOTAS.md` para preparar Supabase y probar el servicio.
