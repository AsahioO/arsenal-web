<script setup lang="ts">
import '../styles/gothic.css'
import BaseButton from '../components/ui/BaseButton.vue'
import BaseLink from '../components/ui/BaseLink.vue'
import DisplayTitle from '../components/ui/DisplayTitle.vue'
import DisplayNumber from '../components/ui/DisplayNumber.vue'
import TextBody from '../components/ui/TextBody.vue'
import SectionLabel from '../components/ui/SectionLabel.vue'
import Eyebrow from '../components/ui/Eyebrow.vue'
import SectionWrapper from '../components/ui/SectionWrapper.vue'
import MenuButton from '../components/layout/MenuButton.vue'
import ImageReveal from '../components/editorial/ImageReveal.vue'
import StoryCard from '../components/editorial/StoryCard.vue'
import EditorialCard from '../components/editorial/EditorialCard.vue'
import TeamBadge from '../components/football/TeamBadge.vue'
import MatchCard from '../components/football/MatchCard.vue'
import PlayerCard from '../components/football/PlayerCard.vue'
import CountdownClock from '../components/football/CountdownClock.vue'
import { useMenu } from '../composables/useMenu'
import type { ImageAsset, Match, Player, Ratio, Story, Team } from '../data/types'

/**
 * Playground del design system (Fase 3). Herramienta de validación visual, no página pública:
 * no está enlazada desde la navegación. TODO el contenido de esta vista es ficticio y genérico,
 * a propósito: ningún jugador, resultado ni estadística real (DESIGN.md §8).
 */
const { open: openMenu } = useMenu()

const categories = [
  { id: 'colors', label: 'Colors' },
  { id: 'typography', label: 'Typography' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'football', label: 'Football' },
  { id: 'states', label: 'Interaction states' },
  { id: 'responsive', label: 'Responsive examples' },
]

const colors = [
  { token: '--c-red', hex: '#DB0007', role: 'Cortina, primario, activo', contrast: 'Marfil encima: 4,64:1' },
  { token: '--c-red-deep', hex: '#9C001B', role: 'Hover del rojo, sombras del duotono', contrast: 'Marfil encima: 7,67:1' },
  { token: '--c-blue', hex: '#063672', role: 'Solo Legado', contrast: 'Marfil encima: 10,48:1' },
  { token: '--c-ivory', hex: '#F5F1E9', role: 'Fondo claro, texto sobre oscuro', contrast: 'Negro encima: 16,21:1' },
  { token: '--c-black', hex: '#151515', role: 'Fondo oscuro, texto sobre claro', contrast: 'Marfil encima: 16,21:1' },
  { token: '--c-ivory-muted', hex: '#A4A29D', role: 'Secundario sobre oscuro', contrast: 'Sobre negro: 7,16:1' },
  { token: '--c-black-muted', hex: '#545350', role: 'Secundario sobre claro', contrast: 'Sobre marfil: 6,83:1' },
]

/** Imagen de relleno: bloque SVG que muestra su proporción. Las fotos reales llegan en la Fase 4. */
function placeholder(ratio: Ratio, label: string = ratio): ImageAsset {
  const [w, h] = ratio.split(':').map((n) => Number(n) * 200) as [number, number]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#9c001b"/><path d="M0 ${h}L${w} 0M0 0L${w} ${h}" stroke="#f5f1e9" stroke-opacity=".2"/><text x="32" y="${Math.round(h / 7) + 24}" font-family="sans-serif" font-weight="700" font-size="${Math.round(h / 7)}" fill="#f5f1e9">${label}</text></svg>`
  return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, alt: `Imagen de relleno ${label}`, width: w, height: h }
}

const ratios: Ratio[] = ['16:9', '3:2', '4:5', '1:1']
const externalUrl = 'https://example.com'

const mainStory: Story = {
  slug: 'ejemplo-1',
  category: 'Pieza del proyecto',
  title: 'Título de ejemplo para una historia destacada',
  standfirst: 'Entradilla de ejemplo. Aquí irá un texto editorial propio de dos o tres líneas que presenta la pieza.',
  image: placeholder('3:2'),
}
const sideStory: Story = {
  slug: 'ejemplo-2',
  category: 'Pieza del proyecto',
  title: 'Título de ejemplo secundario',
  standfirst: 'Entradilla breve de ejemplo.',
  image: placeholder('4:5'),
}

