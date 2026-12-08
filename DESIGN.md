# DESIGN.md: THE GUNNERS, más allá del fútbol

Dirección de arte, versión 1 (Fase 1). Es la fuente de verdad visual del proyecto. Cualquier token nuevo se añade aquí antes de usarse en código.

---

## 1. Análisis de referencia: arsenal.com

**Lo que hace la web oficial:**
- La cabecera tiene tres capas: una barra utilitaria (Shop, Hospitality, Women, Tours, Box Office…), una franja de 4 patrocinadores y la navegación principal de 8 ítems con megamenús que suman más de 50 enlaces.
- La búsqueda está duplicada y hay varios accesos a Shop y Tickets muy cerca unos de otros.
- Las noticias y los vídeos se organizan con pestañas secundarias (Todo, Masculino, Femenino, Academia, Club).
- El footer es extenso: 10 redes sociales y muchos enlaces legales y de ayuda.

**Diagnóstico:** es un portal de servicio y comercio. Sirve para comprar, consultar y navegar, pero no para emocionar. La jerarquía la marca el negocio (tickets, tienda, membresía) y no la historia. Todo compite por la atención.

**Identidad tipográfica oficial (investigada):** el sistema actual son tres familias a medida de David Rudnick.

| Familia | Año | Rol en el club | Carácter |
|---|---|---|---|
| Northbank | 2022 | Equipo y matchday | Sans gruesa basada en la rotulación art déco de la East Stand de Highbury |
| Chapman | 2023 | Comunidad | Sans humanista, en sentence case |
| Rocastle | 2026 | Cultura y momentos especiales | Blackletter de 3 pesos (con Léa Bruneau, Terrain), inspirada en el escudo VCC |

**Oportunidades para THE GUNNERS:**
1. Menos navegación y más narrativa. Cinco destinos, no cincuenta.
2. Una sola idea visual sostenida en todo el sitio, en vez de módulos intercambiables.
3. El patrimonio (Highbury, Chapman, los Invencibles) como materia prima visual, no como una sección de archivo.
4. La fotografía como protagonista, a sangre y sin marcos.

---

## 2. Propuesta visual: "Mármol y Grada"

El sitio es un **programa de partido editorial con lenguaje de cine**. Reinterpreta Highbury: los Marble Halls (el mármol, la ceremonia), la East Stand art déco (las verticales, la rotulación de grada) y el Clock End (el tiempo, la espera del partido).

### El gesto memorable: la cortina roja
Un plano sólido `#DB0007` es **el único mecanismo de máscara del sitio**:
- El preloader sale levantando la cortina.
- Las transiciones entre páginas cierran y abren la cortina.
- El menú se despliega como cortina.
- Los revelados de imagen importantes usan una franja roja que barre y descubre la foto.

Toda la audacia se gasta aquí. El resto (tipografía, retícula, color) es disciplinado y silencioso.

### Segundo motivo: el reloj
La cuenta regresiva del próximo partido se compone a tamaño monumental en la tipografía display, como guiño al reloj del Clock End. Es el único número gigante del home.

### Principios
1. **Una idea por pantalla.** Cada viewport tiene un único foco: un titular, una foto o un número.
2. **Titulares como arquitectura.** Display condensado y enorme, que se sale de la retícula y se corta en el borde. El texto *es* la composición.
3. **Fotografía unificada.** Todas las fotos pasan por el mismo tratamiento de duotono (§6), de modo que las imágenes de stock heterogéneas parecen una sola sesión.
4. **Ritmo oscuro/claro.** Las secciones alternan `#151515` e `#F5F1E9`, y el cambio de fondo marca el capítulo. El azul solo aparece en Legado.
5. **Ángulos rectos.** `border-radius: 0` en todo. La única forma circular del sitio es el cursor.
6. **La información manda en los datos.** Fechas, dorsales y marcadores se escriben con cifras tabulares, alineadas y legibles, sin decoración.

