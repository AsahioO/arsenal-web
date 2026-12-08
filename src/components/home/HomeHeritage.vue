<script setup lang="ts">
import { ref } from 'vue'
import { useGsap } from '../../composables/useGsap'
import { revealItems } from '../../animations/reveal'
import '../../styles/gothic.css'
import SectionWrapper from '../ui/SectionWrapper.vue'
import SectionLabel from '../ui/SectionLabel.vue'
import DisplayNumber from '../ui/DisplayNumber.vue'
import BaseLink from '../ui/BaseLink.vue'
import ImageReveal from '../editorial/ImageReveal.vue'
import type { ImageAsset } from '../../data/types'
import type { Milestone } from '../../data/heritage'

/**
 * Legado en la Home (DESIGN.md §7, wireframe 7). Fondo azul (exclusivo de Legado) y un único elemento en gótica.
 * Es una cronología real, así que la lista sí va numerada por años. El recorrido horizontal es de la Fase 6 en /legado. Los hitos se descubren con stagger al entrar.
 */
defineProps<{ image: ImageAsset; milestones: Milestone[] }>()

const list = ref<HTMLElement | null>(null)
useGsap(list, ({ reduceMotion, mobile }) => {
  if (!reduceMotion && list.value) revealItems([...list.value.children], list.value, mobile ? 0.8 : 1)
})
</script>

<template>
  <SectionWrapper surface="blue" class="heritage" aria-labelledby="heritage-title">
    <SectionLabel>Legado</SectionLabel>
    <h2 id="heritage-title" class="gothic heritage__title">De Woolwich a Highbury</h2>

    <ImageReveal v-bind="image" ratio="3:2" class="heritage__media">La East Stand art déco de Highbury, hoy Highbury Square.</ImageReveal>

    <ol ref="list" class="heritage__list">
      <li v-for="m in milestones" :key="m.year" class="heritage__item">
        <DisplayNumber :value="m.year" size="h2" />
        <div class="heritage__text">
          <h3 class="heritage__name">{{ m.title }}</h3>
          <p>{{ m.text }}</p>
          <a :href="m.source.url" rel="noopener" class="heritage__source">
            {{ m.source.label }}<span class="visually-hidden"> (fuente de «{{ m.title }}»)</span>
          </a>
        </div>
      </li>
    </ol>

    <BaseLink to="/legado" class="heritage__more">Recorrer el legado completo</BaseLink>
  </SectionWrapper>
</template>

<style scoped>
.heritage {
  row-gap: var(--sp-7);
}

.heritage__title {
  font-size: max(3rem, var(--fs-display));
  line-height: 1;
}

.heritage__list {
  display: grid;
  gap: var(--sp-6);
  padding: 0;
  list-style: none;
}

.heritage__item {
  display: grid;
  /* auto: los años son cifras tabulares de 4 dígitos, así que la columna mide lo mismo en todos. */
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: var(--gutter);
  padding-top: var(--sp-4);
  border-top: 1px solid var(--line);
}

.heritage__text {
  display: grid;
  gap: var(--sp-2);
}

.heritage__name {
  font-size: var(--fs-lead);
  font-weight: 700;
  line-height: 1.2;
}

.heritage__source {
  width: fit-content;
  color: var(--muted);
  font-size: var(--fs-small);
  text-underline-offset: 0.2em;
}

.heritage__more {
  width: fit-content;
  font-weight: 600;
}

@media (min-width: 1024px) {
  .heritage__title {
    grid-column: col 1 / col 10;
  }

  .heritage__media {
    grid-column: col 1 / col 7;
    align-self: start;
    position: sticky;
    top: var(--sp-6);
  }

  .heritage__list {
    grid-column: col 8 / content-end;
  }
}
</style>
