# diegodominguez2004.com

Sitio editorial de Diego Domínguez. El poemario se lee en `/365/`. El sitio incluye `/libro/`, `/blog/` y sus artículos, `/la-huida/`, `/justicia-justa/`, `/glosario/`, `/conoceme/`, el Museo, el calendario y los avisos legales.

Cloudflare Pages aplica las redirecciones de `server/_redirects`. Los originales de trabajo se guardan en `.local/`.

## Publicación

Cada cambio en `main` ejecuta `.github/workflows/pages.yml`. GitHub Actions compila, prueba y publica el sitio y las funciones en el proyecto `museo-diego-2004` de Cloudflare Pages. Para probar una rama del repositorio antes de integrarla, seleccionarla en **Actions → Cloudflare Pages → Run workflow**. Las vistas previas usan una base independiente. El servidor estático de Python solo sirve las páginas locales.

El secreto de Actions `CLOUDFLARE_API_TOKEN` necesita permiso de edición de Pages en la cuenta. Las claves de la aplicación se configuran en Pages. Enlazar `DB` a `museo-lectura` en producción y a `museo-pruebas` en las vistas previas. Aplicar `server/schema.sql` al crear una base nueva. Usar `CONTEXT=production` únicamente en producción. El archivo `netlify.toml` detiene compilaciones automáticas del alojamiento anterior.

## Arquitectura y desarrollo

Las páginas, imágenes y código del navegador viven en `src/`. El build de Node combina los partials de `src/_partials/`, genera el sitemap y publica `dist/`. Las funciones de Pages están en `functions/api/`, los controladores en `server/functions/`, el esquema de D1 en `server/schema.sql`, la migración en `supabase/migrations/` y el catálogo público de poemas en `data/poemas.json`.

```sh
npm ci
npm run build
npm test
python3 -m http.server 4173 --directory dist
```

Usa Node 24. Configura el enlace DB a D1 y en producción las variables de `.env.example` para el entorno de Functions. En local usa una copia ignorada `.env`. Los valores de ejemplo están vacíos. `NOTIFY_FROM` debe ser un remitente de un dominio verificado en Resend. `NOTIFY_EMAIL` es el destinatario. Usa secretos aleatorios distintos para `IP_SALT` y `SESSION_SECRET`. La integración opcional de Supabase se documenta en `NOTAS.md`.

## Exposiciones y Museo

La portada del sitio muestra la exposición que tiene `destacada: true` en `editorial/colecciones.json`. El lector del libro está en `/365/` y los enlaces anteriores con `/#poema-…` se conservan.

Para añadir una exposición, registra una entrada en `editorial/colecciones.json` con su slug, ficha, portada, estilo y piezas en orden. Usa los identificadores y fechas de `data/poemas.json`. El build toma los versos y el título directamente del manuscrito en `src/365/index.html` y comprueba las fechas antes de publicar. En la sala lunar, cada pieza necesita miniatura, cielo, objeto y grabado separados, además de un número de figura único. Guarda los SVG de nuevas exposiciones en `src/img/<slug>/` y agrega su paleta en `src/css/exposicion.css`.

Al destacar otra exposición, marca la anterior como `destacada: false`. Sus rutas y sus grabados siguen disponibles. Registra asociaciones a símbolos únicamente cuando estén verificadas en los versos o en las ilustraciones aprobadas. Si añades un mapa de constelación, incluye una coordenada porcentual por pieza, en el mismo orden de lectura.

Ejecuta `node scripts/build.mjs` antes de solicitar el despliegue de prueba. Mientras la rama siga sin integrar, Cloudflare Pages puede generar una vista previa sin cambiar producción.

Filosofando es la Exposición 002 y se presenta en Colecciones y Museo. Su índice muestra el cuarto original y las cuatro láminas aprobadas, que enlazan a sus poemas. Para incorporar otra colección sin promocionarla en Inicio, conserva `destacada: false` y no cambies el valor de la colección ya destacada.

En Filosofando, `fragmentos` indica el índice, desde cero, de las líneas donde empiezan los fragmentos posteriores al primero. Los versos, saltos y estrofas siguen procediendo de `src/365/index.html`. Los SVG de las escenas y de las láminas son archivos separados. El personaje de la última escena vive en un elemento hermano de la ilustración. La lectura completa también funciona sin JavaScript.

Antes de integrar un cambio, revisa su Deploy Preview de Cloudflare Pages. Para retirar esta versión mientras siga en revisión, cierra su pull request. Si se ha integrado y el despliegue necesita revertirse, restaura el despliegue anterior en Cloudflare Pages y revierte el commit de integración en la rama de producción para que el repositorio y lo publicado vuelvan a coincidir.

### Museo y Exposición 003

La ruta /atlas/ pasa a /museo/ con redirección permanente. Grabados 001 a 009, constelaciones, símbolos y anclas de sala conservan sus sufijos. Las páginas de /obra/colecciones/sonrisa-y-tristeza/ usan anclas de tres dígitos por cuadro. El número 023 se comparte con 022 y carece de página propia. El catálogo conserva los SHA-256 de los 28 SVG aprobados y los saltos del lector.

Variante editorial pendiente de decisión del autor. El 4 de abril, los versos 12–15 del libro comienzan con «Nervio en tu voz me hace pensar,» y los de la exposición con «Imposibles amores amando,». Se conservan por separado. El build coteja todos los demás versos y solo admite la variante conocida del manuscrito.
