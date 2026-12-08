<script setup lang="ts">
/**
 * Contexto breve dentro de una pieza (competición, categoría, «Dato de muestra»).
 * Sentence case y peso 600: DESIGN.md §2 prohíbe las etiquetas en mayúsculas espaciadas.
 * `accent` usa rojo: solo sobre marfil (4,64:1); sobre oscuro se queda en `muted`.
 */
withDefaults(defineProps<{ as?: 'p' | 'span'; tone?: 'muted' | 'accent' }>(), { as: 'p', tone: 'muted' })
</script>

<template>
  <component :is="as" class="eyebrow" :class="`eyebrow--${tone}`"><slot /></component>
</template>

<style scoped>
.eyebrow {
  font-size: var(--fs-small);
  font-weight: 600;
  line-height: var(--lh-small);
}

.eyebrow--muted {
  color: var(--muted);
}

.eyebrow--accent {
  color: var(--c-red);
}
</style>
