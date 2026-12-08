<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useGsap } from '../../composables/useGsap'
import { gsap } from '../../animations/gsap'
import { DUR, EASE } from '../../animations/tokens'
import { revealItems } from '../../animations/reveal'
import DisplayNumber from '../ui/DisplayNumber.vue'
import type { Player } from '../../data/types'

/**
 * Lista tipográfica de la plantilla con retrato flotante (DESIGN.md §7, wireframe 5; MOTION.md §3D). Solo se usa con
 * puntero fino y desde 1024px: HomeSquad muestra la rejilla de PlayerCard en el resto (táctil, tablet y móvil).
 * - Cada fila es un único enlace: dorsal, nombre y posición. El resto de filas baja a .35 y el dorsal pasa a rojo (CSS).
 * - El retrato vive en la columna derecha, que la lista deja libre: sigue al puntero en vertical y se desplaza en horizontal
 *   como mucho un gutter (quickTo, 0,4 s), así que nunca tapa el nombre que se lee. Al cambiar de jugador, el nuevo sube de capa y entra con
 *   clip-path desde abajo sobre el anterior, que sigue visible debajo: nunca hay un frame vacío.
 * - Con teclado y con reduced-motion el retrato se ancla junto a la fila activa, en la columna derecha;
 *   con reduced-motion, además, cambia por opacidad (DUR.xs) y no se mueve.
 * Los retratos son decorativos (aria-hidden): la información está en los enlaces.
 */
defineProps<{ players: Player[] }>()

const root = ref<HTMLElement | null>(null)
const HIDDEN = 'inset(100% 0% 0% 0%)'
const SHOWN = 'inset(0% 0% 0% 0%)'

useGsap(root, ({ reduceMotion }) => {
  const el = root.value
  if (!el) return
  const rows = [...el.querySelectorAll<HTMLElement>('.index__row')]
  const float = el.querySelector<HTMLElement>('.index__float')!
  const portraits = [...float.children] as HTMLElement[]
  if (!reduceMotion) revealItems([...el.querySelectorAll('.index__list > li')], el)

  gsap.set(portraits, reduceMotion ? { clipPath: 'none', autoAlpha: 0 } : { clipPath: HIDDEN })
  const xTo = gsap.quickTo(float, 'x', { duration: DUR.s - 0.05, ease: EASE.ui })
  const yTo = gsap.quickTo(float, 'y', { duration: DUR.s - 0.05, ease: EASE.ui })
  const clampX = (x: number) => gsap.utils.clamp(0, el.clientWidth - float.offsetWidth, x)
  const clampY = (y: number) => gsap.utils.clamp(0, el.clientHeight - float.offsetHeight, y)
  /** Desplazamiento horizontal máximo: el gutter que separa la lista de la columna del retrato. */
  const drift = parseFloat(getComputedStyle(el).getPropertyValue('--gutter')) || 24

  let current = -1
  let layer = 1
  let visible = false

  /** `instant`: coloca sin animar (quickTo con inicio = destino), para que el retrato no cruce la lista al aparecer. */
  const move = (x: number, y: number, instant: boolean) => {
    const cx = clampX(x)
    const cy = clampY(y)
    if (instant) {
      xTo(cx, cx)
      yTo(cy, cy)
    } else {
      xTo(cx)
      yTo(cy)
    }
  }
  const show = (x: number, y: number) => {
    move(x, y, !visible)
    if (visible) return
    visible = true
    gsap.to(float, { autoAlpha: 1, duration: DUR.xs, ease: EASE.ui, overwrite: 'auto' })
  }
  const hide = () => {
    visible = false
    current = -1
    gsap.to(float, { autoAlpha: 0, duration: DUR.xs, ease: EASE.ui, overwrite: 'auto' }) // 'auto': no mata los quickTo de x/y
  }
  const activate = (i: number) => {
    if (i === current) return
    current = i
    const p = portraits[i]!
    gsap.set(p, { zIndex: ++layer })
    if (reduceMotion) gsap.fromTo(p, { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.xs, ease: EASE.ui, overwrite: true })
    else gsap.fromTo(p, { clipPath: HIDDEN }, { clipPath: SHOWN, duration: DUR.s, ease: EASE.reveal, overwrite: true })
  }
  /** Ancla junto a la fila, en la columna derecha (teclado y reduced-motion). */
  const anchor = (row: HTMLElement) => show(el.clientWidth, row.offsetTop + row.offsetHeight / 2 - float.offsetHeight / 2)
  const rowOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('.index__row') : null)

  const onOver = (e: PointerEvent) => {
    const row = rowOf(e.target)
    if (!row) return
    activate(rows.indexOf(row))
    if (reduceMotion) anchor(row)
  }
  const onMove = (e: PointerEvent) => {
    if (reduceMotion || current < 0) return
    const r = el.getBoundingClientRect()
    const nx = gsap.utils.clamp(0, 1, (e.clientX - r.left) / r.width)
    show(el.clientWidth - float.offsetWidth - (1 - nx) * drift, e.clientY - r.top - float.offsetHeight / 2)
  }
  const onFocus = (e: FocusEvent) => {
    const row = rowOf(e.target)
    if (!row) return
    activate(rows.indexOf(row))
    anchor(row)
  }
  const onBlur = (e: FocusEvent) => {
    if (!el.contains(e.relatedTarget as Node | null)) hide()
  }

  el.addEventListener('pointerover', onOver)
  el.addEventListener('pointermove', onMove, { passive: true })
  el.addEventListener('pointerleave', hide)
  el.addEventListener('focusin', onFocus)
  el.addEventListener('focusout', onBlur)
  return () => {
    el.removeEventListener('pointerover', onOver)
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerleave', hide)
    el.removeEventListener('focusin', onFocus)
    el.removeEventListener('focusout', onBlur)
    gsap.killTweensOf([float, ...portraits])
    gsap.set([float, ...portraits], { clearProps: 'all' })
  }
})
</script>

