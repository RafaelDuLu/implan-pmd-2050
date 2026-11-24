# Biblioteca técnica creativa IMPLAN — v1.0
24 de noviembre de 2026 | Nueve referencias | Consulta selectiva para agentes de desarrollo

## 0. Protocolo de uso
Este documento reúne investigación previa de interfaces, análisis de HAR y perfiles aportados por el usuario, revisión de repositorios y ejemplos documentados. Es conocimiento de referencia, no un paquete ejecutable ni autorización para redistribuir código o activos propietarios. No incorporar HAR, trazas, bundles, modelos, marcas, fuentes o recursos ajenos a los sitios publicados. Los ejemplos de implementación propios descritos aquí no se han compilado ni probado en los boletines.

Ante un rediseño importante, nueva visualización o animación compleja: elegir las fichas pertinentes (habitualmente una a tres), identificar el mecanismo técnico y adaptar a la identidad del proyecto. Investigar otras fuentes si aportan valor. Justificar brevemente la tecnología elegida y usar las dependencias ya instaladas. No leer las nueve fichas en cada tarea ni imponer un catálogo cerrado. Cambios menores no requieren investigación adicional.

Preservar datos, denominadores, unidades, fuentes, notas, orden y paleta estadística autorizados; nunca convertir ausentes en cero ni presentar interpolaciones como observaciones. No introducir notas nuevas sin aprobación. Conservar la navegación accesible, diseño adaptable, movimiento reducido y alternativa al renderizado avanzado. No añadir servicios, cuotas, CDN ni dependencias sin autorización. Validar proporcionalmente a la modificación. Mantener los recursos de producción locales.

## 1. Índice de selección rápida
| Necesidad | Fichas | Solución candidata con el stack existente |
|---|---|---|
| Portada, revelación, transición entre escenas | LN-01, ATO-01, BS-01 | GSAP timeline, SVG/CSS, Three si justificado |
| Fondo continuo, cambios de tema | ATO-01, LN-01, LI-01 | CSS variables y GSAP ScrollTrigger |
| Luz, profundidad, sombras y ondas | BS-01, LN-01, ST-01 | CSS gradientes, SVG, Three local |
| Trayectorias, rebotes y colisiones | LN-01, BS-01; demos Matter | GSAP MotionPath o Matter.js para física 2D |
| Tarjetas, menú, ARI, microinteracciones | LI-01, ST-01 | CSS, React, GSAP Flip |
| Narrativa de una gráfica durante scroll | TP-01, D3-01, ATO-01 | CSS sticky, ScrollTrigger, D3 |
| Burbujas y clasificación temporal | GM-01, D3-01 | D3, React, GSAP opcional |
| Comparación histórica y filtros | OWID-01, GM-01 | Estado React, D3/Recharts |
| Mapas y composición sectorial | D3-01, OWID-01, ST-01 | SVG/D3; datos y cartografía local |
| Entornos tridimensionales | BS-01, LN-01 | Three.js con presupuesto gráfico |

## 2. Patrones de implementación propios (recetas, no código de terceros)
**Escenas coordinadas:** separar estado de escena, progreso y configuración visual. Montar una única timeline por escena; limpiar al desmontar; pausar fuera de vista. Para transiciones entre secciones, compartir capa visual y animar variables cromáticas, opacidad y transformaciones. Mantener cifras y texto accesibles sin esperar la animación.

**Revelación institucional:** estados preparado → revelando → disponible; máscara SVG/CSS sobre composición propia, con timeline GSAP y alternativa sin movimiento. Carga real cuando sea medible; no simular porcentajes de descarga. Si Three no puede inicializarse, mostrar portada estática. No trasladar activos ni marca de las referencias.

**Indicador expandible:** mantener selectedId como estado único. Capturar posiciones antes de cambiar composición, actualizar React, animar el cambio con Flip cuando sea viable; conservar espacio y foco. En móvil presentar detalle debajo de la tarjeta. Las cifras de todas las tarjetas permanecen accesibles y el color estadístico no cambia por selección.

**Física narrativa:** definir primero los objetos, colisiones y destino. Para trayectorias dirigidas, utilizar MotionPath; para rebote real, Matter.js y cuerpos simples. No simular física cuando una trayectoria controlada sea suficiente. Separar geometría visual de geometría de colisión. Suspender el motor cuando no esté visible.

**Gráfica narrativa:** pasos declarativos que cambian únicamente el estado de presentación, con CSS sticky y ScrollTrigger/IntersectionObserver. D3 calcula geometría y React representa; usar claves persistentes. Permitir retroceder sin desincronización. En móviles, flujo de lectura natural y consulta exacta de valores.

