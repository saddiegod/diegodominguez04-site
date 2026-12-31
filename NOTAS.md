# Operación del museo

## Lectura y edición

El manuscrito vive en `src/365/index.html`. IDs, títulos y fechas de `data/poemas.json` deben coincidir con sus artículos y su orden. El calendario y el índice se generan al compilar. Las cifras anteriores de 179 y 289 eran textos estáticos. La revisión encontró 188 artículos en 188 fechas distintas. El título del 14 de febrero es «Valentine». Se reserva el folio 175 para mantener los enlaces históricos. El cierre del 4 de abril difiere entre libro y exposición, como explica README.

Las URL individuales son `/365/<id sin poema->/`. Se conservan los enlaces antiguos y `/365/?texto#poema-tristeza` para la lectura continua. Abrir una página actualiza el marcador. Solo el lector marca Leído. La importación local fusiona fragmentos, favoritos y antología por ID, sin reenviar votos ni copiar identificadores anónimos o cartas.

Los recorridos de `scripts/biblioteca.mjs` siguen motivos textuales. El absurdo pasa de la contradicción a Sísifo. El otro yo reúne el diálogo con el pasado y los tres rounds. Conticinio une silencio y noche. El tiempo y el olvido conecta memoria y despedida. A Dios sigue la invocación y el cuestionamiento. Amar contrasta razón y lenguaje. Son itinerarios editoriales, no declaraciones biográficas.

## Servicios

- Las pruebas usan SQLite en memoria. Configurar DB en Pages con el esquema server/schema.sql. El entorno de pruebas debe usar una base separada.
- D1 guarda los datos nuevos. Supabase es opcional y requiere las dos credenciales, IP_SALT y la migración existente.
- Los comentarios son privados. En D1 se encuentran bajo cartas/ y en Supabase en comments si está configurado.
- Un voto por navegador y poema, actualizable. Borrar el identificador permite otro voto. Por hash de IP se admiten 30 votos en diez minutos y 20 por poema al día, cinco cartas en diez minutos y ocho solicitudes de avisos en diez minutos. Estos límites reducen abuso sin garantizar identidad.
- Las suscripciones requieren Resend con remitente verificado y D1 en producción. La confirmación caduca en 24 horas. La baja invalida los tokens y retira el correo del registro. Eliminar periódicamente las solicitudes caducadas y límites vencidos según la política de conservación. El coste depende del uso y las cuotas de Cloudflare Pages, Supabase y Resend.
- Para anunciar una exposición publicada con autorización específica del autor, desde un equipo editorial seguro con `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID`, `CLOUDFLARE_API_TOKEN` y las variables de Resend, usar `node scripts/anunciar.mjs <slug> --enviar`. Solo incluye altas confirmadas, registra las entregas aceptadas y excluye repeticiones por slug. No se ejecuta en CI ni en los despliegues.
- Mantener las credenciales y `SECTION_PASSWORD` y `SESSION_SECRET` fuera del cliente. El punto privado y su sesión no se modificaron. Los apéndices confirmados de `editorial/apendices.json` son públicos.

## Nueva exposición y reversión

1. Registrar slug, número, estilo, portada, piezas y fechas en `editorial/colecciones.json`. Mantener una sola `destacada` y los originales en `src/img/<slug>/`.
2. Reutilizar el lector de la familia correspondiente. Para una estructura narrativa nueva, incorporar su renderizador en `scripts/exposiciones.mjs` y su asociación de portada en `scripts/biblioteca.mjs`. El díptico 003 valida hashes y secuencia específicos. La obra 022 reúne dos versos y 023 no es una página independiente.
3. Ejecutar `npm ci`, `npm run build` y `npm test` con Node 22 o posterior. El build empaqueta fuentes con licencias, genera imágenes sociales y excluye la tienda. Los originales se conservan en el repositorio. Revisar el despliegue de prueba, sin enviar avisos.
4. Para revertir antes de integrar, cerrar el PR. Después de integrar, restaurar la versión anterior en Cloudflare Pages y revertir el commit de integración. Conservar los almacenes.
