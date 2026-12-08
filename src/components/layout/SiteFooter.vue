<script setup lang="ts">
import BaseLink from '../ui/BaseLink.vue'
import { navigation } from '../../data/navigation'

/**
 * Footer (DESIGN.md §7, wireframe 9): navegación, aviso de no afiliación y la marca
 * a todo el ancho, cortada en la base. La marca grande es decorativa (la marca enlazada está en la cabecera).
 */
</script>

<template>
  <footer class="footer s-dark grid">
    <nav class="footer__nav" aria-label="Pie de página">
      <ul role="list">
        <li v-for="link in navigation" :key="link.to"><BaseLink :to="link.to">{{ link.label }}</BaseLink></li>
      </ul>
    </nav>
    <div class="footer__legal">
      <p>THE GUNNERS es un homenaje no oficial, sin afiliación con Arsenal FC.</p>
    </div>
    <p class="display footer__brand full" aria-hidden="true">The Gunners</p>
  </footer>
</template>

<style scoped>
.footer {
  container-type: inline-size;
  row-gap: var(--sp-8);
  padding-top: var(--sp-9);
  overflow: hidden;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
}

.footer__nav ul {
  display: grid;
  gap: var(--sp-2);
  padding: 0;
  list-style: none;
  font-size: var(--fs-body);
  font-weight: 600;
}

.footer__legal {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: var(--sp-3);
  color: var(--muted);
}

.footer__legal a {
  color: var(--fg);
  font-weight: 600;
}

/* Marca a todo el ancho del contenido (≈4,9em a wdth 62), cortada en la base: se recorta el 30% inferior. */
.footer__brand {
  max-width: none;
  height: 0.7em;
  padding-inline: var(--margin);
  overflow: hidden;
  font-size: calc((100cqi - 2 * var(--margin)) / 5);
  white-space: nowrap;
}

@media (min-width: 768px) {
  .footer__nav {
    grid-column: col 1 / col 4;
  }

  .footer__legal {
    grid-column: col 5 / content-end;
  }
}

@media (min-width: 1024px) {
  .footer__legal {
    grid-column: col 7 / content-end;
  }
}
</style>