### Qué evitar (lista de control para revisar cada sección)
- Rejillas de tarjetas idénticas con sombra y radio.
- Gradientes decorativos y glassmorphism.
- Etiquetas en mayúsculas espaciadas encima de cada titular (*eyebrows*).
- Destacar una sola palabra del titular en otro color o en cursiva.
- Metadatos unidos con puntos medios ("A · B · C"). Usar columnas o saltos de línea.
- Flechas "→" añadidas a botones y enlaces.
- Tipografía monoespaciada para datos.
- Numeración 01/02/03 si el contenido no es una secuencia real. Legado sí lo es (cronología).
- Entradas fade-up repetidas en cada sección (ver MOTION.md).
- Una segunda identidad visual en alguna sección. La gótica no es "otro estilo", es un acento acotado.

---

## 3. Paleta cromática

| Token | Hex | Rol |
|---|---|---|
| `--c-red` | `#DB0007` | La cortina. Botón primario, dorsales grandes, estado activo. Nunca texto de cuerpo sobre oscuro. |
| `--c-red-deep` | `#9C001B` | Hover y pressed del rojo. Sombras del duotono rojo. Fondo de la cuenta regresiva en móvil. |
| `--c-blue` | `#063672` | Exclusivo de Legado: fondo de capítulos históricos y duotono azul. |
| `--c-ivory` | `#F5F1E9` | Fondo claro (Historias, Galería, fichas). Texto sobre oscuro. |
| `--c-black` | `#151515` | Fondo oscuro (hero, matchday, plantilla, footer). Texto sobre claro. |

**Derivados (texto secundario):**

| Token | Valor | Uso |
|---|---|---|
| `--c-ivory-muted` | `#A4A29D` (marfil al 64% sobre negro) | Texto secundario sobre oscuro |
| `--c-black-muted` | `#545350` (negro al 72% sobre marfil) | Texto secundario sobre claro |
| `--c-line-dark` | `rgb(245 241 233 / .16)` | Filetes sobre oscuro (decorativos, sin requisito de contraste) |
| `--c-line-light` | `rgb(21 21 21 / .14)` | Filetes sobre claro |

### Contraste WCAG 2.x (calculado con la luminancia relativa, no estimado)

| Texto / fondo | Ratio | Texto normal (4,5) | Texto grande (3) |
|---|---|---|---|
| Ivory / Black | 16,21 | ✅ AAA | ✅ |
| Ivory / Blue | 10,48 | ✅ AAA | ✅ |
| Ivory muted `#A4A29D` / Black | 7,16 | ✅ AAA | ✅ |
| Ivory / Deep Red | 7,67 | ✅ AAA | ✅ |
| Black muted `#545350` / Ivory | 6,83 | ✅ AA | ✅ |
| Ivory / Red | 4,64 | ✅ AA | ✅ |
| Red / Ivory | 4,64 | ✅ AA | ✅ |
| Red / Black | 3,49 | ❌ | ✅ solo ≥24px o ≥18,7px bold |
| Black / Red | 3,49 | ❌ | ✅ solo texto grande |

**Reglas que se derivan:**
- Sobre la cortina roja el texto siempre es marfil (4,64), nunca negro.
- El rojo sobre negro solo se usa en display y números grandes.
- El foco de teclado se dibuja con un contorno marfil de 2px más un offset de 3px sobre oscuro y rojo, y con un contorno negro sobre marfil.

**Proporción por pantalla, aproximada:** 60% fondo (negro o marfil), 30% fotografía, 10% rojo. Si una pantalla supera el 10% de rojo sin ser la cortina, sobra rojo.

---

## 4. Sistema tipográfico

| Rol | Familia | Sustituye a | Paquete |
|---|---|---|---|
| Display (titulares, números) | **Archivo Variable**, ejes `wdth` 62–125 y `wght` 100–900 | Northbank | `@fontsource-variable/archivo` (archivo con eje wdth) |
| Texto (cuerpo, UI) | **Atkinson Hyperlegible Next Variable**, `wght` 200–800 | Chapman | `@fontsource-variable/atkinson-hyperlegible-next` |
| Histórica (acento) | **Grenze Gotisch Variable**, `wght` 100–900 | Rocastle | `@fontsource-variable/grenze-gotisch` |