**Exploración estadística:** mantener indicatorId, period, selectedTerritories y view como estado común. Derivar gráfica, tabla y metadatos desde la misma fuente aprobada; ordenar números antes de formatear, utilizar periodos existentes y mantener huecos explícitos. Cancelar transición anterior al cambiar filtro. No forzar gráficos novedosos cuando uno convencional sea más preciso.

## 3. Fichas de evidencia y aplicación

---

# LN-01 | Referencia técnica creativa — Lando Norris
Fecha: 24 de noviembre de 2026. Investigación para IMPLAN León.

## Evidencia y alcance
- Sitio: https://landonorris.com/
- Caso técnico: https://tympanus.net/codrops/2025/12/05/from-illusions-to-optimization-the-creative-webgl-worlds-of-adrian-gubrica/
- Copia no oficial: https://github.com/nachitzaid/lando-noris (sin licencia general identificada; no redistribuir sus recursos).
- HAR `landonorris.com.har`: 46,050,161 bytes; 392 entradas; 161 URL distintas con cuerpo no vacío.
- Perfil de recarga `recordandreload-landonorris.gz`: 4,602,389 bytes; 99,967 eventos totales; ventana de 5.429 s, 5.423 s desde navigationStart de la página; 182 capturas. Se examinó el hilo CrRendererMain de la nueva navegación, no los hilos de la instancia anterior.
- Los tiempos son una observación local, no resultados de campo ni garantías de rendimiento.

## Código publicado observado
El HAR contiene `/dev-js/lando-by-OFF+BRAND.05.js` de `lando.itsoffbrand.io` (1,323,370 bytes según metadatos HAR) y la hoja `lando-offbrand.shared.6e09a725a.css`. El perfil identifica 1,027 eventos FunctionCall atribuidos a la URL del bundle durante la ventana analizada; no son funciones distintas.
En el bundle aparecen símbolos de GSAP, ScrollTrigger, Lenis, WebGLRenderer, KTX2Loader, DRACOLoader, GLTFLoader, ResizeObserver, IntersectionObserver, requestAnimationFrame, vertexShader, fragmentShader y Rive. Su presencia en el bundle no demuestra que cada función se ejecute en la introducción.
Atributos de configuración observados: `data-nav-theme`, `data-nav-theme-target`, `data-hero-animation-container`, `data-rive-state-machine`, `data-rive-artboard`, `data-rive-scrolltrigger-target`, `data-rive-scrolltrigger-start`, `data-rive-scrolltrigger-end`. Esta separación entre marcado y comportamiento inspira un registro propio de escenas.

## Secuencia de introducción (capturas del perfil)
Tiempos relativos al navigationStart, aproximados:
- 0.026 s: fondo blanco.
- 0.306 s: fondo verde lima de carga y texto inferior.
- 0.709–2.037 s: símbolo de marca central que cambia de forma sobre fondo de carga.
- 2.388 s: el símbolo se amplía y muestra contenido de la portada en su interior.
- 3.012 s: portada visible, navegación, retrato y líneas de fondo.
- 4.020 s: formas superpuestas de bajo contraste.
- 5.312 s: fragmentos del casco aparecen sobre el retrato.
La revelación por máscara se deduce de las capturas; el método concreto de composición (shader, máscara CSS, Rive u otro) no queda demostrado por ellas. No se ha comprobado la lógica exacta de los shaders ni recuperado los módulos originales sin compilar.

## Rendimiento de la recarga observada
- FCP: 308.6 ms.
- Candidato LCP: 308.6 ms, nodo DIV de clase btn-text; no representa la finalización de la portada.
- DOMContentLoaded: 391.6 ms; load: 411.6 ms (eventos del documento principal).
- Cinco eventos RunTask de 50 ms o más en el hilo principal de la nueva página; el mayor, 667.7 ms, comienza alrededor de 1.16 s.
- 65 eventos DroppedFrame y 221 DrawFrame del proceso nuevo dentro de la ventana. No equivalen directamente a FPS ni a una tasa global de fotogramas perdidos.
- No se encontraron eventos LayoutShift en la grabación. No se deduce un CLS de campo.
- Los eventos Animation incluyen opacidad de CANVAS alrededor de 1.15 s, colores de navegación alrededor de 2.01 s y opacidad del botón de transición a 2.30 s.

## Propuesta original IMPLAN (no código extraído)
1. Separar escena de carga, máscara institucional, portada y estado de navegación mediante un controlador declarativo.
2. GSAP timeline para sincronizar opacidad, escalado, máscara SVG/clip-path y cambios de tema. Revelar una composición propia a través de una figura institucional; no usar marcas ni recursos del sitio original.
3. Mantener una capa HTML accesible y datos disponibles sin esperar el WebGL. Activar Three.js solo para escenas donde la profundidad aporte valor; carga diferida, presupuesto de resolución, alternativa estática y liberación de recursos.
4. Configurar escenas con atributos propios o componentes React. Centralizar coordinación del scroll y evitar animaciones independientes que compitan entre sí. Usar ScrollTrigger donde aporte valor.
5. Evitar el bloqueo de 668 ms observado: distribuir inicialización pesada, priorizar recursos críticos y permitir acceso inmediato al contenido; no imponer la duración de una precarga artificial.
6. Adaptar tiempos, densidad de objetos y movimiento a móviles, preferencias de movimiento reducido y potencia gráfica.
7. Preservar cifras, fuentes, colores estadísticos, ARI y orden autorizado de cada boletín.