<template>
  <div ref="root" class="index">
    <ul role="list" class="index__list">
      <li v-for="p in players" :key="p.slug">
        <RouterLink :to="`/plantilla/${p.slug}`" class="index__row">
          <span class="index__num display nums">{{ p.shirtNumber ?? '' }}</span>
          <span class="index__name display">{{ p.name }}</span>
          <span class="index__pos">{{ p.position }}</span>
        </RouterLink>
      </li>
    </ul>

    <div class="index__float" aria-hidden="true">
      <div v-for="p in players" :key="p.slug" class="index__portrait" :data-slug="p.slug">
        <picture v-if="p.photo">
          <source type="image/avif" :srcset="p.photo.avifSrcset" sizes="40vw" />
          <img
            :src="p.photo.src"
            :srcset="p.photo.srcset"
            sizes="40vw"
            alt=""
            :width="p.photo.width"
            :height="p.photo.height"
            :style="p.photo.focus ? { objectPosition: p.photo.focus } : undefined"
            loading="lazy"
            decoding="async"
          />
        </picture>
        <DisplayNumber v-else-if="p.shirtNumber !== undefined" :value="p.shirtNumber" tone="red" size="inherit" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.index {
  position: relative;
  --portrait-w: clamp(14rem, 20vw, 20rem);
}

.index__list {
  display: grid;
  width: calc(100% - var(--portrait-w) - var(--gutter)); /* la columna derecha queda para el retrato anclado */
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--line);
}

.index__row {
  display: grid;
  /* Columna del dorsal a la medida de dos cifras display (tabulares): 3ch se mediría con la fuente del texto. */
  grid-template-columns: calc(var(--fs-h2) * 0.9) minmax(0, 1fr) auto;
  align-items: baseline;
  gap: var(--sp-5);
  padding: var(--sp-4) 0 var(--sp-3);
  border-bottom: 1px solid var(--line);
  color: inherit;
  text-decoration: none;
  transition: opacity var(--dur-s) var(--ease-ui);
}

.index__num {
  font-size: var(--fs-h2); /* display a tamaño grande: el rojo sobre negro solo vale en texto grande (DESIGN.md §3) */
  transition: color var(--dur-s) var(--ease-ui);
}

.index__name {
  font-size: var(--fs-h2);
  overflow-wrap: anywhere;
}

.index__pos {
  color: var(--muted);
  font-size: var(--fs-small);
  font-weight: 600;
}

/* Respuesta (DESIGN.md §9): el resto de nombres baja a .35 y el dorsal activo pasa a rojo. */
.index__list:has(.index__row:hover) .index__row:not(:hover),
.index__list:has(.index__row:focus-visible) .index__row:not(:focus-visible) {
  opacity: 0.35;
}

.index__row:hover .index__num,
.index__row:focus-visible .index__num {
  color: var(--c-red);
}

.index__float {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  width: var(--portrait-w);
  aspect-ratio: 4 / 5;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
}

.index__portrait {
  position: absolute;
  inset: 0;
  display: grid;
  align-items: end;
  overflow: hidden;
  padding: var(--sp-4);
  background: var(--c-black);
  border: 1px solid var(--line);
  container-type: inline-size;
}

.index__portrait :deep(.number) {
  font-size: 70cqi;
}

.index__portrait img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
