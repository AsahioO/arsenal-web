<script setup lang="ts">
import { computed, ref } from 'vue'
import SectionWrapper from '../components/ui/SectionWrapper.vue'
import SectionLabel from '../components/ui/SectionLabel.vue'
import DisplayTitle from '../components/ui/DisplayTitle.vue'
import TextBody from '../components/ui/TextBody.vue'
import DataNote from '../components/ui/DataNote.vue'
import MatchCard from '../components/football/MatchCard.vue'
import CountdownClock from '../components/football/CountdownClock.vue'
import { useGsap } from '../composables/useGsap'
import { FPL_SOURCES, useFpl } from '../composables/useFpl'
import { nextMatch, pending, postponed, results, upcoming } from '../services/premierLeague/fixtureService'
import { revealItems } from '../animations/reveal'
import { gsap } from '../animations/gsap'

/**
 * /partidos (DESIGN.md §7). Todo sale de FPL, así que solo hay Premier League (se dice en la entradilla).
 * Cuatro listas separadas, sin mezclar programados con resultados:
 * - En juego o pendientes de actualizar (hora pasada sin datos de inicio en el snapshot);
 * - Próximos (con reloj para el primero; nunca uno con la hora pasada);
 * - Aplazados o sin fecha;
 * - Resultados (final o provisional, rotulados).
 * `now` se fija al montar y se renueva cuando el reloj llega a cero: el partido pasa de «próximo» a «pendiente».
 * Las horas se muestran en la zona horaria del navegador (formatKickoff).
 */
const fpl = useFpl()
const now = ref(Date.now())
const next = computed(() => nextMatch(fpl.matches.value, now.value))
const later = computed(() => upcoming(fpl.matches.value, now.value).slice(1))
const inPlay = computed(() => pending(fpl.matches.value, now.value))
const off = computed(() => postponed(fpl.matches.value))
const done = computed(() => results(fpl.matches.value))
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone

const root = ref<HTMLElement | null>(null)
useGsap(root, ({ reduceMotion, mobile }) => {
  if (reduceMotion || !root.value) return
  for (const list of root.value.querySelectorAll<HTMLElement>('.fixtures__list')) revealItems(gsap.utils.toArray(list.children), list, mobile ? 0.8 : 1)
})
</script>

<template>
  <main ref="root">
    <SectionWrapper as="header" surface="dark" :pad="false" class="page-head">
      <SectionLabel>Premier League {{ fpl.season.value }}</SectionLabel>
      <DisplayTitle as="h1" size="display" accents>Día de partido</DisplayTitle>
      <TextBody size="lead" class="page-head__lead">
        Calendario y resultados de liga según Fantasy Premier League. FPL no incluye copas ni competiciones europeas. Horas en tu zona horaria ({{ zone }}).
      </TextBody>
    </SectionWrapper>

    <SectionWrapper surface="dark" class="fixtures" aria-labelledby="proximo">
      <h2 id="proximo" class="fixtures__subtitle">Próximo partido</h2>
      <template v-if="next">
        <MatchCard :match="next" class="fixtures__next" />
        <div v-if="next.kickoffTime" class="fixtures__clock">
          <CountdownClock
            :target="next.kickoffTime"
            size="compact"
            :label="`Cuenta regresiva para ${next.homeTeam.name} contra ${next.awayTeam.name}`"
            @complete="now = Date.now()"
          />
        </div>
      </template>
      <TextBody v-else muted>
        {{ fpl.seasonFinished.value ? 'La temporada ha terminado. El calendario nuevo llegará cuando FPL lo publique.' : 'Sin partidos programados en los datos disponibles.' }}
      </TextBody>

      <section v-if="inPlay.length" class="fixtures__group" aria-labelledby="en-juego">
        <h2 id="en-juego" class="fixtures__subtitle">En juego o pendientes de actualizar</h2>
        <ul role="list" class="fixtures__list">
          <li v-for="m in inPlay" :key="m.id"><MatchCard :match="m" layout="row" /></li>
        </ul>
      </section>

      <section class="fixtures__group" aria-labelledby="proximos">
        <h2 id="proximos" class="fixtures__subtitle">Próximos</h2>
        <ul v-if="later.length" role="list" class="fixtures__list">
          <li v-for="m in later" :key="m.id"><MatchCard :match="m" layout="row" /></li>
        </ul>
        <TextBody v-else muted>No hay más partidos programados.</TextBody>
      </section>

      <section v-if="off.length" class="fixtures__group" aria-labelledby="aplazados">
        <h2 id="aplazados" class="fixtures__subtitle">Aplazados o sin fecha</h2>
        <ul role="list" class="fixtures__list">
          <li v-for="m in off" :key="m.id"><MatchCard :match="m" layout="row" /></li>
        </ul>
      </section>

      <section class="fixtures__group" aria-labelledby="resultados">
        <h2 id="resultados" class="fixtures__subtitle">Resultados</h2>
        <ul v-if="done.length" role="list" class="fixtures__list">
          <li v-for="m in done" :key="m.id"><MatchCard :match="m" layout="row" /></li>
        </ul>
        <TextBody v-else muted>Todavía no hay resultados esta temporada.</TextBody>
      </section>

      <DataNote :as-of="fpl.fetchedAt.value" :sources="FPL_SOURCES" provenance="fpl" :stale="fpl.stale.value" />
    </SectionWrapper>
  </main>
</template>

<style scoped>
.fixtures.fixtures {
  row-gap: var(--sp-7);
  padding-top: 0;
}

.fixtures__subtitle {
  padding-top: var(--sp-4);
  border-top: 1px solid var(--line);
  font-size: var(--fs-lead);
  font-weight: 700;
}

.fixtures__group {
  display: grid;
  gap: var(--sp-5);
}

.fixtures__list {
  display: grid;
  gap: var(--sp-5);
  padding: 0;
  list-style: none;
}

@media (min-width: 1024px) {
  .fixtures__next {
    grid-column: col 1 / col 7;
  }

  .fixtures__clock {
    grid-column: col 7 / content-end;
    align-self: center;
  }

  .fixtures__group {
    grid-column: col 1 / col 11;
  }
}
</style>
