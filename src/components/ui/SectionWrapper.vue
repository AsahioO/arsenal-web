<script setup lang="ts">
/**
 * Contenedor de sección: superficie (ritmo oscuro/claro, azul solo en Legado), retícula `.grid`
 * y padding vertical de sección. Los hijos se colocan con `grid-column: col N / col M`.
 */
withDefaults(
  defineProps<{
    as?: 'section' | 'div' | 'header' | 'footer' | 'main'
    surface?: 'dark' | 'light' | 'blue' | 'red'
    pad?: boolean
  }>(),
  { as: 'section', surface: 'dark', pad: true },
)
</script>

<template>
  <component :is="as" class="grid" :class="[`s-${surface}`, { 'section--pad': pad }]"><slot /></component>
</template>

<style scoped>
.section--pad {
  padding-block: var(--section-pad);
}
</style>
