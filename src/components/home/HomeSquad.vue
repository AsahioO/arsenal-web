<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGsap } from '../../composables/useGsap'
import { revealItems } from '../../animations/reveal'
import SectionWrapper from '../ui/SectionWrapper.vue'
import SectionLabel from '../ui/SectionLabel.vue'
import DisplayTitle from '../ui/DisplayTitle.vue'
import BaseButton from '../ui/BaseButton.vue'
import DataNote from '../ui/DataNote.vue'
import PlayerCard from '../football/PlayerCard.vue'
import SquadIndex from '../football/SquadIndex.vue'
import { useListMode } from '../../composables/useListMode'
import type { Player, Source } from '../../data/types'

/**
 * La plantilla en la Home (DESIGN.md §7, wireframe 5).
 * - Con puntero fino desde 1024px (Fase 6): lista tipográfica con retrato flotante (SquadIndex), con todos por dorsal.
 * - En el resto (táctil, tablet y móvil): composición asimétrica, un destacado con retrato grande y la rejilla de
 *   PlayerCard, que se descubre con stagger. Es la alternativa táctil: toda la información visible y cada pieza enlazada.
 * El modo lo da useListMode (síncrono en el setup: el primer pintado ya es el correcto, sin CLS).
 * Fase 7: los jugadores llegan de FPL (useFpl) en el orden editorial de la Home; el primero es el destacado.
 * Si FPL no tiene ninguno (cambio de temporada), la sección lo dice en lugar de mostrar la plantilla anterior.
 */
const props = defineProps<{ players: Player[]; asOf: string; sources: Source[]; stale?: boolean }>()

const listMode = useListMode()
const featured = computed(() => props.players[0])
const rest = computed(() => props.players.slice(1))
const everyone = computed(() => [...props.players].sort((a, b) => (a.shirtNumber ?? 999) - (b.shirtNumber ?? 999)))

const list = ref<HTMLElement | null>(null)
useGsap(list, ({ reduceMotion, mobile }) => {
  if (!reduceMotion && list.value) revealItems([...list.value.children], list.value, mobile ? 0.8 : 1)
})
</script>

<template>
  <SectionWrapper surface="dark" class="squad" aria-labelledby="squad-title">
    <SectionLabel>La plantilla</SectionLabel>
    <DisplayTitle id="squad-title" accents class="squad__title">Los once <br />y los demás</DisplayTitle>

    <p v-if="!featured" class="squad__empty">La plantilla de la nueva temporada aún no está disponible.</p>
    <SquadIndex v-else-if="listMode" :players="everyone" class="squad__index" />
    <template v-else>
      <PlayerCard :player="featured" :to="`/plantilla/${featured.slug}`" class="squad__featured" />

      <ul ref="list" role="list" class="squad__list">
        <li v-for="p in rest" :key="p.slug">
          <PlayerCard :player="p" :to="`/plantilla/${p.slug}`" size="s" />
        </li>
      </ul>
    </template>

    <div class="squad__foot">
      <BaseButton variant="secondary" to="/plantilla">Ver plantilla</BaseButton>
      <DataNote :as-of="asOf" :sources="sources" provenance="fpl" :stale="stale" />
    </div>
  </SectionWrapper>
</template>

<style scoped>
.squad {
  row-gap: var(--sp-7);
}

.squad__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-7) var(--gutter);
  padding: 0;
  list-style: none;
}

.squad__foot {
  display: grid;
  justify-items: start;
  gap: var(--sp-5);
}

@media (min-width: 768px) {
  .squad__featured {
    grid-column: col 1 / col 5;
  }

  .squad__list {
    grid-column: col 5 / content-end;
  }
}

@media (min-width: 1024px) {
  .squad__title {
    grid-column: col 1 / col 8;
  }

  .squad__featured {
    grid-column: col 1 / col 6;
  }

  .squad__list {
    grid-column: col 7 / content-end;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
