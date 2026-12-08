# BITÁCORA: THE GUNNERS

Registro del desarrollo por fases. Se actualiza al cerrar cada fase. El roadmap original está en [plan.md](plan.md).

| Fase | Estado | Fecha |
|---|---|---|
| 1. Investigación y dirección visual | ✅ Aprobada | 2026-12-03 |
| 2. Setup y arquitectura | ✅ Aprobada | 2026-12-03 |
| 3. Design system | ✅ Aprobada | 2026-12-03 |
| 4. Home y contenido real | ✅ Aprobada | 2026-12-03 |
| 5. Motion design | ✅ Aprobada | 2026-12-03 |
| 6. Interacciones avanzadas y 3D (escena 3D descartada) | ✅ Aprobada | 2026-12-03 |
| 7. Contenido editorial, páginas internas e integración FPL | ✅ Entregada, **esperando aprobación** | 2026-12-03 |
| 8. QA y publicación | ⏳ Pendiente | |

---

## Fase 1: Investigación y dirección visual (2026-12-03)

**Objetivo:** analizar arsenal.com y definir una dirección artística original antes de escribir código.

**Entregables:**
- [DESIGN.md](DESIGN.md): análisis de referencia, propuesta "Mármol y Grada", paleta con contraste WCAG calculado, sistema tipográfico, retícula, fotografía, estructura con wireframes, política de datos y microinteracciones.
- [MOTION.md](MOTION.md): principios, tokens (eases y duraciones), coreografía de intro, hero, scroll, interacciones y Three.js, adaptación por dispositivo y reduced-motion, rendimiento, y avance de la arquitectura GSAP.

**Decisiones tomadas con el usuario:**
- **Imágenes:** Unsplash, Pexels y Wikimedia Commons. Nada de arsenal.com ni el escudo.
- **Contenido:** datos públicos reales con fecha de corte. Los fixtures y resultados se marcan como muestra y no se inventan estadísticas.
- **Idioma de la interfaz:** español. La documentación también va en español.

**Decisiones de diseño:**
- **Tipografías:** las oficiales (Northbank, Chapman y Rocastle, de David Rudnick) se sustituyen por Archivo Variable, Atkinson Hyperlegible Next y Grenze Gotisch.
- **Gesto único del sitio:** la cortina roja (`#DB0007`), usada como máscara del preloader, del menú, de las transiciones y de los revelados.
- **Rojo sobre negro:** da 3,49:1, así que solo se usa en texto grande.

**Verificaciones:**
- Contrastes calculados con la fórmula de luminancia relativa WCAG (Node).
- Versiones estables comprobadas para la Fase 2:
  - vue 3.5.47, vite 8.4.1 (Node ≥22.12; el entorno tiene Node 24.18), @vitejs/plugin-vue 6.1.1.
  - gsap 3.15.1, lenis 1.3.30, three 0.187.0.
  - vue-router 5.6.1, typescript 7.0.2, vue-tsc 3.3.14 (peer `typescript >=5`; probar en la Fase 2).

**Espécimen visual (añadido 2026-12-03):** [especimen.html](especimen.html), un único HTML que se abre directamente en el navegador. Las fuentes se cargan desde Google Fonts solo para el espécimen; en la Fase 2 se autohospedan.
- **Contenido:**
  - Paleta con muestras y la proporción 60/30/10.
  - Contraste aplicado a texto real.
  - Archivo con los deslizadores de los ejes `wdth` y `wght`.
  - La escala fluida completa.
  - Atkinson con sus pesos.
  - Grenze Gotisch sobre azul.
  - El reloj con cuenta regresiva de muestra.
  - La lista de leyendas con su retrato tipográfico al hacer hover.
  - Botones y foco.
  - Demo de la cortina roja (botón "Ver la cortina").
- **Revisado con capturas** en headless Chromium a 1440 y 390 px. Se corrigió:
  - Las tildes que chocaban entre líneas del display (regla nueva en DESIGN.md §4).
  - "FÚTBOL" cortado en móvil.
  - El reloj desbordado en desktop.
  - "Arsenal Blue" desbordado en su muestra.
  - El footer truncado.

**Pendiente o abierto:**
- Ubicación exacta de la escena Three.js (Fase 6).
- Duotono por filtro SVG o preprocesado en el build (Fase 7).
- Verificar los datos reales de plantilla y legado con sus fuentes (Fase 4).

**Siguiente paso:** aprobada; se pasó a la Fase 2.

---

## Fase 2: Setup y arquitectura (2026-12-03)

**Objetivo:** dejar lista una base Vue 3 + TypeScript + Vite + GSAP + Lenis, modular y verificada, sin construir todavía la landing.

**Entregables:**
- [ARCHITECTURE.md](ARCHITECTURE.md): stack y versiones, estructura, design system en código, GSAP, Lenis, router, convenciones, guía para crear una animación y verificación.
- El proyecto: `package.json`, configuración de Vite y TypeScript, y `src/`:
  - `router/`: rutas.
  - `animations/`: `gsap.ts` y `tokens.ts`.
  - `composables/`: `useGsap` y `useLenis`.
  - `styles/`: `fonts`, `gothic`, `tokens` y `base`.
  - `views/`: placeholders.
- `scripts/smoke.mjs`: test de integración sin dependencias (Chromium + CDP).

**Auditoría inicial:** solo existían los documentos de la Fase 1 (DESIGN.md, MOTION.md, BITACORA.md, plan.md y especimen.html). No había código ni `package.json`. Se conservan todos sin cambios, salvo esta bitácora.

**Versiones instaladas (exactas):**
- Dependencias: vue 3.5.47, vue-router 5.6.1, gsap 3.15.1, lenis 1.3.30 y @fontsource-variable 5.3.0 (archivo, atkinson-hyperlegible-next y grenze-gotisch).
- Desarrollo: vite 8.4.1, @vitejs/plugin-vue 6.1.1, typescript 6.0.3, vue-tsc 3.3.14, @vue/tsconfig 0.9.1 y @types/node 26.6.11.
- Entorno: Node 24.18 y npm 11.16.

**Decisiones:**
- **TypeScript 6.0.3 en lugar de 7.0.2,** que es lo que se había previsto en la Fase 1. vue-tsc 3.3.14 falla con TS 7 (`ERR_PACKAGE_PATH_NOT_EXPORTED`: la 7 es nativa y no trae API JS). Se revisará cuando vue-tsc lo soporte.
- **Rutas en español como canónicas** (DESIGN.md §7). Las del brief en inglés (`/squad`, `/matchday`, `/stories`, `/heritage`) funcionan como `alias`. También están `/historias/:slug` y el 404, que DESIGN.md documenta.
- **Sin Pinia.** No hay estado compartido que lo justifique.
- **Plugins GSAP:** ScrollTrigger, SplitText, Flip y Observer vienen incluidos en `gsap` 3.15.1.
- **Fuentes:** `@font-face` propios, solo con el subset latin. Se precarga solo Archivo (archivo `wdth`, ejes 62–125 y 100–900), y el build usa la misma URL para el preload y para el CSS. La gótica se carga solo en el chunk de Legado.
- **Placeholders:** una sola `PlaceholderView` para todas las rutas, más `HeritageView` para probar la carga de la gótica por ruta. La navegación de `App.vue` es provisional.
- **Favicon vacío** (`data:,`) hasta la Fase 8, para que no aparezca un 404 en consola.

**Verificaciones:**
- `npm run typecheck`: sin errores.
- `npm run build`: sin errores ni avisos. El JS principal pesa 261 KB (98,5 KB gzip: Vue, router, GSAP con 4 plugins y Lenis). Cada vista va en su propio chunk de menos de 1 KB.
- `npm run smoke`: 25 de 25 comprobaciones en 5 ejecuciones seguidas.
  - Rutas: las 14 rutas y alias, con recarga directa en producción, y el slug llega a la vista.
  - Fuentes: la gótica solo se carga en Legado, y Archivo una sola vez.
  - Navegación en cliente: cambia título y vista, y el scroll vuelve a 0.
  - GSAP: los plugins funcionan y `useGsap` cumple su ciclo (scope, condiciones, re-ejecución al pasar a móvil y limpieza al desmontar).
  - Lenis: activo por defecto, destruido y recreado con reduced-motion; `stop`/`start` funcionan.
  - Consola: sin errores ni avisos.