## Estado y uso
Captura y análisis estático inicial completados. No se ha ejecutado el bundle fuera del sitio ni verificado licencia de reutilización de recursos propietarios. Conservar el HAR y perfiles en archivo de investigación privado, sin copiarlos a los sitios de producción; este documento contiene conclusiones propias y enlaces. Consultarlo desde AGENTS.md cuando una solicitud trate de introducciones, transiciones, renderizado híbrido o arquitectura de movimiento. Ninguna modificación de producción realizada.

---

# ATO-01 | Referencia técnica creativa — AI Takes Over
Fecha: 24 de noviembre de 2026. Investigación para IMPLAN León.

## Evidencia y alcance
- Sitio: https://aitakesover.co/
- HAR: `aitakesover.co.har`, 112 solicitudes. Contiene el archivo `https://fhfukz.csb.app/main-copy.js` (679 líneas, 26,381 caracteres), HTML, CSS y recursos de Webflow. No se presupone una licencia de reutilización del código propietario.
- Navegación: `Trace-20261124T141617.json.gz`, 43.275408 s, 707,019 eventos, 450 capturas, 2,233 eventos DrawFrame.
- Recarga: `Trace-20261124T142011.json.gz`, 6.399564 s de ventana, 138,296 eventos, 247 capturas y 247 eventos DrawFrame. Capturas disponibles hasta 4.897 s respecto al inicio del registro. Mediciones locales, no resultados de campo.

## Arquitectura observada
El código personalizado utiliza GSAP, CustomEase y un disparador de Webflow para coordinar la carga y la revelación. El perfil de recarga muestra llamadas a Webflow, GSAP 3.11.5 y ScrollTrigger 3.11.5. Esas versiones pertenecen a la referencia, no se deben instalar ni sustituir las versiones existentes de IMPLAN.
El contador y la barra se animan simultáneamente; el contador se redondea a un entero. La duración programada inicial es de 4 s. Cuando se produce window.onload, si la secuencia sigue activa, se detiene y se completa mediante otra secuencia de 2 s. Al terminar, se activa `.loader_trigger`. Esta rama se aplica a anchuras de al menos 480 px; no se deduce de ella la implementación móvil completa. El script vuelve a invocar la inicialización en resize y orientationchange; no reproducir ese patrón sin limpieza de timelines.
El contador está temporizado, no mide el progreso real de bytes ni recursos. No introducir una espera artificial de cuatro segundos ni presentar porcentajes ficticios en IMPLAN.

## Secuencia visual de la recarga
Tiempos aproximados relativos al inicio del registro (navigationStart de la página ocurre 5.268 ms después de ese inicio):
- 0.344 s: fondo rojo oscuro y símbolo de porcentaje.
- 0.847 s: comienza a verse el número.
- 1.246 s: 24 %.
- 1.747 s: 54 %.
- 2.496 s: 83 %.
- 3.498 s: 100 %.
- 3.989 s: revelación parcial del fondo luminoso.
- 4.496 s: portada y título completos visibles.
No se demuestra con las capturas el algoritmo de producción del fondo luminoso. El acabado 3D aparente no obliga a implementar renderizado 3D en tiempo real.

## Rendimiento de la recarga
- FCP: 342.931 ms desde navigationStart. El candidato LCP coincide y corresponde al texto del cargador, no a la portada final.
- En CrRendererMain (PID 6720, TID 7196), un evento RunTask >= 50 ms: 54.1 ms.
- Tres eventos LayoutShift en ese hilo; dos con entrada reciente. El restante registra weighted_score_delta de aproximadamente 0.00130. No equivale automáticamente al CLS completo de la visita.
- 5 eventos DroppedFrame y 247 DrawFrame en todo el registro; no interpretar el cociente como FPS o porcentaje de pérdida sin separar contextos de composición.
- No se ha auditado la página en móvil ni reproducido el código propietario.

