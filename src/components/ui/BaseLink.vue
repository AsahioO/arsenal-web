<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

/**
 * Enlace de texto (DESIGN.md §9): subrayado de 1px que entra por la izquierda y sale por la derecha.
 * `to` → RouterLink (añade aria-current="page" en la ruta activa); `href` → <a>, con rel="noopener" si es externo.
 */
const props = defineProps<{ to?: RouteLocationRaw; href?: string }>()

const rel = computed(() => (props.href && /^https?:\/\//.test(props.href) ? 'noopener' : undefined))
</script>

<template>
  <!-- v-if en vez de <component :is>: la versión con :is rompe la inferencia de tipos de vue-tsc en el padre. -->
  <RouterLink v-if="to" :to="to" class="link"><slot /></RouterLink>
  <a v-else :href="href" :rel="rel" class="link"><slot /></a>
</template>

<style scoped>
.link {
  position: relative;
  display: inline-block;
  text-decoration: none;
}

.link::after {
  content: '';
  position: absolute;
  inset: auto 0 -2px;
  height: 1px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: right;
  transition: transform var(--dur-s) var(--ease-ui);
}

/* Activo: subrayado fijo. Táctil: siempre subrayado, no depende del hover. */
.link[aria-current='page']::after {
  transform: scaleX(1);
}

@media (hover: none) {
  .link::after {
    transform: scaleX(1);
  }
}

@media (hover: hover) {
  .link:hover::after,
  .link:focus-visible::after {
    transform: scaleX(1);
    transform-origin: left;
  }
}
</style>