const arsenal: Team = { name: 'Arsenal', short: 'ARS' }
const rival: Team = { name: 'Rival de ejemplo', short: 'RIV' }
const inFourDays = new Date(Date.now() + ((4 * 24 + 12) * 60 + 37) * 60_000 + 9_000)
const upcoming: Match = {
  id: 1,
  homeTeam: arsenal,
  awayTeam: rival,
  competition: 'Competición de ejemplo',
  kickoffTime: inFourDays.toISOString(),
  status: 'scheduled',
  gameweek: 1,
}
const result: Match = { ...upcoming, id: 2, kickoffTime: '2026-11-22T15:00:00Z', status: 'finished', score: { home: 0, away: 0 } }

const examplePlayer = { id: 0, code: 0, team: 'Equipo de ejemplo', availability: 'a' } as const
const playerWithPortrait: Player = { ...examplePlayer, slug: 'ejemplo-a', name: 'Nombre Apellido', shirtNumber: 4, position: 'Defensa', nationality: 'Nacionalidad', photo: placeholder('4:5') }
const playerTypographic: Player = { ...examplePlayer, slug: 'ejemplo-b', name: 'Nombre Apellido', shirtNumber: 14, position: 'Delantero' }
</script>

<template>
  <main class="ds">
    <SectionWrapper surface="dark" class="ds-intro">
      <DisplayTitle as="h1" size="display">Design system</DisplayTitle>
      <TextBody size="lead" muted>
        «Mármol y Grada» en componentes. Herramienta de validación de la Fase 3: todo el contenido es ficticio.
      </TextBody>
      <nav aria-label="Categorías" class="ds-toc">
        <ol>
          <li v-for="c in categories" :key="c.id"><BaseLink :href="`#${c.id}`">{{ c.label }}</BaseLink></li>
        </ol>
      </nav>
    </SectionWrapper>

    <!-- 1. Colors -->
    <SectionWrapper id="colors" surface="light" aria-labelledby="colors-title">
      <SectionLabel :index="1">Paleta, DESIGN.md §3</SectionLabel>
      <DisplayTitle id="colors-title" size="h2">Colors</DisplayTitle>
      <ul class="ds-swatches" role="list">
        <li v-for="c in colors" :key="c.token" class="ds-swatch">
          <span class="ds-swatch__chip" :style="{ background: `var(${c.token})` }" />
          <code>{{ c.token }}</code>
          <span class="nums">{{ c.hex }}</span>
          <span>{{ c.role }}</span>
          <TextBody size="small" muted>{{ c.contrast }}</TextBody>
        </li>
      </ul>
      <div class="ds-surfaces">
        <div class="s-dark ds-surface">s-dark</div>
        <div class="s-light ds-surface ds-surface--bordered">s-light</div>
        <div class="s-red ds-surface">s-red</div>
        <div class="s-blue ds-surface">s-blue (solo Legado)</div>
      </div>
    </SectionWrapper>

    <!-- 2. Typography -->
    <SectionWrapper id="typography" surface="dark" aria-labelledby="typography-title">
      <SectionLabel :index="2">Archivo, Atkinson Hyperlegible Next, Grenze Gotisch</SectionLabel>
      <DisplayTitle id="typography-title" size="h2">Typography</DisplayTitle>
      <div class="ds-stack">
        <Eyebrow>DisplayTitle size="mega"</Eyebrow>
        <DisplayTitle as="p" size="mega">Grada</DisplayTitle>
        <Eyebrow>DisplayTitle size="display" accents</Eyebrow>
        <DisplayTitle as="p" size="display" accents>Más allá<br />del fútbol</DisplayTitle>
        <Eyebrow>DisplayTitle size="h2" tone="red"</Eyebrow>
        <DisplayTitle as="p" size="h2" tone="red">Día de partido</DisplayTitle>
      </div>
      <div class="ds-row">
        <div class="ds-stack">
          <Eyebrow>DisplayNumber (números deportivos)</Eyebrow>
          <p class="ds-numbers">
            <DisplayNumber :value="4" :pad="2" size="display" tone="red" />
            <DisplayNumber value="2–1" size="h2" />
            <DisplayNumber :value="1886" size="h3" />
          </p>
        </div>
        <div class="ds-stack">
          <Eyebrow>TextBody lead / body / small</Eyebrow>
          <TextBody size="lead">Entradilla de ejemplo con Atkinson Hyperlegible Next a tamaño lead.</TextBody>
          <TextBody>Cuerpo de ejemplo. La medida se limita a 66 caracteres para que la lectura sea cómoda en cualquier ancho de pantalla, con interlineado 1,55.</TextBody>
          <TextBody size="small" muted>Texto pequeño secundario: metadatos y pies de foto.</TextBody>
        </div>
      </div>
      <div class="ds-row">
        <div class="ds-stack">
          <Eyebrow>SectionLabel (con index solo en secuencias reales)</Eyebrow>
          <SectionLabel>La plantilla</SectionLabel>
          <SectionLabel :index="3">1930s</SectionLabel>
        </div>
        <div class="ds-stack">
          <Eyebrow>Eyebrow muted / accent (accent solo sobre marfil)</Eyebrow>
          <Eyebrow>Competición de ejemplo</Eyebrow>
          <div class="s-light ds-pad"><Eyebrow tone="accent">Dato de muestra</Eyebrow></div>
        </div>
      </div>
      <div class="s-blue ds-pad ds-stack">
        <Eyebrow>.gothic (solo Legado, ≥48px, un elemento por viewport)</Eyebrow>
        <p class="gothic">Highbury</p>
      </div>
    </SectionWrapper>

    <!-- 3. Buttons -->
    <SectionWrapper id="buttons" surface="light" aria-labelledby="buttons-title">
      <SectionLabel :index="3">BaseButton y BaseLink</SectionLabel>
      <DisplayTitle id="buttons-title" size="h2">Buttons</DisplayTitle>
      <div class="ds-row">
        <div class="ds-stack">
          <Eyebrow>Sobre marfil</Eyebrow>
          <div class="ds-inline">
            <BaseButton>Ver la plantilla</BaseButton>
            <BaseButton variant="secondary">Todas las historias</BaseButton>
            <BaseButton disabled>Deshabilitado</BaseButton>
          </div>
        </div>
        <div class="s-dark ds-pad ds-stack">
          <Eyebrow>Sobre negro</Eyebrow>
          <div class="ds-inline">
            <BaseButton to="/plantilla">RouterLink</BaseButton>
            <BaseButton variant="secondary" href="#buttons">Enlace &lt;a&gt;</BaseButton>
          </div>
        </div>
        <div class="s-red ds-pad ds-stack">
          <Eyebrow>Sobre rojo: solo secundario</Eyebrow>
          <div class="ds-inline">
            <BaseButton variant="secondary">Secundario</BaseButton>
          </div>
        </div>
      </div>
      <div class="ds-inline">
        <BaseLink to="/historias">Enlace interno</BaseLink>
        <BaseLink :href="externalUrl">Enlace externo</BaseLink>
        <BaseLink to="/design-system">Ruta activa (aria-current)</BaseLink>
      </div>
    </SectionWrapper>

    <!-- 4. Navigation -->
    <SectionWrapper id="navigation" surface="dark" aria-labelledby="navigation-title">
      <SectionLabel :index="4">SiteHeader, MenuButton, MenuOverlay</SectionLabel>
      <DisplayTitle id="navigation-title" size="h2">Navigation</DisplayTitle>
      <TextBody muted>
        La cabecera de esta página es SiteHeader real. El menú es un &lt;dialog&gt; modal: Tab no llega a la página de detrás, Escape lo
        cierra y el foco vuelve al botón. Con reduced-motion la cortina pasa a un fundido.
      </TextBody>
      <div class="ds-inline">
        <MenuButton :expanded="false" controls="site-menu" tabindex="-1" aria-hidden="true" />
        <MenuButton :expanded="true" controls="site-menu" tabindex="-1" aria-hidden="true" />
        <BaseButton @click="openMenu">Abrir el menú</BaseButton>
      </div>
    </SectionWrapper>

    <!-- 5. Editorial -->
    <SectionWrapper id="editorial" surface="light" aria-labelledby="editorial-title">
      <SectionLabel :index="5">ImageReveal, ImageCaption, StoryCard, EditorialCard</SectionLabel>
      <DisplayTitle id="editorial-title" size="h2">Editorial</DisplayTitle>
      <ul class="ds-ratios" role="list">
        <li v-for="r in ratios" :key="r">
          <ImageReveal v-bind="placeholder(r)" :ratio="r">
            ratio="{{ r }}"
          </ImageReveal>
        </li>
      </ul>
      <div class="ds-stories">
        <StoryCard class="ds-stories__main" :story="mainStory" :to="'/historias/' + mainStory.slug" size="feature" />
        <StoryCard class="ds-stories__side" :story="sideStory" :to="`/historias/${sideStory.slug}`" ratio="4:5" />
      </div>
      <StoryCard :story="mainStory" :to="'/historias/' + mainStory.slug" layout="side" ratio="16:9" />
      <EditorialCard
        title="Titular de portada"
        eyebrow="Pieza del proyecto"
        standfirst="Entradilla de ejemplo en el panel rojo lateral, como en una doble página de revista."
        :image="placeholder('16:9')"
        to="/historias/ejemplo"
        heading-as="h3"
        panel
      />
      <EditorialCard
        title="Sin panel"
        standfirst="Variante sin panel: la entradilla va debajo de la foto."
        :image="placeholder('3:2')"
        ratio="3:2"
        heading-as="h3"
        class="ds-editorial-plain"
      />
    </SectionWrapper>

    <!-- 6. Football -->
    <SectionWrapper id="football" surface="dark" aria-labelledby="football-title">
      <SectionLabel :index="6">MatchCard, TeamBadge, PlayerCard, CountdownClock</SectionLabel>
      <DisplayTitle id="football-title" size="h2">Football</DisplayTitle>
      <CountdownClock :target="inFourDays" label="Cuenta regresiva de ejemplo" />
      <div class="ds-row">
        <MatchCard :match="upcoming" />
        <MatchCard :match="result" />
      </div>
      <div class="ds-stack">
        <MatchCard :match="result" layout="row" />
        <MatchCard :match="upcoming" layout="row" />
      </div>
      <div class="ds-inline">
        <TeamBadge :team="arsenal" :decorative="false" />
        <TeamBadge :team="rival" tone="away" :decorative="false" />
        <TeamBadge :team="arsenal" size="s" :decorative="false" />
        <TeamBadge :team="rival" tone="away" size="s" :decorative="false" />
        <CountdownClock :target="inFourDays" size="compact" label="Cuenta regresiva compacta de ejemplo" />
      </div>
      <ul class="ds-players" role="list">
        <li><PlayerCard :player="playerWithPortrait" :to="`/plantilla/${playerWithPortrait.slug}`" /></li>
        <li><PlayerCard :player="playerTypographic" :to="`/plantilla/${playerTypographic.slug}`" /></li>
        <li><PlayerCard :player="playerTypographic" size="s" /></li>
      </ul>
    </SectionWrapper>

    <!-- 7. Interaction states -->
    <SectionWrapper id="states" surface="light" aria-labelledby="states-title">
      <SectionLabel :index="7">Hover, foco, pulsado, deshabilitado, activo</SectionLabel>
      <DisplayTitle id="states-title" size="h2">Interaction states</DisplayTitle>
      <TextBody muted>
        Recorre con Tab: el foco es un contorno de 2px con offset de 3px, nunca animado, del color de la superficie.
        El hover solo existe con puntero fino; en táctil el subrayado de los enlaces está siempre visible.
      </TextBody>
      <dl class="ds-states">
        <div><dt>Hover (ratón)</dt><dd><BaseButton>Primario</BaseButton> <BaseButton variant="secondary">Secundario</BaseButton></dd></div>
        <div><dt>Pulsado</dt><dd>Mantén pulsado: scale(.97) en 0,2s.</dd></div>
        <div><dt>Deshabilitado</dt><dd><BaseButton disabled>No disponible</BaseButton></dd></div>
        <div><dt>Activo</dt><dd><BaseLink to="/design-system">Esta página</BaseLink></dd></div>
        <div><dt>Tarjeta enlazada</dt><dd>Todo el bloque es clicable; Tab enfoca solo el título.</dd></div>
      </dl>
    </SectionWrapper>

    <!-- 8. Responsive -->
    <SectionWrapper id="responsive" surface="dark" aria-labelledby="responsive-title">
      <SectionLabel :index="8">Retícula, DESIGN.md §5</SectionLabel>
      <DisplayTitle id="responsive-title" size="h2">Responsive examples</DisplayTitle>
      <TextBody muted>
        <span class="ds-bp ds-bp--m">Móvil: 4 columnas, gutter 16, margen 20.</span>
        <span class="ds-bp ds-bp--t">Tablet: 8 columnas, gutter 24, margen 40.</span>
        <span class="ds-bp ds-bp--l">Laptop: 12 columnas, gutter 24, margen 56.</span>
        <span class="ds-bp ds-bp--d">Desktop: 12 columnas, gutter 32, margen 80.</span>
      </TextBody>
      <div class="grid full ds-cols" aria-hidden="true">
        <span v-for="n in 12" :key="n" class="nums">{{ n }}</span>
      </div>
      <div class="grid full ds-asym">
        <ImageReveal v-bind="placeholder('3:2', 'col 2 / col 9')" ratio="3:2" class="ds-asym__img" />
        <div class="ds-asym__text ds-stack">
          <Eyebrow>col 9 / content-end, desplazado</Eyebrow>
          <TextBody>La imagen y el texto nunca empiezan en la misma columna. En móvil se apilan.</TextBody>
        </div>
      </div>
    </SectionWrapper>
  </main>