- **Fallo encontrado y corregido:** tras navegar, el scroll a veces no volvía a 0. Lenis ignora `scrollTo(0)` si su `targetScroll` ya vale 0 y aún no ha recibido el evento de un scroll nativo reciente. `resetScroll` ahora hace primero el scroll nativo y después sincroniza Lenis.
- **Capturas** con Chromium headless a 1440 y 390 px: Archivo `wdth` 62, Atkinson y Grenze se pintan bien, y las tildes no chocan. Se quitó un `mix-blend-mode` de la nav provisional que sacaba un color fuera de la paleta sobre el azul.

**Pendiente o abierto:**
- Fallbacks de fuente con `size-adjust` contra el CLS (Fase 3, como indica DESIGN.md).
- Flip y Observer van en el chunk principal. En la Fase 7 se valorará registrarlos solo en Plantilla y Legado.
- La cortina en las transiciones de página sustituirá el reseteo de scroll actual del `afterEach` (Fase 5).
- El hosting tendrá que reescribir todas las rutas a `index.html` por `createWebHistory` (Fase 8).
- `npm run smoke` necesita la variable `CHROME` con la ruta a un Chromium. En esta máquina: `~/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome`.
- Datos reales de plantilla y legado (Fase 4).

**Siguiente paso:** aprobada; se pasó a la Fase 3.

---

## Fase 3: Design system y componentes (2026-12-03)

**Objetivo:** convertir «Mármol y Grada» en un sistema de componentes Vue 3 + TypeScript reutilizables, responsive y accesibles, con la navegación de cortina roja y un playground en `/design-system`. No se construye la Home ni la coreografía de la Fase 5.

**Auditoría inicial:** se reutiliza toda la base de la Fase 2:
- Tokens, `.grid`, superficies, `.display`, `.nums`, `:focus-visible` y reduced-motion de `base.css`.
- `useGsap`, `useLenis` y `stop`/`start`.
- `EASE`/`DUR`/`STAGGER` y el router.

No se ha duplicado ninguna infraestructura. La nav provisional de `App.vue` se sustituye. El footer provisional se mantiene hasta la Fase 4.

**Entregables (19 componentes, 2 composables, 1 vista):**
- **`components/ui/`:** BaseButton, BaseLink, DisplayTitle, DisplayNumber (números deportivos), TextBody, SectionLabel, Eyebrow y SectionWrapper.
- **`components/layout/`:** SiteHeader, MenuButton y MenuOverlay (menú-cortina).
- **`components/editorial/`:** ImageReveal, ImageCaption, StoryCard y EditorialCard.
- **`components/football/`:** TeamBadge, MatchCard, PlayerCard y CountdownClock.
- **Composables:** `useMenu` (ref de módulo, sin Pinia) y `useCountdown` (con la función pura `timeLeft`).
- **`data/types.ts`:** Team, Match, Player, Story, ImageAsset y Attribution. Solo son tipos; los datos reales llegan en la Fase 4.
- **`views/DesignSystemView.vue`:** en `/design-system`, con las 8 categorías (Colors, Typography, Buttons, Navigation, Editorial, Football, Interaction states y Responsive examples).
- **Fallbacks de fuente con `size-adjust`:** era un pendiente de la Fase 2.
- **Documentación:** ARCHITECTURE.md §4 (catálogo de componentes, convenciones, menú y cuenta regresiva) y DESIGN.md §4 (valores de los fallbacks y regla de etiquetas).

**Decisiones con el usuario:**
- `/design-system` existe en dev y en prod, sin enlazar. En la Fase 8 se decide si se retira.
- Las imágenes del playground son placeholders SVG que muestran su proporción, sin fotos reales.

**Decisiones de diseño y técnicas:**
- **Menú con `<dialog>` + `showModal()`:** el navegador ya aporta el resto de la página inerte, Escape (evento `cancel`) y la devolución del foco, sin librerías ni trampa de foco escrita a mano.
  - La animación es una sola timeline: `play()` para abrir y `reverse()` acelerada a 0.5s para cerrar, desde donde esté.
  - El scroll se bloquea con Lenis parado más `:root:has(dialog.menu[open]) { overflow: hidden }`, que cubre reduced-motion.
  - SiteHeader se reutiliza dentro del menú (`inMenu`), así que la marca y el botón no se mueven al abrir.
- **`ContentGrid` no se crea:** `.grid` y SectionWrapper ya lo cubren. Está documentado.
- **`Eyebrow` y `SectionLabel` en sentence case y peso 600,** no en mayúsculas espaciadas, para respetar la lista «Qué evitar» de DESIGN.md §2. El rojo en texto pequeño solo va sobre marfil. La etiqueta «Dato de muestra» sobre oscuro va en marfil con un filete rojo.
- **`EditorialCard`** se inspira en la referencia de doble página de revista: titular display sobre la foto y panel rojo lateral opcional. El titular se apoya en un velo negro sólido al 50%, que da ≥3:1 para display marfil sobre cualquier foto, sin gradientes.
- **`ImageReveal`** lleva el revelado básico de MOTION.md §3C: franja roja, `clip-path` y la foto de 1.15 a 1.
  - Un ScrollTrigger `once` por instancia dentro de `useGsap`.
  - Sin movimiento con reduced-motion y ×0.8 en móvil.
  - El preset compartido `revealImage` se extraerá en la Fase 5, cuando tenga más de un uso.
- **PlayerCard** usa container queries (`cqi`): el tamaño del nombre y del dorsal depende del ancho de la tarjeta y no del viewport. Sin retrato, muestra el retrato tipográfico de DESIGN.md §6.
- **Tokens nuevos:** son alias o traducciones, sin colores nuevos.
  - `--bg` y `--fg` por superficie.
  - `--ease-ui`, `--ease-reveal`, `--dur-xs` y `--dur-s`, que traducen `animations/tokens.ts` a CSS.
  - La clase `.card-link`, el enlace estirado que comparten las tarjetas.
- **Fallbacks métricos** medidos en Chromium contra Arial (Liberation Sans es compatible): display al 70,9% y texto al 99,5%, más los overrides de ascent y descent (DESIGN.md §4).

**Verificaciones:**
- `npm run typecheck`: sin errores.
- `npm run build`: sin errores ni avisos.
  - JS principal: 266,7 KB (100,9 KB gzip). Antes eran 261 KB y 98,5 KB; la diferencia es la cabecera y el menú, que están en todas las rutas.
  - El playground va en su propio chunk: 25,3 KB de JS y 11,3 KB de CSS.
- `npm run smoke`: 30 de 30 en 10 ejecuciones seguidas con el código final.
  - **Corrección:** la Fase 2 anotó «25 de 25», pero el script tenía **24** comprobaciones (14 rutas, 3 de fuentes, 1 de navegación, 5 de GSAP/Lenis y 1 de consola). Las 24 siguen pasando sin cambios en ninguna.
  - Se añaden 6:
    - Accesibilidad básica de `/design-system`: un h1, `alt`, nombres accesibles, ids únicos y `lang`.
    - Sin desbordamiento horizontal a 1440, 1024, 768 y 390.
    - Menú con teclado: foco dentro, Tab no llega a la página, Escape cierra y devuelve el foco, scroll bloqueado y Lenis parado.
    - Menú: navegar desde él lo cierra.
    - Menú con reduced-motion.
    - `useCountdown`: cálculo, parada en cero y limpieza del intervalo al desmontar.
  - La comprobación de consola (sin errores ni avisos) cubre también todas las nuevas.
- **Capturas** con Chromium headless de `/design-system` a 1440, 1024, 768 y 390, y del menú (a mitad de cortina, abierto y con foco de teclado) a 1440 y 390. En la revisión se corrigió:
  - Los nombres de PlayerCard a `--fs-h2` se solapaban en rejillas estrechas; ahora usan `cqi`.
  - La etiqueta del placeholder chocaba con el titular superpuesto.
  - El contorno de foco de los destinos del menú ocupaba todo el ancho; ahora usa `fit-content`.
  - Las muestras de color y los jugadores van a 2 columnas en móvil.
