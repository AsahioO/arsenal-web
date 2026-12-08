<script setup lang="ts">
import SectionWrapper from '../components/ui/SectionWrapper.vue'
import DisplayTitle from '../components/ui/DisplayTitle.vue'
import TextBody from '../components/ui/TextBody.vue'
import BaseButton from '../components/ui/BaseButton.vue'

/** 404 (Fase 7: sustituye al placeholder de la Fase 2, que ya no tiene otro uso). */
</script>

<template>
  <main>
    <SectionWrapper surface="dark" class="page-head not-found">
      <DisplayTitle as="h1" size="display" accents>Página no encontrada</DisplayTitle>
      <TextBody size="lead" class="page-head__lead">Esta dirección no lleva a ninguna parte del sitio.</TextBody>
      <div><BaseButton to="/">Volver al inicio</BaseButton></div>
    </SectionWrapper>
  </main>
</template>

<style scoped>
.not-found {
  min-height: 80svh;
}
</style>