## Patrones originales recomendados para los boletines
1. Coordinador React + GSAP: estados preparación, listo, revelación, contenido; cancelar animaciones al desmontar y manejar errores de recursos.
2. Precarga honesta y no bloqueante: mostrar progreso real cuando sea medible; si no, usar un indicador indeterminado o una transición sin porcentaje. Permitir acceso rápido al contenido y omitir la espera en reduced motion.
3. Fondo continuo: una capa visual compartida con variables CSS interpoladas por GSAP, vinculadas a escenas mediante ScrollTrigger. Evitar cambiar el fondo con cortes o crear un canvas por sección sin justificación.
4. Revelación editorial: máscaras CSS/SVG, transform y opacity; texto legible y disponible en el DOM, incluso sin animaciones. Proteger cifras y unidades.
5. Escenas horizontales: solo cuando mejoren la consulta; versión móvil de desplazamiento natural, foco visible y navegación por teclado.
6. Recursos gráficos: usar SVG, imágenes optimizadas o Canvas cuando basten; Three.js solo si la geometría, iluminación o perspectiva dinámica lo requieren. No añadir Lottie, Webflow u otras dependencias por defecto.
7. Integridad: las gráficas deben representar datos reales y conservar escalas, orden, fuentes y notas autorizadas. D3 y GSAP pueden animar la presentación, no inventar valores intermedios como observaciones reales.

## Uso de esta ficha
Consultar junto a LN-01 para portadas, continuidad narrativa y rediseños mayores; investigar ejemplos abiertos pertinentes cuando haga falta código. Implementar soluciones originales en las bibliotecas ya instaladas. No redistribuir bundles, fuentes, videos, personajes ni modelos de terceros sin licencia. No importar HAR o perfiles al sitio ni almacenar sus contenidos en repositorios de producción. No incorporar dependencias externas en ejecución.

---

# BS-01 — Bruno Simon / folio-2025
Repositorio oficial: https://github.com/brunosimon/folio-2025. Árbol inspeccionado previamente: 70764a94756cc4de564e493c8ba46c4b5fe03ed1. Se revisaron módulos de fuentes originales, no se ejecutó el portafolio ni se midió su rendimiento.
- `sources/Game/Rendering.js`: WebGPURenderer, loop de render que controla ticker, postprocesado con bloom y profundidad de campo según calidad. No asumir compatibilidad directa con Three 0.180.0: el package.json examinado declara ^0.187.0.
- `sources/Game/Quality.js`: calidad inicial según dispositivo y eventos para cambiar de nivel; para IMPLAN se propone considerar capacidad real y preferencias, no solo user agent.
- `sources/Game/Ticker.js`: reloj compartido, límite de delta y uniformes temporales; separar actualización de lógica y representación.
- `sources/Game/Reveal.js`: transición de revelación mediante parámetro de distancia animado por GSAP, zoom y cambios coordinados de escena.
- `sources/Game/World/Intro.js`: anillo de progreso con material basado en nodos y disposición de etiqueta diferenciada por calidad.
Propuesta original: onda luminosa sobre un mapa propio, cámara/zoom controlados y escena gráfica adaptativa; alternativa SVG estática o CSS, carga diferida y liberación de materiales. No instalar Rapier, WebGPU adicional, audio ni dependencias del juego. La licencia MIT anunciada en la referencia y el campo ISC del package.json no se reconciliaron; no copiar literalmente sin confirmar los avisos aplicables a la versión y a sus activos.

---
# LI-01 — Linear: composición editorial y microinteracciones

## Evidencias
- Página observada: https://linear.app/homepage.
- HAR: `linear.app.har`, 808 solicitudes. Se inspeccionaron 155 respuestas CSS y 412 respuestas JavaScript con cuerpo (conteos de respuestas, no de archivos únicos).
- Perfil: `Trace-20261124T145906.json.gz`, ventana de 17.599837 segundos, 671176 eventos de todos los procesos. Hilo principal identificado por TracingStartedInBrowser y CrRendererMain: PID 16876, TID 21964.
- 450 capturas, de 0.029 a aproximadamente 11.89 s; 569 eventos DrawFrame, 45 DroppedFrame del proceso de la página; un RunTask de 78.5 ms en el hilo principal; sin LayoutShift registrado en dicho hilo. Estos eventos no equivalen necesariamente a FPS ni a métricas de campo.
- 417 eventos scroll, 135 pointermove, 26 pointerover, 10 transitionstart en el hilo principal. No se puede asociar cada evento a un elemento solo a partir de los conteos.

## Código público compilado: hallazgos estáticos
Número de respuestas CSS con las cadenas radial-gradient (39), mask-image (50), backdrop-filter (19), prefers-reduced-motion (56), cubic-bezier (7). JavaScript: IntersectionObserver (10), ResizeObserver (14). La presencia de una cadena no demuestra que todos sus usos estén activos en la sección observada.

## Observación visual
Las capturas muestran un encabezado persistente, composición editorial oscura, titulares y explicaciones separados en columnas, demostraciones de interfaces por capas y una transición hacia el changelog y tarjetas testimoniales. El movimiento registrado incluye desplazamiento e interacciones de puntero. No se han demostrado las duraciones individuales ni las curvas de cada efecto.

