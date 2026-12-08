<script setup lang="ts">
import { formatAsOf } from '../../utils/date'
import type { Provenance, Source } from '../../data/types'

/**
 * «Datos a fecha …» y sus fuentes (DESIGN.md §8). Fuentes en columna, sin puntos medios.
 * `asOf`: fecha civil (AAAA-MM-DD) o instante ISO con hora (la descarga de FPL, en hora local).
 * `provenance`: rótulo de procedencia. `stale`: avisa de que los datos pueden estar desactualizados (sin ocultarlos).
 */
defineProps<{ asOf: string; sources: Source[]; provenance?: Provenance; stale?: boolean }>()

const LABELS: Record<Provenance, string> = {
  fpl: 'Fantasy Premier League',
  editorial: 'Pieza del proyecto',
  historico: 'Registro histórico',
  complementario: 'Datos complementarios',
}
</script>

<template>
  <div class="data-note">
    <p v-if="provenance" class="data-note__kind">{{ LABELS[provenance] }}.</p>
    <p>Datos a fecha <time :datetime="asOf">{{ formatAsOf(asOf) }}</time>.</p>
    <p v-if="stale" class="data-note__stale" role="status">Pueden estar desactualizados.</p>
    <p v-if="sources.length">Fuentes:</p>
    <ul role="list">
      <li v-for="s in sources" :key="s.url"><a :href="s.url" rel="noopener">{{ s.label }}</a></li>
    </ul>
  </div>
</template>

<style scoped>
.data-note {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1) var(--sp-3);
  color: var(--muted);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
}

.data-note__kind {
  color: var(--fg);
  font-weight: 600;
}

/* Aviso en marfil con filete rojo: el rojo no llega a 4,5:1 en texto pequeño sobre negro (DESIGN.md §3). */
.data-note__stale {
  padding-left: var(--sp-2);
  border-left: 2px solid var(--c-red);
  color: var(--fg);
}

ul {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1) var(--sp-4);
  padding: 0;
  list-style: none;
}

a {
  color: var(--fg);
  text-underline-offset: 0.2em;
}
</style>
