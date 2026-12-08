<script setup lang="ts">
import { ref, watch } from 'vue'
import { useGsap } from '../../composables/useGsap'
import { gsap } from '../../animations/gsap'
import { DUR, EASE } from '../../animations/tokens'
import { useMenu } from '../../composables/useMenu'

/**
 * Cursor propio (DESIGN.md §9, MOTION.md §3D). Solo con puntero fino y hover, y sin reduced-motion: en otro caso
 * no existe y manda el cursor nativo. Es decorativo (aria-hidden, sin eventos de puntero): el foco y la selección
 * no pasan por él.
 * Estados por delegación (el elemento bajo el puntero, con `closest`):
 * - reposo: punto de 8px;
 * - enlace o botón: anillo de 44px;
 * - `[data-cursor="Ver"]` (piezas enlazadas): disco de 72px con la etiqueta;
 * - texto corrido y formularios: el punto se funde y vuelve el cursor nativo (selección de texto intacta).
 * Color por superficie (negro sobre `.s-light`, marfil en el resto), sin mix-blend-mode: saca colores fuera de la paleta.
 * Magnetismo solo en `[data-magnetic]`: el elemento se desplaza hasta ±8px hacia el puntero con la propiedad
 * `translate`, que no pisa el `transform: scale` del `:active` de los botones.
 * La clase `html.has-cursor` oculta el cursor nativo y muestra el propio. Se quita con el menú abierto (el <dialog> va en
 * el top layer, por encima de cualquier z-index) y con táctil. No se usa `:has(dialog[open])` en CSS: en un selector
 * universal, cada mutación del DOM invalidaba el estilo de todo el documento (long tasks medidas en la carga).
 */
const root = ref<HTMLElement | null>(null)
const label = ref<HTMLElement | null>(null)

const TEXT = 'p, blockquote, figcaption, dd, input, textarea, select, [contenteditable]'
const LINK = 'a, button, [role="button"], summary, label'
const MAGNET_MAX = 8
const MAGNET_PULL = 0.3
const { isOpen: menuOpen } = useMenu()

useGsap(root, ({ finePointer, reduceMotion }) => {
  const el = root.value
  if (!el || !finePointer || reduceMotion) return
  const html = document.documentElement
  const xTo = gsap.quickTo(el, 'x', { duration: 0.15, ease: EASE.ui })
  const yTo = gsap.quickTo(el, 'y', { duration: 0.15, ease: EASE.ui })
  const clamp = gsap.utils.clamp(-MAGNET_MAX, MAGNET_MAX)

  // Magnetismo: un único elemento activo. El rect se lee al entrar.
  // ponytail: si el header se oculta con el puntero encima, el rect queda viejo hasta salir y volver a entrar.
  type Magnet = { el: HTMLElement; rect: DOMRect; pos: { x: number; y: number }; to: (x: number, y: number) => void }
  let magnet: Magnet | null = null
  const grab = (target: HTMLElement): Magnet => {
    const pos = { x: 0, y: 0 }
    const apply = () => (target.style.translate = `${pos.x}px ${pos.y}px`)
    const mx = gsap.quickTo(pos, 'x', { duration: DUR.s, ease: EASE.ui, onUpdate: apply })
    const my = gsap.quickTo(pos, 'y', { duration: DUR.s, ease: EASE.ui, onUpdate: apply })
    return { el: target, rect: target.getBoundingClientRect(), pos, to: (x, y) => (mx(x), my(y)) }
  }
  const release = () => {
    if (!magnet) return
    const { el: target, pos } = magnet
    gsap.killTweensOf(pos)
    gsap.to(pos, { x: 0, y: 0, duration: DUR.s, ease: EASE.ui, onUpdate: () => (target.style.translate = `${pos.x}px ${pos.y}px`), onComplete: () => (target.style.translate = '') })
    magnet = null
  }

  let shown = false
  /** Hasta el primer movimiento del ratón no se oculta el nativo: con el ratón quieto tras cargar, siempre hay un cursor visible. */
  let mouse = false
  const sync = () => html.classList.toggle('has-cursor', mouse && !menuOpen.value)
  const stopMenu = watch(menuOpen, sync)
  const hide = () => {
    shown = false
    el.classList.remove('is-visible')
    release()
  }
  const onMove = (e: PointerEvent) => {
    // Táctil o lápiz en un dispositivo híbrido: fuera el cursor propio hasta el siguiente movimiento del ratón.
    if (e.pointerType !== 'mouse') {
      mouse = false
      sync()
      return hide()
    }
    if (!mouse) {
      mouse = true
      sync()
    }
    let x = e.clientX
    let y = e.clientY
    if (magnet) {
      const { rect } = magnet
      const dx = x - (rect.left + rect.width / 2)
      const dy = y - (rect.top + rect.height / 2)
      magnet.to(clamp(dx * MAGNET_PULL), clamp(dy * MAGNET_PULL))
      x -= dx * 0.5
      y -= dy * 0.5
    }
    if (!shown) {
      // El primer movimiento coloca el cursor sin animar: nunca cruza la pantalla desde la esquina.
      gsap.set(el, { x, y })
      el.classList.add('is-visible')
      shown = true
    }
    xTo(x)
    yTo(y)
  }
  const onOver = (e: PointerEvent) => {
    const t = e.target
    if (!(t instanceof Element)) return
    const text = t.closest<HTMLElement>('[data-cursor]')?.dataset.cursor
    el.dataset.state = text ? 'label' : t.closest(LINK) ? 'link' : t.closest(TEXT) ? 'text' : 'default'
    el.dataset.tone = t.closest('.s-light') ? 'dark' : 'light'
    if (label.value) label.value.textContent = text ?? ''
    const m = t.closest<HTMLElement>('[data-magnetic]')
    if (m !== magnet?.el) {
      release()
      if (m && e.pointerType === 'mouse') magnet = grab(m)
    }
  }

  sync()
  document.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerover', onOver, { passive: true })
  html.addEventListener('mouseleave', hide)
  return () => {
    document.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerover', onOver)
    html.removeEventListener('mouseleave', hide)
    stopMenu()
    html.classList.remove('has-cursor')
    if (magnet) {
      gsap.killTweensOf(magnet.pos)
      magnet.el.style.translate = ''
      magnet = null
    }
    el.classList.remove('is-visible')
  }
})
</script>

