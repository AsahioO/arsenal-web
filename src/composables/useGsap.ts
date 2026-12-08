import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { gsap } from '../animations/gsap'
import { MEDIA, type MediaConditions } from '../animations/tokens'

type Setup = (media: MediaConditions, ctx: gsap.Context) => void | (() => void)

/**
 * Todo el código GSAP de un componente vive aquí (MOTION.md §7).
 * - El selector queda acotado a `scope` (gsap.utils.selector implícito: gsap.to('.x') solo busca dentro).
 * - `setup` se ejecuta en un gsap.matchMedia con las condiciones de MEDIA; cuando cambia alguna
 *   (resize, reduced-motion), GSAP revierte todo lo creado y vuelve a llamar a `setup`.
 * - Al desmontar se revierte todo: tweens, ScrollTriggers, SplitText, Flip y Observers.
 * Para crear animaciones después del montaje (eventos), usar `ctx.add(() => …)` para que también se limpien.
 */
export function useGsap(scope: Readonly<Ref<HTMLElement | null>>, setup: Setup) {
  let mm: gsap.MatchMedia | undefined

  onMounted(() => {
    mm = gsap.matchMedia(scope.value ?? undefined)
    mm.add(MEDIA, (ctx) => setup(ctx.conditions as MediaConditions, ctx))
  })

  onBeforeUnmount(() => {
    mm?.revert()
    mm = undefined
  })
}
