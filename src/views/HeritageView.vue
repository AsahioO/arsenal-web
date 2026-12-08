<script setup lang="ts">
import { ref } from 'vue'
import '../styles/gothic.css'
import SectionWrapper from '../components/ui/SectionWrapper.vue'
import SectionLabel from '../components/ui/SectionLabel.vue'
import DisplayTitle from '../components/ui/DisplayTitle.vue'
import DisplayNumber from '../components/ui/DisplayNumber.vue'
import TextBody from '../components/ui/TextBody.vue'
import DataNote from '../components/ui/DataNote.vue'
import ImageReveal from '../components/editorial/ImageReveal.vue'
import { useGsap } from '../composables/useGsap'
import { revealItems } from '../animations/reveal'
import { gsap } from '../animations/gsap'
import { images } from '../data/images'
import { asOf, figures, invincibles, sources, stadiums, timeline } from '../data/heritage'

/**
 * /legado (DESIGN.md §7). Superficie azul (exclusiva de Legado) y un único elemento en gótica: «Highbury».
 * Registro histórico, separado de los datos de FPL: cada bloque cita su fuente y la nota final las reúne.
 * Orden: los dos estadios, los Invencibles, las figuras y la cronología completa.
 * ponytail: la cronología es vertical con revealItems. El recorrido horizontal de MOTION.md §3D queda para la Fase 8
 * si se decide que aporta; la lista vertical es la versión accesible que habría que mantener igualmente.
 */
const root = ref<HTMLElement | null>(null)
useGsap(root, ({ reduceMotion, mobile }) => {
  if (reduceMotion || !root.value) return
  for (const list of root.value.querySelectorAll<HTMLElement>('.legacy__list')) revealItems(gsap.utils.toArray(list.children), list, mobile ? 0.8 : 1)
})
</script>

<template>
  <main ref="root">
    <SectionWrapper as="header" surface="blue" :pad="false" class="page-head">
      <SectionLabel>Desde 1886</SectionLabel>
      <DisplayTitle as="h1" size="display">Legado</DisplayTitle>
      <TextBody size="lead" class="page-head__lead">
        De un taller de Woolwich a Highbury y al Emirates: los estadios, el equipo que no perdió y las personas que hicieron el club.
      </TextBody>
    </SectionWrapper>

    <SectionWrapper surface="blue" class="legacy legacy--stadium" aria-labelledby="highbury">
      <SectionLabel>{{ stadiums.highbury.years }}</SectionLabel>
      <h2 id="highbury" class="gothic legacy__gothic">{{ stadiums.highbury.title }}</h2>
      <ImageReveal v-bind="images.highburyEastStand" ratio="3:2" class="legacy__media">La East Stand de 1936, hoy parte de Highbury Square.</ImageReveal>
      <div class="legacy__text">
        <TextBody v-for="(p, i) in stadiums.highbury.paragraphs" :key="i">{{ p }}</TextBody>
        <a :href="stadiums.highbury.source.url" rel="noopener" class="legacy__source">{{ stadiums.highbury.source.label }}</a>
      </div>
    </SectionWrapper>

    <SectionWrapper surface="blue" class="legacy legacy--stadium legacy--flip" aria-labelledby="emirates">
      <SectionLabel>{{ stadiums.emirates.years }}</SectionLabel>
      <DisplayTitle id="emirates" size="h2">{{ stadiums.emirates.title }}</DisplayTitle>
      <ImageReveal v-bind="images.emiratesAereo" ratio="4:5" class="legacy__media">El Emirates entre las vías del tren del norte de Londres.</ImageReveal>
      <div class="legacy__text">
        <TextBody v-for="(p, i) in stadiums.emirates.paragraphs" :key="i">{{ p }}</TextBody>
        <a :href="stadiums.emirates.source.url" rel="noopener" class="legacy__source">{{ stadiums.emirates.source.label }}</a>
      </div>
    </SectionWrapper>

    <SectionWrapper surface="dark" class="legacy" aria-labelledby="invencibles">
      <SectionLabel>2003–04</SectionLabel>
      <DisplayTitle id="invencibles" size="display" accents>Los Invencibles</DisplayTitle>
      <dl class="legacy__figures">
        <div v-for="f in invincibles.figures" :key="f.label">
          <dt>{{ f.label }}</dt>
          <dd><DisplayNumber :value="f.value" size="h2" :tone="f.value === 0 ? 'red' : 'default'" /></dd>
        </div>
      </dl>
      <div class="legacy__text">
        <TextBody v-for="(p, i) in invincibles.paragraphs" :key="i">{{ p }}</TextBody>
        <a :href="invincibles.source.url" rel="noopener" class="legacy__source">{{ invincibles.source.label }}</a>
      </div>
    </SectionWrapper>

    <SectionWrapper surface="blue" class="legacy" aria-labelledby="figuras">
      <SectionLabel>Figuras</SectionLabel>
      <DisplayTitle id="figuras" size="h2">Los que hicieron el club</DisplayTitle>
      <ul role="list" class="legacy__list legacy__people">
        <li v-for="f in figures" :key="f.name" class="legacy__person">
          <h3 class="legacy__name">{{ f.name }}</h3>
          <p class="legacy__meta">{{ f.role }} · <span class="nums">{{ f.years }}</span></p>
          <TextBody>{{ f.text }}</TextBody>
          <a :href="f.source.url" rel="noopener" class="legacy__source">
            {{ f.source.label }}<span class="visually-hidden"> (fuente sobre {{ f.name }})</span>
          </a>
        </li>
      </ul>
    </SectionWrapper>

    <SectionWrapper surface="blue" class="legacy" aria-labelledby="cronologia">
      <SectionLabel>Cronología</SectionLabel>
      <DisplayTitle id="cronologia" size="h2" accents>Momentos y evolución</DisplayTitle>
      <ol class="legacy__list legacy__timeline">
        <li v-for="m in timeline" :key="`${m.year}-${m.title}`" class="legacy__item">
          <DisplayNumber :value="m.year" size="h2" />
          <div class="legacy__item-text">
            <h3 class="legacy__name">{{ m.title }}</h3>
            <TextBody>{{ m.text }}</TextBody>
            <a :href="m.source.url" rel="noopener" class="legacy__source">
              {{ m.source.label }}<span class="visually-hidden"> (fuente de «{{ m.title }}»)</span>
            </a>
          </div>
        </li>
      </ol>
      <DataNote :as-of="asOf" :sources="sources" provenance="historico" />
    </SectionWrapper>
  </main>