**Por qué estas:**
- Archivo a `wdth 62` y `wght 900` da la compresión pesada de la rotulación de grada, y su eje de ancho permite un gesto de motion propio: el titular "se ensancha" al revelarse (MOTION.md §3B).
- Atkinson Hyperlegible Next es humanista como Chapman, pero está diseñada para la máxima legibilidad. Encaja con el requisito de accesibilidad y no es la sans neutra de siempre.
- Grenze Gotisch es un blackletter contemporáneo que convive bien con una sans y no cae en el pastiche medieval.

### Reglas de uso
- **Display:** en mayúsculas, `font-variation-settings: "wdth" 62`, `font-weight: 900`, `line-height: .86`, `letter-spacing: -0.005em`. Solo para titulares de sección, el hero, nombres de jugador, dorsales y el reloj.
- **Display en varias líneas con tildes:** el interlineado .86 provoca que la tilde de una línea choque con la de arriba (ÁÚÓ son frecuentes en español). En ese caso se usa `line-height: .98` y la máscara de línea lleva `padding-top: .14em`. Detectado en el espécimen.
- **Titulares que se salen de la retícula:** en desktop se pueden cortar en el borde, pero ninguna palabra puede quedar ilegible. El titular del hero se limita a `min(var(--fs-mega), 20vw)` para que cada palabra quepa entera y, en ventanas bajas, a `38svh` para no invadir la cabecera fija.
- **Texto:** en sentence case y sin mayúsculas sostenidas. Las etiquetas de UI (posición, competición) van en sentence case y peso 600.
- **Etiquetas (`SectionLabel`, `Eyebrow`):** en Atkinson, `--fs-small`, peso 600 y sentence case. No son las *eyebrows* en mayúsculas espaciadas de §2. `SectionLabel` abre una sección con un filete superior. `Eyebrow` da contexto dentro de una pieza (competición, categoría, «Dato de muestra»). El tono rojo solo se usa sobre marfil (4,64:1).
- **Gótica:** solo en Legado (títulos de era y nombres de leyendas): la ruta `/legado` y la sección Legado de la Home (Fase 4), como mucho un elemento por viewport y siempre a ≥48px. Nunca en párrafos, botones ni navegación.
- **Cifras:** `font-variant-numeric: tabular-nums lining-nums` en marcadores, fechas, dorsales y la cuenta regresiva.
- **Medida de línea:** el cuerpo va a 60–68 caracteres como máximo (`max-width: 66ch`).

### Escala fluida (rem, base 16px; el viewport va de 375 a 1440)

| Token | Valor | Uso |
|---|---|---|
| `--fs-mega` | `clamp(6rem, 1.6rem + 18.8vw, 18.5rem)` | Reloj y titular del hero |
| `--fs-display` | `clamp(3.75rem, 1.5rem + 9.6vw, 10rem)` | Titulares de sección |
| `--fs-h2` | `clamp(2.5rem, 1.6rem + 3.8vw, 5rem)` | Subtítulos display, nombres en la lista de la plantilla |
| `--fs-h3` | `clamp(1.5rem, 1.2rem + 1.2vw, 2.25rem)` | Títulos de historia (texto, peso 700) |
| `--fs-lead` | `clamp(1.1875rem, 1.05rem + 0.6vw, 1.5rem)` | Entradillas |
| `--fs-body` | `clamp(1rem, 0.96rem + 0.18vw, 1.125rem)` | Cuerpo, con `line-height` 1.55 |
| `--fs-small` | `0.875rem` | Metadatos y pies de foto, con `line-height` 1.4 |

### Carga de fuentes
- Se autohospedan desde @fontsource como woff2 y solo con el subset `latin`, que incluye tildes y ñ.
- Se hace `preload` solo del archivo display. Texto y gótica cargan con `font-display: swap`, y la gótica solo en las rutas que la usan.
- Las fuentes fallback van ajustadas con `size-adjust` para evitar CLS. Valores calculados en la Fase 3 (medidos en Chromium con un texto de muestra en español, contra Arial; Liberation Sans es métricamente compatible):

