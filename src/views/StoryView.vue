<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import SectionWrapper from '../components/ui/SectionWrapper.vue'
import SectionLabel from '../components/ui/SectionLabel.vue'
import DisplayTitle from '../components/ui/DisplayTitle.vue'
import TextBody from '../components/ui/TextBody.vue'
import Eyebrow from '../components/ui/Eyebrow.vue'
import BaseButton from '../components/ui/BaseButton.vue'
import BaseLink from '../components/ui/BaseLink.vue'
import ImageReveal from '../components/editorial/ImageReveal.vue'
import StoryCard from '../components/editorial/StoryCard.vue'
import { stories } from '../data/stories'
import { formatDay } from '../utils/date'

/**
 * /historias/:slug: lectura editorial sobre marfil (DESIGN.md §4–§5). Titular h1, subtítulo, firma y fecha,
 * foto principal con pie y crédito, cuerpo a 66ch y fuentes al pie. Al final, la siguiente pieza.
 */
const route = useRoute()
const index = computed(() => stories.findIndex((s) => s.slug === route.params.slug))
const story = computed(() => stories[index.value])
const next = computed(() => (index.value < 0 ? undefined : stories[(index.value + 1) % stories.length]))

watchEffect(() => {
  if (story.value) document.title = `${story.value.title} | THE GUNNERS`
})
</script>

<template>
  <main>
    <article v-if="story" class="article">
      <SectionWrapper as="header" surface="light" :pad="false" class="page-head article__head">
        <SectionLabel>{{ story.category }}</SectionLabel>
        <DisplayTitle as="h1" size="h2" accents>{{ story.title }}</DisplayTitle>
        <TextBody v-if="story.standfirst" size="lead" class="page-head__lead">{{ story.standfirst }}</TextBody>
        <p class="article__byline">
          <span v-if="story.author">{{ story.author }}</span>
          <time v-if="story.publishedAt" :datetime="story.publishedAt">{{ formatDay(story.publishedAt) }}</time>
        </p>
      </SectionWrapper>

      <SectionWrapper surface="light" :pad="false" class="article__media">
        <ImageReveal v-bind="story.image" ratio="16:9" loading="eager" class="full article__figure">{{ story.caption }}</ImageReveal>
      </SectionWrapper>

      <SectionWrapper surface="light" class="article__body">
        <div class="article__text">
          <TextBody v-for="(p, i) in story.body" :key="i" :size="i === 0 ? 'lead' : 'body'">{{ p }}</TextBody>
        </div>
        <aside v-if="story.sources?.length" class="article__sources" aria-labelledby="fuentes">
          <h2 id="fuentes" class="article__sources-title">Fuentes</h2>
          <ul role="list">
            <li v-for="s in story.sources" :key="s.url"><BaseLink :href="s.url">{{ s.label }}</BaseLink></li>
          </ul>
          <TextBody size="small" muted>Pieza del proyecto, no noticia oficial. Sin declaraciones atribuidas.</TextBody>
        </aside>
      </SectionWrapper>

      <SectionWrapper v-if="next && next.slug !== story.slug" surface="light" class="article__next" aria-labelledby="siguiente">
        <Eyebrow id="siguiente">Siguiente pieza</Eyebrow>
        <StoryCard :story="next" :to="`/historias/${next.slug}`" layout="side" heading-as="h2" />
      </SectionWrapper>
    </article>

    <SectionWrapper v-else surface="light" class="page-head missing">
      <SectionLabel>Historias</SectionLabel>
      <DisplayTitle as="h1" size="display" accents>Historia no encontrada</DisplayTitle>
      <TextBody size="lead" class="page-head__lead">El enlace no corresponde a ninguna pieza publicada.</TextBody>
      <div><BaseButton variant="secondary" to="/historias">Ver todas las historias</BaseButton></div>
    </SectionWrapper>
  </main>
</template>

<style scoped>
.article__byline {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1) var(--sp-4);
  color: var(--muted);
  font-size: var(--fs-small);
  font-weight: 600;
}

.article__figure :deep(.caption) {
  padding-inline: var(--margin);
}

.article__body {
  row-gap: var(--sp-8);
}

.article__text {
  display: grid;
  gap: var(--sp-5);
}

.article__sources {
  display: grid;
  gap: var(--sp-3);
  align-content: start;
  padding-top: var(--sp-4);
  border-top: 1px solid var(--line);
}

.article__sources-title {
  font-size: var(--fs-body);
  font-weight: 700;
}

.article__sources ul {
  display: grid;
  gap: var(--sp-2);
  padding: 0;
  list-style: none;
}

.article__next {
  row-gap: var(--sp-5);
  border-top: 1px solid var(--line);
}

.missing {
  min-height: 80svh;
}

@media (min-width: 1024px) {
  .article__text {
    grid-column: col 3 / col 9;
  }

  .article__sources {
    grid-column: col 10 / content-end;
  }
}
</style>
