# ARCHITECTURE.md: THE GUNNERS

Arquitectura frontend (Fase 2, ampliada en la Fase 3 con el design system, en la Fase 4 con la Home, los datos y las imágenes, en la Fase 5 con el sistema de movimiento, en la Fase 6 con el cursor, la lista con retrato flotante y la profundidad, y en la Fase 7 con la integración de FPL y las páginas internas). Complementa a [DESIGN.md](DESIGN.md) (qué se ve) y [MOTION.md](MOTION.md) (qué se mueve). Si este documento contradice a cualquiera de los dos, mandan ellos.

---

## 1. Stack y versiones

Versiones fijadas con `--save-exact`, comprobadas en npm el 2026-12-03. Todas son estables: ninguna beta ni RC.

| Paquete | Versión | Rol |
|---|---|---|
| vue | 3.5.47 | Framework |
| vue-router | 5.6.1 | Rutas |
| gsap | 3.15.1 | Motor de animación, con ScrollTrigger, SplitText, Flip y Observer |
| lenis | 1.3.30 | Scroll suave |
| @fontsource-variable/archivo | 5.3.0 | Display |
| @fontsource-variable/atkinson-hyperlegible-next | 5.3.0 | Texto |
| @fontsource-variable/grenze-gotisch | 5.3.0 | Gótica, solo en Legado |
| vite (dev) | 8.4.1 | Build y servidor |
| @vitejs/plugin-vue (dev) | 6.1.1 | SFC |
| typescript (dev) | **6.0.3** | Tipos |
| vue-tsc (dev) | 3.3.14 | Typecheck de `.vue` |
| @vue/tsconfig (dev) | 0.9.1 | Base de tsconfig |
| @types/node (dev) | 26.6.11 | Tipos de `vite.config.ts` |

Entorno: Node 24.18.0 y npm 11.16.0. Vite 8 exige Node `^20.19 || >=22.12`.

**Decisiones de dependencias:**
- **TypeScript 6.0.3 y no 7.0.2.** La 7 es el compilador nativo (Go) y no incluye la API JS (`typescript/lib/tsc`) que necesita vue-tsc 3.3.14. Con la 7, `vue-tsc -b` falla con `ERR_PACKAGE_PATH_NOT_EXPORTED`, comprobado en la Fase 2. La 6.0.3 es la última estable con API JS. Se revisará cuando vue-tsc soporte la 7.
- **Sin Pinia.** El único estado global es "menú abierto", que en la Fase 3 se resolvió con un `ref` de módulo (`useMenu`). Pinia se añadirá si aparece estado compartido real entre vistas.
- **Plugins de GSAP.** ScrollTrigger, SplitText, Flip y Observer vienen dentro del paquete `gsap` desde la 3.13, sin Club ni registro privado.
- **Sin Three.js (Fase 6).** La escena «La tela» (MOTION.md §3E) se evaluó con el usuario y se descartó. Era decorativa, competía con la cortina y three habría añadido ~140–170 KB gzip, más que todo el JS principal. La Fase 6 no añade ninguna dependencia.
- **Sin dependencias de test.** La verificación de integración es un script propio con el protocolo DevTools y el WebSocket nativo de Node (§9).
- **Sin cliente HTTP ni validador (Fase 7).** `fetch` con `AbortSignal.timeout` y type guards escritos a mano cubren FPL; el script de sincronización es TypeScript que Node 24 ejecuta sin compilar (type stripping, Node ≥ 22.18). La Fase 7 no añade ninguna dependencia.

---

## 2. Estructura

```
.
├── index.html              Entrada: lang="es", preload de la display
├── vite.config.ts
├── tsconfig.json           Referencias a app y node
├── tsconfig.app.json       src/ (estricto + noUncheckedIndexedAccess)
├── tsconfig.node.json      vite.config.ts
├── imagen/                 Originales de las fotos (fuente del pipeline; no se publican)
├── capturas/fase-4/        Capturas de revisión de la Home
├── capturas/fase-5/        Capturas y grabaciones (mp4) de cortina, preloader, hero, scroll y hover
├── capturas/fase-6/        Grabaciones de cursor, magnetismo, retratos (ratón y teclado), profundidad, reduced-motion y capturas táctiles
├── capturas/fase-7/        Páginas internas a 4 anchos y estados (FPL caído, cambio de temporada)
├── public/img/players/     Retratos de FPL en AVIF/WebP (<code>-<ancho>), generados por fpl-sync (Fase 7)
├── public/img/badges/      Escudos de los 20 equipos en AVIF/WebP (<code>-<ancho>), generados por fpl-sync
├── scripts/
│   ├── smoke.mjs           Verificación de integración (npm run smoke)
│   ├── images.sh           Genera las variantes AVIF/WebP en src/assets/img (Fase 4)
│   └── fpl-sync.ts         Snapshot de FPL, retratos y escudos (npm run fpl:sync, Fase 7)
└── src/
    ├── main.ts             Importa estilos, inicia Lenis y monta tras router.isReady()
    ├── App.vue             Shell: AppPreloader, SiteHeader, RouterView, SiteFooter, MenuOverlay, la cortina y AppCursor
    ├── env.d.ts
    ├── router/
    │   └── index.ts        Rutas, títulos y guards de la cortina entre páginas
    ├── animations/
    │   ├── gsap.ts         Registro único de GSAP y plugins
    │   ├── tokens.ts       Eases, duraciones, stagger y condiciones de matchMedia
    │   ├── curtain.ts      Cortina roja compartida: cover, coverNow, reveal, hold y whenRevealed (Fase 5)
    │   └── reveal.ts       Presets: revealLines, revealLinesOnScroll, revealItems y afterFonts (Fase 5)
    ├── composables/
    │   ├── useFpl.ts       Datos de FPL para las vistas: snapshot → caché → refresco en dev (Fase 7)
    │   ├── useListMode.ts  ¿Lista con retrato flotante o rejilla? (Home y /plantilla, Fase 7)
    │   ├── useGsap.ts      Contexto GSAP por componente (matchMedia + limpieza)
    │   ├── useLenis.ts     Instancia única de Lenis enlazada a ScrollTrigger
    │   ├── useMenu.ts      Estado global del menú (ref de módulo) + Lenis stop/start
    │   └── useCountdown.ts timeLeft() pura + cuenta regresiva reactiva con limpieza
    ├── assets/img/         Variantes <nombre>-<ancho>.{avif,webp} generadas por scripts/images.sh
    ├── data/
    │   ├── types.ts        Modelos propios: Team, Match, MatchStatus, Player, PlayerStatistics, Story, ImageAsset, Source, Provenance
    │   ├── images.ts       Inventario de fotos con alt, srcset, encuadre y crédito/publicable
    │   ├── fpl/snapshot.json  Datos de FPL ya adaptados (generado por fpl-sync; Fase 7)
    │   ├── playerProfiles.ts  Complementarios por `code` de FPL: dorsal, nacionalidad, procedencia (Fase 7)
    │   ├── stories.ts      Piezas editoriales con cuerpo, firma, fecha y fuentes
    │   ├── heritage.ts     Cronología, estadios, Invencibles y figuras, cada hecho con su fuente
    │   └── navigation.ts   Los 5 destinos (menú y footer)
    ├── services/premierLeague/   Capa FPL sin Vue ni Vite (la ejecuta también Node; Fase 7)
    │   ├── client.ts       fetchJson con timeout, adaptFpl/fetchFplData y caché localStorage
    │   ├── playerService.ts adaptPlayers, toPlayer, slugify y orden por posición
    │   └── fixtureService.ts adaptTeams, adaptFixtures, statusOf, upcoming, nextMatch, results, pending, postponed
    ├── utils/
    │   └── date.ts         formatKickoff, formatDay, formatStamp y formatAsOf (es-ES, zona del navegador)
    ├── components/
    │   ├── ui/             BaseButton, BaseLink, DisplayTitle, DisplayNumber, TextBody,
    │   │                   SectionLabel, Eyebrow, SectionWrapper, DataNote
    │   ├── layout/         SiteHeader, MenuButton, MenuOverlay, SiteFooter, AppPreloader, AppCursor (Fase 6)
    │   ├── home/           HomeHero, HomeMatchday, HomeSquad, HomeStories, HomeHeritage
    │   ├── editorial/      ImageReveal, ImageCaption, StoryCard, EditorialCard
    │   └── football/       TeamBadge, MatchCard, PlayerCard, CountdownClock, SquadIndex (Fase 6)
    ├── styles/
    │   ├── fonts.css       @font-face de display y texto (solo latin) + fallbacks métricos
    │   ├── gothic.css      @font-face de la gótica; lo importan HeritageView y el playground
    │   ├── tokens.css      Custom properties de DESIGN.md (+ eases/duraciones para CSS)
    │   └── base.css        Reset, superficies, retícula, .display, .card-link, foco y reduced-motion
    └── views/
        ├── HomeView.vue          Home (Fase 4): compone las secciones con useFpl y src/data
        ├── SquadView.vue         /plantilla: filtro por posición, lista con retrato o rejilla (Fase 7)
        ├── PlayerView.vue        /plantilla/:slug: ficha con FPL + complementarios (Fase 7)
        ├── MatchdayView.vue      /partidos: próximo con reloj, en juego, próximos, aplazados y resultados (Fase 7)
        ├── StoriesView.vue       /historias: índice editorial (Fase 7)
        ├── StoryView.vue         /historias/:slug: artículo (Fase 7)
        ├── HeritageView.vue      /legado: estadios, Invencibles, figuras y cronología; carga la gótica (Fase 7)
        ├── NotFoundView.vue      404 (Fase 7: sustituye a PlaceholderView)
        └── DesignSystemView.vue  Playground /design-system (Fase 3)
```

