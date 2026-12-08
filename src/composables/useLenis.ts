import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from '../animations/gsap'

/**
 * Instancia única de Lenis, movida por gsap.ticker (un solo bucle de animación, MOTION.md §5).
 * Con reduced-motion no existe y el scroll es nativo; si la preferencia cambia en caliente,
 * gsap.matchMedia la crea o la destruye.
 */
let lenis: Lenis | null = null
let mm: gsap.MatchMedia | undefined

export function initLenis() {
  if (mm) return
  mm = gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const instance = new Lenis()
    const raf = (time: number) => instance.raf(time * 1000)

    instance.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    lenis = instance

    return () => {
      gsap.ticker.remove(raf)
      gsap.ticker.lagSmoothing(500, 33)
      instance.destroy()
      lenis = null
    }
  })
}

export function useLenis() {
  return {
    /** null con reduced-motion. */
    get lenis() {
      return lenis
    },
    /** Para el menú abierto (MOTION.md §3D). */
    stop: () => lenis?.stop(),
    start: () => lenis?.start(),
    /**
     * Vuelta arriba sin animación, al cambiar de ruta. Primero el scroll nativo: Lenis.scrollTo no hace nada
     * si su targetScroll ya vale 0, y eso ocurre cuando un scroll nativo reciente aún no le ha llegado por evento.
     * Después se sincroniza Lenis por si estaba en mitad de una animación.
     */
    resetScroll: () => {
      window.scrollTo(0, 0)
      lenis?.scrollTo(0, { immediate: true, force: true })
    },
  }
}