## Patrones originales para IMPLAN
1. Foco local en tarjetas: gradiente radial en pseudoelemento, posición mediante variables CSS, actualización agrupada mediante requestAnimationFrame si hace falta. Activación equivalente mediante teclado, alternativa táctil y contraste legible. No recrear el tema oscuro si contradice la identidad institucional.
2. Composición de indicadores por capas: un indicador protagonista, información auxiliar alineada, profundidad mediante sombra discreta y espaciado. Mantener cifras, unidades y escalas aprobadas. No ocultar información indispensable tras hover.
3. Entrada progresiva: IntersectionObserver activa una clase o una timeline GSAP si la secuencia lo justifica. Desconectar observadores al desmontar y respetar prefers-reduced-motion. Evitar animaciones repetitivas fuera de pantalla.
4. Homologación: variables locales de color, tipografía, espaciado, bordes, duraciones y curvas de aceleración; no alterar tokens vigentes sin autorización. ResizeObserver únicamente cuando las dimensiones de componentes lo requieran.
5. Rendimiento: preferir transform y opacity cuando sean adecuados; limitar filtros costosos, repintados y capas, especialmente en móvil. El perfil observado tiene una tarea larga y eventos de fotogramas descartados, por lo que no constituye una garantía de fluidez.

## Alcance y licencia
Se estudió la página pública, no el código fuente de la aplicación privada. No se copian bundles ni activos de Linear. Implementaciones propias, sin dependencias adicionales, sin servicios externos en producción y con revisión proporcional a cada cambio. No se ha modificado ningún repositorio.

---

# ST-01 — Stripe: referencia técnica IMPLAN

## Evidencia y alcance
Referencia: https://stripe.com/mx. Perfil de Chrome DevTools aportado por el usuario: Trace-20261124T150545.json.gz. Análisis directo de los eventos y 12 capturas distribuidas a lo largo del intervalo de capturas. El perfil registra 635594 eventos durante 33.311616 s; 450 capturas entre 0.070224 y 8.759046 s; 1729 eventos DrawFrame y 100 DroppedFrame del proceso de la página. Dos eventos RunTask >=50 ms en el hilo principal (88.8 y 67.3 ms). 34 eventos LayoutShift del marco principal sin entrada reciente; los nodos afectados que aparecen en el registro son indicadores activos superiores/inferiores de stats-section. No confundir este conteo con CLS ni los eventos de fotogramas con una medición exacta de FPS. No se midió rendimiento móvil. El perfil no incluye código fuente original. La evidencia visual solo cubre los primeros 8.76 s.

## Secuencia observada (segundos desde el inicio del perfil)
- 0.07–0.82: portada con fondo blanco, texto y elemento cromático de gran escala a la derecha.
- 1.75–3.12: desplazamiento hacia una cuadrícula de soluciones, con tarjetas que integran ejemplos de interfaces, cifras, gráficos y degradados.
- 3.82–6.93: se muestra una vista de detalle de facturación, con fondo diferenciado, ejemplos de interfaces, tarjetas y contenido complementario.
- 7.65–8.76: retorno visual a la cuadrícula de soluciones; aparecen tarjetas adicionales y representación geográfica.
La muestra de capturas no prueba por sí sola el mecanismo de transición, sus curvas ni el disparador exacto. No se ha probado el globo interactivo con esta evidencia visual.

## Patrones originales que se recomienda desarrollar
1. Cuadrícula editorial expandible: mantener una composición estable de indicadores, seleccionar uno y revelar detalles con GSAP Flip o CSS; conservar foco, teclado, etiquetas y posibilidad de cerrar. Evitar saltos de layout; reservar espacio para las expansiones.
2. Iluminación contextual: usar gradientes radiales CSS y opacidad en una capa decorativa, controlada por el estado activo; no modificar el color semántico de las series oficiales.
3. Tarjetas con visualizaciones integradas: Recharts existente o D3 según el tipo de gráfico; mantener datos oficiales, unidades, escalas y acceso a valores. No ocultar información necesaria para la lectura.
4. Detalle editorial: transiciones de opacidad y transformaciones; conservar fondo institucional y ARI. En móvil usar flujo vertical y controles táctiles.
5. Comparación geográfica: usar SVG/D3 para mapas precisos; Three.js solo si una representación 3D está justificada. La representación geográfica observada no acredita una implementación concreta del globo.
6. Rendimiento: evitar animar dimensiones o posiciones de layout cuando sea posible; respetar prefers-reduced-motion; detener efectos fuera de vista. Comprobar solo la sección afectada.
No se incorpora código propietario ni activos de Stripe. No se añaden dependencias ni servicios externos. Estas propuestas son diseños propios, no funciones extraídas literalmente del sitio.

---

