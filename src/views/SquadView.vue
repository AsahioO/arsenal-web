<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SectionWrapper from '../components/ui/SectionWrapper.vue'
import SectionLabel from '../components/ui/SectionLabel.vue'
import DisplayTitle from '../components/ui/DisplayTitle.vue'
import TextBody from '../components/ui/TextBody.vue'
import DataNote from '../components/ui/DataNote.vue'
import PlayerCard from '../components/football/PlayerCard.vue'
import SquadIndex from '../components/football/SquadIndex.vue'
import { useListMode } from '../composables/useListMode'
import { useGsap } from '../composables/useGsap'
import { FPL_SOURCES, useFpl } from '../composables/useFpl'
import { asOf as profilesAsOf, sources as profileSources } from '../data/playerProfiles'
import { Flip, gsap } from '../animations/gsap'
import { DUR, EASE } from '../animations/tokens'
import { revealItems } from '../animations/reveal'
import type { Position } from '../data/types'

/**
 * /plantilla (DESIGN.md §7). Plantilla actual según FPL (sin los que han dejado el club), con dorsal y nacionalidad
 * complementarios. Filtro por posición en `?pos=` (enlazable y con recarga).
 * - Puntero fino desde 1024: SquadIndex, la lista con retrato flotante de la Fase 6 (se remonta al filtrar).
 * - Resto: rejilla de PlayerCard. Al filtrar, Flip recoloca las tarjetas que siguen (MOTION.md §3C, «responder»).
 */
const FILTERS: { key: string; label: string; position?: Position }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'porteros', label: 'Porteros', position: 'Portero' },
  { key: 'defensas', label: 'Defensas', position: 'Defensa' },
  { key: 'centrocampistas', label: 'Centrocampistas', position: 'Centrocampista' },
  { key: 'delanteros', label: 'Delanteros', position: 'Delantero' },
]

const route = useRoute()
const router = useRouter()
const fpl = useFpl()
const listMode = useListMode()

const active = computed(() => FILTERS.find((f) => f.key === route.query.pos) ?? FILTERS[0]!)
const shown = computed(() => fpl.players.value.filter((p) => !active.value.position || p.position === active.value.position))
const credits = computed(() => [...new Set(shown.value.map((p) => p.photo?.credit).filter(Boolean))].join(' y '))

const grid = ref<HTMLElement | null>(null)
let flipEnabled = false
useGsap(grid, ({ reduceMotion, mobile }) => {
  flipEnabled = !reduceMotion
  if (!reduceMotion && grid.value) revealItems([...grid.value.children], grid.value, mobile ? 0.8 : 1)
})

async function select(key: string) {
  if (key === active.value.key) return
  const items = grid.value ? [...grid.value.children] : []
  const state = flipEnabled && items.length ? Flip.getState(items) : null
  await router.replace({ query: key === 'todos' ? {} : { pos: key } })
  await nextTick()
  if (!state || !grid.value) return
  Flip.from(state, {
    targets: [...grid.value.children],
    duration: DUR.m, // MOTION.md §3D (Fase 7): DUR.m con `ui`; no hay token de 0,6 s
    ease: EASE.ui,
    absolute: true,
    onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: DUR.s, ease: EASE.ui }),
  })
}
</script>

<template>
  <main>
    <SectionWrapper as="header" surface="dark" :pad="false" class="page-head">
      <SectionLabel>Temporada {{ fpl.season.value }}</SectionLabel>
      <DisplayTitle as="h1" size="display" accents>La plantilla</DisplayTitle>
      <TextBody size="lead" class="page-head__lead">
        Los jugadores del primer equipo inscritos en la Premier League. Las estadísticas son de liga y llegan de Fantasy Premier League.
      </TextBody>
    </SectionWrapper>

    <SectionWrapper surface="dark" class="squad-page" aria-label="Jugadores">
      <div class="squad-page__bar">
        <div class="squad-page__filters" role="group" aria-label="Filtrar por posición">
          <button
            v-for="f in FILTERS"
            :key="f.key"
            type="button"
            class="squad-page__filter"
            :aria-pressed="f.key === active.key"
            @click="select(f.key)"
          >
            {{ f.label }}
          </button>
        </div>
        <p class="squad-page__count nums" aria-live="polite">{{ shown.length }} {{ shown.length === 1 ? 'jugador' : 'jugadores' }}</p>
      </div>

      <p v-if="!fpl.players.value.length" class="squad-page__empty">
        FPL todavía no publica la plantilla de esta temporada. No se muestran jugadores de temporadas anteriores.
      </p>
      <SquadIndex v-else-if="listMode" :key="active.key" :players="shown" />
      <ul v-else ref="grid" role="list" class="squad-page__grid">
        <li v-for="p in shown" :key="p.slug" :data-flip-id="p.slug">
          <PlayerCard :player="p" :to="`/plantilla/${p.slug}`" size="s" hide-credit />
        </li>
      </ul>

      <div class="squad-page__foot">
        <p v-if="credits" class="squad-page__credit">Retratos: {{ credits }}. Uso personal, no publicables.</p>
        <DataNote :as-of="fpl.fetchedAt.value" :sources="FPL_SOURCES" provenance="fpl" :stale="fpl.stale.value" />
        <DataNote :as-of="profilesAsOf" :sources="profileSources" provenance="complementario" />
      </div>
    </SectionWrapper>
  </main>
</template>

<style scoped>
.squad-page.squad-page {
  row-gap: var(--sp-7);
  padding-top: 0;
}

.squad-page__bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--sp-4);
  padding-bottom: var(--sp-4);
  border-bottom: 1px solid var(--line);
}

.squad-page__filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}

/* Botones de filtro: texto 600 con filete inferior; el activo pasa a marfil con filete rojo (DESIGN.md §9). */
.squad-page__filter {
  min-height: 44px;
  padding: var(--sp-2) var(--sp-3);
  border: 1px solid var(--line);
  background: none;
  color: var(--muted);
  font: inherit;
  font-size: var(--fs-small);
  font-weight: 600;
  cursor: pointer;
  transition:
    color var(--dur-xs) var(--ease-ui),
    border-color var(--dur-xs) var(--ease-ui);
}

.squad-page__filter[aria-pressed='true'] {
  border-color: var(--c-red);
  box-shadow: inset 0 -2px 0 var(--c-red);
  color: var(--fg);
}

@media (hover: hover) {
  .squad-page__filter:hover {
    color: var(--fg);
  }
}

.squad-page__count {
  color: var(--muted);
  font-size: var(--fs-small);
}

.squad-page__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-7) var(--gutter);
  padding: 0;
  list-style: none;
}

.squad-page__foot {
  display: grid;
  gap: var(--sp-4);
}

.squad-page__credit {
  color: var(--muted);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
}

@media (min-width: 768px) {
  .squad-page__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .squad-page__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
