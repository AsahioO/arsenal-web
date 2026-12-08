<script setup lang="ts">
import { ref } from 'vue'
import { useGsap } from '../../composables/useGsap'
import { revealLinesOnScroll } from '../../animations/reveal'

/**
 * Titular display (DESIGN.md §4): Archivo 900, wdth 62, mayúsculas.
 * `accents` sube el interlineado a .98 cuando hay varias líneas con tildes (ÁÚÓ chocan a .86).
 * `tone="red"` solo en estos tamaños: el rojo sobre negro da 3,49:1, válido únicamente para texto grande.
 * `reveal` (por defecto): entra por líneas tras una máscara al llegar al 85% del viewport, una sola vez
 * (MOTION.md §3C). El hero pasa `false` porque lo orquesta él. Sin movimiento con reduced-motion,
 * ni en titulares con elementos dentro (p. ej. un enlace): ver `canSplit`.
 */
const props = withDefaults(
  defineProps<{
    as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
    size?: 'mega' | 'display' | 'h2'
    accents?: boolean
    tone?: 'default' | 'red'
    reveal?: boolean
  }>(),
  { as: 'h2', size: 'display', tone: 'default', reveal: true },
)

const root = ref<HTMLElement | null>(null)

useGsap(root, ({ reduceMotion, mobile }, ctx) => {
  const el = root.value
  if (!props.reveal || reduceMotion || !el) return
  revealLinesOnScroll(ctx, el, mobile ? 0.8 : 1)
})
</script>

<template>
  <component
    :is="as"
    ref="root"
    class="display title"
    :class="[`title--${size}`, { 'display--accents': accents, 'title--red': tone === 'red' }]"
  >
    <slot />
  </component>
</template>

<style scoped>
.title {
  overflow-wrap: anywhere;
}

.title--mega {
  font-size: min(var(--fs-mega), 20vw);
}

.title--display {
  font-size: var(--fs-display);
}

.title--h2 {
  font-size: var(--fs-h2);
}

.title--red {
  color: var(--c-red);
}
</style>
