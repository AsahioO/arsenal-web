import type { ImageAsset } from './types'

/**
 * Inventario de las fotos (DESIGN.md §6). Las variantes las genera scripts/images.sh:
 * src/assets/img/<nombre>-<ancho>.{avif,webp}.
 * `width`/`height` son las del original (proporción real); `sizes` tiene en cuenta el recorte
 * de object-fit: cover (una foto apaisada en una caja 4:5 se pinta ~1,9× más ancha que la caja).
 * Las fotos de Wikimedia Commons llevan `attribution` (su licencia CC la exige). Las demás llevan `credit` y
 * `publishable: false`: uso personal autorizado por el usuario, sin licencia de publicación (bloquean la Fase 8).
 */

const files = import.meta.glob<string>('../assets/img/*.{avif,webp}', { eager: true, query: '?url', import: 'default' })

function variants(name: string, format: 'avif' | 'webp') {
  return Object.entries(files)
    .map(([path, url]) => ({ url, w: Number(path.match(new RegExp(`/${name}-(\\d+)\\.${format}$`))?.[1]) }))
    .filter((v) => v.w > 0)
    .sort((a, b) => a.w - b.w)
}

function asset(name: string, data: Omit<ImageAsset, 'src' | 'srcset' | 'avifSrcset'>): ImageAsset {
  const webp = variants(name, 'webp')
  const avif = variants(name, 'avif')
  if (!webp.length || !avif.length) throw new Error(`Faltan variantes de "${name}": ejecuta scripts/images.sh`)
  const set = (list: typeof webp) => list.map((v) => `${v.url} ${v.w}w`).join(', ')
  return { ...data, src: webp.at(-1)!.url, srcset: set(webp), avifSrcset: set(avif) }
}

