<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import ImageReveal from '../editorial/ImageReveal.vue'
import DisplayNumber from '../ui/DisplayNumber.vue'
import type { Player } from '../../data/types'

/**
 * Jugador (DESIGN.md §6–7). Con `player.photo`, retrato 4:5; sin él, el retrato tipográfico:
 * dorsal gigante rojo sobre negro (es un recurso de diseño, no un hueco). Sin dorsal verificado, las iniciales.
 * El nombre es el único enlace (.card-link). `hideCredit`: en rejillas, el crédito de las fotos va una vez al pie.
 * `bare`: solo el retrato (la ficha ya muestra nombre y datos en su cabecera).
 */
withDefaults(defineProps<{ player: Player; to?: RouteLocationRaw; size?: 's' | 'm'; headingAs?: 'h2' | 'h3'; hideCredit?: boolean; bare?: boolean }>(), {
  size: 'm',
  headingAs: 'h3',
})

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
</script>

<template>
  <article class="player" :class="`player--${size}`" :data-cursor="to ? 'Ver' : undefined">
    <ImageReveal v-if="player.photo" v-bind="player.photo" ratio="4:5" :hide-credit="hideCredit" />
    <div v-else class="player__type s-dark" aria-hidden="true">
      <DisplayNumber v-if="player.shirtNumber !== undefined" :value="player.shirtNumber" tone="red" size="inherit" />
      <span v-else class="display number player__initials">{{ initials(player.name) }}</span>
    </div>
    <div v-if="!bare" class="player__info">
      <component :is="headingAs" class="display player__name">
        <RouterLink v-if="to" :to="to" class="card-link">{{ player.name }}</RouterLink>
        <template v-else>{{ player.name }}</template>
      </component>
      <dl class="player__data">
        <div v-if="player.shirtNumber !== undefined">
          <dt>Dorsal</dt>
          <dd class="nums">{{ player.shirtNumber }}</dd>
        </div>
        <div>
          <dt>Posición</dt>
          <dd>{{ player.position }}</dd>
        </div>
        <div v-if="player.nationality">
          <dt>Nacionalidad</dt>
          <dd>{{ player.nationality }}</dd>
        </div>
      </dl>
    </div>
  </article>
</template>

<style scoped>
.player {
  position: relative;
  container-type: inline-size;
  display: grid;
  gap: var(--sp-4);
  align-content: start;
}

.player__type {
  position: relative;
  display: grid;
  align-items: end;
  aspect-ratio: 4 / 5;
  padding: var(--sp-4);
  overflow: hidden;
  border: 1px solid var(--line);
  container-type: inline-size;
}

/* El tamaño del dorsal depende del ancho de la tarjeta, no del viewport. */
.player__type :deep(.number) {
  font-size: 70cqi;
}

.player__initials {
  color: var(--c-red);
  line-height: 0.86;
}

.player__info {
  display: grid;
  gap: var(--sp-3);
}

/* El nombre se mide contra el ancho de la tarjeta (cqi), no del viewport: nunca desborda en rejillas estrechas. */
.player__name {
  font-size: clamp(1.5rem, 16cqi, var(--fs-h2));
  overflow-wrap: anywhere;
}

.player--s .player__name {
  font-size: clamp(1.25rem, 10cqi, var(--fs-h3));
}

.player__data {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2) var(--sp-5);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
}

.player__data dt {
  color: var(--muted);
}

.player__data dd {
  margin: 0;
  font-weight: 600;
}

/* Respuesta (DESIGN.md §9): el filete del retrato tipográfico pasa a rojo (por opacidad) y la foto hace zoom. */
.player {
  transition: transform var(--dur-xs) var(--ease-ui);
}

.player:active {
  transform: scale(0.99);
}

.player__type::after {
  content: '';
  position: absolute;
  inset: 0; /* dentro de la caja: .player__type recorta lo que sobresale (overflow: hidden) */
  border: 2px solid var(--c-red);
  opacity: 0;
  transition: opacity var(--dur-s) var(--ease-ui);
}

.player:has(.card-link:focus-visible) {
  --reveal-zoom: 1.04;
}

.player:has(.card-link:focus-visible) .player__type::after {
  opacity: 1;
}

@media (hover: hover) {
  .player:hover {
    --reveal-zoom: 1.04;
  }

  .player:hover .player__type::after {
    opacity: 1;
  }

  .player:hover .player__name a {
    text-decoration: underline;
    text-decoration-thickness: 0.04em;
    text-underline-offset: 0.08em;
  }
}
</style>
