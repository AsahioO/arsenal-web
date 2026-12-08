/**
 * Único punto de registro de GSAP. Todo el código importa gsap y sus plugins desde aquí,
 * nunca desde 'gsap' directamente, para garantizar que están registrados.
 * ScrollTrigger, SplitText, Flip y Observer van incluidos en el paquete `gsap` desde la 3.13.
 * ponytail: los cuatro plugins entran en el chunk principal; si Flip/Observer pesan en la Fase 7,
 * registrarlos en las vistas que los usan (plantilla y legado).
 */
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import { Observer } from 'gsap/Observer'

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, Observer)

// Las fuentes cambian la altura de los titulares: recalcular los triggers cuando estén listas (MOTION.md §5).
document.fonts.ready.then(() => ScrollTrigger.refresh())

export { gsap, ScrollTrigger, SplitText, Flip, Observer }
