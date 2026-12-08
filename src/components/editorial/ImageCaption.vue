<script setup lang="ts">
import type { Attribution } from '../../data/types'

/**
 * Pie de foto (DESIGN.md §6, créditos). Dos casos:
 * - Wikimedia Commons: autor y licencia enlazados (`attribution`), que su licencia CC exige.
 * - Resto: `credit` en texto. Con `publishable: false` añade «uso personal, no publicable»: la foto no tiene licencia de
 *   publicación y bloquea la Fase 8 (decisión del usuario).
 */
// default undefined explícito: sin él, Vue convierte el booleano ausente en false (y se leería «no publicable»).
withDefaults(defineProps<{ attribution?: Attribution; credit?: string; publishable?: boolean }>(), { publishable: undefined })
</script>

<template>
  <figcaption class="caption">
    <span v-if="$slots.default" class="caption__text"><slot /></span>
    <span v-if="attribution" class="caption__attribution">
      Foto: <a :href="attribution.url" rel="noopener">{{ attribution.author }}</a>,
      <a :href="attribution.licenseUrl" rel="noopener license">{{ attribution.license }}</a>
    </span>
    <span v-else-if="credit" class="caption__credit">
      Foto: {{ credit }}<template v-if="publishable === false">. Uso personal, no publicable</template>
    </span>
  </figcaption>
</template>

<style scoped>
.caption {
  display: grid;
  gap: var(--sp-1);
  padding-top: var(--sp-3);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
}

.caption__attribution,
.caption__credit {
  color: var(--muted);
}

/* Por encima del enlace estirado (.card-link) de la tarjeta que contenga la foto. */
.caption a {
  position: relative;
  z-index: 2;
}
</style>
