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

## Fase 2 · Motor gráfico y arquitectura virtual

El autor aprobó la Fase 1 y autorizó continuar. Rama fase2-arquitectura creada desde 9a1a6f9 de fase1-libro. Main permanecía en 6e1ffb8. Se conserva el libro aprobado en esta vista previa.

El motor anterior compone las galerías sobre planos WebGL con texturas pintadas en 2D. Se mantiene para las cinco salas existentes. El nuevo motor de entrada usa Three.js y esbuild, cargado bajo demanda solo en /museo/sala/ sin fragmento. El paso a #sala cierra el documento 3D antes de abrir la galería para evitar mantener dos motores en memoria. Los enlaces antiguos a cuadros, plano e índices se conservan.

La referencia es ultima-luz.webp de Mi vida. Reinterpretación diurna de la cúpula, arquería triple, escalinata, rocas y pinos. Pórtico clásico de piedra, hojas de madera, latón y verde, rotonda con óculo, ventanas, bancos y taracea de mármol. Dimensiones en metros. Sombras precalculadas en la primera vista, geometrías fijas agrupadas por material, resolución limitada y renderizado al interactuar. Exterior y entrada guiada con botón, arrastre, flechas y movimiento reducido. Créditos de recursos CC0 y licencia de Three.js en src/img/atrio. La cubierta editorial procede del modelo nuevo. Los pinos se renderizaron en Blender a partir de un modelo CC0 para reducir la geometría móvil.

Sin WebGL 2, ante pérdida del contexto o mediante ?editorial se ofrece una visita con composiciones, fragmentos y enlaces del catálogo. No se han cambiado versos, pinturas originales ni servidores de datos.

Pruebas locales con npm ci, npm run build, npm test (36/36), git diff --check. Nuevas pruebas de geometría del recorrido, índices y recursos. Chromium de escritorio y WebKit móvil emulado a 390 px para el paso al vestíbulo y la sala. Edición editorial en WebKit a 375, 390, 400 y 430 px. Los diez accesos editoriales se verificaron en Chromium sin WebGL. Se corrigieron árboles que ocultaban el friso y cornisas que obstruían el óculo.

Límites de la fase. La entrada sigue un eje guiado y permite girar la mirada. Las galerías conservan su arquitectura previa hasta la fase 3. La libre exploración corresponde a la fase 4. Sin mediciones de rendimiento en iPhone físico. No comenzar otra fase sin aprobación.

### Fase 2 · Entrega para evaluación

