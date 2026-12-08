<script setup lang="ts">
import { computed } from 'vue'

/**
 * Números deportivos (DESIGN.md §4): dorsales, marcadores y reloj en display con cifras tabulares.
 * `pad` rellena con ceros a la izquierda (4 → "04").
 */
const props = withDefaults(
  defineProps<{
    value: number | string
    pad?: number
    /** `inherit` toma el tamaño del contenedor (p. ej. el reloj). */
    size?: 'mega' | 'display' | 'h2' | 'h3' | 'inherit'
    tone?: 'default' | 'red'
  }>(),
  { size: 'display', tone: 'default' },
)

const text = computed(() => (props.pad ? String(props.value).padStart(props.pad, '0') : String(props.value)))
</script>

<template>
  <span class="display nums number" :class="[`number--${size}`, { 'number--red': tone === 'red' }]">{{ text }}</span>
</template>

<style scoped>
.number {
  display: inline-block;
}

.number--mega {
  font-size: min(var(--fs-mega), 24vw);
}

.number--display {
  font-size: var(--fs-display);
}

.number--h2 {
  font-size: var(--fs-h2);
}

.number--h3 {
  font-size: var(--fs-h3);
  line-height: 1;
}

.number--red {
  color: var(--c-red);
}
</style>
