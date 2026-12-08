import type { VideoAsset } from './types'
import heroSrc from '../assets/video/hero-emirates-1080.mp4?url'

/**
 * Vídeo de fondo del hero (DESIGN.md §6). Lo genera scripts/video.sh a partir del original
 * de imagen/. Fuente: Pexels #10551056 «Aerial View on Emirates Stadium» de Oleg Savca,
 * licencia Pexels (uso libre, incluido comercial; la atribución no es obligatoria, pero se
 * muestra en los créditos). Solo se reproduce en desktop y sin reduced-motion ni save-data.
 */
export const heroVideo = {
  src: heroSrc,
  type: 'video/mp4',
  credit: 'Oleg Savca / Pexels',
} satisfies VideoAsset