# TP-01 — The Pudding / narrativa estadística
Referencias consultadas: https://github.com/the-pudding/how-to-implement-scrollytelling (master, `demo/graphic.js`), https://github.com/russellsamora/scrollama (MIT, README y ejemplos). Se verificó la separación de pasos y actualización de gráfica D3: círculos cambian posición, tamaño y visibilidad de etiquetas según la escena. El ejemplo usa D3 v4 y no declara licencia general detectable. Scrollama documenta IntersectionObserver, ResizeObserver, gráficos sticky y patrones móviles. No copiar el ejemplo antiguo; no instalar Scrollama, porque ScrollTrigger y APIs nativas cubren este patrón. No se ejecutaron las demos.
Propuesta original: una gráfica fija mientras textos breves explican los estados autorizados; cada paso aplica una configuración determinista, también al navegar hacia atrás. En móvil permitir desplazamiento natural; sin animación mantener todos los valores legibles. No reutilizar los datos de demostración.

---
# GM-01 — Gapminder / Vizabi

Fecha de consulta: 24 de noviembre de 2026.

## Evidencia y procedencia
- https://www.gapminder.org/tools/ identifica su gráfica D3/SVG como Vizabi bubblechart-svg 4.6.2.
- https://vizabi.com/ y https://github.com/vizabi anuncian licencia MIT para Vizabi. Los metadatos de los tres repositorios consultados no declaran licencia detectable por GitHub; comprobar aviso del archivo y versión antes de copiar literalmente. El package.json de Gapminder/tools-page declara CC-BY-4.0.
- Gapminder/tools-page, develop, árbol 8c358954058bb7370e211b001eb8f8841960ba86: src/config/gapminder/bubbles.js; package.json.
- vizabi/bubblechart-svg, develop, árbol a983c2876da58e90ff6a525822d1e56500525821: src/bubblechart-cmp.js (1505 líneas).
- vizabi/core, master, árbol d39501f523c104972c66d15c010d6dcbc73c9297: src/core/encoding/frame.js (507 líneas), src/core/encoding/trail.js (245 líneas).
- Se inspeccionaron archivos públicos y metadatos. No se ejecutó la aplicación ni se midió su rendimiento; las ramas de desarrollo no necesariamente coinciden exactamente con la versión publicada.

## Técnicas verificadas
1. Unión D3 por identificador persistente (bubblechart-cmp.js, 413–414); permite conservar la identidad de un elemento al actualizar los datos. Transiciones de círculos y etiquetas en función de duración y tipo de elemento (489–561, 637–655).
2. Modelo temporal separado de la representación. frame.js define velocidad, pasos, intervalo, interpolación y manejo de periodos vacíos (27–33, 63–112), estado de reproducción y acciones de parada y velocidad (114–144).
3. Trayectorias de selección. trail.js calcula límites por entidad y conserva puntos iniciales de trayectoria (48–80); distingue cabecera y resto de trayectoria (107–118).
4. Separación de configuración, modelo y representación. bubbles.js configura frame y trail (43–47). tools-page usa módulos Vizabi y D3 6; no es necesario adoptar su stack para replicar estos principios.

## Propuesta propia IMPLAN (no extraída del código original)
- Usar React para estado de periodo y selección; D3 v7 para escalas, geometría, interpolación visual y trayectorias; GSAP opcional para transiciones de interfaz.
- Identificadores territoriales estables; escalas comparables entre periodos; tamaño por área proporcional únicamente cuando la variable lo permita (scaleSqrt); leyenda y unidades visibles.
- Reproducción, pausa, arrastre temporal y selección mediante teclado. Pausar al ocultar la sección y respetar prefers-reduced-motion.
- Las trayectorias deben usar observaciones existentes; no inventar cifras intermedias. Si se interpola posición visual entre observaciones, no mostrarla como dato observado. Los periodos sin datos deben distinguirse de cero.
- Mantener colores territoriales institucionales, cifras, fuentes y denominadores aprobados. No incorporar los datos de Gapminder a los boletines por defecto.
- Aplicaciones: series de informalidad, empleo, inflación e indicadores estratégicos; no forzar burbujas cuando una gráfica de líneas sea más precisa.
- Evitar nuevas dependencias, APIs, MobX, Supabase, Mapbox y servicios externos. Implementar localmente con bibliotecas instaladas.

## Referencias
https://github.com/vizabi/bubblechart-svg/blob/develop/src/bubblechart-cmp.js
https://github.com/vizabi/core/blob/master/src/core/encoding/frame.js
https://github.com/vizabi/core/blob/master/src/core/encoding/trail.js
https://github.com/Gapminder/tools-page/blob/develop/src/config/gapminder/bubbles.js

---

# OWID-01 — Our World in Data / Grapher

