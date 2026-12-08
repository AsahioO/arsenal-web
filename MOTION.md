# MOTION.md: sistema de movimiento

Versión 1.2 (Fase 1, con las decisiones de implementación de las Fases 5 y 6 marcadas como **Fase 5** y **Fase 6**). Define *qué* se mueve, *por qué* y *cómo se adapta*. La implementación técnica está en ARCHITECTURE.md §5.

Motor: **GSAP 3.15** (con ScrollTrigger, SplitText, Flip y Observer) y **Lenis 1.3** para el scroll suave. **Fase 6:** sin Three.js; la escena 3D se evaluó y se descartó (§3E).

---

## 1. Principios

1. **El movimiento es lenguaje.** Cada animación cuenta uno de tres verbos: *revelar* (la cortina descubre), *esperar* (el reloj corre) o *responder* (la interfaz confirma la acción). Si una animación no encaja en ninguno, no se hace.
2. **Una orquestación por vista.** Cada vista tiene un único momento coreografiado: preloader → hero en el home, la entrada de la ficha en el jugador, el recorrido en Legado. El resto del movimiento es discreto.
3. **La cortina es el único gesto expresivo.** Usa rojo, cubre la pantalla y tiene una curva marcada. Nada más en el sitio se le parece, para que siga siendo reconocible.
4. **No hay fade-up genérico.** El texto se revela por líneas detrás de una máscara (como rotulación que emerge de la grada) y las imágenes se descubren por `clip-path`. Nunca se aplica "opacity 0 + y 40" a cada bloque.
5. **Nunca se bloquea.** Ninguna animación impide hacer scroll, clicar o navegar. Si el usuario actúa a mitad de una animación, se completa o se mata al instante.
6. **Transform y opacity.** Solo se animan `transform`, `opacity` y `clip-path`. El eje `wdth` de la fuente se anima solo en titulares aislados y una vez por vista (ver §3B).

---

## 2. Tokens

### Eases
| Token | GSAP | Uso |
|---|---|---|
| `curtain` | `power4.inOut` | La cortina roja: arranque y frenada marcados, sensación de peso |
| `reveal` | `expo.out` | Líneas de texto y clip-path de imágenes: salida rápida y asentamiento largo |
| `ui` | `power2.out` | Respuestas de interfaz: menú, filtros, hover orquestados |
| `drift` | `none` | Parallax y scrub ligados al scroll |

### Duraciones (segundos)
| Token | Valor | Uso |
|---|---|---|
| `xs` | 0.2 | Feedback de botón y cambio de estado |
| `s` | 0.45 | Hover orquestado y aparición de un retrato |
| `m` | 0.8 | Revelado de imagen y menú |
| `l` | 1.1 | Líneas del hero y cortina (cada mitad: 0.55) |
| `xl` | 1.6 | Escala de la foto del hero |

### Stagger
- Líneas de texto: `0.08`.
- Elementos de lista: `0.05`, con un máximo total de `0.4s`. Si la lista es más larga, se reduce el stagger.

Se definen en un único módulo (`src/animations/tokens.ts`) y no se escriben valores sueltos en los componentes.

---

## 3. Coreografía

### A. Intro: preloader → hero
| t (s) | Acción |
|---|---|
| 0 | Fondo negro. La marca "THE GUNNERS" entra por líneas (máscara, `reveal`). |
| 0–~1.4 | El contador 000→100 y la línea roja siguen el **progreso real**: fuentes display (`document.fonts.ready`) y la imagen del hero decodificada (`img.decode()`). Duración mínima 1.2s y tope 3s; si se alcanza el tope, se continúa igualmente. |
| +0 | La cortina roja sube desde abajo (`scaleY 0→1`, origen abajo, 0.55s, `curtain`). |
| +0.55 | Se retira el preloader. La cortina sale por arriba (`scaleY 1→0`, origen arriba, 0.55s). Debajo ya está el hero. |
| solapado | Comienza la secuencia del hero (B). |

- El preloader completo solo aparece en la **primera visita de la sesión** (`sessionStorage`). Después solo se hace la cortina, en menos de 1s.
- Con reduced-motion no hay contador animado: el preloader se desvanece en 0.2s en cuanto los recursos están listos.