| Fallback | Base local | `size-adjust` | `ascent-override` | `descent-override` |
|---|---|---|---|---|
| `Archivo Fallback` (display 900, `wdth` 62) | Arial Bold | 70,9% | 124% | 29,6% |
| `Atkinson Fallback` (texto 400) | Arial | 99,5% | 98,5% | 32,2% |

---

## 5. Retícula, espaciado y breakpoints

| Breakpoint | Ancho | Columnas | Gutter | Margen |
|---|---|---|---|---|
| Móvil | < 768 | 4 | 16px | 20px |
| Tablet | 768–1023 | 8 | 24px | 40px |
| Laptop | 1024–1439 | 12 | 24px | 56px |
| Desktop | ≥ 1440 | 12 | 32px | 80px |

Hay un punto auxiliar en 480px solo para ajustes tipográficos menores. La implementación usa `display: grid` con columnas nombradas `full | content`. El ancho es completo y sin max-width global. El texto se limita por `ch`.

**Asimetría:** las composiciones se construyen con desfases deliberados. La regla es que la imagen y el texto nunca empiezan en la misma columna. Por ejemplo, imagen en `2 / 9` y texto en `9 / 13` desplazado 1,5 filas hacia abajo. Todo va **alineado a la izquierda**, sin texto centrado salvo el número del reloj.

**Espaciado** (base 4px): `4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192`, con tokens `--sp-1` a `--sp-11`. El padding vertical de sección es `clamp(6rem, 4rem + 8vw, 12rem)`.

---

## 6. Fotografía

**Fuentes permitidas**, todas con registro en `src/data/images.ts`:
- Unsplash y Pexels: fútbol genérico, gradas, balón, césped, afición y Londres.
- Wikimedia Commons: Highbury, Emirates Stadium y retratos históricos.
- CDN de la Premier League: escudos de los equipos rivales (vía FPL).
**Retratos de jugadores:** no hay fotos libres y consistentes de la plantilla actual. Se usa Commons cuando exista una foto del jugador y, si no, un **retrato tipográfico**: el dorsal gigante en display rojo sobre negro con el nombre. Ese retrato es un recurso de diseño propio, no un hueco vacío.
**Retratos locales:** siete jugadores (Saka, Raya, Ødegaard, Rice, Eze, Gyökeres y Havertz) usan fotos aportadas por el usuario, sin licencia de publicación (`publishable: false`). Se registran en `images.ts` y se recortan a 4:5 con `focus`. El resto usa el CDN de la Premier League.

**Escudos:** el del Arsenal es local (aportado por el usuario); el resto se descarga del CDN de la Premier League vía `fpl-sync` (`team.code` de FPL). Se pintan a 40 o 56 px en las tarjetas de partido; si un escudo falta, el equipo conserva su código de tres letras. Todos con `publishable: false`.

**Fase 7: retratos de la plantilla.** Salen del CDN de la Premier League vía FPL (decisión del usuario). Llevan crédito «Premier League (vía Fantasy Premier League)» y `publishable: false`.
- `fpl-sync` los descarga, los recorta a 4:5 y los aplana sobre `#151515`.
- Seis fichajes recientes aparecen en el CDN con la camiseta de su club anterior: Kepa, Meslier, Konsa, Tzolis, Madueke y Bruno Guimarães. Usan el retrato tipográfico (`fplPhoto: false` en `playerProfiles.ts`). Eze ya tiene retrato local.
- Si el jugador no tiene dorsal verificado, el retrato tipográfico muestra sus iniciales.

### Sistema fotográfico definitivo (Fase 7)

