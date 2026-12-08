<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap } from '../../animations/gsap'
import { DUR, EASE } from '../../animations/tokens'
import { cover, hold, reducedMotion, reveal } from '../../animations/curtain'

/**
 * Preloader (MOTION.md §3A), solo en la primera visita de la sesión.
 * La marca sube tras su máscara; el contador 000→100 y la línea roja siguen el progreso real:
 * fuentes (`document.fonts.ready`) e imagen LCP de la vista decodificada. Mínimo 1,2 s y tope 3 s.
 * Al terminar, la cortina cubre, el preloader se retira y la cortina sale descubriendo la vista,
 * que espera en `whenRevealed()` (hold() cierra esa puerta mientras tanto).
 * Nunca bloquea (MOTION.md §1.5): un clic, una tecla o la rueda lo terminan al instante.
 * Con reduced-motion no hay contador animado: se funde en 0,2 s cuando los recursos están listos.
 */
const KEY = 'gunners:intro'
const MIN_MS = 1200
const MAX_MS = 3000

const show = ref(!sessionStorage.getItem(KEY))
const root = ref<HTMLElement | null>(null)
const count = ref('000')
let ctx: gsap.Context | undefined
let done = false

if (show.value) hold()

const skipEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const

async function finish() {
  if (done) return
  done = true
  skipEvents.forEach((e) => window.removeEventListener(e, finish))
  sessionStorage.setItem(KEY, '1')
  if (reducedMotion()) {
    await new Promise<void>((r) => gsap.to(root.value, { opacity: 0, duration: DUR.xs, onComplete: r }))
  } else {
    await cover()
  }
  ctx?.revert() // el contador deja de actualizarse antes de que el v-if retire sus nodos
  show.value = false
  reveal()
}

onMounted(() => {
  if (!show.value || !root.value) return
  skipEvents.forEach((e) => window.addEventListener(e, finish, { passive: true }))

  const img = document.querySelector<HTMLImageElement>('img[fetchpriority="high"]')
  const tasks = [document.fonts.ready, img?.decode().catch(() => {}) ?? Promise.resolve()]
  const progress = { v: 0 }
  let loaded = 0
  const started = performance.now()

  ctx = gsap.context(() => {
    if (reducedMotion()) return
    gsap.from('.preloader__brand', { yPercent: 100, duration: DUR.l, ease: EASE.reveal })
  }, root.value)
  const bar = root.value.querySelector('.preloader__bar')
  tasks.forEach((t) =>
    t.then(() => {
      loaded += 1
      if (done || !ctx || reducedMotion()) return
      // Dentro del contexto: finish() lo revierte antes de retirar el preloader.
      ctx.add(() =>
        gsap.to(progress, {
          v: loaded / tasks.length,
          duration: DUR.m,
          ease: EASE.ui,
          onUpdate: () => {
            count.value = String(Math.round(progress.v * 100)).padStart(3, '0')
            gsap.set(bar, { scaleX: progress.v })
          },
        }),
      )
    }),
  )

  // Listo cuando cargan los recursos y pasa el mínimo (para que el contador llegue a 100); nunca más del tope.
  const ready = Promise.all(tasks).then(() => new Promise((r) => setTimeout(r, Math.max(0, MIN_MS - (performance.now() - started)))))
  Promise.race([ready, new Promise((r) => setTimeout(r, MAX_MS))]).then(finish)
})

onBeforeUnmount(() => {
  skipEvents.forEach((e) => window.removeEventListener(e, finish))
  ctx?.revert()
})
</script>

<template>
  <div v-if="show" ref="root" class="preloader s-dark" aria-hidden="true">
    <p class="preloader__mask"><span class="display preloader__brand">The Gunners</span></p>
    <div class="preloader__foot">
      <span class="display nums preloader__count">{{ count }}</span>
      <span class="preloader__bar" />
    </div>
  </div>
</template>

<style scoped>
.preloader {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  align-content: space-between;
  padding: var(--sp-7) var(--margin);
}

.preloader__mask {
  overflow: clip;
  max-width: none;
}

.preloader__brand {
  display: block;
  font-size: min(var(--fs-mega), 18vw);
}

.preloader__foot {
  display: grid;
  gap: var(--sp-3);
}

.preloader__count {
  font-size: var(--fs-h2);
  color: var(--c-red);
}

/* Sin contador animado con reduced-motion: no se enseña un 000 parado. */
@media (prefers-reduced-motion: reduce) {
  .preloader__foot {
    visibility: hidden;
  }
}

.preloader__bar {
  height: 2px;
  background: var(--c-red);
  transform: scaleX(0);
  transform-origin: left;
}
</style>