### B. Hero
1. **Imagen:** `clip-path: inset(100% 0 0 0)` → `inset(0)` (0.8s, `reveal`), y en paralelo la foto interior hace `scale 1.25 → 1` (1.6s, `reveal`).
2. **Titular:** SplitText en `lines` con `mask: "lines"`. Cada línea va de `yPercent 100 → 0` (1.1s, stagger 0.08).
   - ~~En desktop, el titular anima a la vez su eje `wdth` hasta 62.~~ **Fase 5: descartado.** Al ensancharse, las líneas ya divididas se partían de nuevo dentro de su máscara y el hero crecía: CLS de 0,32 medido a 1440. El titular entra solo por líneas.
3. **Secundarios:** la entradilla y el bloque de próximo partido (con la fecha y hora, el «reloj» del hero) entran con stagger de 0.05 (opacidad e `y` de 12px; distancia mínima a propósito). **Fase 5:** el botón Menú no entra con ellos, porque vive en el header compartido y no en el hero.
4. **Scroll de salida:** con scrub, la foto hace `yPercent 0 → 12` y el titular `yPercent 0 → -20` mientras el hero sale. Es parallax moderado.
5. **Fase 5:** la secuencia espera a que salga la cortina, tanto la del preloader como la de un cambio de ruta (`whenRevealed()`). Así nunca se reproduce oculta.

### C. Scroll
| Patrón | Dónde | Comportamiento |
|---|---|---|
| **Text reveal** | Titulares de sección | SplitText por líneas con máscara, `start: "top 85%"`, una sola vez (`once: true`). Los párrafos **no** se animan. **Fase 5:** el texto se divide al entrar (antes solo baja a opacidad 0) y se revierte al terminar. Los titulares con un enlace dentro no se dividen. |
| **Image reveal** | Fotos de Historias, Galería y Legado | Barrido de franja roja: la franja cruza (`scaleX` 0→1→0) y descubre la imagen con `clip-path`, mientras la foto interior baja de `scale 1.15 → 1`. Solo una vez. |
| **Parallax** | Galería y hero | `yPercent` de ±10 en desktop, ±5 en tablet y 0 en móvil. Scrub con ease `none`. |
| **Pin** | Día de partido | Se fija durante ~50% de viewport mientras el reloj entra: los dígitos se revelan por máscara uno a uno. Después se libera. Solo en desktop y laptop. **Fase 5:** los dígitos suben con scrub desde que el reloj asoma (85%) hasta que llega al centro, y ahí se fija medio viewport ya completo: el pin es la espera. Si los dígitos solo se revelaran durante el pin, se vería un reloj vacío al acercarse. En tablet y móvil se revela una vez, sin pin. |
| **Horizontal narrativo** | Legado | La sección se fija y el track avanza en horizontal ligado al scroll. Las eras entran con `containerAnimation`. Observer permite arrastre y rueda horizontal, y las flechas del teclado mueven por era. Solo desde 1024px. |
| **Cambio de capítulo** | Transición oscuro ↔ claro | El fondo no se anima: el corte seco es el cambio de capítulo. |

### D. Interacciones
- **Fase 5: la lista con retrato flotante y el cursor pasan a la Fase 6** (decisión del usuario: solo Saka tiene foto). Las tarjetas responden en CSS al hover y al foco de teclado (`:has(.card-link:focus-visible)`), y así siguen en la rejilla táctil:
  - El retrato tipográfico se enmarca con un filete rojo de 2px, que aparece por opacidad.
  - Las fotos hacen zoom a 1.04 en 0.45s, solo cuando su revelado ha terminado.
  - Al pulsar, la tarjeta baja a `scale(.99)`.
