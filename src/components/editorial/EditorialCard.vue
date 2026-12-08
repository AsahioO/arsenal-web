<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import ImageReveal from './ImageReveal.vue'
import DisplayTitle from '../ui/DisplayTitle.vue'
import Eyebrow from '../ui/Eyebrow.vue'
import TextBody from '../ui/TextBody.vue'
import type { ImageAsset, Ratio } from '../../data/types'

/**
 * Pieza de portada: foto grande con el titular display superpuesto (sobre el velo de ImageReveal).
 * `panel` añade una columna roja lateral con la entradilla y el slot (texto del artículo, enlaces);
 * en móvil se apila debajo. Comparte subcomponentes con StoryCard: no duplica imagen ni tipografía.
 */
withDefaults(
  defineProps<{
    title: string
    image: ImageAsset
    to?: RouteLocationRaw
    eyebrow?: string
    standfirst?: string
    ratio?: Ratio
    panel?: boolean
    accents?: boolean
    headingAs?: 'h2' | 'h3'
  }>(),
  { ratio: '16:9', headingAs: 'h2' },
)
</script>

<template>
  <article class="editorial" :class="{ 'editorial--panel': panel }" :data-cursor="to ? 'Ver' : undefined">
    <ImageReveal v-bind="image" :ratio="ratio" class="editorial__media">
      <template #overlay>
        <Eyebrow v-if="eyebrow" class="editorial__eyebrow">{{ eyebrow }}</Eyebrow>
        <DisplayTitle :as="headingAs" size="h2" :accents="accents">
          <RouterLink v-if="to" :to="to" class="card-link">{{ title }}</RouterLink>
          <template v-else>{{ title }}</template>
        </DisplayTitle>
      </template>
    </ImageReveal>
    <div v-if="panel" class="editorial__panel s-red">
      <TextBody v-if="standfirst" size="lead">{{ standfirst }}</TextBody>
      <slot />
    </div>
    <div v-else-if="standfirst || $slots.default" class="editorial__below">
      <TextBody v-if="standfirst" size="lead" muted>{{ standfirst }}</TextBody>
      <slot />
    </div>
  </article>
</template>

<style scoped>
.editorial {
  position: relative;
  display: grid;
}

.editorial__eyebrow {
  color: var(--c-ivory);
}

.editorial__panel {
  display: grid;
  align-content: start;
  gap: var(--sp-4);
  padding: var(--sp-5);
}

.editorial__below {
  display: grid;
  gap: var(--sp-4);
  padding-top: var(--sp-4);
}

@media (min-width: 768px) {
  .editorial--panel {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  }
}
</style>
