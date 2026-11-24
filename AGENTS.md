# Desarrollo web IMPLAN · PMD Visión 2050

## Protocolo de desarrollo creativo

- Lee `DESIGN.md`, los archivos del alcance y los estándares institucionales que apliquen. Amplía la lectura cuando lo requieran las dependencias, otra vista o la integridad de datos. Agrupa cambios y evita repetir lecturas o pruebas que ya aportaron evidencia suficiente.
- Antes de implementar una portada, animación, gráfica, interacción o rediseño importante, define su objetivo y expón brevemente qué biblioteca o técnica nativa usarás y por qué. Considera las capacidades instaladas, su impacto en la lectura, la accesibilidad, el peso y el mantenimiento.
- Explora libremente documentación oficial, Awwwards, Codrops, Observable, repositorios creativos y otras tecnologías gratuitas. Cuestiona las propuestas con argumentos cuando otra solución sirva mejor al objetivo. Traduce la inspiración a una dirección artística propia de IMPLAN.
- Aplica la jerarquía, la paleta, la tipografía y los recursos vigentes. Conserva el contenido, el orden, las interacciones y la identidad fuera del alcance autorizado. Protege cifras, denominadores, periodos, escalas, unidades, fuentes y notas técnicas. Usa fuentes oficiales para cambios estadísticos autorizados.
- Mantén la consulta usable con teclado y toque, foco visible, contraste, etiquetas legibles y movimiento reducido. Ofrece una alternativa comprensible en equipos de baja capacidad gráfica.

## Biblioteca técnica creativa

Antes de desarrollar una portada nueva, una animación compleja, una visualización estadística o un rediseño importante, abre el índice de [CREATIVE_REFERENCES.md](CREATIVE_REFERENCES.md). Consulta solo las fichas relacionadas con la modificación y sus patrones aplicables.

Identifica los mecanismos técnicos relevantes y úsalos como punto de partida para una solución original de IMPLAN. Evalúa qué aportan GSAP, Matter.js, D3.js y Three.js según la tarea y consulta Impeccable para los criterios de diseño pertinentes. Puedes elegir una técnica nativa e investigar libremente otras referencias y soluciones. Respeta las licencias y desarrolla código propio sin copiar código ni recursos propietarios.

## Impeccable local

Para trabajo de diseño, composición, tipografía, movimiento, visualización o pulido, consulta [.agents/skills/impeccable/SKILL.md](.agents/skills/impeccable/SKILL.md) y únicamente las referencias pertinentes. Si ChatGPT Work no detecta la skill, abre ese archivo de forma explícita. Usa sus criterios con lectura directa de los archivos del proyecto. La copia local funciona como guía en Markdown y excluye la ejecución del instalador, motor, detector, modo live, catálogos remotos, telemetría y hooks.

## Bibliotecas instaladas

- **GSAP** para secuencias y transiciones. Evalúa ScrollTrigger para sincronizar con el desplazamiento, Flip para reordenar elementos, MorphSVG para transformar formas, MotionPath para trayectorias y TextPlugin para cambios de texto. Importa y registra solo los plugins que use cada módulo. Usa las rutas `gsap/MorphSVGPlugin` y `gsap/MotionPathPlugin` para los plugins de formas y trayectorias. Limpia timelines y listeners al desmontar.
- **Matter.js** para gravedad, rebotes y colisiones en dos dimensiones. Controla el paso de simulación y detén o limpia el motor fuera de vista o al desmontar.
- **D3.js** para escalas, formas, mapas y gráficas a medida. Importa las funciones utilizadas, conserva los componentes de gráficas vigentes y deja que React gestione su DOM cuando corresponda.
- **Three.js** para 3D, iluminación y partículas. Carga la escena y sus extensiones bajo demanda, ajusta la resolución y libera geometrías, materiales, texturas y el renderizador. Incluye una alternativa para WebGL no disponible.
- Evalúa también CSS, SVG, Canvas y las API nativas. Conserva las versiones compatibles y evita actualizar paquetes ajenos a la tarea. Carga los módulos pesados cuando la función lo necesite y aprovecha las importaciones selectivas y el tree shaking. Mantén los recursos en el sitio y respeta las licencias.

## Presupuesto, arquitectura y validación

- Presupuesto adicional de $0 MXN. Conserva el repositorio privado y trabaja en `main` para cambios autorizados. Usa las configuraciones de compilación y despliegue vigentes. Mantén la compatibilidad con Cloudflare Pages y Apache según la arquitectura del proyecto. Valida antes de publicar y agrupa los cambios cuando sea viable.
- Mantén la ejecución pública sin CDN, API de terceros ni dependencia de servicios externos. Evita servicios, suscripciones, créditos y funciones de pago. Mantén desactivados GitHub Actions, hooks, revisiones automáticas, telemetría y auditorías programadas.
- Haz verificaciones proporcionales al cambio. Para dependencias, instala desde `package-lock.json`, verifica las importaciones y ejecuta `npm run build` una vez. Repite la compilación si hace falta comprobar una corrección. Aprovecha el navegador disponible cuando aporte evidencia y evita reinstalar Playwright o axe-core. Publica un cambio de dependencias tras una compilación correcta y reporta cualquier comprobación pendiente.