- **Lista de la plantilla (desktop):**
  - Al hacer hover o foco sobre un nombre, el resto baja a opacidad .35 (0.45s, `ui`).
  - El retrato aparece con `clip-path` desde abajo y sigue al cursor con `gsap.quickTo` (inercia ligera de 0.4s).
  - El dorsal gigante pasa a rojo.
  - Con teclado, el retrato se ancla junto al nombre enfocado en lugar de seguir al cursor.
  - **Fase 6 (`SquadIndex`):**
    - Solo con puntero fino y desde 1024px. En el resto (táctil, tablet y móvil) se queda la rejilla de tarjetas, que es la alternativa táctil.
    - El modo se decide de forma síncrona al montar, sin CLS.
    - Los 7 jugadores van por dorsal, con el dorsal y el nombre en display a `--fs-h2`. El dorsal es grande para que el rojo sobre negro cumpla el contraste de texto grande.
    - **El retrato no sigue libremente al cursor:** vive en la columna derecha, que la lista deja libre. Sigue al puntero en vertical y se desplaza en horizontal como mucho un gutter. En la primera versión tapaba el nombre que se estaba leyendo.
    - **Cambio sin parpadeo:** el retrato nuevo sube de capa y entra con clip-path sobre el anterior, que sigue visible debajo. El smoke test lo comprueba fotograma a fotograma.
    - Con reduced-motion, el retrato se ancla a la fila y cambia por opacidad (0.2s), sin moverse.
- **Filtro de la plantilla:** se usa `Flip.getState` → cambio de estado en Vue → `Flip.from` (`DUR.m`, 0.8s, `ui`, con `absolute: true`; la Fase 1 decía 0.6s, pero no hay token de 0.6). El DOM lo cambia Vue y GSAP solo interpola.
  - **Fase 7, implementado en la rejilla** (`SquadView`): las tarjetas que siguen se recolocan y las que entran aparecen por opacidad (`DUR.s`).
  - Con reduced-motion, el cambio es instantáneo.
  - En la lista con retrato flotante (puntero fino desde 1024), la lista se remonta con su `revealItems`: Flip sobre filas de texto no aportaba nada.
- **Plantilla → ficha:** con Flip, el retrato de la lista se transforma en el retrato grande de la ficha. Si el elemento no existe (por ejemplo, al entrar con un enlace directo), se usa la cortina estándar.
  **Fase 7: no se implementa.** La ficha usa la cortina estándar entre páginas. Un Flip entre rutas obligaría a mantener la vista anterior montada durante la cortina, y eso choca con el sistema de la Fase 5. Queda como opción para la Fase 8.
- **Cursor:** solo con `(pointer: fine) and (hover: hover)` y sin reduced-motion.
  - Es un punto que sigue al ratón con `quickTo` (0.15s) y crece a 72px con la etiqueta "Ver" o "Arrastra" sobre zonas marcadas con `data-cursor`.
  - El cursor nativo se oculta, pero se mantiene en inputs y no interfiere con el foco.
  - **Fase 6 (`AppCursor`):**
    - Estados: punto de 8px, anillo de 44px sobre enlaces y botones, y disco de 72px con «Ver» en las piezas enlazadas (`PlayerCard`, `StoryCard` y `EditorialCard`). «Arrastra» queda para el Legado horizontal, que no existe todavía.
    - Sobre texto corrido y formularios el punto se funde y vuelve el cursor nativo, así que seleccionar texto funciona como siempre.
    - Color por superficie: negro sobre marfil y marfil en el resto. Sin `mix-blend-mode`.
    - El cursor nativo no se oculta hasta el primer movimiento del ratón. Vuelve con el menú abierto (el `<dialog>` va en el top layer), con un toque o un lápiz, y al salir de la ventana.
    - **Magnetismo** solo en `[data-magnetic]` (`MenuButton` y `BaseButton`): hasta ±8px con la propiedad `translate`, que no pisa el `scale` del `:active`. El foco de teclado no se mueve.
- **Profundidad (Fase 6, `HomeHero`):**
  - Con puntero fino desde 1024px, el titular se desplaza hasta ±12px hacia el puntero y la foto hasta ±5px en sentido contrario (`quickTo` de 0.6s, `ui`). Al salir del hero vuelven a 0.
  - La entradilla y el próximo partido no se mueven, para no dificultar la lectura. Nada más en la página se mueve con el puntero, salvo el retrato de la plantilla.
  - La foto tiene 8px de margen por lado para no descubrir los bordes.
- **Menú:**
  - Al abrirse, la cortina roja cae desde arriba (0.8s, `curtain`) y los 5 destinos entran por líneas con máscara.
  - Al cerrarse se hace lo contrario, de forma más rápida (0.5s).
  - Se gestiona el foco: se atrapa dentro del menú, `Esc` lo cierra y el foco vuelve al botón.
  - Lenis se detiene mientras el menú está abierto.
