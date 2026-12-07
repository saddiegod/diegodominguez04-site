# Notas de implementación

- La raíz es el lector. `/365/` redirige a la raíz. El material anterior de esa página permanece en `/archivo/`. `/libro/` conserva su ficha, cuyo contenido difiere del archivo.
- El libro contiene 188 textos publicados. El epígrafe muestra el 179/365 histórico. El lector muestra la posición real sobre el horizonte de 365. Los hashes numéricos son alias de la posición publicada y los nombres de poema siguen siendo enlaces estables.
- Las calificaciones son anónimas y se actualizan por poema y navegador. Cambiar el almacenamiento local cambia el identificador. El reporte queda fuera del sitemap y omite contacto y hashes. Muestra los 100 comentarios públicos más recientes.
- El límite de envíos es de 30 votos o 5 comentarios cada 10 minutos por hash de IP. El umbral de un segundo es una señal auxiliar y el límite se aplica en la base de datos. Se guardan comentarios antes de notificar. Si Resend falla, el comentario sigue en Supabase y la respuesta incluye `notificationSent: false`.
- Reemplaza `data/poemas.json` cuando cambie el conjunto de poemas publicados, conservando el ID de cada pieza existente.

## Configuración manual

1. Crea un proyecto Supabase y ejecuta `supabase/migrations/001_feedback.sql` con SQL Editor o Supabase CLI.
2. Verifica tu dominio en Resend y genera la llave. Configura `NOTIFY_FROM` con una dirección del dominio y `NOTIFY_EMAIL` con tu buzón.
3. En Netlify vincula GitHub al sitio, confirma la rama de producción y añade las variables de `.env.example` con alcance Functions. Usa los mismos nombres en un `.env` local ignorado para probar. La contraseña de `/punto/` se define en `SECTION_PASSWORD` y distingue mayúsculas.
4. Para moderar un comentario, cambia únicamente `is_public` en Supabase. Confirma el consentimiento antes de publicarlo con nombre.

## Pruebas

Ejecuta `node scripts/build.mjs` y sirve `dist/` con Python. Para probar las funciones con variables reales, usa `npx netlify-cli dev` y abre el puerto que anuncie.

- En `/`, califica un poema y cambia su nota. `POST /api/rate` recibe ID, estrellas, UUID local, `website: ""` y `opened_at` en milisegundos, entre un segundo y un día atrás. El voto debe cambiar sin aumentar el conteo.
- Envía un comentario con y sin nombre y contacto. `POST /api/comment` recibe ID, texto y los mismos campos antiabuso. Revisa el correo y marca un comentario público de prueba en Supabase.
- Abre `/reporte/` o consulta `GET /api/report`. Comprueba conteo, estrellas y visibilidad de comentarios tras el minuto de caché.
- En `/punto/`, prueba una contraseña incorrecta y después la correcta en un navegador nuevo. `POST /api/unlock` recibe `{"password":"…"}`. `GET /api/punto` responde 401 sin cookie. Prueba el atributo Secure en HTTPS y verifica el cierre tras 12 horas.

- Configura `NOTIFY_FROM` como remitente verificado en Resend, por ejemplo `Diego <correo@tudominio.com>`. Se usa junto con `NOTIFY_EMAIL` para enviar las notificaciones.
- Además del límite general, cada dirección de red puede emitir hasta 20 votos por poema en una ventana de 24 horas. Solo se conserva su hash con sal.

## Edición del sitio literario

- Las constelaciones parten de los temas editoriales existentes en los atributos `data-themes`. Para proponer cruces sin atribuir una intención al autor, añade entradas con estado `propuesta` en `editorial/constelaciones.json`; solo pasan al índice público cuando su estado sea `confirmada`. Usa el ID estable del poema.
- Para publicar audio autorizado, coloca el archivo en el sitio y asigna `data-author-audio` y, si existe, `data-transcript` al poema. Si falta el archivo publicado, no añadas el atributo.
- Los borradores y las pistas sin autorizar deben guardarse fuera de `src/` y `data/`. Publica una referencia aprobada como un enlace (visible o discreto) a un ID estable. La carpeta pública de datos y los enlaces ocultos no dan protección de acceso. Los materiales que deban seguir siendo privados pertenecen al servidor y requieren la sesión del punto.
- Los apuntes de lectura son locales y conservan la clave anterior para retomar el libro. Borrar los datos del navegador borra el cuaderno de ese dispositivo. Marcar como leído es una decisión del visitante.
- La correspondencia dirige al correo existente. Un formulario anónimo necesita un destino configurado antes de publicarse. Los veredictos, la fe de erratas y las pistas meta­narrativas quedan sin entradas públicas hasta que Diego apruebe material.

`editorial/apendices.json` habilita referencias opcionales para La huida, Justicia justa, Diego y Fragmentos. Usa la ruta de página como clave, con `entradas` de tipo `{estado, titulo, href}` y, si procede, `discreto: true`. Solo las entradas confirmadas con enlaces internos se insertan en el HTML. Mantén borradores y detalles privados fuera del repositorio público.