**Carpetas que se crearán cuando tengan contenido, no antes.** Los presets de animación de la Fase 5 ya existen (`curtain.ts` y `reveal.ts`).
- `revealImage` no se separó: sigue dentro de ImageReveal, que es su único uso.
- `parallax` tampoco: solo lo usa el hero.

`src/data/*.ts` y `src/assets/img/` existen desde la Fase 4. El inventario de fotos es `images.ts`.

**Fase 7:** `src/services/premierLeague/` tiene tres archivos y no más: el cliente y un servicio por entidad. Los adaptadores y la validación viven dentro de cada servicio (son su razón de ser), no en una carpeta aparte. No hay `repositories/`: `useFpl` es el único punto de acceso de las vistas.

---

## 3. Design system en código

- **Tokens:** `src/styles/tokens.css` traduce DESIGN.md §3–§5 a custom properties: paleta (`--c-*`), familias (`--ff-*`), escala fluida (`--fs-*`), interlineados, medida, espaciado (`--sp-1`…`--sp-11`), padding de sección y retícula (`--cols`, `--gutter`, `--margin` por breakpoint).
- **Breakpoints:** 768, 1024 y 1440, más el auxiliar de 480. CSS no admite variables dentro de `@media`, así que se escriben literales. Las mismas cifras están en `MEDIA` de `animations/tokens.ts`; si cambian, se cambian en los dos sitios.
- **Superficies:** `.s-dark`, `.s-light`, `.s-blue` (solo Legado) y `.s-red` fijan `--bg`, `--fg`, `--muted`, `--line` y `--focus`, y pintan fondo y texto con `--bg`/`--fg`. Los alias `--bg`/`--fg` permiten que un componente invierta el contraste sin conocer la superficie (botón secundario en hover). El foco usa `--focus`, así que es marfil sobre oscuro y rojo, y negro sobre marfil (DESIGN.md §3).
- **Retícula:** `.grid` crea las columnas nombradas `full | content`, y cada columna de contenido abre una línea `col`.
  - Para colocar algo, se cuenta como en el diseño: "imagen en 2 / 9" es `grid-column: col 2 / col 9`.
  - Para llegar al borde derecho del contenido se usa `content-end`, no `col 13`.
  - Un elemento a sangre lleva `.full`.
- **Tipografía:** `.display` aplica la regla de display (900, `wdth` 62, `.86`, mayúsculas). Si el titular tiene varias líneas con tildes, se añade `.display--accents`. Además: `.gothic` (≥48px) y `.nums` (cifras tabulares).
- **Fuentes:**
  - Se autohospedan desde @fontsource, solo el subset latin. Los `@font-face` se escriben a mano para no empaquetar latin-ext ni vietnamese.
  - Archivo usa el archivo `wdth` (ejes `wdth` 62–125 y `wght` 100–900, 90 KB) y se precarga desde `index.html`. Vite versiona la misma URL para el preload y para el CSS, así que la descarga es una sola.
  - Atkinson (34 KB) va con `swap`.
  - La gótica (42 KB) solo viaja en el chunk CSS de Legado.
  - Fallbacks métricos `Archivo Fallback` y `Atkinson Fallback` (Arial reescalada con `size-adjust` y overrides de ascent/descent, valores en DESIGN.md §4) en `--ff-display` y `--ff-text`, contra el CLS.
- **Movimiento en CSS:** `--ease-ui`, `--ease-reveal`, `--dur-xs` y `--dur-s` traducen `EASE`/`DUR` de `animations/tokens.ts` a `cubic-bezier` para las transiciones de estados simples. Si cambian, se cambian en los dos sitios.