| Uso | Tratamiento | Proporción | Ejemplos |
|---|---|---|---|
| **Momentos destacados** | Color real | Hero 16:9 desktop / 4:5 móvil; destacados 3:2 o 4:5 | Hero de la Home (vídeo de fondo en desktop + póster), foto principal de un artículo, jugador destacado |
| **Retratos de jugadores** | Color real (fondo propio de la foto) | 4:5, encuadre de cintura arriba, cabeza en el tercio superior | /plantilla, ficha, retrato flotante |
| **Retrato tipográfico** | Dorsal (o iniciales) en display rojo sobre negro | 4:5 | Jugadores sin foto válida |
| **Estadio y afición** | Color real; **duotono rojo** (sombras `#9C001B` → luces `#F5F1E9`) cuando la foto acompaña a otra en color o va bajo texto | 3:2 y 16:9 | Historias secundarias, fondos de sección |
| **Históricas** | **Duotono azul** (sombras `#063672` → luces `#F5F1E9`), solo en Legado | 3:2 y 4:5 | Highbury, figuras históricas |

- **Duotono:** se preprocesa en el build (una variante más en `scripts/images.sh` con ImageMagick), no con un filtro SVG en tiempo de ejecución, para no añadir trabajo de pintado ni CLS. Todavía no se aplica a ninguna foto. Cambiaría el aspecto aprobado de la Home y de Legado, así que queda pendiente de que el usuario lo valide con una muestra.
- **Vídeo del hero:** `scripts/video.sh` recorta y codifica un bucle del Emirates (Pexels #10551056, Oleg Savca, licencia Pexels) y su póster. Se reproduce solo en desktop, sin `prefers-reduced-motion` ni `save-data`; arranca tras la cortina y funde sobre el póster. En móvil, tablet y reduced-motion se queda el póster (fotograma del propio vídeo), que también es la LCP.
- **Recorte:**
  - A sangre o en bloques grandes, sin marcos ni radios.
  - `focus` (`object-position`) en `images.ts` para que el sujeto sobreviva a `object-fit: cover` entre breakpoints.
  - Nunca se recorta un rostro por la frente en 4:5.
- **Créditos** (`ImageCaption`):
  - Commons: autor y licencia enlazados.
  - Resto: «Foto: {crédito}», y «Uso personal, no publicable» si `publishable: false`.
  - En rejillas, el crédito va una vez al pie de la sección (`hideCredit`).
- **Inventario de bloqueos para publicar (Fase 8):**
  - Las fotos de Flickr oficial de la Home que siguen en uso: estadio vacío y vestuario (el hero ya usa un vídeo de Pexels, publicable).
  - Los siete retratos locales (Saka, Raya, Ødegaard, Rice, Eze, Gyökeres y Havertz), de procedencia sin verificar.
  - Los retratos y los escudos de FPL (los 20 equipos del calendario).
  - Todas tienen `publishable: false`.

---

## 7. Estructura de la web

Las rutas y la interfaz van en español.

| Ruta | Vista |
|---|---|
| `/` | Home |
| `/plantilla` | La plantilla |
| `/plantilla/:slug` | Ficha del jugador |
| `/partidos` | Día de partido |
| `/historias` y `/historias/:slug` | Historias |
| `/legado` | Legado (línea temporal) |

**Navegación:** a la izquierda, la marca "THE GUNNERS" en display. A la derecha, el botón "Menú". El menú se abre como cortina roja a pantalla completa, con 5 destinos en display `--fs-display` y el próximo partido en pequeño. En desktop hay además un enlace directo a "Partidos". No hay barra utilitaria ni patrocinadores.

### Home: wireframes

**1. Preloader.** Ocupa toda la pantalla en negro. Muestra la marca en display, un contador 000–100 y una línea de progreso roja. Termina cuando la cortina roja sube y descubre el hero.
```
┌───────────────────────────────────────┐
│                                       │
│  THE GUNNERS                          │
│                                       │
│                                  064  │
│▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬               │
└───────────────────────────────────────┘
```

**2-3. Navegación y hero.** Desde 1024px el vídeo (o el póster) llena el viewport (`100svh`) a sangre; el titular monumental se apoya abajo y se corta por el borde derecho. La entradilla y el próximo partido van **debajo del pliegue**: en la primera pantalla solo se ve el vídeo y aparecen al hacer scroll.
```
┌───────────────────────────────────────┐
│ THE GUNNERS                     Menú  │
│                                       │
│ MÁS ALLÁ                              │
│ DEL FÚTBO▌        [foto a sangre]     │
│                                       │
│ Entradilla 2 líneas      Próximo: XXX │
└───────────────────────────────────────┘
```

**4. Día de partido.** Fondo negro y el reloj como protagonista. Equipos, competición, fecha y estadio forman una columna de datos a la izquierda. Debajo, una tira de los últimos resultados.
```
┌───────────────────────────────────────┐
│ Arsenal                               │
│ vs Rival          04 : 12 : 37 : 09   │
│ Competición        días h  min  s     │
│ Fecha                                 │
│ Estadio                               │
│───────────────────────────────────────│
│ Resultados: 2–1  0–0  3–1  (muestra)  │
└───────────────────────────────────────┘
```

**5. La plantilla.** Fondo negro. En desktop es una **lista tipográfica** de nombres a `--fs-h2`. Al hacer hover sobre un nombre aparece su retrato, que sigue al cursor, junto al dorsal gigante. En móvil es una rejilla de retratos a 2 columnas.
```
┌───────────────────────────────────────┐
│ LA PLANTILLA                          │
│  1  NOMBRE APELLIDO     Portero  ┌──┐ │
│  2  NOMBRE APELLIDO     Defensa  │▓▓│ │
│  4  NOMBRE APELLIDO ◀── hover    └──┘ │
│  …                     Ver plantilla  │
└───────────────────────────────────────┘
```

**6. Últimas historias.** Fondo marfil. Composición editorial de una historia principal grande y dos secundarias desfasadas. No hay tarjetas: imagen y texto se apoyan sobre el fondo.
```
┌───────────────────────────────────────┐
│ HISTORIAS                             │
│ ┌──────────────┐                      │
│ │   foto 3:2   │   Titular h3         │
│ └──────────────┘   Entradilla         │
│        ┌──────┐          ┌──────┐     │
│        │ 4:5  │ Título   │ 4:5  │ Tít.│
└───────────────────────────────────────┘
```

**7. Legado.** Fondo azul. En desktop es un recorrido horizontal fijado (pinned) por eras. Cada era muestra el año en display, el nombre en gótica, un texto y una foto de Commons. En móvil es una línea vertical.
```
┌───────────────────────────────────────┐
│ 1886 ──── 1913 ──── 1930s ──── 2004 ─▶│
│ 𝔇𝔦𝔞𝔩 𝔖𝔮𝔲𝔞𝔯𝔢   [foto]   Texto breve…      │
└───────────────────────────────────────┘
```

**8. Galería editorial.** Fondo marfil. Es un mosaico asimétrico de 5 a 7 fotos de proporciones mixtas, con un movimiento de parallax ligero en desktop.

**9. Footer.** Fondo negro. Muestra "THE GUNNERS" a todo el ancho, cortado en la base. Incluye los enlaces de navegación y el aviso de no afiliación.

### Páginas internas
- **La plantilla** (Fase 7): filtro por posición (Todos, Porteros, Defensas, Centrocampistas, Delanteros) con botones `aria-pressed` y `?pos=`.
  - Con puntero fino desde 1024px, la lista con retrato flotante.
  - En el resto, una rejilla de 2, 3 o 4 columnas animada con Flip.
- **Ficha del jugador** (Fase 7):
  - Nombre en display como h1 y retrato 4:5 fijo a la izquierda en desktop.
  - Estado y nota de FPL, estadísticas de liga en cifras display y perfil con dorsal, nacionalidad y procedencia.
  - Cada bloque con su procedencia.
  - Sin «anterior y siguiente»: se vuelve a la plantilla.
- **Partidos** (Fase 7):
  - Próximo partido con reloj compacto, y después «En juego o pendientes», «Próximos», «Aplazados» y «Resultados» en listas separadas.
  - Cada fila con su estado rotulado y su jornada.
  - Solo Premier League (FPL), y se dice.
- **Historias** (Fase 7):
  - Índice sobre marfil, con una pieza grande y el resto en columnas desfasadas.
  - El artículo: h1, subtítulo, firma y fecha, foto a sangre 16:9 con pie y crédito, cuerpo a 66ch con la primera frase en lead, fuentes en una columna lateral y siguiente pieza.
- **Legado** (Fase 7):
  - Sobre azul.
  - Highbury (con la única gótica) y el Emirates en composición cruzada.
  - Los Invencibles en negro, con cifras display (el 0 en rojo).
  - Las figuras y la cronología completa (15 hitos), cada uno con su fuente.
  - El recorrido horizontal queda pendiente: la lista vertical es la versión accesible.

---

## 8. Política de datos

- Todo el contenido vive en `src/data/*.ts` (y lo deportivo en el snapshot de FPL) con tipos en TypeScript, separado de la presentación.
- Cada bloque declara `asOf` y `sources: Source[]`. La interfaz muestra «Datos a fecha …» con un **rótulo de procedencia** (Fase 7):
  - **Fantasy Premier League:** plantilla actual, posiciones, disponibilidad, estadísticas de liga, calendario, resultados y jornadas. La fecha es la de la descarga, con hora local. Si tiene más de 24 h o el refresco falló, «Pueden estar desactualizados».
  - **Datos complementarios:** dorsal, nacionalidad y procedencia, cruzados en dos fuentes (`playerProfiles.ts`).
  - **Pieza del proyecto:** historias.
  - **Registro histórico:** legado.
- **Plantilla:** solo jugadores que FPL da como del club (`status` distinto de `u`). Nunca se muestra la de una temporada anterior.
- **Partidos:** el marcador solo aparece si la fuente lo da. Programado, en juego, provisional, final y aplazado se rotulan por separado. Ya no existe la etiqueta «Dato de muestra»: todo partido tiene fuente.
- **Legado:** solo hechos históricos verificables, con su fuente. **No se inventan estadísticas** en ningún caso.
- **Historias:** son textos editoriales propios, marcados como piezas del proyecto y no como noticias oficiales.

---

## 9. Microinteracciones (lenguaje común)

| Elemento | Reposo → interacción |
|---|---|
| Enlace de texto | Subrayado de 1px que barre de izquierda a derecha con `scaleX`. Al salir, se va por la derecha. |
| Botón primario | Fondo rojo y texto marfil. En hover el fondo pasa a `--c-red-deep` desde abajo; al pulsar, `scale(.97)`. Sin flecha. |
| Botón secundario | Contorno de 1px. En hover se rellena del color del texto e invierte el contraste. |
| Nombre en la plantilla | El resto de nombres baja a opacidad .35, aparece el retrato y el dorsal cambia a rojo. |
| Foco de teclado | Siempre visible (`:focus-visible`), contorno de 2px con offset de 3px y nunca animado. |
| Cursor (solo con `pointer: fine`) | Punto marfil de 8px. Sobre fotos y jugadores crece a 72px con la etiqueta "Ver"; en Legado muestra "Arrastra". **Fase 6:** punto de 8px; anillo de 1,5px y 44px sobre enlaces y botones; disco de 72px con «Ver» (Atkinson 600, `--fs-small`) solo en piezas enlazadas (las fotos sin enlace no lo llevan). Marfil, con la etiqueta en negro, salvo sobre `.s-light`, donde se invierte (negro con etiqueta marfil). Sobre texto corrido y formularios desaparece y vuelve el cursor nativo. |
| Botón con magnetismo (Fase 6, solo `pointer: fine`) | `MenuButton` y `BaseButton` se acercan al puntero hasta 8px. El foco de teclado no los mueve. |

Los estados simples (hover y focus) van con transiciones CSS. Las orquestaciones van con GSAP (ver MOTION.md).
