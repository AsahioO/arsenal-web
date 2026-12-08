<script setup lang="ts">
import { computed, ref } from 'vue'
import SectionWrapper from '../ui/SectionWrapper.vue'
import SectionLabel from '../ui/SectionLabel.vue'
import DisplayTitle from '../ui/DisplayTitle.vue'
import TextBody from '../ui/TextBody.vue'
import DataNote from '../ui/DataNote.vue'
import MatchCard from '../football/MatchCard.vue'
import CountdownClock from '../football/CountdownClock.vue'
import { formatAsOf } from '../../utils/date'
import { useGsap } from '../../composables/useGsap'
import { gsap, ScrollTrigger } from '../../animations/gsap'
import { DUR, EASE, STAGGER } from '../../animations/tokens'
import { revealItems } from '../../animations/reveal'
import type { Match, Source } from '../../data/types'

/**
 * Día de partido (DESIGN.md §7, wireframe 4): el reloj es el protagonista.
 * Estados sin datos inventados: sin próximo partido, partido ya empezado (el sitio no tiene datos
 * en vivo) y sin resultados verificados. Fase 7: los partidos llegan de FPL; el próximo lo calcula
 * fixtureService.nextMatch (nunca uno con la hora pasada).
 */
const props = defineProps<{ match: Match | null; results: Match[]; asOf: string; sources: Source[]; stale?: boolean }>()

const started = ref(!!props.match?.kickoffTime && Date.parse(props.match.kickoffTime) <= Date.now())

/**
 * «Esperar» (MOTION.md §3C): los dígitos del reloj suben uno a uno tras su máscara. En desktop el revelado
 * va ligado al scroll hasta que el reloj llega al centro, y ahí se fija medio viewport (la espera); en tablet
 * y móvil entra una vez, sin pin.
 * Las filas de resultados se descubren con stagger.
 */
const section = ref<{ $el: HTMLElement } | null>(null)
const root = computed(() => section.value?.$el ?? null)

useGsap(root, ({ reduceMotion, desktop, mobile }) => {
  const el = root.value
  if (reduceMotion || !el) return
  const k = mobile ? 0.8 : 1
  revealItems(gsap.utils.toArray('.matchday__list > li'), el.querySelector('.matchday__list') ?? el, k)

  const clock = el.querySelector('.matchday__clock')
  const digits = gsap.utils.toArray<Element>('.clock__in')
  if (!clock || !digits.length) return
  if (desktop) {
    // Los dígitos suben ligados al scroll mientras el reloj se acerca al centro; ahí se fija medio viewport.
    gsap.from(digits, {
      yPercent: 100,
      ease: EASE.drift,
      stagger: STAGGER.lines,
      scrollTrigger: { trigger: clock, start: 'top 85%', end: 'center center', scrub: true },
    })
    ScrollTrigger.create({ trigger: clock, start: 'center center', end: '+=50%', pin: true })
  } else {
    gsap.from(digits, {
      yPercent: 100,
      duration: DUR.l * k,
      ease: EASE.reveal,
      stagger: STAGGER.lines,
      scrollTrigger: { trigger: clock, start: 'top 85%', once: true },
    })
  }
})
</script>

<template>
  <SectionWrapper id="partido" ref="section" surface="dark" class="matchday" aria-labelledby="matchday-title">
    <SectionLabel class="matchday__label">Día de partido</SectionLabel>
    <DisplayTitle id="matchday-title" size="display" class="matchday__title">El reloj <br />corre</DisplayTitle>

    <template v-if="match">
      <MatchCard :match="match" class="matchday__card" />
      <div class="matchday__clock">
        <p v-if="started" class="display matchday__started">El partido ya ha empezado</p>
        <CountdownClock
          v-else-if="match.kickoffTime"
          :target="match.kickoffTime"
          :label="`Cuenta regresiva para ${match.homeTeam.name} contra ${match.awayTeam.name}`"
          @complete="started = true"
        />
        <TextBody v-if="started" size="small" muted>
          El sitio no tiene datos en vivo: lo último verificado es del {{ formatAsOf(asOf) }}.
        </TextBody>
      </div>
    </template>
    <TextBody v-else size="lead" class="matchday__empty">Próximo partido por confirmar.</TextBody>

    <div class="matchday__results">
      <h3 class="matchday__subtitle">Últimos resultados</h3>
      <ul v-if="results.length" role="list" class="matchday__list">
        <li v-for="r in results" :key="r.id"><MatchCard :match="r" layout="row" /></li>
      </ul>
      <TextBody v-else muted>Sin resultados verificados a fecha {{ formatAsOf(asOf) }}.</TextBody>
    </div>

    <DataNote :as-of="asOf" :sources="sources" provenance="fpl" :stale="stale" class="matchday__note" />
  </SectionWrapper>
</template>

<style scoped>
.matchday {
  row-gap: var(--sp-7);
}

.matchday__clock {
  display: grid;
  gap: var(--sp-4);
  padding-block: var(--sp-6);
}

.matchday__started {
  font-size: var(--fs-h2);
}

.matchday__subtitle {
  margin-bottom: var(--sp-4);
  font-size: var(--fs-lead);
  font-weight: 700;
}

.matchday__list {
  display: grid;
  gap: var(--sp-5);
  padding: 0;
  list-style: none;
}

@media (min-width: 1024px) {
  .matchday__title {
    grid-column: col 1 / col 7;
  }

  .matchday__card,
  .matchday__empty {
    grid-column: col 8 / content-end;
    align-self: end;
  }

  .matchday__results {
    grid-column: col 1 / col 10;
  }
}
</style>