export const images = {
  /** Póster del vídeo del hero y fallback en móvil/reduced-motion. Fotograma del propio vídeo. */
  heroEmiratesPoster: asset('hero-emirates-poster', {
    alt: 'Vista aérea del Emirates Stadium con la cubierta blanca, las gradas rojas y las calles del norte de Londres alrededor.',
    width: 1920,
    height: 1080,
    sizes: '(max-width: 767px) 190vw, 100vw',
    credit: 'Oleg Savca / Pexels',
    publishable: true,
  }),
  /** Foto de grada que usaba el hero antes del vídeo; se conserva para otras piezas. */
  heroGrada: asset('hero-grada', {
    alt: 'Aficionados en la grada del Emirates Stadium en un día de sol, con banderas rojas y blancas ondeando junto al césped.',
    width: 5160,
    height: 3440,
    focus: '67% 60%',
    sizes: '(max-width: 767px) 190vw, 100vw',
    credit: 'Arsenal FC (Flickr oficial)',
    publishable: false,
  }),
  saka: asset('saka', {
    alt: 'Bukayo Saka celebra con la camiseta roja del Arsenal, los dedos índice y pulgar juntos junto a la oreja.',
    width: 736,
    height: 1308,
    focus: '50% 30%',
    sizes: '(min-width: 1024px) 25vw, 50vw',
    credit: 'Procedencia sin verificar (aportada por el usuario)',
    publishable: false,
  }),
  emiratesAereo: asset('emirates-aereo', {
    alt: 'Vista aérea del Emirates Stadium rodeado por las calles y las vías del tren del norte de Londres.',
    width: 4241,
    height: 3176,
    sizes: '(min-width: 1024px) 50vw, 100vw',
    attribution: {
      author: 'Arne Müseler',
      license: 'CC BY-SA 3.0 DE',
      url: 'https://commons.wikimedia.org/wiki/File:London_Emirates_Stadium_arsenal.jpg',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/de/deed.es',
    },
  }),
  estadioVacio: asset('estadio-vacio', {
    alt: 'El interior del Emirates Stadium vacío: gradas rojas, césped a rayas y la cubierta abierta al cielo.',
    width: 1920,
    height: 1080,
    focus: '50% 70%',
    sizes: '(min-width: 1024px) 60vw, 200vw',
    credit: 'Arsenal FC (Flickr oficial)',
    publishable: false,
  }),
  vestuario: asset('vestuario', {
    alt: 'Vestuario local del Emirates con las camisetas del equipo colgadas en cada taquilla.',
    width: 1280,
    height: 720,
    focus: '85% 50%',
    sizes: '(min-width: 1024px) 60vw, 200vw',
    credit: 'Arsenal FC (Flickr oficial)',
    publishable: false,
  }),
  raya: asset('raya', {
    alt: 'David Raya mira hacia arriba con la camiseta verde de portero del Arsenal.',
    width: 735,
    height: 977,
    focus: '50% 30%',
    sizes: '(min-width: 1024px) 25vw, 50vw',
    credit: 'Procedencia sin verificar (aportada por el usuario)',
    publishable: false,
  }),
  odegaard: asset('odegaard', {
    alt: 'Martin Ødegaard posa con los brazos cruzados y la camiseta roja del Arsenal.',
    width: 736,
    height: 982,
    focus: '50% 30%',
    sizes: '(min-width: 1024px) 25vw, 50vw',
    credit: 'Procedencia sin verificar (aportada por el usuario)',
    publishable: false,
  }),
  rice: asset('rice', {
    alt: 'Declan Rice mira a cámara con la cazadora azul y amarilla del Arsenal.',
    width: 735,
    height: 1070,
    focus: '50% 30%',
    sizes: '(min-width: 1024px) 25vw, 50vw',
    credit: 'Procedencia sin verificar (aportada por el usuario)',
    publishable: false,
  }),
  eze: asset('eze', {
    alt: 'Eberechi Eze sonríe con la camiseta roja del Arsenal.',
    width: 736,
    height: 1308,
    focus: '50% 40%',
    sizes: '(min-width: 1024px) 25vw, 50vw',
    credit: 'Procedencia sin verificar (aportada por el usuario)',
    publishable: false,
  }),
  gyokeres: asset('gyokeres', {
    alt: 'Viktor Gyökeres se cubre la boca con las manos tras marcar, con la camiseta roja del Arsenal.',
    width: 735,
    height: 919,
    focus: '50% 20%',
    sizes: '(min-width: 1024px) 25vw, 50vw',
    credit: 'Procedencia sin verificar (aportada por el usuario)',
    publishable: false,
  }),
  havertz: asset('havertz', {
    alt: 'Kai Havertz señala al cielo sonriendo, con la camiseta roja del Arsenal.',
    width: 736,
    height: 920,
    focus: '50% 20%',
    sizes: '(min-width: 1024px) 25vw, 50vw',
    credit: 'Procedencia sin verificar (aportada por el usuario)',
    publishable: false,
  }),
  escudoArsenal: asset('escudo-arsenal', {
    alt: 'Escudo del Arsenal: cañón dorado sobre escudo rojo con el nombre «Arsenal» en blanco.',
    width: 1280,
    height: 1507,
    // Se pinta como máximo a 56 px (TeamBadge), con DPR 3.
    sizes: '56px',
    credit: 'Procedencia sin verificar (aportada por el usuario)',
    publishable: false,
  }),
  highburyEastStand: asset('highbury-east-stand', {
    alt: 'Fachada art déco de la East Stand del antiguo Highbury: muro blanco, ventanales rojos y el rótulo «Arsenal Stadium».',
    width: 4032,
    height: 3024,
    sizes: '(min-width: 1024px) 50vw, 100vw',
    attribution: {
      author: 'Matt Brown',
      license: 'CC BY 2.0',
      url: 'https://commons.wikimedia.org/wiki/File:Arsenal_Stadium_east_stand_2024-04-26.jpg',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/deed.es',
    },
  }),
} satisfies Record<string, ImageAsset>