- **Transición de página:**
  - La cortina sube y cubre (0.55s), se cambia de ruta, se resetea el scroll (`lenis.scrollTo(0, { immediate: true })`), se hace `ScrollTrigger.refresh()` y la cortina sale por arriba (0.55s).
  - El total es ≤1.2s. Si llega un segundo clic durante la transición, la timeline salta a su final.
  - **Fase 5:**
    - Un segundo clic no salta al final: la cortina sigue desde donde esté. Mientras cubre, la siguiente navegación reutiliza la misma animación; mientras sale, vuelve a cubrir desde su valor actual. Así no hay saltos.
    - Si el menú está abierto, la cortina se pone debajo al instante y se pasa de rojo a rojo sin destello.
    - Si una navegación se aborta o falla, la cortina se retira. Un temporizador de seguridad impide que se quede puesta aunque falle la animación.
- **Header (Fase 5):**
  - Arriba del todo (≤64px de scroll) es transparente.
  - Después pasa a barra negra sólida, se oculta al bajar y reaparece al subir.
  - Siempre visible con el foco dentro.
  - Con reduced-motion solo pasa a sólida y no se oculta.
- **Botones:** al pulsar, `scale(.97)` en 0.2s con transición CSS. Los estados de carga o confirmación cambian el texto ("Copiado") sin animaciones extra.

### E. Experimental (Fase 6): "La tela" — **descartada en la Fase 6**

**Decisión (2026-12-03, con el usuario):** no se implementa y `three` no se instala. Se conserva la propuesta original más abajo, como registro.

**Evaluación:**
- **Valor:** decorativo. No encaja en ninguno de los tres verbos (§1.1) y sería un segundo gesto de tela roja junto a la cortina, que debe ser el único gesto expresivo (§1.3). Una fotografía de tejido real (por ejemplo, la del vestuario), GSAP y CSS cuentan lo mismo.
- **Presupuesto estimado** (no medido, porque no se llegó a instalar):

| Recurso | Estimación |
|---|---|
| JS | three, ~140–170 KB gzip con tree-shaking (`WebGLRenderer` arrastra casi todo), más la escena (~3 KB). Hoy el JS principal pesa 104 KB gzip: se duplicaría al cargarlo. |
| Geometría | Plano de 96×128 segmentos: ~24.600 triángulos, sin texturas (piqué procedural en el shader) |
| GPU | ~21 MB de framebuffer (color + profundidad a DPR 1,5 en un lienzo de ~1376×860) |
| CPU | Parse de 40–80 ms en un portátil medio, más 10–50 ms de compilación del shader al entrar: posible *long task* |
| Por frame | <1 ms de CPU |
| LCP | Sin efecto (chunk diferido) |

- **Alternativa evaluada:** WebGL nativo sin dependencias (~4 KB) con los mismos fallbacks. Evita el peso, pero sigue siendo decorativo.

**Propuesta original (Fase 1):**
- Es una escena Three.js ligera: un plano subdividido de tejido de camiseta (malla de piqué procedural en el shader, sin textura de marca).
  - Desplazamiento por ruido.
  - Una luz direccional y una luz de ambiente.
  - El cursor crea ondas suaves en el tejido.
- La ubicación provisional es el capítulo "La camiseta" de Legado, o una transición entre Historias y Legado. Se decide en la Fase 6.
- **Presupuesto de rendimiento:**
  - Carga diferida (`import()` al acercarse al viewport).
  - DPR limitado a 1.5.
  - Se pausa fuera de pantalla (IntersectionObserver) y con la pestaña oculta.
  - Menos de 150 KB gzip incluyendo three.
- **Fallback:** imagen estática en móvil, con reduced-motion o sin WebGL.

---

## 4. Adaptación por dispositivo (`gsap.matchMedia`)

