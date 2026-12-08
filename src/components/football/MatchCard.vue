<script setup lang="ts">
import { computed } from 'vue'
import TeamBadge from './TeamBadge.vue'
import DisplayNumber from '../ui/DisplayNumber.vue'
import Eyebrow from '../ui/Eyebrow.vue'
import type { Match } from '../../data/types'
import { formatKickoff } from '../../utils/date'

/**
 * Partido (DESIGN.md §7, Día de partido). Presentación pura: todo llega en `match`.
 * El rótulo sale de `status` (Fase 7): programado, en juego, provisional, final o aplazado. Un programado cuya hora
 * ya pasó se rotula «Pendiente de actualizar» (los datos aún no lo dan por empezado). El marcador solo se pinta si
 * viene en `score`: nunca se inventa.
 * `layout`: card (bloque con datos en columnas) o row (fila para listas). Mismo marcado, solo cambia el CSS.
 */
const props = withDefaults(defineProps<{ match: Match; layout?: 'card' | 'row' }>(), { layout: 'card' })

const LABELS = {
  scheduled: 'Programado',
  live: 'En juego',
  provisional: 'Resultado provisional',
  finished: 'Resultado final',
  postponed: 'Aplazado',
} as const
const label = computed(() => {
  const { status, kickoffTime } = props.match
  if (status === 'scheduled' && kickoffTime && Date.parse(kickoffTime) <= Date.now()) return 'Pendiente de actualizar'
  return LABELS[status]
})
/** Rótulo destacado (filete rojo) para lo que no es definitivo ni rutinario. */
const flagged = computed(() => ['live', 'provisional', 'postponed'].includes(props.match.status) || label.value === 'Pendiente de actualizar')
const date = computed(() => (props.match.kickoffTime ? formatKickoff(props.match.kickoffTime) : 'Fecha por confirmar'))
const sides = computed(() => [
  { team: props.match.homeTeam, tone: 'home' as const, goals: props.match.score?.home },
  { team: props.match.awayTeam, tone: 'away' as const, goals: props.match.score?.away },
])
</script>

<template>
  <article class="match" :class="`match--${layout}`" :data-status="match.status">
    <div class="match__meta">
      <Eyebrow>{{ match.competition }}</Eyebrow>
      <Eyebrow :tone="flagged ? 'accent' : 'muted'" :class="{ match__flag: flagged }">{{ label }}</Eyebrow>
    </div>
    <ul class="match__teams" role="list">
      <li v-for="side in sides" :key="side.tone" class="match__team">
        <TeamBadge :team="side.team" :tone="side.tone" :size="layout === 'row' ? 's' : 'm'" />
        <span class="match__name">{{ side.team.name }}</span>
        <DisplayNumber v-if="side.goals !== undefined" :value="side.goals" size="h3" class="match__goals" />
      </li>
    </ul>
    <dl class="match__data">
      <div>
        <dt>Fecha</dt>
        <dd>
          <time v-if="match.kickoffTime" :datetime="match.kickoffTime" class="nums">{{ date }}</time>
          <template v-else>{{ date }}</template>
          <span v-if="match.provisionalTime" class="match__tbc"> (hora provisional)</span>
        </dd>
      </div>
      <div>
        <dt>Jornada</dt>
        <dd class="nums">{{ match.gameweek ?? 'Por asignar' }}</dd>
      </div>
    </dl>
  </article>
</template>

<style scoped>
.match {
  display: grid;
  gap: var(--sp-5);
  padding-top: var(--sp-4);
  border-top: 1px solid var(--line);
}

.match__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1) var(--sp-5);
}

/* Rojo sobre oscuro no llega a 4,5:1 en texto pequeño: ahí la etiqueta va en marfil con filete rojo. */
.match__flag {
  padding-left: var(--sp-2);
  border-left: 2px solid var(--c-red);
}

.s-dark .match__flag,
.s-blue .match__flag {
  color: var(--fg);
}

.match__tbc {
  color: var(--muted);
  font-weight: 400;
}

.match__teams {
  display: grid;
  gap: var(--sp-3);
  padding: 0;
  list-style: none;
}

.match__team {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: var(--sp-4);
}

.match__name {
  font-size: var(--fs-lead);
  font-weight: 700;
  line-height: 1.2;
}

.match__data {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: var(--sp-4);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
}

.match__data dt {
  color: var(--muted);
}

.match__data dd {
  margin: 0;
  font-weight: 600;
}

/* Fila: meta | equipos | datos en una línea desde 768px. */
.match--row {
  gap: var(--sp-3);
}

.match--row .match__name {
  font-size: var(--fs-body);
}

@media (min-width: 768px) {
  .match--row {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1fr);
    align-items: center;
    gap: var(--gutter);
  }

  .match--row .match__meta {
    flex-direction: column;
  }
}
</style>