Fecha de revisión: 24 de noviembre de 2026. Referencia: https://github.com/owid/owid-grapher. Rama master; árbol observado ed91fc6e2ba02f91d8af525c848b16f084f35b34. El identificador corresponde al árbol Git, no necesariamente al commit.

## Evidencia revisada
Ruta común: `packages/@ourworldindata/grapher/src/`.

| Archivo | Evidencia del código | Principio aprovechable |
|---|---|---|
| `core/GrapherState.tsx` | inputTable (928), transformedTable (1085), tableForSelection (1090), activeTab (1471), setTab (1939), availableTabs (2497), sourcesLine y defaultSourcesLine (2890–2935) | Separar fuente de datos, transformaciones, selección, periodo y representación. Derivar la procedencia de las columnas activas. |
| `entitySelector/EntitySelector.tsx` | búsqueda aproximada (1162–1163), selección y notificaciones (1188–1211) | Selección centralizada de territorios y búsqueda cuando el número de entidades lo justifique. |
| `timeline/TimelineController.ts` | selección del periodo más cercano (55–62), reproducción (231–243), pausa (352–353), ajuste de arrastre (405–436) | Control temporal separado del renderizado; seleccionar exclusivamente periodos disponibles. |
| `lineCharts/LineChart.tsx` | selección temporal próxima al puntero (143), series (561), posiciones (569), representación (583) | Separar series de datos, geometría y dibujo; tooltip sincronizado con el periodo. |
| `dataTable/DataTable.tsx` | estado de ordenamiento (137), formato (667–673), filas ordenadas (945–946) | Tabla y gráfica derivadas de una misma selección; ordenar valores numéricos, no textos formateados. |

## Implementación original propuesta para IMPLAN
- React: mantener un estado compartido del indicador, los territorios, el periodo y la vista activa. Las cifras aprobadas permanecen en la fuente original, sin mutación. Aplicar las transformaciones de presentación de manera derivada.
- D3: escalas, series, posiciones, ejes, tooltip y mapas cuando corresponda. Recharts sigue siendo válido para gráficos existentes.
- GSAP: animar únicamente transiciones visuales; no reemplazar observaciones ausentes ni presentar interpolaciones como datos oficiales.
- Control temporal: reproducir los periodos observados; permitir pausa, avance manual y selección directa. Mantener vacíos visibles cuando falten observaciones.
- Tabla: compartir selección y unidades con la gráfica; conservar precisión aprobada y ordenamiento numérico. Exportación local solo cuando sea solicitada.
- Fuente: vincular metadatos aprobados al indicador; conservar organismo, periodo, unidad, denominador y notas. No generar fuentes ni notas nuevas por inferencia.
- Móvil: controles táctiles, foco y navegación por teclado, etiquetas legibles y alternativa sin animación. Verificar solo la sección modificada en escritorio y móvil.

## Aplicaciones prioritarias
Inflación: comparación de series de León, Guanajuato y México; selector de periodos y vista gráfica/tabular. Empleo informal: evolución de tasas y comparaciones por sexo con sus denominadores intactos. Mercado laboral: explorar indicadores y periodos sin mezclar unidades. Empleo formal: series históricas y selección sectorial cuando proceda. PMD 2050: evolución de indicadores hacia metas, distinguiendo observación, meta y proyección. Portal: selector de indicadores y vista tabular.

