import { gsap, ScrollTrigger, SplitText } from './gsap'
import { DUR, EASE, STAGGER, listStagger } from './tokens'

/**
 * Presets de revelado (MOTION.md §1.4 y §3C). Se llaman dentro de un `useGsap`, así que su limpieza
 * va con la del componente. Los estados iniciales los pone JS: sin JS o con reduced-motion
 * (el componente no llama al preset) el contenido está visible.
 */

/**
 * Titular por líneas detrás de una máscara. Divide con SplitText (incluido en `gsap`) y revierte al
 * terminar, para que las líneas vuelvan a fluir al cambiar el ancho
 * y el texto accesible sea el original.
 * El revert reescribe el innerHTML: solo vale para titulares de texto estático (`canSplit`). Un enlace dentro
 * perdería sus listeners de Vue (RouterLink), así que esos titulares no se dividen.
 */
export const canSplit = (el: Element) => !el.querySelector(':not(br)')

export function revealLines(el: Element, vars: gsap.TweenVars = {}): gsap.core.Tween {
  const split = SplitText.create(el, { type: 'lines', mask: 'lines' })
  return gsap.from(split.lines, {
    yPercent: 100,
    duration: DUR.l,
    ease: EASE.reveal,
    stagger: STAGGER.lines,
    ...vars,
    onComplete: () => split.revert(),
  })
}

/**
 * Las líneas dependen de la fuente final: si aún no ha cargado, el titular baja a opacidad 0 (sin hueco y sin salir del árbol de accesibilidad)
 * y `fn` corre dentro del contexto cuando llega. Si el contexto ya se revirtió (desmontaje, cambio de
 * matchMedia), no se hace nada.
 */
export function afterFonts(ctx: gsap.Context, el: Element, fn: () => void) {
  if (document.fonts.status === 'loaded') return fn()
  gsap.set(el, { opacity: 0 })
  document.fonts.ready.then(() => {
    if (ctx.isReverted) return
    ctx.add(() => {
      gsap.set(el, { opacity: 1 })
      fn()
    })
  })
}

/**
 * Titular de sección (MOTION.md §3C): se divide solo al llegar al 85% del viewport, una vez. Hasta entonces
 * el DOM queda intacto y el titular solo baja a opacidad 0 (sigue en el árbol de accesibilidad y su foco
 * lo trae a pantalla, lo que dispara la entrada).
 */
export function revealLinesOnScroll(ctx: gsap.Context, el: Element, k = 1) {
  if (!canSplit(el)) return
  gsap.set(el, { opacity: 0 })
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () =>
      void document.fonts.ready.then(() => {
        if (ctx.isReverted) return
        ctx.add(() => {
          gsap.set(el, { opacity: 1 })
          revealLines(el, { duration: DUR.l * k })
        })
      }),
  })
}

/** Elementos de lista que se descubren de arriba abajo con clip-path, una sola vez al entrar en pantalla. */
export function revealItems(items: Element[], trigger: Element, k = 1) {
  if (!items.length) return
  gsap.fromTo(
    items,
    { clipPath: 'inset(0% 0% 100% 0%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: DUR.m * k,
      ease: EASE.reveal,
      stagger: listStagger(items.length),
      clearProps: 'clipPath', // sin recorte residual: los anillos de foco no quedan cortados
      scrollTrigger: { trigger, start: 'top 85%', once: true },
    },
  )
}
