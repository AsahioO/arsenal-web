<script setup lang="ts">
import { computed } from 'vue'
import { images } from '../../data/images'
import type { Team } from '../../data/types'

/**
 * Distintivo del equipo: escudo real del Arsenal (original local) y, para el resto, el escudo que descarga
 * scripts/fpl-sync.ts del CDN de la Premier League (`team.crest`). Si no hay escudo, código de 3 letras en display.
 * Decorativo por defecto (aria-hidden), porque el nombre completo suele ir al lado;
 * con `decorative: false` se anuncia como imagen con el nombre del equipo.
 */
const props = withDefaults(defineProps<{ team: Team; tone?: 'home' | 'away'; size?: 's' | 'm'; decorative?: boolean }>(), {
  tone: 'home',
  size: 'm',
  decorative: true,
})

const crest = computed(() => (props.team.short === 'ARS' ? images.escudoArsenal : props.team.crest))
</script>

<template>
  <span
    class="badge display"
    :class="[`badge--${tone}`, `badge--${size}`, { 'badge--crest': crest }]"
    :aria-hidden="decorative || undefined"
    :role="decorative ? undefined : 'img'"
    :aria-label="decorative ? undefined : team.name"
  >
    <picture v-if="crest">
      <source type="image/avif" :srcset="crest.avifSrcset" :sizes="crest.sizes" />
      <img
        class="badge__crest"
        :src="crest.src"
        :srcset="crest.srcset"
        :sizes="crest.sizes"
        :width="crest.width"
        :height="crest.height"
        :alt="`Escudo de ${team.name}`"
        loading="lazy"
        decoding="async"
      />
    </picture>
    <template v-else>{{ team.short }}</template>
  </span>
</template>

<style scoped>
.badge {
  display: inline-grid;
  place-items: center;
  flex: none;
  border: 1px solid currentColor;
  line-height: 1;
}

.badge--m {
  width: 3.5rem;
  height: 3.5rem;
  font-size: 1.5rem;
}

.badge--s {
  width: 2.5rem;
  height: 2.5rem;
  font-size: 1.125rem;
}

/* Marfil sobre rojo: 4,64:1. */
.badge--home {
  border-color: var(--c-red);
  background: var(--c-red);
  color: var(--c-ivory);
}

/* Escudo real: sin caja ni fondo; el propio escudo ya tiene borde. */
.badge--crest {
  border: 0;
  background: none;
}

picture {
  display: contents;
}

.badge__crest {
  display: block;
  width: auto;
  height: 100%;
}
</style>
