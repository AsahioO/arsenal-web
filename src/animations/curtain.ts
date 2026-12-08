import { gsap } from './gsap'
import { DUR, EASE, MEDIA } from './tokens'

/**
 * La cortina roja compartida (MOTION.md §3A y §3D): preloader → hero y transiciones entre rutas.
 * Estado único de módulo. GSAP solo interpola el `scaleY` del elemento que registra App.vue.
 *
 * - `cover()` sube desde abajo y `reveal()` sale por arriba. Las dos parten del valor actual, así que
 *   una navegación a mitad de otra invierte la cortina sin saltos. Si ya hay una en curso, devuelven su promesa.
 * - Cada promesa se resuelve al completar, al interrumpirse o, como mucho, `SAFETY` ms después:
 *   ninguna navegación queda colgada aunque la animación falle (MOTION.md §1.5).
 * - `whenRevealed()` es la puerta que esperan las entradas de las vistas (hero). `hold()` la cierra
 *   (preloader) y `cover()` también; `reveal()` la abre al empezar a salir.
 */
const HALF = DUR.l / 2
const SAFETY = (HALF + 0.3) * 1000

let el: HTMLElement | null = null
let state: 'idle' | 'covering' | 'covered' | 'revealing' = 'idle'
let running: Promise<void> | null = null

let openGate: (() => void) | null = null
let gate: Promise<void> = Promise.resolve()

function closeGate() {
  if (openGate) return
  gate = new Promise((r) => (openGate = r))
}

export const reducedMotion = () => matchMedia(MEDIA.reduceMotion).matches

export function bindCurtain(node: HTMLElement | null) {
  el = node
}

function animate(to: 0 | 1, next: typeof state, done: typeof state): Promise<void> {
  // Con reduced-motion la cortina no llega a verse: el cambio es instantáneo (MOTION.md §4).
  if (!el || reducedMotion()) {
    if (el) {
      gsap.killTweensOf(el)
      gsap.set(el, { scaleY: 0 })
    }
    state = done
    return Promise.resolve()
  }
  const node = el
  state = next
  gsap.killTweensOf(node)
  running = new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer)
      if (state === next) state = done
      resolve()
    }
    const timer = setTimeout(finish, SAFETY)
    gsap.to(node, { scaleY: to, duration: HALF, ease: EASE.curtain, onComplete: finish, onInterrupt: finish })
  })
  return running
}

/** Cubre la pantalla. Desde reposo arranca por abajo; si estaba saliendo, vuelve desde donde esté. */
export function cover(): Promise<void> {
  if (state === 'covering' && running) return running
  if (state === 'covered') return Promise.resolve()
  closeGate()
  if (el && state === 'idle') gsap.set(el, { transformOrigin: '50% 100%' })
  return animate(1, 'covering', 'covered')
}

/** Cubre al instante: el menú rojo ya tapa la pantalla, así que se pasa de rojo a rojo sin destello. */
export function coverNow() {
  closeGate()
  if (el && !reducedMotion()) {
    gsap.killTweensOf(el)
    gsap.set(el, { scaleY: 1 })
  }
  state = 'covered'
}

/** Descubre la vista. Sale por arriba si estaba cubierta del todo; si no, recoge desde su origen actual. */
export function reveal(): Promise<void> {
  openGate?.()
  openGate = null
  if (state === 'revealing' && running) return running
  if (state === 'idle') return Promise.resolve()
  if (el && Number(gsap.getProperty(el, 'scaleY')) >= 1) gsap.set(el, { transformOrigin: '50% 0%' })
  return animate(0, 'revealing', 'idle')
}

/** El preloader cierra la puerta en la carga inicial: el hero espera a que la cortina salga. */
export function hold() {
  closeGate()
}

export const whenRevealed = () => gate
