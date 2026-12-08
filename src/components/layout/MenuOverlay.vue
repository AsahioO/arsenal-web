<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import SiteHeader from './SiteHeader.vue'
import { useMenu } from '../../composables/useMenu'
import { useGsap } from '../../composables/useGsap'
import { gsap } from '../../animations/gsap'
import { DUR, EASE, STAGGER } from '../../animations/tokens'
import { navigation } from '../../data/navigation'
import { useFpl } from '../../composables/useFpl'
import { nextMatch as findNext } from '../../services/premierLeague/fixtureService'
import { formatKickoff } from '../../utils/date'

/**
 * Menú a pantalla completa como cortina roja (DESIGN.md §2, MOTION.md §3D).
 * <dialog> + showModal() da gratis: foco atrapado, resto de la página inerte, Escape (evento cancel)
 * y devolución del foco al botón. Vue decide abierto/cerrado (useMenu); GSAP solo interpola una
 * timeline: play() al abrir, reverse() acelerada a 0.5s al cerrar. Si se pulsa a mitad, invierte
 * desde donde esté: nunca bloquea.
 */
const links = navigation

const dialog = ref<HTMLDialogElement | null>(null)
const { isOpen, close } = useMenu()
const { matches } = useFpl()
// Se recalcula al abrir (depende de isOpen): con la página abierta mucho tiempo, no enseña un partido ya empezado.
const nextMatch = computed(() => {
  void isOpen.value
  return findNext(matches.value)
})
const route = useRoute()
let tl: gsap.core.Timeline | undefined
let opener: HTMLElement | null = null

function finishClose() {
  dialog.value?.close()
  opener?.focus()
  opener = null
}

useGsap(dialog, ({ reduceMotion, mobile }) => {
  const k = mobile ? 0.8 : 1
  tl = gsap.timeline({ paused: true, onReverseComplete: finishClose })
  if (reduceMotion) {
    tl.fromTo('.menu__curtain, .menu__body', { opacity: 0 }, { opacity: 1, duration: DUR.xs })
  } else {
    tl.fromTo('.menu__curtain', { scaleY: 0 }, { scaleY: 1, transformOrigin: 'top', duration: DUR.m * k, ease: EASE.curtain })
      .fromTo('.menu__body', { opacity: 0 }, { opacity: 1, duration: DUR.xs }, '-=0.3')
      .fromTo(
        '.menu__line',
        { yPercent: 110 },
        { yPercent: 0, duration: DUR.m * k, ease: EASE.reveal, stagger: STAGGER.lines },
        '<',
      )
  }
  // Solo opacity (no autoAlpha): con visibility: hidden, showModal() no podría enfocar el botón Cerrar.
  // Si cambia la media query con el menú abierto, la timeline nueva arranca en su estado final.
  if (isOpen.value) tl.progress(1)
  return () => {
    tl = undefined
  }
})

watch(isOpen, (open) => {
  const el = dialog.value
  if (!el) return
  if (open) {
    opener = document.activeElement as HTMLElement | null
    if (!el.open) el.showModal()
    tl?.timeScale(1).play()
  } else if (el.open) {
    if (!tl || tl.progress() === 0) return finishClose()
    tl.timeScale(Math.max(1, tl.duration() / 0.5)).reverse()
  }
})

// Cierre también al navegar por otros medios (atrás/adelante).
watch(() => route.fullPath, close)
</script>

<template>
  <dialog id="site-menu" ref="dialog" class="menu s-red" aria-label="Menú" @cancel.prevent="close" @close="close">
    <div class="menu__curtain" aria-hidden="true" />
    <div class="menu__body">
      <SiteHeader in-menu />
      <nav class="menu__nav" aria-label="Principal">
        <ul role="list">
          <li v-for="link in links" :key="link.to" class="menu__item">
            <RouterLink :to="link.to" class="display menu__link" @click="close">
              <span class="menu__line">{{ link.label }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>
      <p v-if="nextMatch" class="menu__next">
        <span>Próximo partido</span>
        <RouterLink to="/#partido" @click="close">{{ nextMatch.homeTeam.name }} – {{ nextMatch.awayTeam.name }}</RouterLink>
        <time v-if="nextMatch.kickoffTime" :datetime="nextMatch.kickoffTime" class="nums">{{ formatKickoff(nextMatch.kickoffTime) }}</time>
      </p>
    </div>
  </dialog>
</template>

<style scoped>
.menu {
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: transparent;
}

.menu::backdrop {
  background: transparent;
}

.menu__curtain {
  position: fixed;
  inset: 0;
  background: var(--c-red);
}

.menu__body {
  position: relative;
  min-height: 100%;
  display: grid;
  align-content: end;
  padding: calc(var(--sp-9) + var(--sp-4)) var(--margin) var(--sp-7);
}

.menu__next {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1) var(--sp-4);
  margin-top: var(--sp-6);
  padding-top: var(--sp-3);
  border-top: 1px solid var(--line);
  font-size: var(--fs-small);
  font-weight: 600;
  line-height: var(--lh-small);
}

.menu__nav ul {
  padding: 0;
  list-style: none;
}

.menu__link {
  display: block;
  width: fit-content;
  overflow: hidden;
  padding-top: 0.06em;
  font-size: min(var(--fs-display), 15svh); /* 5 destinos + próximo partido caben en 900px de alto */
  text-decoration: none;
}

.menu__line {
  position: relative;
  display: inline-block;
}

/* Activo y hover/foco: filete bajo la palabra con scaleX, sin cambiar de color (marfil sobre rojo = 4,64:1). */
.menu__line::after {
  content: '';
  position: absolute;
  inset: auto 0 0.02em;
  height: 0.05em;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--dur-s) var(--ease-ui);
}

.menu__link[aria-current='page'] .menu__line::after,
.menu__link:focus-visible .menu__line::after {
  transform: scaleX(1);
}

@media (hover: hover) {
  .menu__link:hover .menu__line::after {
    transform: scaleX(1);
  }
}
</style>