## Licencia y límites
La licencia vigente del repositorio (https://github.com/owid/owid-grapher/blob/master/LICENSE.md) permite consulta y estudio educativo y restringe copia, modificación, distribución y adaptación directa sin permiso, salvo los derechos expresamente concedidos. Indica que las versiones previamente licenciadas bajo MIT mantienen su licencia; aviso histórico: https://github.com/owid/owid-grapher/blob/a139fcfde4ffdd658019cf48962d23a985414a95/LICENSE.md. No se ha copiado código del proyecto a este documento. Las propuestas son principios generales e implementaciones originales, no una reproducción de Grapher. No se ejecutó el sitio ni se midió su rendimiento. No se verificaron todos los módulos ni se modificaron los repositorios IMPLAN. No se recomienda instalar Grapher, pues el objetivo es aprovechar el stack local existente, sin nuevos servicios ni cuotas.

---

# D3-01 — Observable D3: visualizaciones a medida
Fecha: 24 de noviembre de 2026. Alcance: revisión de ejemplos publicados y documentación oficial; no se ejecutaron los notebooks ni se verificó la licencia individual de cada uno. La licencia de D3 no se extiende automáticamente al contenido y datos de los notebooks.

| Ejemplo | Técnica de referencia | API disponible o requisito | Aplicación IMPLAN |
|---|---|---|---|
| [Zoomable Circle Packing](https://observablehq.com/@observablehq/zoomable-circle-packing) | Acercamiento a jerarquías mediante interpolación de vista; el fragmento indexado muestra interpolateZoom | hierarchy, pack, interpolateZoom | Sectores y actividades; solo jerarquías aditivas |
| [Bar Chart Race, Explained](https://observablehq.com/@d3/bar-chart-race-explained) | Fotogramas clave, orden por valor, actualización coordinada de ejes, barras, etiquetas y periodo | group, rollup, pairs, scaleBand, transition | Evolución de rankings; periodos oficiales visibles |
| [Sankey](https://observablehq.com/@d3/sankey) | Flujo de magnitudes entre nodos | d3-sankey es un paquete separado, no presumir que está instalado | Movilidad origen-destino si se dispone de flujos reales |
| [Animated Treemap](https://observablehq.com/@d3/animated-treemap) | Jerarquías rectangulares y transformación temporal | hierarchy, treemap | Composición aditiva por actividad o sector |
| [Choropleth](https://observablehq.com/@d3/choropleth) | Representación territorial cromática | geoPath, proyección apropiada, escala cromática | INPC u otros indicadores con cartografía oficial disponible |
| [Brushable Scatterplot](https://observablehq.com/@d3/brushable-scatterplot) | Selección rectangular vinculada al estado | brush, scaleLinear, estado React | Explorar relaciones entre indicadores comparables |

Se inspeccionaron fragmentos de código disponibles públicamente para Circle Packing y Bar Chart Race; las demás fichas describen el patrón del ejemplo y la API documentada, no una auditoría del notebook completo. En Bar Chart Race, la lógica original interpola valores entre fechas y sustituye determinados ausentes por cero; NO transferir esa semántica a estadísticas oficiales.

## Implementación propia propuesta
- Separar datos aprobados, estado de selección y geometría visual. React puede renderizar las marcas calculadas por D3; si D3 administra el DOM, limitarlo a un contenedor dedicado y liberar transiciones y listeners al desmontar.
- Claves estables por territorio, actividad o serie; actualizar marcas existentes en lugar de reconstruir todo el gráfico. No animar cifras intermedias como observaciones oficiales.
- Círculos: área proporcional, radio de raíz cuadrada; no agrupar tasas no aditivas mediante sumas. Mantener valores y unidades exactos en etiquetas y tablas. En móviles ofrecer lista o tabla accesible y navegación táctil.
- Ranking: ordenar valores numéricos de cada periodo, definir desempate estable, conservar ausentes como ausentes. No confundir cambio de posición con cambio de magnitud. Escala estable cuando se compare magnitud entre periodos.
- Mapa: unir por claves oficiales, no por nombres aproximados; ausentes con categoría cromática separada. Usar límites comparables si la comparación lo requiere; mostrar fuente y periodo aprobados.
- Sankey: no instalar una dependencia adicional sin autorización; no reconstruir flujos a partir de porcentajes marginales. Si no existen flujos, utilizar una matriz o barras.
- Preferir Recharts cuando satisfaga la necesidad; D3 no debe forzarse. Sin conexión a Observable en producción.

## Documentación oficial
- https://d3js.org/getting-started
- https://d3js.org/d3-selection/joining
- https://d3js.org/d3-hierarchy/pack
- https://d3js.org/d3-hierarchy/treemap
- https://d3js.org/d3-interpolate/zoom
- https://d3js.org/d3-scale/pow
- https://d3js.org/d3-transition/control-flow
- https://d3js.org/d3-geo/path
- https://d3js.org/d3-brush

## 4. Fuentes para investigación futura (consulta, no extracción masiva)
- https://tympanus.net/codrops/ — experimentos y casos técnicos; verificar licencia de cada demo.
- https://www.awwwards.com/websites/ — descubrimiento de referencias creativas.
- https://gsap.com/docs/v3/ — animación, Flip, ScrollTrigger, MotionPath y documentación oficial.
- https://brm.io/matter-js/demo/ — física 2D.
- https://threejs.org/examples/ — renderizado 3D; comprobar versión y requisitos.
- https://pudding.cool/resources/ — narrativa visual.
- https://observablehq.com/@d3 — catálogo de visualizaciones; no incorporar runtime externo.

## 5. Integración propuesta
Guardar esta biblioteca como `CREATIVE_REFERENCES.md` en la raíz de cada repositorio existente. Añadir un único enlace e instrucciones de consulta selectiva a AGENTS.md (sin reemplazar reglas particulares). No modificar dependencias ni código de producción. Si el compilador escanea archivos Markdown, verificar que la documentación no altere CSS ni artefactos publicados; solo efectuar comprobaciones proporcionadas a ese riesgo. Enviar un único commit por repositorio si se autoriza la integración. No duplicar HAR, perfiles ni recursos propietarios. Conservar estos últimos de manera privada fuera de los repositorios. La documentación no equivale a módulos implementados; cuando una tarea futura lo justifique, desarrollar y probar una solución original en el proyecto correspondiente.
