<script setup lang="ts">
import { computed } from 'vue'

/**
 * Etiqueta que abre una sección: sentence case, peso 600, filete superior (programa de partido).
 * `index` solo para secuencias reales (cronología de Legado, DESIGN.md §2); nunca como decoración.
 */
const props = defineProps<{ index?: number }>()
const num = computed(() => (props.index === undefined ? '' : String(props.index).padStart(2, '0')))
</script>

<template>
  <p class="section-label">
    <span v-if="index !== undefined" class="nums section-label__index">{{ num }}</span>
    <span><slot /></span>
  </p>
</template>

<style scoped>
.section-label {
  display: flex;
  gap: var(--sp-5);
  padding-top: var(--sp-3);
  border-top: 1px solid var(--line);
  font-size: var(--fs-small);
  font-weight: 600;
  line-height: var(--lh-small);
}

.section-label__index {
  color: var(--muted);
}
</style>