<template>
  <div ref="root" class="cursor" data-state="default" data-tone="light" aria-hidden="true">
    <span class="cursor__shape" />
    <span ref="label" class="cursor__label" />
  </div>
</template>

<style scoped>
/* Forma base de 72px; los estados son escalas (solo transform). */
.cursor {
  position: fixed;
  top: -36px;
  left: -36px;
  z-index: 110; /* sobre la cortina (100); el menú (<dialog>) va en el top layer y allí manda el cursor nativo */
  width: 72px;
  height: 72px;
  color: var(--c-ivory);
  pointer-events: none;
  opacity: 0;
  transition: opacity var(--dur-xs) var(--ease-ui);
}

.cursor[data-tone='dark'] {
  color: var(--c-black);
}

.cursor__shape {
  position: absolute;
  inset: 0;
  border: 1.5px solid currentColor;
  border-radius: 50%; /* la única forma circular del sitio (DESIGN.md §2) */
  background-color: currentColor;
  transform: scale(calc(8 / 72));
  transition:
    transform var(--dur-s) var(--ease-ui),
    background-color var(--dur-xs) var(--ease-ui);
}

.cursor[data-state='link'] .cursor__shape {
  transform: scale(calc(44 / 72));
  background-color: transparent;
}

.cursor[data-state='label'] .cursor__shape {
  transform: scale(1);
}

.cursor__label {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: var(--c-black);
  font-size: var(--fs-small);
  font-weight: 600;
  opacity: 0;
  transition: opacity var(--dur-xs) var(--ease-ui);
}

.cursor[data-tone='dark'] .cursor__label {
  color: var(--c-ivory);
}

.cursor[data-state='label'] .cursor__label {
  opacity: 1;
}

</style>

<style>
/* Global (no scoped): Vue compila `:global(x) .cursor` como `x` a secas. Sin `:has()`: ver el comentario del script. */
html.has-cursor .cursor.is-visible {
  opacity: 1;
}

html.has-cursor .cursor.is-visible[data-state='text'] {
  opacity: 0;
}

/* El cursor nativo se oculta solo mientras el propio está activo. Texto corrido y formularios conservan el nativo
   (cursor de texto, selección). */
html.has-cursor,
html.has-cursor * {
  cursor: none;
}

html.has-cursor :is(p, blockquote, figcaption, dd, input, textarea, select, [contenteditable]) {
  cursor: auto;
}

html.has-cursor :is(p, blockquote, figcaption, dd) :is(a, button) {
  cursor: none;
}
</style>
