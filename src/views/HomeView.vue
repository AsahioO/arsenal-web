<script setup lang="ts">
import { computed } from 'vue'
import HomeHero from '../components/home/HomeHero.vue'
import HomeMatchday from '../components/home/HomeMatchday.vue'
import HomeSquad from '../components/home/HomeSquad.vue'
import HomeStories from '../components/home/HomeStories.vue'
import HomeHeritage from '../components/home/HomeHeritage.vue'
import { images } from '../data/images'
import { heroVideo } from '../data/video'
import { homeSquad, sources as profileSources } from '../data/playerProfiles'
import * as stories from '../data/stories'
import { milestones } from '../data/heritage'
import { FPL_SOURCES, useFpl } from '../composables/useFpl'
import { nextMatch, results } from '../services/premierLeague/fixtureService'

/**
 * Home (DESIGN.md §7). Solo compone: los datos viven en src/data y useFpl, y las secciones solo presentan.
 * Fase 7: partido, resultados y plantilla salen de FPL (snapshot + refresco en desarrollo).
 */
const fpl = useFpl()
const next = computed(() => nextMatch(fpl.matches.value))
const last = computed(() => results(fpl.matches.value).slice(0, 2))
const squad = computed(() => homeSquad.map((code) => fpl.players.value.find((p) => p.code === code)).filter((p) => p !== undefined))
</script>

<template>
  <main>
    <HomeHero :image="images.heroEmiratesPoster" :video="heroVideo" :next="next" />
    <HomeMatchday :match="next" :results="last" :as-of="fpl.fetchedAt.value" :sources="FPL_SOURCES" :stale="fpl.stale.value" />
    <HomeSquad :players="squad" :as-of="fpl.fetchedAt.value" :sources="[...FPL_SOURCES, ...profileSources]" :stale="fpl.stale.value" />
    <HomeStories :stories="stories.stories.slice(0, 3)" :as-of="stories.asOf" :sources="stories.sources" />
    <HomeHeritage :image="images.highburyEastStand" :milestones="milestones" />
  </main>
</template>