---

## 4. Componentes (Fase 3)

SFC con `<script setup lang="ts">`, props tipadas con `defineProps<…>()` y `withDefaults`. Ningún componente contiene datos: todo llega por props (tipos en `src/data/types.ts`). El playground `/design-system` muestra cada uno con sus variantes.

### Convenciones
- **Polimorfismo de enlace:** `to` → `RouterLink` (pone `aria-current="page"` solo en la ruta activa), `href` → `<a>`, y sin ninguno → `<button>` (solo en BaseButton). BaseLink usa `v-if`/`v-else` en lugar de `<component :is>`.
- **Tarjeta enlazada:** un único enlace por pieza, el título, con `.card-link`. Su `::after` estirado cubre toda la pieza, que debe tener `position: relative`. Tab enfoca solo el título y el nombre accesible es el título. Los enlaces internos que deban quedar por encima (la atribución de la foto) llevan `position: relative; z-index: 2`.
- **Hover:** siempre dentro de `@media (hover: hover)`. Con táctil, la información está visible por defecto (por ejemplo, el subrayado de BaseLink).
- **Animación:** CSS para estados simples (transform y opacity) y GSAP dentro de `useGsap` para orquestaciones. Hay un ScrollTrigger por instancia, como mucho, y siempre con `once`.
- **Contraste:** el rojo solo se usa en texto grande sobre negro. En texto pequeño, el rojo va solo sobre marfil (Eyebrow `accent`). Sobre fotos, el slot `overlay` de ImageReveal pone un velo negro sólido al 50% (≥3:1 para display marfil). Sin gradientes.
- **vue-tsc 3.3.14:** un atributo estático con `//` en un componente (`<BaseLink href="https://…">`) rompe la inferencia de tipos del resto del template (aparecen errores falsos de `Property 'value' does not exist`). Las URL absolutas se pasan enlazadas: `:href="url"`.

### Catálogo

| Componente | Responsabilidad | Props importantes |
|---|---|---|
| `ui/BaseButton` | Botón primario/secundario (DESIGN.md §9) | `variant: 'primary' \| 'secondary'`, `to`, `href`, `type`, `disabled` |
| `ui/BaseLink` | Enlace de texto con subrayado `scaleX` | `to` o `href` (externo → `rel="noopener"`) |
| `ui/DisplayTitle` | Titular display; entra por líneas al hacer scroll (Fase 5) | `as` (h2), `size: 'mega' \| 'display' \| 'h2'`, `accents`, `tone: 'default' \| 'red'`, `reveal` (true) |
| `ui/DisplayNumber` | Números deportivos con cifras tabulares | `value`, `pad`, `size` (incluido `inherit`), `tone` |
| `ui/TextBody` | Texto corrido a 66ch | `as`, `size: 'lead' \| 'body' \| 'small'`, `muted` |
| `ui/SectionLabel` | Etiqueta que abre una sección, con filete | `index` (solo en secuencias reales) |
| `ui/Eyebrow` | Contexto dentro de una pieza | `as`, `tone: 'muted' \| 'accent'` |
| `ui/SectionWrapper` | Sección con superficie, `.grid` y padding | `as`, `surface: 'dark' \| 'light' \| 'blue' \| 'red'`, `pad` |
| `layout/SiteHeader` | Marca, enlace directo a Partidos (≥1024px), botón Menú. Fija; se oculta al bajar y reaparece al subir (Fase 5) | `inMenu` (se reutiliza como fila superior del menú) |
| `layout/MenuButton` | Botón Menú/Cerrar con `aria-expanded` y `aria-controls` | `expanded`, `controls` |
| `layout/MenuOverlay` | Menú-cortina a pantalla completa | Ninguna: lee `useMenu` |
| `editorial/ImageReveal` | Imagen con proporción fija y revelado de cortina; `<picture>` AVIF + WebP | `src`, `alt`, `width`, `height`, `ratio`, `reveal`, `attribution`, `loading`, `srcset`, `avifSrcset`, `sizes`, `focus` (object-position), `fetchpriority`; slots `default` (pie) y `overlay` |
| `editorial/ImageCaption` | Pie de foto: atribución enlazada (Commons) o `credit` en texto, con «Uso personal, no publicable» si `publishable: false` (Fase 7) | `attribution`, `credit`, `publishable` y slot |
| `editorial/StoryCard` | Pieza de índice editorial | `story`, `to`, `size: 'feature' \| 'standard'`, `ratio`, `layout: 'stack' \| 'side'`, `headingAs` |
| `editorial/EditorialCard` | Portada con titular sobre foto | `title`, `image`, `to`, `eyebrow`, `standfirst`, `ratio`, `panel`, `accents`, `headingAs` |
| `football/TeamBadge` | Escudo: local para el Arsenal (`images.escudoArsenal`) y `team.crest` para el resto; sin escudo, distintivo tipográfico con su código | `team`, `tone: 'home' \| 'away'`, `size`, `decorative` |
| `football/MatchCard` | Partido con rótulo por `status` (Programado, En juego, Resultado provisional, Resultado final, Aplazado; «Pendiente de actualizar» si la hora pasó sin datos), fecha y jornada. Marcador solo si viene en `score` (Fase 7) | `match`, `layout: 'card' \| 'row'` |
| `football/PlayerCard` | Jugador con retrato o retrato tipográfico (dorsal; sin dorsal verificado, iniciales). Con `to`, lleva `data-cursor="Ver"` (Fase 6) | `player`, `to`, `size`, `headingAs`, `hideCredit` (Fase 7) |
| `football/CountdownClock` | Reloj del Clock End | `target`, `size: 'mega' \| 'compact'`, `label`; emite `complete` |
| `ui/DataNote` (Fase 4) | «Datos a fecha …» y fuentes enlazadas. Fase 7: rótulo de procedencia y aviso «Pueden estar desactualizados» | `asOf` (fecha o instante ISO), `sources`, `provenance`, `stale` |
| `layout/SiteFooter` (Fase 4) | Navegación, aviso y marca a todo el ancho cortada | Ninguna: lee `navigation.ts` |
| `home/HomeHero` | Foto a sangre (LCP), titular h1, entradilla y próximo partido; secuencia de entrada y parallax (Fase 5) | `image`, `next` |
| `layout/AppPreloader` (Fase 5) | Preloader de la primera visita de la sesión | Ninguna |
| `layout/AppCursor` (Fase 6) | Cursor propio (puntero fino y sin reduced-motion) y magnetismo de `[data-magnetic]` | Ninguna: lee `data-cursor`, `data-magnetic`, `.s-light` y `useMenu` |
| `football/SquadIndex` (Fase 6) | Lista tipográfica de la plantilla con retrato flotante (puntero fino desde 1024) | `players` |
| `home/HomeMatchday` | Partido, reloj, resultados y estados vacíos (`id="partido"`) | `match \| null`, `results`, `asOf`, `sources`, `stale` |
| `home/HomeSquad` | Puntero fino desde 1024: `SquadIndex` con todos por dorsal. En el resto: destacado (el primero) y rejilla de `PlayerCard`. El modo lo da `useListMode`. Sin jugadores, aviso de temporada (Fase 7) | `players`, `asOf`, `sources`, `stale` |
| `home/HomeStories` | Una principal y dos secundarias desfasadas | `stories`, `asOf`, `sources` |
| `home/HomeHeritage` | Gótica, foto de Highbury e hitos con fuente | `image`, `milestones` |

