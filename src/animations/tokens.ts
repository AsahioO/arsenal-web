/** Tokens de MOTION.md §2 y §4. Los componentes no escriben valores sueltos. */

export const EASE = {
  curtain: 'power4.inOut',
  reveal: 'expo.out',
  ui: 'power2.out',
  drift: 'none',
} as const

export const DUR = {
  xs: 0.2,
  s: 0.45,
  m: 0.8,
  l: 1.1,
  xl: 1.6,
} as const

export const STAGGER = {
  lines: 0.08,
  list: 0.05,
  listMax: 0.4,
} as const

/** Stagger de lista con tope total de 0.4s: en listas largas se reduce. */
export const listStagger = (count: number) => Math.min(STAGGER.list, STAGGER.listMax / Math.max(count, 1))

/** Condiciones de gsap.matchMedia. Mismos cortes que src/styles/tokens.css. */
export const MEDIA = {
  desktop: '(min-width: 1024px)',
  tablet: '(min-width: 768px) and (max-width: 1023px)',
  mobile: '(max-width: 767px)',
  reduceMotion: '(prefers-reduced-motion: reduce)',
  finePointer: '(pointer: fine) and (hover: hover)',
} as const

export type MediaConditions = Record<keyof typeof MEDIA, boolean>
