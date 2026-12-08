<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import SiteHeader from './components/layout/SiteHeader.vue'
import SiteFooter from './components/layout/SiteFooter.vue'
import MenuOverlay from './components/layout/MenuOverlay.vue'
import AppPreloader from './components/layout/AppPreloader.vue'
import AppCursor from './components/layout/AppCursor.vue'
import { bindCurtain } from './animations/curtain'

/** La cortina roja compartida (preloader y cambios de ruta) vive aquí; su lógica está en animations/curtain.ts. */
const curtain = ref<HTMLElement | null>(null)
onMounted(() => bindCurtain(curtain.value))
onBeforeUnmount(() => bindCurtain(null))
</script>

<template>
  <AppPreloader />
  <SiteHeader />
  <RouterView />
  <SiteFooter />
  <MenuOverlay />
  <div ref="curtain" class="page-curtain" aria-hidden="true" />
  <AppCursor />
</template>

<style scoped>
/* Por encima del header (10) y del preloader (90); el menú es un <dialog> y va en el top layer. */
.page-curtain {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: var(--c-red);
  transform: scaleY(0);
  pointer-events: none;
}
</style>