**`ContentGrid` no existe a propósito.** La retícula es la clase `.grid` (§3), que SectionWrapper ya aplica, y los hijos se colocan con `grid-column: col N / col M`. Un componente que solo envolviera esa clase no aportaría nada.

### Menú (`useMenu` + `MenuOverlay`)
- **Estado:** `useMenu()` expone `isOpen` (readonly), `open`, `close` y `toggle` sobre un `ref` de módulo. `open` para Lenis y `close` lo reanuda.
- **`<dialog>` + `showModal()`:** aporta de forma nativa:
  - El resto de la página inerte (el foco no llega detrás; tras el último enlace puede pasar a la UI del navegador, como en cualquier modal nativo).
  - Escape: el evento `cancel` lleva `preventDefault` y lanza el cierre animado.
  - La devolución del foco. Además se devuelve de forma explícita al elemento que abrió el menú.
- **Foco inicial:** `autofocus` en el botón Cerrar. Por eso la timeline anima `opacity` y no `autoAlpha`: con `visibility: hidden`, `showModal()` no podría enfocarlo.
- **Bloqueo de scroll:** se hace por dos vías. Lenis parado, y `:root:has(dialog.menu[open]) { overflow: hidden }`, que cubre el scroll nativo con reduced-motion.
- **Timeline única:**
  - Al abrir hace `play()`: la cortina pasa de `scaleY 0→1` desde arriba (`DUR.m`, `EASE.curtain`) y después los 5 destinos suben tras su máscara (`STAGGER.lines`).
  - Al cerrar hace `reverse()` con `timeScale` para que dure 0.5s, y en `onReverseComplete` ejecuta `dialog.close()`.
  - Si se pulsa a mitad, invierte desde donde esté.
  - En móvil las duraciones van al ×0.8. Con reduced-motion es un fundido de `DUR.xs`.
  - Si cambia la media query con el menú abierto, la timeline nueva arranca en su estado final.
- **Cierre:** al pulsar un destino y en cualquier cambio de ruta (atrás o adelante).

### Cuenta regresiva (`useCountdown`)
- `timeLeft(target, now)` es pura (días, horas, minutos, segundos y total ≥ 0).
- `useCountdown(target, onComplete)` usa un `setInterval` de 1s que recalcula desde `Date.now()`, así que no acumula deriva aunque el navegador retrase el intervalo.
- El intervalo se para al llegar a cero (y entonces llama a `onComplete`) y en `onBeforeUnmount`. Si `target` cambia, reinicia.
- CountdownClock usa `role="timer"` y deja los dígitos con `aria-hidden`. Un texto oculto «Faltan N días, N horas y N minutos» solo cambia una vez por minuto.

### Playground `/design-system`
- Tiene su propio chunk diferido y no está enlazado desde la navegación. Organiza las 8 categorías del brief con un índice de anclas.
- El contenido es ficticio a propósito: placeholders SVG que muestran su proporción, «Rival de ejemplo», «Nombre Apellido» y `sample: true`.
- Importa `gothic.css` para mostrar la gótica (rotulada «solo Legado»).
- En la Fase 8 se decide si se mantiene en producción.

### Home y contenido (Fase 4)
- **Datos separados de la presentación:** `HomeView` importa `src/data/*` y pasa todo por props. Las secciones de `components/home/` no importan datos, así que el smoke test puede montarlas con datos de prueba (estados vacíos de Matchday).
- **Política de datos:** cada archivo lleva `asOf` y `sources: Source[]` (`{ label, url }`), y la UI los muestra con `DataNote`. Solo entran datos confirmados por las fuentes citadas. Un resultado que solo confirma una fuente se deja fuera y queda anotado en el comentario del archivo.
- **Matchday sin datos en vivo:** sin `nextMatch` muestra «Próximo partido por confirmar». Si el `kickoff` ya pasó, o al recibir `complete`, muestra «El partido ya ha empezado» y la fecha de corte en lugar de 00:00. Con `results=[]` muestra «Sin resultados verificados».
- **Imágenes:**
  - `scripts/images.sh` (ImageMagick; no añade dependencias npm) genera AVIF (q50) y WebP (q75) en los anchos de su mapa: 640–2560 en las fotos de sección y 320–735 en los retratos, sin ampliar el original y sin metadatos.
  - `images.ts` las recoge con un único `import.meta.glob` (eager, `?url`), así que Vite las versiona con hash.
  - `width`/`height` son los del original. `sizes` tiene en cuenta el recorte de `object-fit: cover`: una foto apaisada en una caja 4:5 se pinta unas 1,9 veces más ancha que la caja.
  - Solo las fotos de Wikimedia Commons llevan `attribution` (autor, licencia y enlaces): su licencia CC la exige. El resto de fotos se muestran sin atribución.
  - Para añadir una foto —de sección o retrato—: se pone el original en `imagen/`, se añade una línea al mapa de `scripts/images.sh`, se ejecuta y se registra en `images.ts` con alt y `sizes`. Los retratos se enlazan desde `playerProfiles.ts` (`photo`).
  - **Fase 6:** el mapa admite una cuarta columna opcional con un color que aplana la transparencia (`nombre|archivo.png|640|#151515`).
- **CLS:** las imágenes van en cajas con `aspect-ratio` y las fuentes tienen fallbacks métricos. Además `main.ts` monta la app tras `router.isReady()`. Antes se montaba en vacío y el footer se pintaba arriba hasta que llegaba la vista diferida (CLS de 0,55 medido en la Home a 1440); ahora el primer pintado ya incluye la vista.
- **Hero:** el `<picture>` va directo (eager, `fetchpriority="high"`, sin revelado) porque cambia de proporción: 4:5 por debajo de 1024 y pantalla completa a partir de ahí. El titular va sobre el velo negro sólido al 50%. La entradilla y el próximo partido van sobre negro sólido, porque el texto pequeño no puede depender de la foto.
- **Gótica:** `HomeHeritage` importa `gothic.css`, así que la gótica viaja en el chunk de la Home y en el de Legado, y en ningún otro (lo comprueba el smoke test).
- **Anclas:** `afterEach` salta a `to.hash` (`/#partido` desde el menú) en lugar de volver arriba.