- **Fallo de herramienta encontrado:** con vue-tsc 3.3.14, un atributo estático con `//` en un componente (`<BaseLink href="https://…">`) rompe la inferencia de tipos del resto del template, con errores falsos de `Property 'value' does not exist`. Se aisló por bisección. Solución: enlazar la URL (`:href`). Queda documentado en ARCHITECTURE §4.

**Pendiente o abierto:**
- Header sticky o que se oculte al hacer scroll, y la cortina en las transiciones de página (Fase 5). Hoy el header es `absolute`.
- El próximo partido en pequeño dentro del menú (DESIGN.md §7) necesita datos reales (Fase 4).
- Fotos reales (`images.ts`) en la Fase 4, y duotono en la Fase 7.
- Extraer `curtain` y `revealImage` a `src/animations/` cuando tengan un segundo uso (Fase 5).
- Si `/design-system` se mantiene en producción (Fase 8).
- El hover no se ha podido comprobar en las capturas: Chromium headless informa `hover: none`, así que muestra el estado táctil (subrayados visibles). Queda pendiente revisarlo con ratón real.

**Siguiente paso:** aprobada (el usuario pidió la Fase 4); se pasó a la Fase 4.

---

## Fase 4: Home y contenido real (2026-12-03)

**Objetivo:** construir la Home de «Mármol y Grada» (Hero, Matchday, Squad, Latest Stories, Heritage y Footer) con los componentes de la Fase 3, con datos reales separados de la presentación y con fotos optimizadas. Sin coreografía, que es de la Fase 5.

**Auditoría inicial:**
- Se reutilizan los 19 componentes de la Fase 3. ImageReveal, StoryCard, PlayerCard, MatchCard, CountdownClock, SectionWrapper, SectionLabel, DisplayTitle, DisplayNumber, TextBody, BaseButton y BaseLink se usan tal cual.
- ImageReveal e ImageCaption se amplían sin romper su API.
- Las 9 fotos de `imagen/` se revisaron una a una: contenido, dimensiones, EXIF y procedencia buscada en Commons, Unsplash y Flickr.

