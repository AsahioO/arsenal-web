<script setup lang="ts">
import SectionWrapper from '../components/ui/SectionWrapper.vue'
import SectionLabel from '../components/ui/SectionLabel.vue'
import DisplayTitle from '../components/ui/DisplayTitle.vue'
import TextBody from '../components/ui/TextBody.vue'
import DataNote from '../components/ui/DataNote.vue'
import StoryCard from '../components/editorial/StoryCard.vue'
import { asOf, sources, stories } from '../data/stories'

/**
 * /historias (DESIGN.md §7). Índice editorial sobre marfil: la primera pieza grande y el resto en dos columnas.
 * Son piezas propias del proyecto, no noticias: se dice en la entradilla y en cada categoría.
 */
const [main, ...rest] = stories
</script>

<template>
  <main>
    <SectionWrapper as="header" surface="light" :pad="false" class="page-head">
      <SectionLabel>Desde la grada</SectionLabel>
      <DisplayTitle as="h1" size="display">Historias</DisplayTitle>
      <TextBody size="lead" class="page-head__lead">
        Piezas editoriales del proyecto sobre los lugares del club. No son noticias oficiales: cada dato lleva su fuente al pie.
      </TextBody>
    </SectionWrapper>

    <SectionWrapper surface="light" class="stories-page" aria-label="Piezas">
      <StoryCard v-if="main" :story="main" :to="`/historias/${main.slug}`" size="feature" layout="side" heading-as="h2" class="stories-page__main" />
      <ul role="list" class="stories-page__list">
        <li v-for="s in rest" :key="s.slug">
          <StoryCard :story="s" :to="`/historias/${s.slug}`" heading-as="h2" />
        </li>
      </ul>
      <DataNote :as-of="asOf" :sources="sources" provenance="editorial" />
    </SectionWrapper>
  </main>
</template>

<style scoped>
.stories-page.stories-page {
  row-gap: var(--sp-9);
  padding-top: 0;
}

.stories-page__list {
  display: grid;
  gap: var(--sp-8) var(--gutter);
  padding: 0;
  list-style: none;
}

@media (min-width: 768px) {
  .stories-page__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  /* Desfase editorial: la columna derecha baja un escalón (DESIGN.md §5). */
  .stories-page__list > li:nth-child(even) {
    margin-top: var(--sp-9);
  }
}

@media (min-width: 1024px) {
  .stories-page__list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .stories-page__list > li:nth-child(even) {
    margin-top: 0;
  }

  .stories-page__list > li:nth-child(3n + 2) {
    margin-top: var(--sp-9);
  }
}
</style>