---

## 5. GSAP

**Regla:** se importa siempre desde `src/animations/gsap.ts`, nunca desde `'gsap'`. Así los plugins están registrados y ScrollTrigger se refresca cuando cargan las fuentes.

**`useGsap(scope, setup)`**: todo el código GSAP de un componente vive dentro.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useGsap } from '../composables/useGsap'
import { gsap } from '../animations/gsap'
import { DUR, EASE } from '../animations/tokens'

const root = ref<HTMLElement | null>(null)

useGsap(root, ({ desktop, reduceMotion }, ctx) => {
  if (reduceMotion) return                           // o un fundido de DUR.xs
  gsap.from('.title', { yPercent: 100, duration: DUR.l, ease: EASE.reveal })  // '.title' solo dentro de root
  if (desktop) { /* pin, parallax… */ }
  // Para animaciones lanzadas por eventos: const onEnter = ctx.add(() => gsap.to(…))
})
</script>

<template><section ref="root"><h2 class="title display">…</h2></section></template>
```

- **Scope:** los selectores de texto se resuelven solo dentro de `root`. Verificado en el smoke test: un `.box` fuera del componente no se anima.
- **Responsive:** `setup` recibe las condiciones de `MEDIA` (`desktop`, `tablet`, `mobile`, `reduceMotion`, `finePointer`). Si cambia cualquiera, GSAP revierte lo creado y vuelve a ejecutar `setup` con las nuevas.
- **Limpieza:** en `onBeforeUnmount` se hace `mm.revert()`, que revierte tweens, timelines, ScrollTriggers, SplitText, Flip y Observers creados dentro, incluidos los añadidos con `ctx.add`.
- **Vue manda en el DOM:** GSAP no crea, borra ni reordena nodos. La única excepción es SplitText, que divide titulares de texto estático y los revierte al terminar (ver `canSplit`). El estado (menú, filtro, ruta) son refs de Vue, y GSAP solo interpola (patrón Flip: `getState` → cambio de ref → `nextTick` → `Flip.from`).

### Sistema de movimiento (Fase 5)

**Cortina compartida (`animations/curtain.ts`).** Es un módulo con estado único sobre un `div.page-curtain` de App.vue: fijo, `z-index: 100`, `pointer-events: none` y `aria-hidden`.
- `cover()` sube desde abajo y `reveal()` sale por arriba, en `DUR.l / 2` cada una con `EASE.curtain`.
  - Las dos parten del valor actual: una navegación durante el `reveal` invierte la cortina sin saltar.
  - Si ya hay una en curso, devuelven la misma promesa.
- Cada promesa se resuelve al completar, al interrumpirse (`onInterrupt`) o por un temporizador de seguridad. Ninguna navegación queda colgada.
- `coverNow()` cubre al instante; se usa cuando el menú rojo ya tapa la pantalla.
- `whenRevealed()` es la puerta que esperan las entradas de las vistas. La cierran `hold()` (preloader) y `cover()`, y la abre `reveal()`.
- Con reduced-motion, la cortina se queda en 0 y el cambio es instantáneo.

**Presets (`animations/reveal.ts`):**
- `revealLines(el)`: SplitText `lines` + `mask: 'lines'`, de `yPercent 100` a 0 y `split.revert()` al terminar.
  - El revert reescribe el innerHTML, así que solo se aplica a titulares de texto estático. `canSplit` descarta los que tienen elementos dentro (un RouterLink perdería sus listeners).
- `revealLinesOnScroll(ctx, el)`: no divide hasta que el titular llega al 85% del viewport. Hasta entonces solo baja a opacidad 0: el DOM queda intacto y sigue en el árbol de accesibilidad.
- `revealItems(items, trigger)`: clip-path de arriba abajo con `listStagger`, `once` y `clearProps`, para no recortar los anillos de foco.
- `afterFonts(ctx, el, fn)`: espera a la fuente final antes de dividir. Si el contexto ya se revirtió, no hace nada.

**Quién anima qué:**

| Pieza | Movimiento | Desktop / tablet / móvil | Reduced-motion |
|---|---|---|---|
| `AppPreloader` | Marca por máscara, contador y línea con progreso real (fuentes + `decode()` de la imagen LCP), mínimo 1,2 s y tope 3 s, y cortina | Igual en todos | Fundido de 0,2 s, sin contador |
| `HomeHero` | Timeline pausada que arranca en `whenRevealed()`: clip-path de la foto, zoom 1.25→1, líneas del h1 y secundarios con stagger. Parallax de salida | Parallax 12/−20 · la mitad · nada; duraciones ×0.8 en móvil | Nada |
| `DisplayTitle` | `revealLinesOnScroll` | ×0.8 en móvil | Nada |
| `HomeMatchday` | Dígitos del reloj por máscara (`.clock__mask > .clock__in`) y filas con `revealItems` | Scrub hasta el centro y pin de 50vh · `once` · `once` | Nada |
| `HomeSquad`, `HomeHeritage` | `revealItems` en la lista | ×0.8 en móvil | Nada |
| `ImageReveal` | Igual que en la Fase 3. Al terminar marca `is-revealed` y solo entonces admite el zoom de hover (`--reveal-zoom`), para no competir con GSAP | | Visible desde el inicio |
| `SiteHeader` | Un ScrollTrigger `start: 0, end: 'max'` actualiza dos refs, y CSS anima `translateY` y la opacidad del fondo | Igual en todos | Solo pasa a sólida, no se oculta |
| `AppCursor` (Fase 6) | `quickTo` x/y (0,15 s). Estados por delegación (`pointerover` y `closest`) como escalas de una forma de 72px. Magnetismo con la propiedad `translate` (`quickTo` sobre un objeto proxy) | Solo con puntero fino, a cualquier ancho | No existe |
| `SquadIndex` (Fase 6) | `revealItems` en las filas. Retrato con `quickTo` x/y (0,4 s): en la columna derecha, sigue al puntero en vertical y en horizontal se desplaza como mucho un gutter. Cambio por clip-path con capas | Solo con puntero fino desde 1024 (en otro caso, rejilla) | Anclado a la fila; cambio por opacidad (`DUR.xs`) |
| `HomeHero` (Fase 6) | Profundidad: `quickTo` x/y (0,6 s), titular ±12px y foto ∓5px. El listener vive en el propio hero | Solo con puntero fino desde 1024 | Nada |

**Cursor y `:has()` (Fase 6).** La primera versión ocultaba el cursor nativo con `html.has-cursor:not(:has(dialog[open])) *`. Con ese `:has()` en la raíz de un selector universal, el primer LCP a 390 subió de ~300 a ~700 ms y aparecieron long tasks de ~170 y ~80 ms en la carga con CPU ×4 (tres mediciones). Probablemente cada mutación del DOM (los SplitText) invalidaba el estilo de todo el documento. Ahora AppCursor alterna `html.has-cursor` según `useMenu().isOpen` y la medición vuelve al rango anterior. **Regla:** no usar `:has()` en selectores que afecten a todo el documento.

**`:global()` en estilos scoped (Fase 6).** Vue compiló `:global(html:has(dialog[open])) .cursor` como `html:has(dialog[open])` a secas: con el menú abierto se habría fundido todo el documento. Las reglas que dependen de un ancestro global van en un bloque `<style>` sin `scoped`.

**Por qué los estados iniciales los pone JS:** sin JS, con reduced-motion o si `setup` no llega a ejecutarse, todo el contenido está visible. El hero, además, arranca a los 4 s aunque la puerta no se abra.

**Tokens de movimiento** (`animations/tokens.ts`): `EASE` (`curtain`, `reveal`, `ui`, `drift`), `DUR` (`xs`…`xl`), `STAGGER` y `listStagger(n)`, que limita el stagger total a 0.4s. Los componentes no escriben valores sueltos.

## 6. Lenis y ScrollTrigger

`initLenis()` se llama una vez en `main.ts`:

- Crea Lenis dentro de `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`. Con reduced-motion no existe y el scroll es nativo. Si la preferencia cambia con la página abierta, se destruye o se recrea.
- Usa un solo bucle: `gsap.ticker.add(t => lenis.raf(t * 1000))`, con `lagSmoothing(0)` mientras Lenis existe. Lenis no lleva requestAnimationFrame propio.
- Hace `lenis.on('scroll', ScrollTrigger.update)`.

`useLenis()` expone:
- `lenis`, que es `null` con reduced-motion.
- `stop()` y `start()`, para el menú.
- `resetScroll()`: primero hace scroll nativo y luego sincroniza Lenis. Lenis ignora `scrollTo(0)` si su `targetScroll` ya vale 0, cosa que pasa cuando un scroll nativo todavía no le ha llegado por evento. Detectado como fallo intermitente en el smoke test.

## 7. Router

DESIGN.md §7 fija las rutas en español, y son las canónicas. Las rutas en inglés del brief de la Fase 2 funcionan como `alias`: renderizan la misma vista sin redirigir.

| Ruta | Alias | name | Vista |
|---|---|---|---|
| `/` | | home | HomeView (Fase 4) |
| `/plantilla` | `/squad` | squad | SquadView (Fase 7; `?pos=porteros\|defensas\|centrocampistas\|delanteros`) |
| `/plantilla/:slug` | `/squad/:slug` | player | PlayerView (Fase 7; fija `document.title` con el nombre) |
| `/partidos` | `/matchday` | matchday | MatchdayView (Fase 7) |
| `/historias` | `/stories` | stories | StoriesView (Fase 7) |
| `/historias/:slug` | `/stories/:slug` | story | StoryView (Fase 7; fija `document.title` con el titular) |
| `/legado` | `/heritage` | heritage | HeritageView (Fase 7; carga la gótica) |
| `/design-system` | | design-system | DesignSystemView (Fase 3, sin enlazar) |
| `/:pathMatch(.*)*` | | not-found | NotFoundView (Fase 7) |

- Cambiar solo la query (`?pos=` en /plantilla) no lanza cortina ni resetea el scroll: `withCurtain` compara `path`.

- Las vistas se cargan bajo demanda con `() => import()`, una por chunk.
- `meta.title` es obligatorio (está tipado con `RouteMeta`) y da el `document.title`.
- **Cortina entre páginas (Fase 5):**
  - `beforeEach` lanza `cover()` sin esperarla, así que el chunk de la vista se descarga en paralelo. Si el menú está abierto, antes llama a `coverNow()`.
  - `beforeResolve` espera a que la cortina cubra y resetea el scroll bajo ella, antes de montar la vista nueva. Así sus ScrollTriggers se calculan con el scroll en 0.
  - `afterEach` fija el título y, tras `nextTick`, salta al hash si lo hay, hace `ScrollTrigger.refresh()` y llama a `reveal()`.
    - Si la navegación la canceló otra (`NavigationFailureType.cancelled`), no hace nada.
    - Con cualquier otro fallo (abortada o duplicada), revela.
  - `onError` también revela.
  - No hay cortina en la carga inicial ni cuando solo cambia el hash.
  - Atrás y adelante pasan por los mismos guards.
- `createWebHistory` necesita que el hosting sirva `index.html` en cualquier ruta (Fase 8).

## 8. Convenciones

- **Idioma:** la UI, las rutas, los comentarios y la documentación van en español. Los identificadores de código van en inglés (`useGsap`, `HeritageView`).
- **Componentes:** SFC con `<script setup lang="ts">` y `<style scoped>`. Usan los tokens; los valores literales solo se admiten si DESIGN.md los define.
- **CSS:** `border-radius: 0` global. Se animan solo `transform`, `opacity` y `clip-path`. Sin `will-change` permanente.
- **Datos:** en `src/data/*.ts`, nunca en plantillas. Siempre con `asOf` y `sources`. No se inventan estadísticas.
- **Imports:** relativos, sin alias `@`, mientras la profundidad sea de dos niveles.
- **Comentarios `ponytail:`:** marcan atajos deliberados que tienen un límite conocido y explican cuándo ampliarlos.

### Cómo crear una animación nueva
1. Comprueba en MOTION.md que encaja en *revelar*, *esperar* o *responder*. Si no encaja, no se hace.
2. Si ya existe un preset en `src/animations/` (desde la Fase 5), úsalo.
3. Si no, escríbela dentro del `useGsap` del componente, con tokens de `animations/tokens.ts`.
4. Decide su versión para `mobile`, `tablet` y `reduceMotion` (MOTION.md §4). Si no defines una variante con `reduceMotion`, el usuario la verá con movimiento completo.
5. Si se usa en dos o más sitios, conviértela en preset de `src/animations/`.

## 9. Comandos y verificación

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run typecheck` | `vue-tsc -b` |
| `npm run build` | Typecheck y build de producción en `dist/` |
| `npm run preview` | Sirve `dist/` en :4173 |
| `CHROME=/ruta/chrome npm run smoke` | Smoke test de integración (requiere `build` previo) |
| `npm run fpl:sync` | Descarga FPL, regenera `src/data/fpl/snapshot.json`, los retratos y los escudos (Fase 7; requiere Node ≥ 22.18 e ImageMagick para las imágenes) |
| `VITE_FPL_LIVE=/fpl-api npm run dev` | Desarrollo con refresco en vivo desde FPL a través del proxy de Vite |
| `bash scripts/images.sh` | Regenera las variantes AVIF/WebP desde `imagen/` (unos 20 s) |

**Ojo:** el smoke falla al arrancar si hay otro `vite preview` del proyecto abierto. Hay que cerrarlo antes.

`npm run smoke` arranca `vite preview` y `vite`, abre Chromium headless y comprueba:
- Las 14 rutas y alias con recarga directa, en producción.
- Que la gótica se descarga solo en Legado y que Archivo se descarga una sola vez.
- El paso del slug a la vista.
- La navegación en cliente con reseteo de scroll y título.
- Que los plugins GSAP están registrados y funcionan.
- El ciclo de vida de `useGsap`: scope, condiciones, re-ejecución al pasar a móvil y limpieza al desmontar.
- Lenis: activo, destruido y recreado con reduced-motion, `stop`/`start` y `resetScroll`.
- Fase 3:
  - `/design-system` con un único h1, `alt` en todas las imágenes, nombre accesible en botones y enlaces, ids únicos y `lang="es"`.
  - Sin desbordamiento horizontal a 1440, 1024, 768 y 390.
  - Menú: se abre (foco dentro, `aria-expanded`, `overflow: hidden`, Lenis parado), Tab no llega a la página de detrás y Escape lo cierra devolviendo el foco. Navegar desde el menú lo cierra. Lo mismo con reduced-motion.
  - `useCountdown`: cálculo correcto, parada al llegar a cero y limpieza del intervalo al desmontar.
- Fase 4:
  - Home: un único h1, las 6 secciones y `lang`.
  - Imágenes con `alt`, `width` y `height`. El hero es `eager` con `fetchpriority=high` y se sirve en AVIF; el resto es `lazy`.
  - Sin desbordamiento horizontal en `/` a 1440, 1024, 768 y 390.
  - CLS menor de 0,1 al cargar y recorrer la página, a 1440 y a 390.
  - Todas las fotos quedan reveladas tras recorrer la página.
  - Los enlaces internos resuelven a rutas existentes (con el router en dev), los externos llevan `rel=noopener` y las anclas existen.
  - Estados de Matchday: sin partido, partido empezado, sin resultados y con cuenta regresiva.
  - Home con reduced-motion: fotos visibles y sin animar.
  - El menú muestra el próximo partido y su enlace lleva a `#partido`.
  - Solo las fotos de Wikimedia Commons muestran su atribución en la Home.
  - La gótica se descarga solo en `/` y `/legado`.
- Fase 5:
  - **Cortina sin destello:** un MutationObserver comprueba que, cada vez que cambia la vista, la cortina estaba a 1 o el menú abierto.
  - **Navegación rápida:** tres clics seguidos.
  - **Atrás y adelante:** con el scroll arriba.
  - **Menú abierto al navegar.**
  - **Navegación abortada por un guard:** la cortina vuelve a 0.
  - **Preloader:** aparece en la primera visita, tarda menos de 3,5 s, no se repite y una tecla lo salta.
  - **Estado final de la Home:** sin texto dividido, oculto ni recortado, y el reloj revelado en el centro.
  - **Header:** transparente, se oculta, reaparece y es visible con foco.
  - **Reduced-motion:** la cortina no se mueve, el hero no se divide y el header no se oculta.
  - **Sin fugas:** el número de ScrollTriggers es estable tras ir y volver 3 veces.
- Fase 6, en una segunda instancia de Chromium con `--blink-settings=primaryHoverType=2,primaryPointerType=4`. `Emulation.setEmulatedMedia` no emula `pointer` ni `hover`.
  - **Cursor:** `aria-hidden`, sin eventos de puntero y sin ocultar el nativo antes del primer movimiento. Sigue al ratón y tiene los estados de reposo, texto (vuelve el nativo), enlace y «Ver» sobre marfil.
  - **Magnetismo:** el botón Menú se acerca ≤8px por `translate`, sin tocar su `transform`, y vuelve a 0 al salir.
  - **Menú abierto:** el cursor propio se oculta, vuelve el nativo y el documento no se funde. Al cerrar, regresa.
  - **Retratos con ratón:** retrato correcto, nunca encima de la lista, sigue en vertical, ningún frame sin un retrato completo al cruzar las 7 filas deprisa (muestreo por rAF) y se oculta al salir.
  - **Retratos con teclado:** Tab ancla el retrato a la fila y se oculta al perder el foco.
  - **Profundidad:** titular y foto en sentidos opuestos (≤12 y ≤5px), el texto pequeño quieto y vuelta a 0 al salir.
  - **Reduced-motion con puntero fino:** sin cursor propio, retrato anclado que no sigue al ratón y hero quieto.
  - **Táctil:** a 1024 sin hover y a 390, rejilla de 7 tarjetas enlazadas, sin lista ni cursor. Con ratón a 1000, también rejilla.
  - **Sin fugas:** listeners de `window` y `document` y animaciones de GSAP estables tras ir y volver 3 veces.
  - Se mantiene la comprobación de que solo las fotos de Wikimedia Commons llevan atribución.
- Fase 7:
  - **Servicios con JSON sintético** (Node importa los `.ts` de `services/`): bajas fuera, campos ausentes a 0, inválidos descartados, slug; los 5 estados de partido, marcador solo si existe, aplazados al final, `nextMatch` nunca en el pasado, `pending`; cambio de temporada y respuestas incompletas (`FplError`).
  - **Snapshot:** válido, fotos existentes y ningún marcador en un partido no empezado.
  - **/plantilla:** recuento, filtro con `aria-pressed`, `?pos=` con recarga, sin jugadores que han dejado el club y crédito de los retratos.
  - **Ficha:** título, 7 estadísticas, procedencias FPL y complementaria, crédito; slug de un jugador que se fue; tarjeta sin foto ni dorsal (iniciales).
  - **/partidos:** próximo en el futuro, reloj sin negativos, programados sin marcador, resultados con marcador y zona horaria del navegador en la entradilla.
  - **En vivo y caché** (dominio `Fetch` de CDP sobre `/fpl-api`): datos nuevos y caché escrita; caché fresca sin petición; fallo con respaldo en caché y en snapshot; aviso de desactualizado en la UI; cambio de temporada con vacíos y sin datos anteriores. Los 500 simulados se descuentan de la consola.
  - **Páginas internas:** un h1, `lang`, `alt`, ids únicos, sin desbordamiento a 1440, 1024, 768 y 390, y reduced-motion sin titulares ni fotos ocultos.
  - **Créditos:** firma, fecha, crédito y fuentes en historias; 15 hitos con fuente y una sola gótica en Legado; en la Home, crédito «no publicable» en las fotos sin licencia CC y atribución en las de Commons.
