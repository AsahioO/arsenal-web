import { nextTick } from 'vue'
import { createRouter, createWebHistory, isNavigationFailure, NavigationFailureType, type RouteLocationNormalized, type RouteRecordRaw } from 'vue-router'
import { ScrollTrigger } from '../animations/gsap'
import { cover, coverNow, reveal } from '../animations/curtain'
import { useLenis } from '../composables/useLenis'

declare module 'vue-router' {
  interface RouteMeta {
    title: string
  }
}


/**
 * Rutas en español (DESIGN.md §7). Las inglesas del brief de la Fase 2 quedan como alias
 * (misma vista, sin redirección) para no romper enlaces que usen esos nombres.
 */
const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('../views/HomeView.vue'), meta: { title: 'Más allá del fútbol' } },
  { path: '/plantilla', alias: '/squad', name: 'squad', component: () => import('../views/SquadView.vue'), meta: { title: 'La plantilla' } },
  { path: '/plantilla/:slug', alias: '/squad/:slug', name: 'player', component: () => import('../views/PlayerView.vue'), meta: { title: 'Ficha del jugador' } },
  { path: '/partidos', alias: '/matchday', name: 'matchday', component: () => import('../views/MatchdayView.vue'), meta: { title: 'Día de partido' } },
  { path: '/historias', alias: '/stories', name: 'stories', component: () => import('../views/StoriesView.vue'), meta: { title: 'Historias' } },
  { path: '/historias/:slug', alias: '/stories/:slug', name: 'story', component: () => import('../views/StoryView.vue'), meta: { title: 'Historia' } },
  { path: '/legado', alias: '/heritage', name: 'heritage', component: () => import('../views/HeritageView.vue'), meta: { title: 'Legado' } },
  // Herramienta de validación visual (Fase 3): sin enlace desde la navegación; se decide en la Fase 8 si sigue en producción.
  { path: '/design-system', name: 'design-system', component: () => import('../views/DesignSystemView.vue'), meta: { title: 'Design system' } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundView.vue'), meta: { title: 'Página no encontrada' } },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

/**
 * Transición de página con la cortina roja (MOTION.md §3D): cubre → cambia la ruta → revela.
 * - beforeEach lanza la cortina sin esperarla, para que el chunk de la vista se descargue en paralelo.
 * - beforeResolve espera a que cubra y vuelve arriba bajo la cortina, antes de montar la vista nueva:
 *   sus ScrollTriggers se calculan ya con el scroll en 0 y no hay saltos.
 * - afterEach revela. Si otra navegación canceló esta, no hace nada (la siguiente lleva la cortina);
 *   con cualquier otro fallo, revela igualmente. onError también: la cortina nunca se queda puesta.
 * Sin cortina en la carga inicial (la entrada la hace el preloader o el hero) ni al cambiar solo el hash.
 * Con reduced-motion, cover/reveal son instantáneos (curtain.ts) y la cortina no llega a verse.
 */
const withCurtain = (to: RouteLocationNormalized, from: RouteLocationNormalized) =>
  from.matched.length > 0 && to.path !== from.path

router.beforeEach((to, from) => {
  if (!withCurtain(to, from)) return
  // El menú abierto ya tapa la pantalla de rojo: la cortina se pone debajo al instante y no hay destello.
  if ((document.getElementById('site-menu') as HTMLDialogElement | null)?.open) coverNow()
  void cover()
})

// cover() es idempotente: devuelve la animación en curso o se resuelve al momento si ya cubre.
router.beforeResolve(async (to, from) => {
  if (!withCurtain(to, from)) return
  await cover()
  if (!to.hash) useLenis().resetScroll()
})

router.afterEach((to, from, failure) => {
  if (isNavigationFailure(failure, NavigationFailureType.cancelled)) return
  if (failure) return void reveal()
  document.title = to.name === 'home' ? 'THE GUNNERS' : `${to.meta.title} | THE GUNNERS`
  // reveal() no hace nada si la cortina está en reposo, y la recoge si una navegación anterior la dejó puesta.
  if (to.path === from.path && !to.hash) return void reveal()
  nextTick(() => {
    // Ancla (/#partido desde el menú): saltar a la sección en lugar de volver arriba.
    if (to.hash) document.querySelector(to.hash)?.scrollIntoView()
    ScrollTrigger.refresh()
    reveal()
  })
})

router.onError(() => reveal())
