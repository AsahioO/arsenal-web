<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import ImageReveal from './ImageReveal.vue'
import Eyebrow from '../ui/Eyebrow.vue'
import TextBody from '../ui/TextBody.vue'
import type { Ratio, Story } from '../../data/types'

/**
 * Pieza de índice editorial (DESIGN.md §7, Historias): imagen y texto apoyados sobre el fondo,
 * sin marco, sombra ni radio. El título es el único enlace y cubre toda la pieza (.card-link).
 * `size`: feature (titular h3 + entradilla lead) o standard. `layout`: stack (imagen arriba) o side (al lado, ≥768px).
 */
withDefaults(
  defineProps<{
    story: Story
    to: RouteLocationRaw
    size?: 'feature' | 'standard'
    ratio?: Ratio
    layout?: 'stack' | 'side'
    headingAs?: 'h2' | 'h3'
  }>(),
  { size: 'standard', ratio: '3:2', layout: 'stack', headingAs: 'h3' },
)
</script>

<template>
  <article class="story" :class="[`story--${size}`, `story--${layout}`]" data-cursor="Ver">
    <ImageReveal v-bind="story.image" :ratio="ratio" class="story__media" />
    <div class="story__text">
      <Eyebrow>{{ story.category }}</Eyebrow>
      <component :is="headingAs" class="story__title">
        <RouterLink :to="to" class="card-link">{{ story.title }}</RouterLink>
      </component>
      <TextBody v-if="story.standfirst" :size="size === 'feature' ? 'lead' : 'body'" muted>{{ story.standfirst }}</TextBody>
    </div>
  </article>
</template>

<style scoped>
.story {
  position: relative;
  display: grid;
  gap: var(--sp-4);
  align-content: start;
}

.story__text {
  display: grid;
  gap: var(--sp-2);
}

.story__title {
  font-size: var(--fs-lead);
  font-weight: 700;
  line-height: 1.2;
  text-wrap: balance;
}

.story--feature .story__title {
  font-size: var(--fs-h3);
}

@media (min-width: 768px) {
  .story--side {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: var(--gutter);
    align-items: end;
  }
}

/* Respuesta (DESIGN.md §9): hover con ratón o foco de teclado en el enlace de la tarjeta; al pulsar, se hunde un poco. */
.story {
  transition: transform var(--dur-xs) var(--ease-ui);
}

.story:active {
  transform: scale(0.99);
}

.story:has(.card-link:focus-visible) {
  --reveal-zoom: 1.04;
}

@media (hover: hover) {
  .story:hover {
    --reveal-zoom: 1.04;
  }

  .story:hover .story__title a {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.15em;
  }
}
</style>
