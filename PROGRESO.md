# Museo Diego Domínguez · Nueva etapa

## Punto de partida

Main 6e1ffb8 (PR 36), Pages museo-diego-2004, producción f6df0fb7. GitHub Actions publica main y permite ejecutar manualmente otras ramas. Verificados enlaces D1 distintos para producción y preview. Node 24 genera dist desde src, editorial y data. Pages Functions sirve la participación.

Fase 1 en fase1-libro. El manuscrito de src/365/index.html y data/poemas.json contienen 192 folios, 28 con edición artística. El lector desviaba las ilustraciones a páginas independientes y convertía Salir en Índice al compilar. El paso de página seguía el orden de incorporación. Mantener los folios estables para enlaces y cuadernos, separando su número del orden por fecha.

Historial 8e7df58 y 5103580. Cuando te vayas (17 febrero), sin sentido (17 abril), ego (11 mayo). Corrección autorizada de «22» del 12 de mayo al 9 de julio, libre. Sin fechas ni títulos repetidos. Septiembre no tiene entradas.

Fases 2–9 sin iniciar. Esperar autorización expresa antes de avanzar, integrar o publicar en producción.

## Fase 1 · El libro

Barra persistente, índice modal desde portada y lector, búsqueda por número, título y fecha, meses, azar y navegación cronológica. Marfil, sepia y noche, cuerpo y espaciado ajustables. Cantos de papel, avance horizontal con perspectiva y movimiento reducido. La edición ilustrada se carga bajo demanda en srcdoc del mismo origen, con estilos propios y una lista acotada de scripts. Si falla recupera el texto. Se preserva ?texto. Mi vida muestra su epitafio en el libro sin activar el cierre del museo. Participación plegada tras los versos.

Se conservan identificadores, pinturas y versos. El enlace histórico #poema-22 sigue siendo el folio 022. Para el título «22» usar #poema-titulo-22. Número visible de folio estable, progreso por fecha. El índice ampliado se conserva en #poemas.

### Entrega para evaluación

- Vista previa de [Fase 1](https://828a8e01.museo-diego-2004.pages.dev/365/) y [«22»](https://828a8e01.museo-diego-2004.pages.dev/365/#poema-titulo-22). Código d767b2c, [ejecución de Pages](https://github.com/saddiegod/diegodominguez04-site/actions/runs/52873407621). Este registro posterior solo documenta la entrega.
- npm ci, npm run build, npm test (34/34), git diff --check. Comparación del manuscrito con main sin cambios de versos. Pruebas de fechas, folios y vecinos de lectura. Las rutas de sala y museo conservan su orden.
- Inspección visual de escritorio y móvil. Recorrido de 28 ediciones en Chromium. Se detectaron dos retornos a texto simple en :) y :( y se corrigieron y volvieron a probar en WebKit. En WebKit local a 375, 390, 400 y 430 px se comprobó apertura, ilustración, avance, posición al salir y retomar, salto a diciembre, búsqueda, ajustes y salida. Capturas entregadas en la conversación (390 y 1440 px).
- En Pages, respuesta 200, flujo de escritorio en Chromium y gestos táctiles simulados de ida y vuelta entre los dos primeros poemas. Cloudflare confirmó preview en fase1-libro y producción en main f6df0fb7. API de exposiciones desactivada en preview. Sin escrituras de prueba en servicios en vivo.
- Limitaciones pendientes de evaluación. Sin iPhone físico. El marcador depende del almacenamiento del navegador y del origen de la vista previa. Guarda poema y posición vertical, no cada estado interactivo de una escena. Si no carga una ilustración se ofrece el manuscrito. No se enviaron comentarios ni calificaciones reales.
- **Pendiente de aprobación del autor.** Sin integración en main. No iniciar la fase 2 sin indicación.
