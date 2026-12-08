<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import BaseLink from '../ui/BaseLink.vue'
import MenuButton from './MenuButton.vue'
import { useMenu } from '../../composables/useMenu'
import { useGsap } from '../../composables/useGsap'
import { ScrollTrigger } from '../../animations/gsap'

/**
 * Cabecera minimalista (DESIGN.md §7): marca tipográfica, enlace directo a Partidos (≥1024px) y botón Menú.
 * `inMenu` la reutiliza como fila superior del menú abierto, para que marca y botón no se muevan.
 *
 * Comportamiento al hacer scroll (Fase 5, MOTION.md §3D):
 * - Arriba del todo (≤ TOP px) es transparente sobre la vista, como en el diseño aprobado.
 * - Al bajar de ahí pasa a barra negra sólida, se oculta mientras se baja y reaparece en cuanto se sube.
 * - Siempre visible con el foco dentro (:focus-within) y con reduced-motion (solo pasa a sólida, sin moverse).
 * Un único ScrollTrigger (sincronizado con Lenis) actualiza dos refs; Vue pone las clases y CSS anima el transform.
 */
const props = defineProps<{ inMenu?: boolean }>()
const { isOpen, toggle, close } = useMenu()

const TOP = 64
const root = ref<HTMLElement | null>(null)
const solid = ref(false)
const hidden = ref(false)

useGsap(root, ({ reduceMotion }) => {
  if (props.inMenu) return
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const past = self.scroll() > TOP
      solid.value = past
      hidden.value = !reduceMotion && past && self.direction === 1
    },
  })
  return () => {
    solid.value = hidden.value = false
  }
})
</script>

<template>
  <component
    :is="props.inMenu ? 'div' : 'header'"
    ref="root"
    class="site-header"
    :class="{ 'site-header--page': !props.inMenu, 'is-solid': solid, 'is-hidden': hidden }"
  >
    <RouterLink to="/" class="display brand" @click="close">The Gunners</RouterLink>
    <div class="site-header__actions">
      <BaseLink v-if="!props.inMenu" to="/partidos" class="site-header__direct">Partidos</BaseLink>
      <MenuButton
        :expanded="props.inMenu ? true : isOpen"
        controls="site-menu"
        :autofocus="props.inMenu || undefined"
        @click="toggle"
      />
    </div>
  </component>
</template>

<style scoped>
.site-header {
  position: absolute;
  inset: 0 0 auto;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-4);
  padding: var(--sp-4) var(--margin);
  color: var(--fg);
}

/* Cabecera de página: fija. La del menú sigue absoluta dentro del <dialog>. */
.site-header--page {
  position: fixed;
  transition: transform var(--dur-s) var(--ease-ui);
}

/* Barra sólida: un fondo negro que aparece por opacidad (no se anima background-color). */
.site-header--page::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--c-black);
  opacity: 0;
  transition: opacity var(--dur-xs) var(--ease-ui);
}

.site-header--page.is-solid::before {
  opacity: 1;
}

.site-header--page.is-hidden:not(:focus-within) {
  transform: translateY(-100%);
}

.brand {
  font-size: var(--fs-h3);
  line-height: 1;
  text-decoration: none;
}

.site-header__actions {
  display: flex;
  align-items: center;
  gap: var(--sp-6);
  font-weight: 600;
}

.site-header__direct {
  display: none;
}

@media (min-width: 1024px) {
  .site-header__direct {
    display: inline-block;
  }
}
</style>