</template>

<style scoped>
.ds-intro {
  padding-top: calc(var(--section-pad) + var(--sp-8));
  row-gap: var(--sp-6);
}

.ds :deep(.grid) {
  row-gap: var(--sp-7);
}

.ds-toc ol {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-3) var(--sp-6);
  padding: 0;
  list-style: none;
  font-weight: 600;
}

.ds-stack {
  display: grid;
  gap: var(--sp-3);
  align-content: start;
}

.ds-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: var(--gutter);
}

.ds-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-4) var(--sp-6);
}

.ds-pad {
  padding: var(--sp-5);
}

.ds-swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(45%, 12rem), 1fr));
  gap: var(--sp-6) var(--gutter);
  padding: 0;
  list-style: none;
}

.ds-swatch {
  display: grid;
  gap: var(--sp-1);
  font-size: var(--fs-small);
}

.ds-swatch__chip {
  aspect-ratio: 3 / 2;
  margin-bottom: var(--sp-2);
  border: 1px solid var(--line);
}

.ds-surfaces {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
}

.ds-surface {
  padding: var(--sp-6) var(--sp-4);
  font-weight: 600;
}

.ds-surface--bordered {
  border: 1px solid var(--c-line-light);
}

.ds-numbers {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--sp-6);
}

.ds-ratios {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  align-items: start;
  gap: var(--gutter);
  padding: 0;
  list-style: none;
}