| Condición | Cambios |
|---|---|
| `(min-width: 1024px)` | Todo el sistema: pin del reloj, Legado horizontal, cursor, hover de la plantilla con retrato y eje `wdth` en el hero. |
| `(min-width: 768px) and (max-width: 1023px)` | Parallax ±5. Sin pin en el reloj. Legado vertical. Plantilla en rejilla de 3 columnas sin retrato flotante. |
| `(max-width: 767px)` | Sin parallax, sin pin, sin horizontal y sin cursor. Plantilla en rejilla de 2 columnas. Se conservan la cortina, los text reveals y los image reveals con duraciones ×0.8. |
| `(prefers-reduced-motion: reduce)` | Sin movimiento espacial: cortina, parallax, pin, scrub y Flip pasan a fundidos de opacidad de 0.2s o a cambio instantáneo. Lenis desactivado (scroll nativo). El reloj sigue actualizándose, pero sin animar los dígitos. **Fase 5:** la cortina entre páginas es un cambio instantáneo y no llega a verse; el preloader se funde. |
| `(pointer: coarse)` | Sin cursor ni estados que dependan de hover. Toda la información del hover está visible por defecto. |
| **Fase 6:** `(pointer: fine) and (hover: hover)` | Cursor propio y magnetismo, a cualquier ancho. Lista con retrato flotante y profundidad del hero, solo desde 1024px. Con reduced-motion no hay cursor propio ni profundidad, y el retrato se ancla sin moverse. |

---

## 5. Rendimiento

- Solo se animan `transform`, `opacity` y `clip-path`. Nunca `top`, `left`, `width`, `height` ni `margin`.
- Las lecturas de layout van antes que las escrituras. GSAP agrupa por lotes y se evitan las medidas dentro de `onUpdate`.
- Se usa `will-change` solo mientras dura la animación (GSAP lo gestiona), no permanentemente en el CSS.
- Un solo bucle de animación: Lenis se mueve con `gsap.ticker` y no tiene su propio `requestAnimationFrame`.
- ScrollTrigger se crea solo para elementos visibles en la ruta actual y se destruye al desmontar. Los triggers se refrescan tras cargar las fuentes y las imágenes, nunca en cada resize (para eso ya está su autoRefresh con debounce).
- SplitText se revierte al terminar, porque el texto ya no se anima más. **Fase 5:** sin `autoSplit`: se divide justo antes de animar y tras `document.fonts.ready`. Como el revert llega a los pocos segundos, un cambio de ancho posterior ya no afecta.
- Objetivo: 60 fps en un portátil medio y sin *long tasks* de más de 50ms provocados por las animaciones en un móvil de gama media (se verifica en la Fase 7).

---

## 6. Referencias de técnica

Son técnicas y no sitios para copiar:
- **Rotulación de grada art déco** (East Stand de Highbury, 1936): letras verticales y comprimidas. Inspira el revelado por líneas y el eje de ancho.
- **Telón de teatro y cortinillas de cine:** inspiran la cortina, un plano sólido que cubre, oculta el cambio y revela.
- **Programas de partido de los años 30 a 50:** inspiran la jerarquía tipográfica y los datos en columnas.
- **Demos oficiales de GSAP:** SplitText con `mask: "lines"`, Flip con cambio de estado en un framework, ScrollTrigger con `containerAnimation` para el scroll horizontal, y Observer para la navegación por gestos.

---

## 7. Arquitectura (avance para la Fase 2)

- **`useGsap(scope, setup)`:** composable que envuelve `gsap.context(setup, scope)` con `gsap.matchMedia()` y hace `ctx.revert()` en `onBeforeUnmount`. Todo el código GSAP de un componente vive dentro, así que no puede haber triggers huérfanos ni duplicados.
- **`src/animations/`:** presets puros y reutilizables: `revealLines(el)`, `revealImage(el)`, `parallax(el, amount)`, `curtain` (timeline compartida para el preloader, el menú y las páginas) y `tokens.ts`.
- **`useLenis()`:** instancia única de Lenis. Hace `lenis.on('scroll', ScrollTrigger.update)`, añade `gsap.ticker.add(t => lenis.raf(t * 1000))` y fija `gsap.ticker.lagSmoothing(0)`. Hay que pararlo con el menú abierto y saltarlo con reduced-motion.
- **El estado lo lleva Vue y GSAP solo anima.** Abierto o cerrado, filtro activo o ruta son refs de Vue. GSAP no crea, borra ni reordena nodos.
- La guía "cómo crear una animación nueva" se documentará en la Fase 2.