- Que no hay errores ni avisos en consola en ninguna de las comprobaciones anteriores.

Sale con código 1 si falla alguna comprobación.

---

## 10. Integración con Fantasy Premier League (Fase 7)

FPL (`https://fantasy.premierleague.com/api/`) **no es una API oficial ni documentada**: puede cambiar de forma o dejar de responder sin aviso. Nada de la app depende de ella en tiempo real.

### Restricciones comprobadas (2026-12-03)
- **Sin CORS:** las respuestas no llevan `Access-Control-Allow-Origin`, así que el navegador no puede consultarla. No se usan proxies públicos.
- **Peso:** `bootstrap-static` ocupa 1,8 MB y trae los 20 equipos y unos 800 jugadores. No puede viajar al navegador en producción.
- `cache-control: max-age=300, stale-while-revalidate=3600, stale-if-error=3600`.

### Flujo

```
npm run fpl:sync (Node, build)          desarrollo (opcional)
  FPL → fetchFplData → adaptFpl            VITE_FPL_LIVE=/fpl-api → proxy de Vite → FPL
  → src/data/fpl/snapshot.json (~21 KB)    → refreshFpl → adaptFpl → localStorage
  → public/img/players/*.avif|webp                         │
                 │                                         │
                 └──────────► useFpl (estado de módulo) ◄───┘
                                   │  players (con perfiles y fotos), matches, season, fetchedAt, status, stale
                                   ▼
                     vistas y secciones (nunca llaman a FPL ni a los servicios de red)
```