.ds-stories {
  display: grid;
  gap: var(--sp-7) var(--gutter);
}

@media (min-width: 768px) {
  .ds-stories {
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  }

  /* Desfase deliberado: la secundaria baja (DESIGN.md §7, Historias). */
  .ds-stories__side {
    margin-top: var(--sp-10);
  }

  .ds-editorial-plain {
    max-width: 66%;
  }
}

.ds-players {
  display: grid;
  /* 2 columnas en móvil, como la rejilla de la plantilla (DESIGN.md §7). */
  grid-template-columns: repeat(auto-fill, minmax(min(40%, 14rem), 1fr));
  gap: var(--sp-7) var(--gutter);
  padding: 0;
  list-style: none;
}

.ds-states {
  display: grid;
  gap: var(--sp-5);
}

.ds-states > div {
  display: grid;
  gap: var(--sp-2);
  padding-top: var(--sp-3);
  border-top: 1px solid var(--line);
}

.ds-states dt {
  font-size: var(--fs-small);
  font-weight: 600;
}

.ds-states dd {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-4);
  margin: 0;
}

/* Retícula visible: cada columna de contenido numerada; las que sobran en el breakpoint se ocultan. */
.ds-cols > span {
  grid-column: auto;
  padding: var(--sp-6) 0 var(--sp-2);
  background: var(--c-red-deep);
  color: var(--c-ivory);
  font-size: var(--fs-small);
  text-align: center;
}

.ds-cols > span:first-child {
  grid-column: col 1;
}

.ds-bp {
  display: none;
}

.ds-bp--m {
  display: inline;
}

.ds-cols > span:nth-child(n + 5) {
  display: none;
}

.ds-asym__text {
  padding-top: var(--sp-6);
}

@media (min-width: 768px) {
  .ds-bp--m { display: none; }
  .ds-bp--t { display: inline; }
  .ds-cols > span:nth-child(n + 5) { display: block; }
  .ds-cols > span:nth-child(n + 9) { display: none; }
  .ds-asym__img { grid-column: col 1 / col 6; }
  .ds-asym__text { grid-column: col 6 / content-end; padding-top: var(--sp-9); }
}

@media (min-width: 1024px) {
  .ds-bp--t { display: none; }
  .ds-bp--l { display: inline; }
  .ds-cols > span:nth-child(n + 9) { display: block; }
  .ds-asym__img { grid-column: col 2 / col 9; }
  .ds-asym__text { grid-column: col 9 / content-end; }
}

@media (min-width: 1440px) {
  .ds-bp--l { display: none; }
  .ds-bp--d { display: inline; }
}
</style>
