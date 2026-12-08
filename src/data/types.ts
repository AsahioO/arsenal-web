/**
 * Tipos del contenido (DESIGN.md §8). Los modelos Player y Match son propios: los servicios de FPL
 * (src/services/premierLeague) adaptan las respuestas externas a estas formas;
 * los componentes solo conocen estas formas, nunca los datos concretos.
 */

/** Atribución mínima que exigen las licencias CC: solo la llevan las fotos de Wikimedia Commons. */
export interface Attribution {
  author: string
  license: string
  /** Página de la foto en el origen. */
  url: string
  /** Texto de la licencia. */
  licenseUrl: string
}

export interface ImageAsset {
  /** Fallback (WebP mayor); `srcset`/`avifSrcset` dan las variantes por ancho. */
  src: string
  alt: string
  /** Dimensiones intrínsecas del original (proporción real, contra el CLS). */
  width: number
  height: number
  srcset?: string
  avifSrcset?: string
  sizes?: string
  /** object-position del encuadre (p. ej. "35% 50%"). */
  focus?: string
  attribution?: Attribution
  /** Crédito visible cuando no hay licencia CC (p. ej. «Premier League»). */
  credit?: string
  /** false: uso personal autorizado por el usuario, sin licencia de publicación (bloquea la Fase 8). */
  publishable?: boolean
}

/** Vídeo de fondo (hero). `src` es el MP4 ya codificado por scripts/video.sh. */
export interface VideoAsset {
  src: string
  type: string
  /** Crédito visible; las licencias CC lo exigen. */
  credit?: string
}

export type Ratio = '16:9' | '3:2' | '4:5' | '1:1'

export interface Team {
  name: string
  /** Código de 3 letras: distintivo tipográfico del equipo y clave del escudo propio (ARS). */
  short: string
  /** `code` de FPL: identifica el escudo descargado de la Premier League. */
  code?: number
  /** Escudo listo para pintar; sin él se usa el distintivo tipográfico. */
  crest?: ImageAsset
}

/**
 * Estado de un partido según FPL (ARCHITECTURE §10):
 * scheduled → programado · live → en juego · provisional → terminado sin confirmar ·
 * finished → resultado definitivo · postponed → sin fecha o sin jornada (aplazado o por reprogramar).
 */
export type MatchStatus = 'scheduled' | 'live' | 'provisional' | 'finished' | 'postponed'

export interface Match {
  id: number
  homeTeam: Team
  awayTeam: Team
  /** ISO 8601 UTC; null si FPL no tiene fecha (aplazado). */
  kickoffTime: string | null
  competition: string
  status: MatchStatus
  /** Solo si el partido ha empezado y FPL da los dos marcadores: nunca se inventa. */
  score?: { home: number; away: number }
  /** Jornada de liga; null si FPL la ha retirado (aplazado). */
  gameweek: number | null
  /** FPL marca la hora como provisional. */
  provisionalTime?: boolean
}

export type Position = 'Portero' | 'Defensa' | 'Centrocampista' | 'Delantero'

/** Estadísticas de temporada (FPL, solo Premier League). */
export interface PlayerStatistics {
  minutes: number
  starts: number
  goals: number
  assists: number
  cleanSheets: number
  yellowCards: number
  redCards: number
  saves: number
}

export interface Player {
  /** id de FPL en la temporada (cambia cada temporada). */
  id: number
  /** `code` de FPL: estable entre temporadas; une con los perfiles y las fotos. */
  code: number
  name: string
  slug: string
  team: string
  position: Position
  /** Solo si está verificado en dos fuentes (playerProfiles.ts). */
  shirtNumber?: number
  nationality?: string
  photo?: ImageAsset
  statistics?: PlayerStatistics
  biography?: string
  /** a disponible · d duda · i lesionado · s sancionado · n no disponible (FPL). */
  availability: 'a' | 'd' | 'i' | 's' | 'n'
  /** Nota de FPL sobre lesiones o ausencias (en inglés, tal cual). */
  news?: string
}

export interface Story {
  slug: string
  title: string
  category: string
  standfirst?: string
  image: ImageAsset
  /** Pie de la foto principal (el crédito sale de `image`). */
  caption?: string
  author?: string
  /** Fecha civil AAAA-MM-DD. */
  publishedAt?: string
  /** Párrafos del artículo. */
  body?: string[]
  sources?: Source[]
}

/** Fuente pública de un dato (DESIGN.md §8). */
export interface Source {
  label: string
  url: string
}

/** Procedencia de un bloque de datos (DESIGN.md §8). */
export type Provenance = 'fpl' | 'editorial' | 'historico' | 'complementario'