- **Respaldo**, en este orden:
  1. El snapshot empaquetado: siempre hay datos, sin espera ni CLS.
  2. La caché de localStorage, si es más reciente que el snapshot.
  3. El refresco en vivo, si hay endpoint y la caché tiene más de 5 min.
  - Si el refresco falla, se mantiene lo que hubiera y `status` pasa a `'error'`. Un fallo nunca vacía la UI.
- **Desactualizado:** `stale` es true si `fetchedAt` tiene más de 24 h o el último refresco falló. DataNote lo dice. En producción, sin endpoint, el snapshot envejece hasta que se regenera: la Fase 8 decide cómo (cron gratuito que ejecute `fpl:sync` y despliegue, o una función serverless).
- **Script:**
  - Si FPL falla o la respuesta no valida, sale con código 1 y **no toca** el snapshot anterior.
  - Avisa si no hay jugadores del equipo (cambio de temporada) o si descartó entradas inválidas.

### Endpoints y estructuras usadas

| Endpoint | Uso | Campos leídos |
|---|---|---|
| `/bootstrap-static/` | Equipos, jugadores y jornadas | `teams[].{id, code, name, short_name}` · `events[].{id, deadline_time, finished, is_current}` · `elements[].{id, code, team, element_type, status, first_name, second_name, known_name, web_name, news, birth_date, minutes, starts, goals_scored, assists, clean_sheets, yellow_cards, red_cards, saves}` |
| `/fixtures/` | Partidos de la temporada | `id, event, kickoff_time, team_h, team_a, team_h_score, team_a_score, started, finished, finished_provisional, provisional_start_time` |
| `/fixtures/?future=1` | No se usa | Es un subconjunto de `/fixtures/`: los próximos se calculan con el reloj del usuario |
| `/element-summary/{id}/` | No se usa | `history` por partido y `history_past` por temporada. Los totales de temporada ya vienen en bootstrap |
| `/event/{id}/live/` | No se usa | 512 KB de estadísticas por jugador. Sin backend no aporta nada en vivo |
| CDN `resources.premierleague.com/premierleague/photos/players/250x250/p{code}.png` | Retratos (500×500) | 5 jugadores dan 403. Para ellos se usa `premierleague25/photos/players/110x140/{code}.png` (220×280) |
| CDN `resources.premierleague.com/premierleague/badges/t{code}.png` | Escudos (200×200, con transparencia) | `code` del equipo en `bootstrap-static.teams` (no `id`). Se exportan a 50, 100 y 200 px |