**Decisión del usuario sobre las imágenes:**
- Las fotos de `imagen/` vienen de [flickr.com/photos/officialarsenal/albums](https://www.flickr.com/photos/officialarsenal/albums/). El proyecto es personal y no se publica por ahora.
- Además se descargaron dos originales de Wikimedia Commons.

**Inventario de imágenes:**

| Archivo de origen | Nombre | Sección | Original (px) | Procedencia |
|---|---|---|---|---|
| `cancha.jpeg` | `hero-grada` | Hero | 5160×3440 | Flickr Official Arsenal (según el usuario) |
| `qWms…jpeg` | `saka` | Plantilla (destacado) | 5000×3334 | Flickr Official Arsenal (según el usuario) |
| `commons_London_Emirates_Stadium_arsenal.jpg` | `emirates-aereo` | Historias (principal) | 4241×3176 | [Commons](https://commons.wikimedia.org/wiki/File:London_Emirates_Stadium_arsenal.jpg), verificada |
| `5321_Emirates_InteriorVacant_Day1_HuftonCrow.jpg` | `estadio-vacio` | Historias | 1920×1080 | Flickr Official Arsenal (según el usuario) |
| `arsenal-stadium-tour-changing-rooms-golden-tours.jpg` | `vestuario` | Historias | 1280×720 | Flickr Official Arsenal (según el usuario) |
| `commons_Arsenal_Stadium_east_stand_2024-04-26.jpg` | `highbury-east-stand` | Legado | 4032×3024 | [Commons](https://commons.wikimedia.org/wiki/File:Arsenal_Stadium_east_stand_2024-04-26.jpg), verificada |

**Fotos descartadas:**
- `10052748336_da8809d23a_c.jpg` (800×554): tiene poca resolución y repite la aérea de Müseler.
- `826127.jpg` (728×485) y `stadium_por_fuera.webp` (1200×900): el escudo es el protagonista (DESIGN.md §6).
- `5321_Emirates_Exterior…jpg` (1920×1081): queda en reserva para las páginas internas.
- `London_Emirates_Stadium_arsenal.jpg` (1280×959): se sustituye por el original de Commons a 4241 px.

**Entregables:**
- **Datos (`src/data/`):**
  - `images.ts`: el inventario, con alt, srcset y encuadre.
  - `matches.ts`, `squad.ts`, `stories.ts` y `heritage.ts`, cada uno con `asOf` y `sources`.
  - `navigation.ts`.
  - Tipos: `Source` y `Attribution`; `ImageAsset` añade `srcset`, `avifSrcset`, `sizes` y `focus`.
- **Componentes:**
  - `components/home/`: HomeHero, HomeMatchday, HomeSquad, HomeStories y HomeHeritage.
  - `layout/SiteFooter` y `ui/DataNote`.
  - Vista `HomeView`. `utils/date.ts` sirve a MatchCard, al hero y al menú.
- **Menú:** muestra el próximo partido en pequeño, que era un pendiente de la Fase 3 (DESIGN.md §7).
- **Pipeline de imágenes:** `scripts/images.sh` con ImageMagick, sin dependencias npm nuevas. Genera AVIF y WebP en `src/assets/img/` (36 archivos, 4,6 MB en total; cada visita descarga solo la variante que necesita).
- **Capturas:** `capturas/fase-4/`:
  - Home a 1440, 1024, 768 y 390.
  - Home a 390 con reduced-motion.
  - Menú a 1440 y 390.

**Datos verificados (fecha de corte 2026-12-03):**
- **Próximo partido:** Tottenham Hotspur – Arsenal, Premier League, domingo 6 de diciembre de 2026 a las 16:30 (UK), Tottenham Hotspur Stadium. Fecha, hora y rival coinciden en Wikipedia (temporada 2026–27) y ESPN UK. El estadio sale de Wikipedia.
- **Resultados confirmados por las dos fuentes:**
  - Brentford 1–1 Arsenal (2 de diciembre).
  - Arsenal 2–2 Manchester City (29 de noviembre).
- **Resultado excluido:** Arsenal 1–1 Borussia Dortmund (Champions, 24 de noviembre). ESPN lo da, pero en Wikipedia no se pudo leer el marcador.
- **Plantilla:** dorsal, posición y nacionalidad de 7 jugadores, cruzados entre las páginas de Wikipedia de la temporada 2026–27 y de Arsenal F.C.
  - Saka 7, Raya 1, Saliba 2, Gabriel 6, Ødegaard 8, Rice 41 y Gyökeres 14.
  - Sin estadísticas.
- **Legado:** 1886 Dial Square, 1913 Highbury (2–1 al Leicester Fosse), 1936 East Stand, 2003–04 los Invencibles (38 partidos: 26 victorias y 12 empates) y 2006 el Emirates (22 de julio; 60.704 asientos). Cada hito enlaza su fuente.
  - No se cita al arquitecto de la East Stand: ninguna fuente leída lo atribuye con claridad.
- **Historias:** tres piezas editoriales propias, rotuladas «Pieza del proyecto» y «no noticias oficiales». Las cifras que citan (2006, 60.704) tienen fuente.

**Decisiones de diseño y técnicas:**
- **Hero:**
  - Usa `<picture>` directo (eager y `fetchpriority=high`), porque cambia de proporción: 4:5 por debajo de 1024 y pantalla completa a partir de ahí.
  - El titular va sobre el velo negro sólido al 50%.
  - La entradilla y el próximo partido van sobre negro sólido, porque el texto pequeño no puede depender de la foto.
- **Plantilla:** composición asimétrica. Saka va con retrato grande y 6 jugadores con retrato tipográfico, en 2 columnas en móvil, 2 en tablet y 3 en desktop. La lista con retrato que sigue al cursor es de la Fase 5.
- **Gótica:** también en la Home, solo en el título de la sección Legado (wireframe de DESIGN.md §7). Viaja únicamente en los chunks de Home y Legado.
- **`sizes`:** compensa el recorte de `object-fit: cover`. Una foto apaisada en una caja 4:5 se pinta unas 1,9 veces más ancha que la caja, así que sin esa compensación el navegador elegiría una variante demasiado pequeña.
- **Titulares con `<br>`:** llevan un espacio antes del salto (`Más allá <br />del fútbol`), para que el texto accesible no quede pegado («alládel»).
- **Menú:** los destinos bajan de `18svh` a `15svh`, para que quepan el próximo partido y los 5 destinos en 900 px de alto.

**Fallos encontrados y corregidos:**
- **CLS de 0,552 en la Home a 1440** (lo detectó el smoke test nuevo). La app se montaba antes de resolver la vista diferida: el footer se pintaba arriba y saltaba al llegar la Home. `main.ts` ahora monta tras `router.isReady()`: el CLS medido en la Home baja a 0 a 1440 y a 390.
- **Años de Legado montados sobre el texto:** la columna de `5ch` se medía con la fuente del texto. Pasa a `auto`; los años tienen cifras tabulares, así que la columna mide lo mismo en todos.
- **Marca del footer cortada por la derecha en desktop:** su tamaño se calcula ahora con `cqi` y descuenta los márgenes.
- **El smoke test fallaba si había un `npm run dev` abierto:** Vite 8 bloquea un segundo dev server del proyecto. El smoke pasa `--bypass-lock` a su propio servidor, que usa otro puerto.
- **Error del test, no de la app:** `innerText` aplica `text-transform`, así que se compara con `textContent`.

**Verificaciones:**
- `npm run typecheck`: sin errores.
- `npm run build`: sin errores ni avisos.
  - JS principal: 269,5 KB (102,0 KB gzip). Antes eran 266,7 y 100,9; la diferencia es el footer, el próximo partido del menú y `matches.ts`.
  - La Home va en su propio chunk: 10,9 KB de JS (4,0 KB gzip), más 4,6 KB de CSS y `images.ts` con 5,5 KB.
- `npm run smoke`: **40 de 40** con el código final, en 4 ejecuciones seguidas, más 5 previas al último ajuste del menú.
  - Las 30 anteriores siguen pasando. Se ajustan dos: la gótica se espera en `/` y `/legado`, y la comprobación de fuentes del home ya no exige que falte la gótica.
  - Se añaden 10:
    - Home: un h1, las 6 secciones y `lang`.
    - Imágenes: `alt`, `width` y `height`; el hero `eager`, con `fetchpriority=high` y servido en AVIF; el resto `lazy`.
    - Sin desbordamiento a 1440, 1024, 768 y 390.
    - CLS menor de 0,1 a 1440 y 390.
    - Todas las fotos reveladas tras recorrer la página.
    - Enlaces internos válidos (router en dev), los externos con `noopener` y las anclas existentes.
    - Estados de Matchday: sin partido, partido empezado, sin resultados y con cuenta regresiva.
    - Home con reduced-motion: fotos sin animar.
    - El menú muestra el próximo partido y su enlace lleva a `#partido`.
    - Solo las fotos de Wikimedia Commons muestran atribución.
- **Revisión visual:** con capturas a 1440, 1024, 768 y 390 y del menú. Se corrigieron los tres fallos visuales descritos arriba.

**Pendiente o abierto:**
- **Páginas internas** (fichas, `/partidos`, `/historias/:slug` y `/legado` completo): siguen como placeholder. Los enlaces de la Home resuelven a rutas válidas, pero muestran el placeholder.
- **Los datos son una foto fija a fecha 2026-12-03:** hay que actualizar `matches.ts` tras cada jornada. Cuando pase el `kickoff`, la Home muestra «El partido ya ha empezado».
- **Fase 5:**
  - Coreografía del hero (líneas, eje `wdth`, parallax).
  - Pin del reloj.
  - Lista de la plantilla con retrato que sigue al cursor.
  - Header sticky.
  - Cortina entre páginas.
- **Duotono de las fotos** (Fase 7). Hoy van a color.
- **Hover con ratón real:** sigue sin revisar (en headless se ve el estado táctil).

**Siguiente paso:** aprobada (el usuario pidió la Fase 5); se pasó a la Fase 5.

---

## Fase 5: Motion design (2026-12-03)

**Objetivo:** implementar el sistema de movimiento de MOTION.md sin tocar la identidad visual, sin Three.js y sin dependencias nuevas:
- La cortina roja entre rutas.
- El preloader.
- La secuencia de entrada del hero.
- Los revelados al hacer scroll.
- El header al hacer scroll.
- El pulido de hover, foco y active.

**Auditoría inicial:**
- Se leyeron DESIGN.md, MOTION.md, ARCHITECTURE.md y esta bitácora, y todos los componentes y composables.
- Antes de esta fase solo tenían movimiento `ImageReveal` (franja roja) y el menú-cortina.
- Se reutilizan:
  - `useGsap`: contexto con matchMedia y limpieza al desmontar.
  - Los tokens `EASE`, `DUR`, `STAGGER`, `listStagger` y `MEDIA`.
  - `useLenis().resetScroll()` y `useMenu`.
  - El patrón de ImageReveal (`once` y ×0.8 en móvil).

**Decisiones del usuario:**
- **Preloader:** se incluye, como en MOTION.md §3A.
- **«Reloj» del Hero:** en el Hero entra la fecha y hora del próximo partido. La cuenta regresiva revela sus dígitos al hacer scroll en Día de partido, con pin en desktop.
- **Cursor propio y lista de la plantilla con retrato flotante:** pasan a la Fase 6, porque solo Saka tiene foto.

**SplitText:**
- Viene dentro del paquete `gsap` 3.15.1, ya instalado. No se añade nada.

**Entregables:**
- **`src/animations/curtain.ts`:** la cortina compartida, con `cover`, `coverNow`, `reveal`, `hold` y `whenRevealed`.
- **`src/animations/reveal.ts`:** `revealLines`, `revealLinesOnScroll`, `revealItems` y `afterFonts`.
- **`components/layout/AppPreloader.vue`:** el preloader.
- **App.vue:** el elemento de la cortina.
- **Router:** guards `beforeEach`, `beforeResolve`, `afterEach` y `onError`, en lugar del antiguo `afterEach`.
- **Coreografía en componentes:**
  - HomeHero: entrada y parallax.
  - DisplayTitle: prop `reveal`.
  - HomeMatchday y CountdownClock: máscara de los dígitos y pin.
  - HomeSquad y HomeHeritage: stagger de las listas.
  - SiteHeader: fija, con ocultar y mostrar.
  - PlayerCard, StoryCard e ImageReveal: hover, foco y active.
- **Smoke test:** 10 comprobaciones nuevas; ver «Verificaciones».
- **Capturas y grabaciones (`capturas/fase-5/`):**
  - Vídeos:
    - `intro-preloader-hero-1440.mp4`
    - `transicion-rutas-1440.mp4`, con atrás y adelante.
    - `navegacion-rapida-1440.mp4`
    - `menu-y-navegacion-1440.mp4`
    - `scroll-home-1440.mp4`
    - `hover-tarjetas-1440.mp4`
    - `scroll-home-390.mp4`
    - `transicion-rutas-390.mp4`, desde el menú y con atrás.
    - `reduced-motion-390.mp4`
  - PNG:
    - `hero-{1440,1024,768,390}`
    - `reloj-{1440,1024,768,390}`
    - `hover-jugador-1440` y `hover-historia-1440`
    - `header-solido-1440`
    - `reduced-motion-390`
- **Documentación:** ARCHITECTURE.md (estructura, sistema de movimiento, router y smoke) y MOTION.md 1.1 (decisiones marcadas como «Fase 5»).
- **Versión:** 0.5.0.

**Decisiones de movimiento:**
- **Cortina entre rutas:**
  - `cover()` arranca en `beforeEach` sin esperarla, así que el chunk de la vista se descarga mientras sube. `beforeResolve` la espera.
  - El scroll se resetea bajo la cortina, antes de montar la vista nueva. Así sus ScrollTriggers se calculan ya con el scroll en 0.
  - Un segundo clic no salta al final: la cortina sigue o se invierte desde su valor actual, sin saltos.
  - Cada promesa se resuelve con `onComplete`, con `onInterrupt` o, como mucho, por un temporizador de seguridad.
  - Si la navegación se aborta o falla un chunk, la cortina se retira.
- **Menú abierto al navegar:** la cortina se pone debajo del menú al instante (`coverNow`). Al retirarse el menú se pasa de rojo a rojo, sin ver la vista vieja.
- **Reduced-motion:**
  - No hay cortina ni movimiento espacial. El preloader se funde en 0,2 s y el header no se oculta.
  - Todos los estados iniciales los pone JS, así que el contenido nunca depende de que corra una animación.
- **Hero:**
  - Timeline pausada que arranca cuando sale la cortina, con un arranque de seguridad a los 4 s.
  - Foto por clip-path desde abajo con zoom de 1.25 a 1, h1 por líneas y secundarios con stagger de 0.05.
  - Parallax de salida 12/−20 en desktop, la mitad en tablet y nada en móvil.
- **Titulares:** se dividen solo al entrar en pantalla y se revierten al terminar.
  - Antes de dividir, el titular solo baja a opacidad 0: sigue en el árbol de accesibilidad y su foco lo trae a pantalla.
  - Los titulares con un enlace dentro no se dividen, porque el revert reescribe el innerHTML y el RouterLink perdería sus listeners.
- **Listas (plantilla, resultados y legado):** clip-path de arriba abajo con `listStagger` y `clearProps` al acabar, para no recortar los anillos de foco.
- **Reloj:** los dígitos suben con scrub hasta que el reloj llega al centro; ahí se fija medio viewport. En tablet y móvil se revela una vez.
- **Header:**
  - Fija.
  - Transparente hasta 64px de scroll.
  - Después, barra negra sólida (fondo por opacidad), oculta al bajar y visible al subir.
  - Siempre visible con `:focus-within`.
- **Hover y foco:**
  - El retrato tipográfico se enmarca en rojo.
  - Las fotos hacen zoom a 1.04, solo cuando su revelado ha terminado (`is-revealed`), para no competir con GSAP.
  - Al pulsar, `scale(.99)`.
  - El foco de teclado en el enlace de la tarjeta (`:has(.card-link:focus-visible)`) da el mismo estado que el hover.

**Problemas encontrados y corregidos:**
- **CLS de 0,32 en la Home a 1440:** lo causaba la animación del eje `wdth` del titular. Al ensancharse, las líneas ya divididas se partían de nuevo dentro de la máscara y el hero crecía de 900 a 1359 px. Se descarta la animación del eje (MOTION.md §3B) y el CLS vuelve a 0.
- **Los titulares divididos desde el montaje rompían la accesibilidad.** Un enlace dentro de un titular quedaba partido y con `aria-hidden` hasta hacer scroll (lo detectó el test del design system). Ahora se divide al entrar y solo si no hay elementos dentro.
- **Reloj vacío al acercarse.** Los dígitos solo se revelaban durante el pin. Ahora suben mientras el reloj se acerca y el pin solo sostiene.
- **Avisos «GSAP target .preloader__bar not found».** Los tweens del contador se creaban fuera del contexto y seguían tras retirar el preloader. Ahora se crean con `ctx.add` y se revierten antes del `v-if`.
- **Filete rojo del hover invisible:** se dibujaba fuera de la caja, que tiene `overflow: hidden`. Ahora va dentro, a 2px.
- **La cortina se veía con reduced-motion:** `cover()` la ponía a 1 al instante. Ahora se queda en 0.
- **Ajustes del smoke test** (ninguna comprobación se elimina):
  - El test de `useGsap` contaba todos los ScrollTriggers de la página, y la Home de fondo crea y revierte los suyos al cambiar de breakpoint (el pin). Ahora cuenta solo los del componente de prueba.
  - El test de atrás y adelante daba falsos fallos, por dos motivos:
    - `Page.navigate` puede volver antes de que el documento nuevo sustituya al anterior.
    - La URL cambia antes que la vista (popstate).
  - Ahora navega solo en cliente y espera también al título.

**Verificaciones:**
- `npm run typecheck`: sin errores.
- `npm run build`: sin errores ni avisos.
  - JS principal: 273,2 KB (103,4 KB gzip). Antes eran 269,5 y 102,0.
  - Chunk de la Home: 12,7 KB (4,8 KB gzip). Antes eran 10,9 y 4,0.
  - Sin dependencias nuevas.
- `npm run smoke`: **50 de 50** en tres ejecuciones seguidas con el código final.
  - Las 40 anteriores siguen pasando.
  - Nuevas:
    - Cortina sin destello: un MutationObserver comprueba que, cada vez que cambia la vista, la cortina estaba a 1 o el menú abierto.
    - Navegación rápida: tres clics seguidos acaban en la última ruta en menos de 3 s.
    - Atrás y adelante.
    - Menú abierto al navegar.
    - Navegación abortada por un guard.
    - Preloader: primera visita, tarda menos de 3,5 s (unos 2,26 s medidos), no se repite y una tecla lo salta.
    - Estado final de la Home: sin texto dividido, oculto ni recortado, y el reloj revelado.
    - Header: transparente, se oculta, reaparece y es visible con foco.
    - Reduced-motion: la cortina no se mueve en ningún frame, el hero no se divide y el header no se oculta.
    - ScrollTriggers estables tras ir y volver 3 veces.
  - CLS 0 a 1440 y a 390, y sin desbordamiento a 1440, 1024, 768 y 390.
- **LCP** (imagen del hero, 3 cargas por caso): 190–230 ms con la entrada y 150–190 ms con reduced-motion a 1440. A 390, 160–190 ms en los dos casos. El clip-path del hero no retrasa el LCP de forma apreciable.
- **Revisión visual:**
  - Capturas a 1440, 1024, 768 y 390.
  - Grabaciones fotograma a fotograma de la cortina (clic, atrás, adelante y desde el menú): no aparece la vista vieja en ningún fotograma.
- **Hover con ratón:** se emuló un puntero fino con hover en Chromium (`--blink-settings=primaryHoverType=2,primaryPointerType=4`) y movimientos de ratón por CDP; `(hover: hover) and (pointer: fine)` da true.
  - Se ven el filete rojo y el subrayado de la tarjeta de jugador, y el subrayado y el zoom de la historia.
  - Es una emulación: conviene confirmarlo con un ratón real.

**Pendiente o abierto:**
- **Fase 6:**
  - Lista de la plantilla con retrato flotante (`quickTo`).
  - Cursor propio.
  - Recorrido horizontal de Legado.
  - Escena Three.js.
- **Páginas internas:** siguen como placeholder, como pide el brief. Plantilla → ficha con Flip llegará con ellas.
- **Revisar con ratón real y en un móvil de gama media** el hover, el pin con Lenis y la fluidez (Fase 7: long tasks y 60 fps).

**Siguiente paso:** aprobada (el usuario pidió la Fase 6); se pasó a la Fase 6.

---

## Fase 6: Interacciones avanzadas y experiencia 3D (2026-12-03)

**Objetivo:** cursor propio, lista de la plantilla con retrato flotante, profundidad por puntero y una única experiencia 3D, si aporta valor real. Todo sin tocar la identidad visual ni el sistema de movimiento de la Fase 5. Sin React ni React Three Fiber.

**Auditoría inicial:**
- Se leyeron DESIGN.md, MOTION.md, ARCHITECTURE.md, esta bitácora y los componentes implicados: HomeSquad, PlayerCard, HomeHero, BaseButton, MenuButton, App y el smoke test.
- Se reutilizan:
  - `useGsap`, con la condición `finePointer` que ya existía en `MEDIA`.
  - `EASE`, `DUR` y `revealItems`.
  - `useMenu`, para saber si el menú está abierto.
  - El patrón de tarjeta enlazada y la rejilla de `PlayerCard` como alternativa táctil.
- En `imagen/` había un `david_raya.png` sin registrar y 8 fotos nuevas de Unsplash (exteriores del Emirates). Las de Unsplash no se tocan en esta fase.

**Decisiones del usuario:**
- **Escena 3D: descartada.** Se presentó la propuesta visual de «La tela» (MOTION.md §3E) con su presupuesto. La evaluación: no aporta nada que no consigan una fotografía, GSAP y CSS, y compite con la cortina. **No se instala three.** La propuesta, el presupuesto y el motivo quedan en MOTION.md §3E.
- **Retrato de Raya: sí.**

**Entregables:**
- **`components/layout/AppCursor.vue`:** el cursor propio y el magnetismo.
- **`components/football/SquadIndex.vue`:** la lista con retrato flotante.
- **Cambios en componentes existentes:**
  - `HomeSquad`: elige entre lista y rejilla.
  - `HomeHero`: profundidad por puntero.
  - `MenuButton` y `BaseButton`: `data-magnetic`.
  - `PlayerCard`, `StoryCard` y `EditorialCard`: `data-cursor="Ver"`.
- **Datos:**
  - `images.raya`, con procedencia sin verificar.
  - `portrait` de Raya en `squad.ts`.
- **`scripts/images.sh`:** una cuarta columna opcional aplana la transparencia (Raya sobre `#151515`).
- **Smoke test:** 9 comprobaciones nuevas y 2 recuentos actualizados; ver «Verificaciones».
- **Capturas y grabaciones (`capturas/fase-6/`):**
  - Vídeos:
    - `cursor-estados-1440.mp4`
    - `magnetismo-1440.mp4`
    - `retratos-lista-1440.mp4`
    - `retratos-teclado-1440.mp4`
    - `profundidad-hero-1440.mp4`
    - `reduced-motion-1440.mp4`
  - PNG:
    - `cursor-ver-1440`
    - `retratos-1440`
    - `plantilla-tactil-1024` y `plantilla-tactil-390`
  - Se grabaron con puntero fino emulado. En headless no se pinta el cursor nativo: sobre el texto corrido el punto desaparece y no se ve ningún cursor.
- **Documentación:**
  - MOTION.md 1.2: §3D, §3E y §4.
  - DESIGN.md: §6 (Raya) y §9 (cursor y magnetismo).
  - ARCHITECTURE.md: stack, estructura, catálogo, «Quién anima qué», imágenes y smoke.
- **Versión:** 0.6.0. **Dependencias nuevas: ninguna.**

**Interacciones:**
- **Cursor:**
  - Solo con puntero fino y hover, y sin reduced-motion.
  - Estados: punto de 8px, anillo de 44px sobre enlaces y botones, disco de 72px con «Ver» en piezas enlazadas, y fundido con el cursor nativo sobre texto corrido y formularios.
  - Color por superficie, sin `mix-blend-mode`.
  - El cursor nativo no se oculta hasta el primer movimiento del ratón. Vuelve con el menú abierto, con un toque o un lápiz, y al salir de la ventana.
- **Magnetismo:** solo en `MenuButton` y `BaseButton`. Hasta 8px con la propiedad `translate`, así que el `scale(.97)` del `:active` sigue funcionando.
- **Retratos:**
  - Lista tipográfica por dorsal, solo con puntero fino desde 1024. El resto de filas baja a .35 y el dorsal pasa a rojo; los dos estados son CSS.
  - El retrato vive en la columna derecha: sigue al puntero en vertical y se desplaza en horizontal como mucho un gutter.
  - El cambio de retrato se hace por capas con clip-path, sin frames vacíos.
  - Con teclado, el retrato se ancla a la fila enfocada. Con reduced-motion, se ancla y cambia por opacidad.
- **Profundidad:** solo en el hero, con el titular ±12px y la foto ∓5px. La entradilla y el próximo partido no se mueven.

**Fallbacks:**
- **Táctil, tablet y móvil:** la rejilla de tarjetas de la Fase 5, con toda la información visible y cada tarjeta enlazada. No hay cursor ni profundidad.
- **Reduced-motion:** no hay cursor propio ni profundidad. El retrato se ancla a la fila y cambia por opacidad (0,2 s).
- **Sin JS:** cursor nativo, rejilla y ningún retrato flotante. La lista solo existe si JS decide el modo.
- **Escena 3D:** no existe, así que no necesita fallback.

**Problemas encontrados y corregidos:**
- **El retrato tapaba el nombre que se leía.** La primera versión lo colocaba junto al puntero, encima de la lista. Ahora vive en la columna derecha, que la lista deja libre.
- **Los dorsales de dos cifras se montaban sobre el nombre** («14WIKTOR»). La columna de `3ch` se medía con la fuente del texto. Ahora se mide en función de `--fs-h2`.
- **El dorsal rojo a tamaño de cuerpo no cumplía el contraste** (3,49:1 sobre negro). Pasa a display a `--fs-h2`, que cuenta como texto grande.
- **El retrato no seguía al puntero después de aparecer.** El `overwrite: true` del fundido mataba también los tweens de `quickTo`. Ahora es `'auto'`.
- **Hueco de 8px en el borde derecho del hero.** El `img { max-width: 100% }` global anulaba el margen que se añadió a la foto para la profundidad. Se corrige con `max-width: none`.
- **Vue compiló `:global(html:has(dialog[open])) .cursor` como `html:has(dialog[open])`.** Con el menú abierto se habría fundido todo el documento. Lo detectó el smoke test. La regla va ahora en un bloque sin `scoped`.
- **Regresión de rendimiento por `:has()`.** Con `html.has-cursor:not(:has(dialog[open])) *`, el primer LCP a 390 pasó de ~300 a 670–750 ms y aparecieron long tasks de ~170 y ~80 ms en la carga con CPU ×4. Se repitió en 3 mediciones. Se sustituye por una clase que AppCursor alterna según `useMenu()`, sin `:has()`, y las métricas vuelven al rango anterior. Se comprobó aparte que, con el cursor activo durante toda la carga, la suma de long tasks queda en una mediana de 413 ms frente a 394 ms con él inactivo (8 cargas de cada); las distribuciones se solapan.
- **Raya en la rejilla táctil:**
  - El PNG transparente dejaba ver el fondo `--line`. Se aplana sobre negro en el pipeline.
- **Herramienta:** `Emulation.setEmulatedMedia` no emula `pointer` ni `hover`. El smoke y las grabaciones usan una instancia de Chromium con `--blink-settings`, como en la Fase 5.
- **Ajustes del smoke test** (ninguna comprobación se elimina):
  - La comprobación del menú dejaba el menú abierto si fallaba, y la página inerte arrastraba al resto. Ahora cierra en un `finally`.
  - En reduced-motion se usa la fila 3: en las primeras filas, el retrato anclado se limita, con razón, al borde superior de la lista.
  - El recuento de fugas se hace en reposo. Con la entrada del hero en curso variaba (40 o 45) sin que hubiera fuga.

**Verificaciones:**
- `npm run typecheck`: sin errores.
- `npm run build`: sin errores ni avisos.
- `npm run smoke`: **59 de 59** en tres ejecuciones seguidas con el código final (y en las tres anteriores al último ajuste de `PlayerCard`).
  - Las 50 anteriores siguen pasando. Se actualiza el recuento de imágenes de la Home por Raya.
  - Nuevas:
    - Cursor y sus estados.
    - Magnetismo.
    - Menú abierto.
    - Retratos con ratón, incluido el muestreo por frame.
    - Retratos con teclado.
    - Profundidad.
    - Reduced-motion con puntero fino.
    - Táctil.
    - Fugas de listeners y animaciones.
- **Rendimiento antes y después:**
  - Método: script CDP propio, build de producción, caché desactivada, sin preloader y con puntero fino emulado.
  - Los LCP no son comparables con los de la Fase 5, que se midieron con otro método.

| Métrica | Antes | Después |
|---|---|---|
| JS principal | 273,2 KB (103,4 gzip) | 275,6 KB (104,3 gzip) |
| Chunk de la Home (JS) | 12,7 KB (4,8 gzip) | 16,9 KB (6,3 gzip) |
| CSS principal y de la Home (gzip) | 3,2 + 1,2 KB | 3,5 + 1,6 KB |
| **Peso total de la fase** | | **~3,1 KB gzip**, más 4,8 KB de la foto de Raya (AVIF) |
| LCP a 1440, 3 cargas (ms) | 320–372 | 268–368 (dos mediciones finales) |
| LCP a 390, 3 cargas (ms) | 232–304 | 236–340 |
| Long tasks en la carga, CPU ×4 (ms) | 62, 330, 101 | 71, 327, 107, 53 y 366, 105, 66 |
| Frames con el ratón en movimiento sobre el hero y la plantilla, CPU ×1 y ×4 | p95 16,8 ms; ninguno >20 ms | p95 16,8 ms; un frame de 33,3 ms en una de las dos mediciones finales (hero, CPU ×4) |
| Long tasks al mover el ratón | 0 | 0 |
| Listeners en `window` y `document`, y animaciones de GSAP, tras ir y volver 3 veces | 20, 10 y 42, estables | 20, 12 y 45, estables (+2 listeners del cursor y +3 `quickTo` persistentes) |

- **La experiencia inicial no empeora:** el LCP está dentro del rango de antes. El cursor no oculta el nativo hasta el primer movimiento, y la lista se decide antes del primer pintado, así que el CLS sigue en 0 (comprobaciones existentes de CLS a 1440 y 390).
- **Revisión visual:** capturas a 1440 de cada estado, fotogramas extraídos de las grabaciones de retratos (ratón y teclado) y capturas táctiles a 1024 y 390.

**Pendiente o abierto:**
- **Con teclado, en las filas bajas** el navegador lleva la fila enfocada al borde inferior y el retrato anclado queda en parte fuera del viewport. Es menor; se puede ajustar si molesta.
- **La foto de Raya mide 220×280:** a DPR 2 se ve blanda. Se necesita un original mayor o una sustitución en la Fase 8.
- **Fase 7:** revisar con ratón real y en un móvil de gama media el cursor, el magnetismo y la profundidad. Aquí se usaron emulación y CPU ×4.
- **Sigue pendiente de la Fase 5:** el Legado horizontal (y con él el estado «Arrastra» del cursor) y el Flip de plantilla → ficha. Necesitan las páginas internas, que esta fase no construye.

**Siguiente paso:** aprobada (el usuario envió el brief de la Fase 7); se pasó a la Fase 7.

---

## Fase 7: Contenido editorial, páginas internas e integración FPL (2026-12-03)

**Objetivo:**
- Completar las páginas internas y sustituir los placeholders por contenido real.
- Integrar Fantasy Premier League (FPL) como fuente deportiva, con caché y respaldo.
- Definir el sistema fotográfico.
- Todo sin tocar la identidad visual ni el sistema de movimiento.

El roadmap original (plan.md) llamaba «Optimización» a la Fase 7. El brief de esta fase la reemplaza; lo pendiente de optimización pasa a la Fase 8.

**Auditoría inicial:**
- Se leyeron DESIGN.md, MOTION.md, ARCHITECTURE.md y esta bitácora, además de los datos, los componentes de fútbol y editoriales, el router y el smoke test.
- **FPL, comprobada con curl:**
  - Los 5 endpoints del brief responden 200.
  - **No envía cabeceras CORS**, así que el navegador no puede consultarla.
  - `bootstrap-static` pesa 1,8 MB.
  - Hay 29 jugadores con `team = 1` y 5 tienen `status: 'u'` (han dejado el club, según `news`), así que la plantilla actual es de 24.
  - **`squad_number` es null en todos.**
  - Las fotos están en un CDN de la Premier League, con copyright. 5 jugadores dan 403 en la ruta principal y tienen una ruta alternativa.
  - Detalle en ARCHITECTURE.md §10.

**Decisiones del usuario:**
1. **Snapshot + refresco en vivo solo en desarrollo.** No hay backend ni proveedor, y el coste es 0. La Fase 8 decide cómo se refresca en producción.
2. **Fotos de FPL con `publishable: false`** (uso personal; bloquean la publicación).
3. **Las 4 fotos de Flickr oficial de la Home y la de Raya se quedan bloqueadas:** no se sustituyen en esta fase.

**Entregables:**
- **Páginas:**
  - `/plantilla` con filtro por posición (`?pos=`), lista con retrato flotante (Fase 6) o rejilla con Flip.
  - `/plantilla/:slug`
  - `/partidos`
  - `/historias` y `/historias/:slug`
  - `/legado`
  - 404 propia.
  - El placeholder de la Fase 2 se elimina.
- **Capa FPL** (`src/services/premierLeague/`):
  - `client.ts`: fetch con timeout, validación de la forma mínima, `adaptFpl` y caché en localStorage.
  - `playerService.ts` y `fixtureService.ts`: adaptadores puros con type guards.
  - `useFpl`: estado de módulo con la cadena snapshot → caché → refresco, más `status` y `stale`.
  - Las vistas nunca llaman a FPL.
- **`scripts/fpl-sync.ts`** (`npm run fpl:sync`):
  - Genera `src/data/fpl/snapshot.json` (21 KB) y 24 retratos AVIF/WebP en `public/img/players`.
  - Si FPL falla, conserva el snapshot anterior.
- **Proxy de Vite** `/fpl-api` para desarrollo (`VITE_FPL_LIVE=/fpl-api npm run dev`).
- **Modelos propios:**
  - `Player`: id, code, name, slug, team, position, shirtNumber, nationality, photo, statistics, biography, availability y news.
  - `Match`: id, homeTeam, awayTeam, kickoffTime, competition, status, score, gameweek y provisionalTime.
  - `Provenance`.
  - `credit`/`publishable` en `ImageAsset`.
- **Datos:**
  - `playerProfiles.ts`, complementarios de los 24 jugadores.
  - Las historias ampliadas a 4 piezas con cuerpo, firma, fecha y fuentes.
  - El legado ampliado: estadios, Invencibles, 5 figuras y una cronología de 15 hitos.
  - Se eliminan `matches.ts` y `squad.ts`, que tenían las fechas fijas de diciembre.
- **Componentes:**
  - `MatchCard` con estados.
  - `PlayerCard` con iniciales sin dorsal, `hideCredit` y `bare`.
  - `DataNote` con procedencia y aviso de desactualizado.
  - `ImageCaption` e `ImageReveal` con crédito.
  - `useListMode`, extraído de HomeSquad para reutilizarlo en /plantilla.
- **Capturas:** 37 PNG en `capturas/fase-7/`.
  - Las 8 páginas (incluida la Home) a 1440, 1024, 768 y 390.
  - Filtro de defensas y ficha no encontrada.
  - Estados: FPL caído (aviso de desactualizado) y cambio de temporada (plantilla y partidos vacíos).
- **Versión:** 0.7.0. **Dependencias nuevas: ninguna.**

**Estrategia de caché y respaldo:**
1. El snapshot empaquetado da la primera pintura, sin espera ni CLS.
2. Se usa la caché de localStorage (`gunners:fpl:v1`) si es más reciente que el snapshot.
3. El refresco en vivo solo existe si hay endpoint, y no se pide nada si la caché tiene menos de 5 min (el `max-age` de FPL).
- Un fallo (red, timeout de 8 s, HTTP no 2xx, JSON inválido o forma inesperada) conserva lo que hubiera y marca `status: 'error'`.
- La UI dice «Pueden estar desactualizados» si los datos tienen más de 24 h o el refresco falló. Nunca los oculta.

**Fuentes de datos:**

| Bloque | Procedencia | Fuente | Fecha |
|---|---|---|---|
| Plantilla actual, posición, disponibilidad, estadísticas de liga, calendario, resultados y jornadas | FPL | fantasy.premierleague.com (API no oficial) | Descarga: 2026-12-04 03:52 UTC (21:52 hora local del 3) |
| Dorsal, nacionalidad y procedencia | Complementario | Wikipedia: temporada 2026–27 (plantilla) y Arsenal F.C. (jugadores). Coinciden los 24 dorsales | 2026-12-03 |
| Historias | Editorial | Wikipedia: Emirates Stadium y Arsenal Stadium | 2026-12-03 |
| Legado | Histórico | 10 artículos de Wikipedia, citados hito a hito | 2026-12-03 |

- **Fotografías:**
  - Commons: Emirates aéreo y East Stand, con atribución CC.
  - Flickr oficial del Arsenal: hero, Saka, estadio vacío y vestuario.
  - Raya: procedencia sin verificar.
  - Retratos del CDN de la Premier League vía FPL: 15 en uso (24, menos los 7 desactualizados y Saka y Raya, que conservan su foto local).
  - Todas las que no son de Commons llevan `publishable: false` y crédito visible.

**Problemas encontrados y corregidos:**
- **Fotos de FPL desactualizadas.** El CDN muestra a 7 fichajes recientes con la camiseta de su club anterior (Kepa con el Bournemouth, Meslier con el Leeds, Konsa con el Aston Villa, Eze con el Crystal Palace, Tzolis con el Norwich, Madueke con el Chelsea y Bruno con el Newcastle). Se detectó en la revisión de capturas. Usan el retrato tipográfico (`fplPhoto: false`).
- **5 retratos dan 403** en la ruta 250×250. El script prueba la ruta `premierleague25` de 220×280.
- **Nombre duplicado en la ficha** (h1 y título de la tarjeta). La ficha usa `PlayerCard bare` y lleva dorsal y nacionalidad al bloque «Perfil».
- **Vue convierte un booleano ausente en `false`.** Sin `default: undefined`, una foto sin `publishable` se habría rotulado «no publicable».
- **Smoke test:**
  - La comprobación de cambio de temporada falló de forma intermitente en la suite completa (pasaba aislada 4 de 4). Ahora vuelca el estado al fallar.
  - La limpieza de los 500 simulados va en un `finally`, para que un fallo no arrastre a la comprobación de consola.
- **Expectativas actualizadas en el smoke** (no se elimina ninguna comprobación):
  - Las rutas de ficha con slug inexistente esperan el h1 «no encontrado».
  - El slug se comprueba con el h1 de la ficha.
  - Los estados de Matchday usan el modelo nuevo.
  - La Home tiene 12 imágenes (+5 retratos).

**Verificaciones:**
- `npm run typecheck`: sin errores.
- `npm run build`: sin errores ni avisos.
- `npm run smoke`: **71 de 71** con el código final.
  - Las comprobaciones anteriores siguen todas; ninguna se elimina.
  - 13 nuevas de la Fase 7: servicios (3), snapshot, /plantilla, ficha, /partidos, en vivo y caché, cambio de temporada, páginas internas, reduced-motion, historias y legado, y créditos de la Home.
  - **Intermitencias:** de 6 ejecuciones completas durante la fase, 2 tuvieron fallos que no se reproducen aislados.
    - «Cambio de temporada en vivo»: el estado de datos era el correcto, pero el aviso no apareció en 8 s. Aislado pasó 4 de 4. Ahora vuelca la vista al fallar.
    - «Sin fugas (Fase 6)»: +2 listeners de `window` tras la primera ida y vuelta, y estable después. Aislado da 19 → 19 sin cambios. Ahora lista los tipos de listener al fallar. En la Fase 6 ya oscilaba (40 o 45 animaciones).
- **Revisión visual:** 37 capturas en `capturas/fase-7/`, revisadas a 1440, 1024, 768 y 390.
  - Así se detectaron las fotos con camiseta de otro club y el nombre duplicado en la ficha.
  - Las horas se muestran en la zona del navegador: 19:00 UTC → 13:00 en America/Mexico_City.
- **Peso:**
  - JS principal: de 275,6 KB (104,3 gzip) a 305,3 KB (112,4 gzip). Se suman unos 8 KB gzip porque el snapshot viaja con el menú, que enseña el próximo partido.
  - Cada página interna es su propio chunk, de 1,5–5 KB.
  - Retratos: 1,2 MB en `public/img/players`, servidos con lazy loading, unos 9–15 KB por retrato en AVIF.

**Pendiente o abierto:**
- **Fase 8: refresco de FPL en producción.** Sin backend, el snapshot envejece y la UI avisa a las 24 h. Opciones:
  - un cron gratuito que ejecute `npm run fpl:sync` y despliegue;
  - una función serverless con caché.
  Se decide con el hosting.
- **Fase 8: bloqueos de publicación.** Las 4 fotos de Flickr de la Home, Raya y los retratos de FPL (`publishable: false`).
- **Duotono:** definido (DESIGN.md §6, preprocesado en el build), pero sin aplicar. Cambiaría el aspecto aprobado, así que queda pendiente de que el usuario lo valide con una muestra.
- **Pendientes de la Fase 5 que no se hacen:** el Legado horizontal (la cronología es vertical) y el Flip plantilla → ficha (choca con la cortina entre páginas). Motivos en MOTION.md §3D.
- **Las posiciones son las de FPL** (Saka, Lewis-Skelly y Dowman como centrocampistas). Si se prefiere la del club, iría como dato complementario.
- **Las notas de lesión de FPL se muestran en inglés,** tal cual y rotuladas, para no traducir un parte médico.
- `fpl-sync` descarga también los retratos de los 7 marcados como desactualizados. No se usan, pero ocupan ~100 KB en `public/`.
- Siguen abiertas de fases anteriores: la revisión con ratón real y móvil de gama media, y la foto blanda de Raya.

**Siguiente paso:** esperar la aprobación del usuario. No se empieza la Fase 8.

## Ajuste: retratos locales de la plantilla (2026-12-03)

**Objetivo:** usar las fotos aportadas por el usuario en `imagen/` para los jugadores de los que hay original, sin tocar el sistema fotográfico ni el movimiento.

**Cambios:**
- **Siete retratos locales:** Saka, Raya, Ødegaard, Rice, Eze, Gyökeres y Havertz. Saka y Raya sustituyen las fotos anteriores (acción 5000×3334 y recorte de 220×280); Eze y Gyökeres usan las versiones más recientes que añadió el usuario.
- **`scripts/images.sh`:** una línea por retrato a 320/640/735, sin ampliar el original. Se retiran las variantes antiguas de Saka (640/1280) y Raya (220) para que `variants()` no las meta en el `srcset`.
- **`images.ts`:** alt, dimensiones reales, `sizes` de tarjeta y `focus` medido con recortes 4:5 (Saka, Raya, Ødegaard y Rice `50% 30%`; Eze `50% 40%`; Gyökeres y Havertz `50% 20%`). Crédito «Procedencia sin verificar (aportada por el usuario)» y `publishable: false`, como el resto de fotos no libres.
- **`playerProfiles.ts`:** `photo` en los cinco jugadores nuevos; Eze deja de usar `fplPhoto: false`.
- **Escudos:** nueva clave `images.escudoArsenal` (`Arsenal_FC.svg.webp`, con transparencia) y `TeamBadge` lo usa para `ARS` a 40/56 px. `vite.config.ts` deja de incrustar en el JS los archivos de `src/assets/img` (`assetsInlineLimit`), porque el escudo de 64/128 px superaba los 4 KB y engordaba el bundle.
- **Escudos de los rivales (FPL):** `Team` incorpora `code` (no `id`: es lo que identifica el escudo en el CDN) y `crest`; `adaptTeams` lo lee de `bootstrap-static`. `fpl-sync` descarga `badges/t{code}.png` (200×200, con transparencia) de los 20 equipos del calendario y los exporta a 50/100/200 px en `public/img/badges`. El snapshot guarda `badges` y el refresco en vivo lo conserva igual que `photos`. `TeamBadge` usa `team.crest`; si falta, cae al código tipográfico.
- **DESIGN.md §6:** retratos locales, escudo, Eze fuera de los siete desactualizados y bloqueos de la Fase 8.

**Efectos:**
- Retratos de FPL en uso: 11 (24 menos 7 locales y 6 fichajes con la camiseta de otro club). Retratos tipográficos: los 6 restantes de esa lista.
- La Home sigue con 12 imágenes: los retratos sustituyen a los tipográficos en las mismas tarjetas.
- Los retratos pesan 1,2 MB en AVIF/WebP para las siete claves, servidos con lazy loading.
