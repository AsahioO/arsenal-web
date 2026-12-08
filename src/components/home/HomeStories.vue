<script setup lang="ts">
import SectionWrapper from '../ui/SectionWrapper.vue'
import SectionLabel from '../ui/SectionLabel.vue'
import DisplayTitle from '../ui/DisplayTitle.vue'
import TextBody from '../ui/TextBody.vue'
import DataNote from '../ui/DataNote.vue'
import StoryCard from '../editorial/StoryCard.vue'
import type { Source, Story } from '../../data/types'

/**
 * Últimas historias (DESIGN.md §7, wireframe 6): una principal grande y dos secundarias desfasadas,
 * imagen y texto apoyados sobre el marfil (sin tarjetas). Imagen y texto nunca empiezan en la misma columna.
 */
const props = defineProps<{ stories: Story[]; asOf: string; sources: Source[] }>()
const [main, ...rest] = props.stories
</script>

<template>
  <SectionWrapper surface="light" class="stories" aria-labelledby="stories-title">
    <SectionLabel>Historias</SectionLabel>
    <DisplayTitle id="stories-title" class="stories__title">Desde la grada</DisplayTitle>
    <TextBody size="small" muted class="stories__note">Piezas editoriales del proyecto, no noticias oficiales.</TextBody>

    <template v-if="main">
      <StoryCard :story="main" :to="`/historias/${main.slug}`" size="feature" layout="side" class="stories__main" />
      <StoryCard
        v-for="(s, i) in rest"
        :key="s.slug"
        :story="s"
        :to="`/historias/${s.slug}`"
        ratio="4:5"
        class="stories__side"
        :class="`stories__side--${i + 1}`"
      />
    </template>
    <TextBody v-else muted>Todavía no hay historias publicadas.</TextBody>

    <DataNote :as-of="asOf" :sources="sources" class="stories__data" />
  </SectionWrapper>
</template>

<style scoped>
.stories {
  row-gap: var(--sp-7);
}

@media (min-width: 768px) {
  .stories__side--1 {
    grid-column: col 2 / col 5;
  }

  .stories__side--2 {
    grid-column: col 6 / content-end;
    margin-top: var(--sp-10);
  }
}

@media (min-width: 1024px) {
  .stories__note {
    grid-column: col 1 / col 6;
  }

  .stories__main {
    grid-column: col 1 / col 12;
  }

  .stories__side--1 {
    grid-row: span 2;
    grid-column: col 3 / col 7;
  }

  .stories__side--2 {
    grid-column: col 9 / content-end;
  }
}
</style>