- **Identificadores:**
  - Equipos: Arsenal es `team.id = 1` (`short_name` ARS). Se busca por nombre, no por id, porque el id puede cambiar entre temporadas. El `code` del equipo (`3` para el Arsenal) es lo que identifica su escudo en el CDN.
  - Jugadores: `id` cambia cada temporada. `code` es estable entre temporadas y une los perfiles y las fotos.
  - Jornadas: `event` va de 1 a 38. `null` = partido sin jornada (aplazado).
- **Posiciones:** `element_type` 1–4 = Portero, Defensa, Centrocampista, Delantero. Es la clasificación de FPL. Puede diferir de la del club: Lewis-Skelly y Dowman figuran como centrocampistas.
- **Plantilla actual:** `status !== 'u'`. FPL marca con `u` a quien ha dejado el club (traspaso, cesión o libre) y lo explica en `news`.

### Estados de partido (`fixtureService.statusOf`)

| Condición en FPL | `status` | Rótulo |
|---|---|---|
| `kickoff_time` o `event` null | `postponed` | Aplazado / Fecha por confirmar |
| `finished` | `finished` | Resultado final |
| `finished_provisional` y no `finished` | `provisional` | Resultado provisional |
| `started` | `live` | En juego |
| Ninguna de las anteriores | `scheduled` | Programado (o «Pendiente de actualizar» si la hora ya pasó) |

- El marcador solo se incluye si `started` y los dos scores son enteros. Nunca se escribe 0–0 por defecto.
- `provisional_start_time` → «(hora provisional)».

### Lo que FPL no da (y de dónde sale)
- **Dorsales** (`squad_number` es null en todos), **nacionalidad** y **trayectoria:** `playerProfiles.ts`, procedencia «complementario». Cruzado con dos páginas de Wikipedia (la temporada 2026–27 y Arsenal F.C.). Coinciden los 24 dorsales. Si un jugador no tiene perfil, sale sin dorsal y con el nombre de FPL.
- **Estadio, competiciones que no sean la Premier League, alineaciones y noticias.** /partidos solo muestra la liga y lo dice.
- **Licencia de las fotos y escudos:** no tienen ninguna. Se usan con `publishable: false` (decisión del usuario).

### Procedencia en la UI
`DataNote` rotula cada bloque:
- «Fantasy Premier League» (fecha y hora de la descarga, en zona local);
- «Datos complementarios»;
- «Pieza del proyecto»;
- «Registro histórico».

Lo histórico (`heritage.ts`) nunca usa cifras de FPL.
