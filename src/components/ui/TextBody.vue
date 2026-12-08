<script setup lang="ts">
/** Texto corrido (DESIGN.md §4): Atkinson, medida máxima 66ch. `muted` usa el secundario de la superficie. */
withDefaults(
  defineProps<{
    as?: 'p' | 'div' | 'span'
    size?: 'lead' | 'body' | 'small'
    muted?: boolean
  }>(),
  { as: 'p', size: 'body' },
)
</script>

<template>
  <component :is="as" class="text" :class="[`text--${size}`, { 'text--muted': muted }]"><slot /></component>
</template>

<style scoped>
.text {
  max-width: var(--measure);
  text-wrap: pretty;
}

.text--lead {
  font-size: var(--fs-lead);
  line-height: 1.4;
}

.text--body {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
}

.text--small {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
}

.text--muted {
  color: var(--muted);
}
</style>
