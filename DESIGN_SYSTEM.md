# Museo de Diego Domínguez

## Principio curatorial

La primera mirada pertenece a la obra, la segunda a su título y la tercera a los caminos posibles. La portada permite contemplar la pintura y entrar al poema por separado. Museo abre las salas, Colección completa reúne los poemas ilustrados y el libro conserva el orden literario. No asignar una exposición, fecha o interpretación sin aprobación del autor.

## Jerarquía y espacio

- Usar Fraunces para títulos y cursivas, Source Serif 4 para lectura editorial y Outfit para navegación y datos. Cada interior puede conservar su propia familia. La cartela nunca compite en escala con el poema.
- Mantener un límite de 75–76 rem en la galería y 42–43 rem en prosa. Reservar entre 3 y 7 rem para cambios de sección. En móvil reducir márgenes antes que la legibilidad. Ajustar los títulos breves a su columna mediante unidades de contenedor. Probar anchos intermedios y zoom.
- Usar marfil, latón y fondos de carbón como materiales de transición. Conservar la luz, proporción y paleta particulares de cada sala. Los filetes separan recorridos. Evitar encerrar cada contenido en una tarjeta.
- En Conóceme los números romanos ordenan los lugares. Mantener coordenadas y enlaces legibles incluso cuando no carguen las fotografías.

## Recorrido y lectura

El nombre devuelve a Inicio. Mantener visibles Museo y libro. Una imagen ampliable y el enlace de lectura tienen acciones distintas. En una ficha enlazada la tecla V abre el visor y el título conserva el destino. En el visor, Escape devuelve el foco, + y − amplían, 0 restablece y las flechas desplazan. Conservar el zoom del navegador fuera de la superficie táctil del visor. Tamaño objetivo de controles de 44 px. Mantener foco visible, nombres accesibles y alternativas de texto.

Aa revela el ajuste de tamaño. Conservar la elección, los temas, las anotaciones y la lectura simple. Mantener versos seleccionables y contrastados. Dar prioridad a texto e ilustración juntos y permitir desplazamiento natural en obras largas. Revisar 320–430 px, horizontal, escritorio y WebKit. Fundidos breves solo cuando el usuario admite movimiento. No demorar la navegación.

## Alta de obras

1. Verificar el texto en src/365/index.html y la fecha e ID en data/poemas.json. Conservar puntuación y saltos. Registrar la aprobación y huella del maestro.
2. Para una obra individual ampliar editorial/piezas/MANIFIESTO.json, guardar el maestro con el slug en editorial/piezas y las versiones web completa y miniatura en src/img/piezas. Añadir descripción y tratamiento de lectura en scripts/piezas.mjs. Para salas usar editorial/colecciones.json y verificar cada escena. La galería deriva sus entradas de poems y art en scripts/biblioteca.mjs. Registrar cualquier directorio artístico nuevo en src/js/galeria.js.
3. Conservar SVG autocontenidos con viewBox. El PNG de un vector se calcula al pedirlo a 3000 px en el lado mayor. El SVG conserva la autoridad visual. Los PNG pictóricos se copian sin transformación para descarga. No recortar ni aplicar filtros a las pinturas. Mantener miniaturas diferidas y ordenar cronológicamente dentro de cada sala.
4. Ejecutar npm run build y npm test. Revisar composiciones en ambos motores, gestos, teclado, retorno, enlaces, contraste, errores y exportaciones. Comparar con la aprobación del autor antes de publicar.

## Sonido

Una sola pieza opcional. Iniciar en silencio, sin precargar audio. Tras la activación, guardar posición y elección en la pestaña. La navegación entre documentos puede interrumpir brevemente la pieza o exigir otro toque. Aplicar rampas de ganancia cuando exista Web Audio.

Ludwig van Beethoven (1770–1827), Sonata n.º 14, op. 27 n.º 2, I. Adagio sostenuto. Composición de dominio público. Interpretación de Paul Pitman para [Musopen](https://musopen.org/), liberada al dominio público mundial por Musopen según la [ficha de la grabación](https://commons.wikimedia.org/wiki/File%3ALudwig_van_Beethoven_-_sonata_no._14_in_c_sharp_minor_%27moonlight%27%2C_op._27_no._2_-_i._adagio_sostenuto.ogg). Crédito enlazado en el pie. Original Ogg Vorbis de 5 min 36 s convertido a MP3 estéreo a 128 kb/s para reproducción local. Verificar siempre los derechos de la composición y la interpretación de forma independiente antes de cualquier sustitución.

## Primera vista móvil y edición de lectura

En las obras ilustradas, reservar la primera pantalla para el cuadro y los versos. Los ajustes y herramientas del lector se sitúan debajo. Las obras narrativas conservan el orden de sus escenas. Medir las líneas después de cargar las fuentes y al cambiar la orientación, la altura disponible o el fragmento. En poemas extensos aprovechar columnas antes de reducir el cuerpo. Ampliar devuelve el texto a la composición de lectura sin ajuste y debe conservar el zoom nativo.

La edición sin pintura lleva número de folio según el orden del manuscrito, fecha en versalitas, título en cursiva, un ornamento vectorial y versos en Source Serif 4. El mismo lenguaje se aplica al lector continuo y a los enlaces individuales. Mantener los saltos de verso del manuscrito.

## Museo 02

La edición de Naranja mecánica mantiene el Adagio de Beethoven interpretado por Paul Pitman, con la fuente y declaración de dominio público documentadas arriba. No se ha obtenido licencia para la banda sonora de la película. Se consultó la [guía de licencias de Warner](https://static-wbd-cdn.wbd.com/s3_assets/wp-content/uploads/2024/04/LICENSING-SUBMISSION-FORM-2024-WBD.pdf). Cada página comienza en silencio. El volumen se conserva durante la sesión.

Las plantillas de editorial/piezas contienen posiciones de versos, que se completan al compilar desde el manuscrito. El lienzo de piano es el SVG interior del HTML aprobado. Se conservan Cormorant y la SIL OFL en src/img/piezas. Antesala separa los versos después del 16, 30 y 37. Las escenas 2 a 4 ofrecen los JPEG originales. Las lecturas continuas de Psicópata americano, Naranja mecánica y meliflua melopea musitando conservan el desplazamiento vertical para mantener legibles la tarjeta, el cartel y las sangrías. La ampliación manual permite desbordar la primera pantalla.

## Vestíbulo y continuidad

El vestíbulo presenta Antesala de mi muerte con su imagen aprobada completa. La edición de Naranja mecánica sigue en /ediciones/naranja/. El acceso a las salas abre la exposición directamente. El visor mantiene la descarga del original y devuelve el foco a la pintura.

El generador de biblioteca calcula los vecinos en cada contexto a partir de la fuente correspondiente. /365/ conserva el orden del libro. En los enlaces de sala se sigue el orden de la exposición. El parámetro ruta acepta el índice del recorrido o permanente. Dentro de una escena las flechas recorren primero los fragmentos. El índice del recorrido completo agrupa los tres actos de 004 y el paso de III a la permanente conserva el contexto.

Mantener Mi vida al final de order y fuera de las altas automáticas. La página del epílogo abre el pasillo. Desde el mismo cuadro en la permanente se entra directamente al epitafio. La última luz se abre por decisión del visitante. No añadir telemetría, recomendaciones ni controles de participación a esa pantalla.

Para revisar un cambio ejecutar npm run build y npm test. Probar las flechas con un visor abierto, la navegación rápida en ambos sentidos, la restauración del texto, la selección y el silencio. Comprobar 375, 390, 430 y 1440 px en la vista previa antes de integrar.