</template>

<style scoped>
.legacy {
  row-gap: var(--sp-7);
}

.legacy__gothic {
  font-size: max(3rem, var(--fs-display));
  line-height: 1;
}

.legacy__text {
  display: grid;
  gap: var(--sp-4);
  align-content: start;
}

.legacy__source {
  color: var(--muted);
  font-size: var(--fs-small);
  text-underline-offset: 0.2em;
}

.legacy__figures {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-5) var(--gutter);
}

.legacy__figures dt {
  color: var(--muted);
  font-size: var(--fs-small);
}

.legacy__figures dd {
  margin: 0;
}

.legacy__list {
  display: grid;
  gap: var(--sp-6);
  padding: 0;
  list-style: none;
}

.legacy__person,
.legacy__item {
  display: grid;
  gap: var(--sp-3);
  padding-top: var(--sp-4);
  border-top: 1px solid var(--line);
  align-content: start;
}

.legacy__item {
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--gutter);
}

.legacy__item-text {
  display: grid;
  gap: var(--sp-2);
}

.legacy__name {
  font-size: var(--fs-lead);
  font-weight: 700;
  line-height: 1.2;
}

.legacy__meta {
  color: var(--muted);
  font-size: var(--fs-small);
  font-weight: 600;
}

@media (min-width: 768px) {
  .legacy__figures {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .legacy__people {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--gutter);
  }
}

@media (min-width: 1024px) {
  .legacy--stadium .legacy__media {
    grid-column: col 1 / col 7;
  }

  .legacy--stadium .legacy__text {
    grid-column: col 8 / content-end;
    align-self: end;
  }

  .legacy--flip .legacy__media {
    grid-column: col 7 / content-end;
    grid-row: span 2;
  }

  .legacy--flip .legacy__text {
    grid-column: col 1 / col 6;
    grid-row: 3;
    align-self: start;
  }

  .legacy__people {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .legacy__timeline {
    grid-column: col 1 / col 10;
  }
}
</style>