[Entrada en Pages](https://cfc37ebe.museo-diego-2004.pages.dev/museo/sala/) · [Edición editorial](https://cfc37ebe.museo-diego-2004.pages.dev/museo/sala/?editorial) · [Ejecución de Actions](https://github.com/saddiegod/diegodominguez04-site/actions/runs/52875454713). Código 3c9712a, registro posterior exclusivamente documental. Respuesta HTTP 200 y motor idéntico al compilado local. Entrada y paso a #sala comprobados en Chromium sobre la vista publicada. Capturas de escritorio y móvil entregadas en la conversación. Cloudflare confirmó entorno preview, D1 separada y producción f6df0fb7 en main. Sin cambios en los datos de visitantes.

**Pendiente de evaluación del autor.** Fase 3 sin iniciar. La aprobación de la Fase 1 no incluye publicar en el dominio oficial.

### Fase 2 · Segunda versión, paseo libre

El autor aprobó el aspecto del edificio y pidió caminar a su ritmo, con animación de puertas. Autorizó expresamente continuar después con la Fase 3 sin una nueva consulta. Rama fase2-paseo desde 6cc4b32. Reemplazado el trayecto automático por movimiento local relativo a la cámara, palanca táctil independiente del giro, teclado, paso rápido, ligera oscilación opcional y centrado. Límites físicos en escalinata, columnas, bancas y paredes. Puertas de dos hojas con tiempo de apertura propio y separación entre umbral de apertura y cierre.

Compilación y 36 pruebas correctas. Verificado en WebKit emulado a 390 px el avance desde el exterior hasta la rotonda y la continuidad a la sala anterior. Prueba de ida y vuelta con puerta cerrada y colisiones en Node. La conexión directa con las salas nuevas corresponde a la siguiente rama. No se ha autorizado producción.

[Vista de paseo libre](https://8d67b094.museo-diego-2004.pages.dev/museo/sala/) · código 937fa3e · [Actions](https://github.com/saddiegod/diegodominguez04-site/actions/runs/52877106831). Despliegue preview verificado. Movimiento y giro comprobados en WebKit. Se continúa con la Fase 3 según instrucción del autor.

## Fase 3 · Las salas

El autor autorizó continuar tras el paseo libre. Rama fase3-salas desde 79cc78f. La versión anterior cambiaba de documento al entrar en la colección. La nueva secuencia atraviesa el muro de la rotonda con puertas correderas de dos hojas. En el mismo espacio se puede girar, detenerse, caminar de vuelta y tomar un acceso directo con Salas. Los accesos antiguos a cuadros, planos e índices mantienen la vista de lectura original.

### Decisiones de montaje

- Colección permanente con lucernarios, piedra, bancos y zócalos verdes. Hogar permanece aquí.
- Las fases de la luna bajo una bóveda celeste con arcos, esferas y órbitas.
- Filosofando con escaleras suspendidas, iluminación diagonal y perspectivas cruzadas.
- :) y :( ocupa una galería de madera que cambia de tonos cálidos a fríos. Se conservan las 28 escenas ordenadas.
- Dios ha muerto en una nave abovedada con vitrales, lámparas y tres actos, en su orden original.
- Mi vida queda físicamente al final, en un espacio propio. Se conserva la pintura. La despedida interactiva de la fase 6 queda pendiente.

El catálogo de scripts/sala.mjs alimenta ambas versiones. atrio/plano.mjs distribuye los 57 montajes y define los límites de paso. Las salas y sus recursos se preparan según la proximidad. Los lienzos distantes usan texturas ligeras y al acercarse aumenta la resolución. Se puede tocar la obra, abrir el texto original y volver exactamente al lugar desde el que se abrió. No se editaron pinturas, versos ni bases de datos.

Controles de escritorio con WASD o flechas, Mayús para acelerar y arrastre para mirar. En pantalla táctil se usa el círculo izquierdo y se arrastra sobre el resto de la escena. La flecha vertical vuelve a orientar la mirada. Las puertas se abren por proximidad. El acceso Salas permite elegir destino. La visita editorial sigue disponible sin WebGL 2.

### Fase 3 · Entrega para evaluación

[Recorrido desde la entrada](https://d34382e5.museo-diego-2004.pages.dev/museo/sala/) · [Acceso a la sala lunar](https://d34382e5.museo-diego-2004.pages.dev/museo/sala/?sala=las-fases-de-la-luna) · [Compilación y despliegue](https://github.com/saddiegod/diegodominguez04-site/actions/runs/52887013198). Código 7f0d6ce en fase3-salas. Este registro posterior solo documenta la entrega.

- npm run build, npm test (39 de 39) y git diff --check correctos. Se probó el paso en ambos sentidos por el pórtico y las seis puertas, la presencia y el orden de las 57 piezas y los recursos de las obras distantes.
- Inspección en WebKit a 1280 × 820 y 390 × 844 de las salas, el exterior y la lectura. Comprobación adicional del acceso directo a la sala lunar y del menú táctil a 375, 390, 400 y 430 px. En Chromium sin WebGL se verificaron los accesos editoriales. Se corrigieron la altura libre de los arcos, el contraste de las ilustraciones lunares y la carga de cuadros al fondo de las galerías.
- Pages respondió con HTTP 200. Se verificaron el motor publicado contra el archivo compilado y los 57 identificadores de lectura en los cinco documentos de sala. Cloudflare confirmó el entorno de vista previa y la separación de D1. La API de participación está inactiva en esta vista. Producción sigue en f6df0fb7 y main en 6e1ffb8.
- En la vista publicada se hizo una caminata continua con teclado en WebKit desde el exterior, cruzando la rotonda y las cinco salas hasta Mi vida, y se retrocedió hasta Dios ha muerto. La visita transcurrió sin recargar la página.

La prueba móvil fue emulada. Queda por medir la fluidez en un iPhone físico. Los enlaces históricos a obras siguen abriendo su lector anterior. La despedida interactiva de Mi vida se reserva para la fase 6.

**Pendiente de evaluación del autor.** Fase 4 sin iniciar. Sin integración en main ni publicación en el dominio oficial.

## Fase 3 · Revisión de la visita y publicación autorizada

El autor aprobó la Fase 3, pidió una revisión sobre esa base y posteriormente autorizó publicar el resultado en el sitio oficial para probarlo en su iPhone. Rama fase3-jardines desde 701036c. Esta integración incorpora también el libro y el pórtico aprobados. Antes de integrar, main estaba en 6e1ffb8 y el despliegue de producción era f6df0fb7-a727-45f0-825a-ecf193b09b5a. Se conservan el dominio, las funciones y las bases existentes. No se requieren migraciones.

- Inicio da protagonismo al edificio. La fachada, Entrar al museo y los accesos Museo de ambos menús abren /museo/sala/. El índice y el visor de la obra anterior siguen accesibles.
- Los 57 huecos de los marcos toman las dimensiones de la obra original. La moldura en inglete y la luz se construyen a medida. Las texturas de lejos y de cerca cubren el mismo plano. El circuito de la terraza comparte medidas y obstáculos con el control del paseo. Incorpora senderos, barandillas, bancas, parterres, un pabellón, un mirador y una fuente que refleja el panorama mediante un sombreador. Se conserva Three.js y se añade césped CC0 de Poly Haven. El movimiento decorativo respeta la preferencia de reducir animaciones.
- Once fragmentos aparecen al acercarse y mirar los objetos. Los extrae la compilación del propio manuscrito y conservan el enlace al folio. Los detalles de la rotonda y de las galerías se basan también en las obras. Se mantienen el misterio del punto, la dedicatoria a Dora María y el orden de los tres actos. Mi vida sigue al final.
- Umbral es una pieza instrumental original generada con Sound para el recorrido. La copia de distribución local dura 118,7 segundos. El reproductor comparte la preferencia de silencio, atenúa la música durante la lectura y la pausa al ocultar la pestaña. Si el navegador bloquea el inicio automático se activa con el primer gesto permitido. No se sustituyeron las demás grabaciones.

### Entrega de la revisión

[Vista previa verificada](https://da117aba.museo-diego-2004.pages.dev/) · [Acceso directo al paseo](https://da117aba.museo-diego-2004.pages.dev/museo/sala/) · [Pruebas en Pages](https://github.com/saddiegod/diegodominguez04-site/actions/runs/52889962553). Código 021fcd0. Este registro posterior solo modifica documentación.

- Compilación y 46 pruebas superadas localmente y en GitHub. Inspección de Inicio y recorrido en escritorio y WebKit móvil emulado. Verificación del menú y de la sala lunar a 375, 390, 400 y 430 px. En Chromium sin WebGL se comprobaron los diez accesos de la visita editorial.
- Se caminó desde el exterior hasta Mi vida de forma continua y se retrocedió a Dios ha muerto. En la vista previa se comprobaron el paso desde Inicio al 3D, la música al interactuar, el silencio y la reanudación, el fragmento del pabellón, la lectura de Antesala de mi muerte y el acceso al epílogo. Las copias desplegadas de la fachada, el motor y la grabación coincidieron con los archivos locales.
- **Aprobación y publicación oficial autorizadas.** La [integración 37](https://github.com/saddiegod/diegodominguez04-site/pull/37) lleva esta versión a [Inicio](https://diegodominguez2004.com/) y al [recorrido](https://diegodominguez2004.com/museo/sala/). El historial de [Cloudflare Pages en main](https://github.com/saddiegod/diegodominguez04-site/actions/workflows/pages.yml?query=branch%3Amain) identifica el despliegue de producción. Sin pruebas en un iPhone físico ni escrituras de prueba en datos reales. La Fase 4 sigue pendiente de autorización.

## Fase 4 · Cubierta

El autor considera cubierta la exploración y pidió omitir esta fase como entrega independiente.

## Fase 5 · Mirada crítica editorial

Rama fase5-mirada desde main 36e57db. Las placas anteriores daban voz a las pinturas. En el recorrido continuo faltaba acceso a sus textos. Se revisaron los versos y las imágenes de cada montaje y se reescribieron las 58 cédulas de editorial/cedulas.json. Hay 57 lecturas de piezas y escenas, además de una lectura conjunta del tríptico Dios ha muerto. No se atribuyen a críticos reales ni a Diego.

La lectura crítica se abre por elección del visitante. El poema se puede leer por separado. El visor recupera el estado cerrado al cambiar de cuadro. Se conserva la alternativa sin WebGL con cédulas desplegables y se identifica la voz editorial también en la galería anterior. Sin cambios en pinturas, manuscrito, orden, datos de visitantes o música. No se inicia la fase 6.

### Entrega para evaluación

[Vista previa de las cédulas](https://5717cec3.museo-diego-2004.pages.dev/museo/sala/?sala=permanente) · código 10b1870 · [Actions](https://github.com/saddiegod/diegodominguez04-site/actions/runs/52892860087). Compilación correcta y 47 pruebas superadas. Se verificó que cada pieza reciba su propia lectura y que el tríptico tenga una cédula adicional. Inspección visual de escritorio y móvil en WebKit. En Pages se comprobaron la apertura y cierre, el acceso al poema, la cédula de conjunto y la vista editorial a 375, 390, 400 y 430 px. Sin iPhone físico. Se entregó un cuaderno de revisión con las 58 lecturas. Producción sin cambios en f79fb380. Pendiente de aprobación del autor.

El autor aprobó la fase 5 y pidió continuar con la despedida.

## Fase 6 · Mi vida

Rama fase6-mi-vida desde 8cf3862. Antes, el acceso directo al cuadro permitía adelantar la despedida y el exterior era una imagen aislada. Se conserva la lectura libre de Mi vida y se reserva el espacio final para quien haya recorrido las cinco salas o completado el itinerario editorial. Se recuerda el paso por cada sala en el navegador, sin cuentas, puntuaciones ni escrituras en el servidor. Sin almacenamiento local el paseo 3D sigue funcionando durante la sesión abierta.

El pasillo reúne pinturas de las cinco salas y la pintura original de Mi vida. La música se atenúa con la distancia hasta dejar el epitafio en silencio. La banca permite bajar la mirada y detenerse. Al terminar la lectura se puede abrir el muro y caminar hacia el jardín de entrada al atardecer. Allí se conserva la vista pintada de la última luz. El movimiento reducido evita las animaciones de cámara. Se mantuvo el paso central libre al desplazar la banca después de probar el recorrido móvil.

El título del 14 de febrero es Valentine. Se retiró el poema indicado del manuscrito y los índices. El libro conserva 191 poemas y el folio 175 queda sin asignar para mantener las referencias posteriores. Las anotaciones locales asociadas a identificadores retirados no se borran del dispositivo del lector.

### Entrega para evaluación

[Vista previa de Mi vida](https://f3994aa7.museo-diego-2004.pages.dev/museo/sala/) · código be62792 · [Actions](https://github.com/saddiegod/diegodominguez04-site/actions/runs/52926761159). Compilación y 51 pruebas superadas en local y GitHub. En WebKit se recorrieron las cinco salas de forma continua, se probó la salida desde la banca y se verificaron las 28 posiciones del itinerario editorial. Inspección de escritorio y móvil emulado. En Pages se probaron Valentine, Días y Mi vida a 375, 390, 400 y 430 px, además del enlace directo a la última luz sin recorrido. El motor y los HTML de la sala y el libro coincidieron con la compilación local. Sin iPhone físico. El progreso es local a cada navegador y dirección de la vista previa. Exposiciones de visitantes desactivadas en la vista previa. Producción intacta en f79fb380. Pendiente de evaluación del autor.

El autor aprobó La última luz. Pidió omitir la fase 7 y autorizó las fases 8 y 9 y su publicación oficial.

## Fase 8 · Música, ambientación y memoria

Rama fase8-ambientes desde 3540b1e. Se conserva Umbral para la entrada y la despedida. El paseo reutiliza las grabaciones locales acreditadas en /musica/ para la colección permanente, la sala lunar, Filosofando, las dos mitades de las escenas y el tríptico. El mismo reproductor baja el volumen antes del cambio y recupera la posición por pieza durante la sesión. El lector atenúa el sonido y el epitafio conserva su silencio. El navegador puede exigir un primer gesto para iniciar el audio.

La placa de Hogar y su visor muestran la dedicatoria existente a Dora María. Se conservaron la pintura, el homenaje, los accesos ocultos y sus pistas. Compilación y 53 pruebas correctas en local. Inspección en WebKit móvil de la entrada y las salas.

[Vista previa de la fase 8](https://82264ea8.museo-diego-2004.pages.dev/museo/sala/) · [Actions](https://github.com/saddiegod/diegodominguez04-site/actions/runs/52927977517) · 60faf02. Se comprobó el cambio de las siete grabaciones al recorrer las salas en WebKit, el silencio al llegar al epitafio y la salida exterior. La vista previa no admite siempre la descarga parcial de audio, lo que motivó la corrección de la fase 9.

## Fase 9 · Auditoría integral

Rama fase9-auditoria. Se revisaron las rutas internas, los versos, los folios, la navegación ilustrada, las imágenes y sus proporciones, los controles, los límites del paseo, el sonido, el recuerdo de lectura y las funciones de participación. Se probó el informe con una base temporal y se mantuvieron aislados los datos de visitantes.

- El lector y el cuaderno reconocen el antiguo identificador de febrero. Se conservan los registros anteriores y se da prioridad a los nuevos. El informe de D1 agrupa las valoraciones del mismo lector sin escribir en la base. Los enlaces del informe apuntan al libro y distinguen el título 22 del número de folio.
- La reanudación musical solo busca una posición si el servidor anuncia soporte para solicitudes parciales. WebKit llegó a pedir un intervalo incluso dentro de un tramo que indicaba como cargado. Si no está disponible, comienza la pista desde el principio. Hay reintento tras fallo de reproducción. Se comprobó en WebKit con un servidor que devuelve el archivo completo. Los avisos de envío tardíos ya no pasan a otro poema.
- Las pinturas pueden usar su miniatura al fallar la carga grande. Si se pierde el contexto gráfico, se cierran los diálogos y se vuelve a la visita editorial. Chromium sin WebGL abrió los diez destinos alternativos.
- WebKit móvil emulado a 375, 390, 400 y 430 px. Inicio, lector, búsqueda por fecha, avance, retroceso, Hogar, homenaje y cédula editorial sin desbordamiento horizontal. Se comprobó la recuperación de un marcador antiguo. Sin iPhone físico ni medición de rendimiento en hardware iOS.

La [primera vista de auditoría](https://9d9b0b0c.museo-diego-2004.pages.dev/museo/sala/) permitió simular la pérdida del contexto 3D y errores de envío en WebKit. Se conservó el texto tras el fallo y se revirtió el voto fallido. Se corrigió la detección de solicitudes parciales antes de publicar.

### Entrega autorizada

La [vista previa final](https://4de960f2.museo-diego-2004.pages.dev/museo/sala/) corresponde al código 09be48f. [Compilación y 55 pruebas](https://github.com/saddiegod/diegodominguez04-site/actions/runs/52928626265) correctas en local y GitHub. La sala, el motor, el libro, el folio 045 y los scripts de audio y compatibilidad coincidieron con los archivos locales. La API de exposiciones permaneció inactiva en la vista previa. En WebKit se verificaron las transiciones de audio, pausa y reanudación sin errores de solicitudes parciales y el acceso directo al libro en los cuatro anchos. Se entregan 44 capturas de las fases 8 y 9. La [integración 38](https://github.com/saddiegod/diegodominguez04-site/pull/38) reúne las fases 5, 6, 8 y 9 para [el dominio oficial](https://diegodominguez2004.com/). El [historial de producción](https://github.com/saddiegod/diegodominguez04-site/actions/workflows/pages.yml?query=branch%3Amain) registra el despliegue.

## Museo de exploración · cuatro salas y 23 secretos

Rama `museo-exploracion` desde cab7e76. El autor pidió probar las etapas y publicar la versión final en su dominio. Se mantienen los textos del libro, los cuadros, la fachada, los jardines y el recorrido de La última luz.

- Se reprodujo el hueco detrás de la puerta de La rotonda al mirar atrás desde la Colección permanente. El muro pertenecía al grupo que se ocultaba a siete metros de la puerta. Ahora pertenece al umbral compartido y ambos espacios siguen visibles hasta terminar el cierre. Una prueba comprueba el muro y el paso abierto con rayos.
- Se aumentó la marcha a 4,4 m/s. Shift permite correr a 7,6 m/s y Espacio permite saltar. En pantalla táctil, se corre al rebasar el borde del control y se salta con un botón. Las colisiones se calculan por pasos de hasta 7,5 cm incluso al saltar.
- Dos arcos en la Colección permanente llevan a La ventana de Hogar y El Tenampa. Dos arcos en Filosofando llevan a La pista del circo y La casa del vapor. Cada espacio tiene su propia luz, escenografía y objetos interactivos. El directorio permite regresar a las entradas.
- El álbum ✦ guarda 23 lecturas distintas en el navegador. Hay dos saltos, una pista entre el póker y las monedas y un piano de ocho teclas. Los versos se toman de la fuente del libro. Al completar el álbum se puede visitar el jardín en La hora azul.
- Se animaron los chorros de agua, los reflejos, el follaje, las aves y el polvo. El volumen y el silencio se aplican también a los efectos. Se ajustan la resolución durante el movimiento y el tamaño de las texturas según el equipo. Las salas laterales cargan por proximidad.
- Compilación y 63 pruebas locales correctas. Se revisaron las capturas en WebKit de escritorio y con pantalla táctil emulada. Se comprobaron los 23 hallazgos con sus enlaces, el guardado y la recompensa. Los objetivos de 60 y 30 fps requieren medición en equipos físicos con aceleración gráfica. La emulación en la nube permite verificar controles y composición, pero no certificar esas cifras.

En la [primera vista previa](https://24d8026a.museo-diego-2004.pages.dev/museo/sala/) se recorrieron desde la fachada las cinco galerías, el epitafio y La última luz con WebKit móvil emulado. Se comprobó el silencio y la reanudación del paseo. Se visitaron los cuatro arcos desde el directorio y se abrieron las fichas del póker y la pista del circo en ambos tamaños. La vista previa devolvió la consulta de exposiciones deshabilitada.

La segunda revisión reserva la iluminación especular para los materiales pulidos en equipos modestos, oculta la luz nocturna de día, y retira los escenarios tras el cierre de las puertas. Se amplió el margen de colisión junto al relieve de Sísifo. La compilación y las 64 pruebas locales pasaron, incluida la comprobación del recorrido de la roca en 41 posiciones.

## Museo 3D · navegación, luz y nuevas salas

El punto de retorno anterior es `7fe2592`. «Museo» lleva a /museo/sala/ y «Salir» vuelve a la portada. La visita editorial y la página de Colección siguen disponibles. Las antiguas rutas del índice y Recorrido completo tienen redirecciones. Se conservaron el archivo y la protección de acceso.

En las galerías largas se podía ver el paisaje porque el muro de fondo pertenecía al siguiente tramo y su visibilidad dependía de la posición del visitante. Cada galería visible mantiene ahora ambos extremos y la precarga se adelanta a la apertura de puertas. Las pruebas reproducen la aproximación desde el tramo anterior. El agua combina láminas, gotas y ondas animadas para limitar el coste en móvil. Se revisaron los acabados de los extremos, los vitrales, los aros y la vegetación. Las bancas permiten sentarse, saltar y subirse.

Se amplían las cuatro salas laterales con materiales generados localmente, animaciones y sonido. Los créditos se incluyen en /musica/. El cuaderno conserva el progreso local y la recompensa sin exponer un índice de hallazgos. Las placas del díptico usan la edición ilustrada publicada. Las comprobaciones de navegador usan WebKit en escritorio y con entrada táctil emulada. El rendimiento en teléfonos físicos debe medirse por separado.

## Fluidez y controles del recorrido

Se conservó Three.js. Los montajes laterales ceden el hilo al navegador por etapas y tienen lotes independientes. El perfil compacto emplea copias locales más ligeras, geometría con índices y menos segmentos en piezas pequeñas. Las cuatro salas pasan de 362.162 a 219.814 triángulos de mallas en ese perfil. Los acabados fijos de las puertas se separan de sus hojas. El sonido recupera las interrupciones y cancela las transiciones obsoletas. La cámara evita aplicar el tiempo de una interrupción al volver a caminar. Se igualaron los márgenes de colisión y de apoyo en las bancas, incluidas las dos de la rotonda.

Una sola textura contiene las miniaturas de las 57 obras. Cada reproducción se reemplaza por su detalle de cerca y vuelve a su miniatura al alejarse. Tras sustituir imágenes del catálogo se puede regenerar con `node scripts/miniaturas.cjs` sobre una compilación local, con Playwright WebKit e ImageMagick disponibles. La compilación normal usa el archivo ya incluido. Se comprueban sus dimensiones de recorte, proporciones y versión. La visita editorial y el visor mantienen los originales.

El recorrido de referencia en WebKit atraviesa desde el jardín hasta la segunda mitad del díptico. Las mediciones con gráficos por software y pantallas emuladas permiten comparar versiones. No predicen la frecuencia en un teléfono físico.
