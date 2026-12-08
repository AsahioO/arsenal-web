import { computed, readonly, ref, shallowRef } from 'vue'
import snapshot from '../data/fpl/snapshot.json'
import { profiles } from '../data/playerProfiles'
import type { ImageAsset, Source, Team } from '../data/types'
import { CACHE_TTL, fetchFplData, readCache, writeCache, type FplData } from '../services/premierLeague/client'
import { byPositionAndNumber, toPlayer } from '../services/premierLeague/playerService'

/**
 * Datos deportivos de FPL para las vistas (ARCHITECTURE §10). Estado de módulo (patrón useMenu): una sola copia.
 * Las vistas no llaman a FPL ni a los servicios: leen esto.
 *
 * Cadena de respaldo:
 *   1. snapshot empaquetado (src/data/fpl/snapshot.json, generado por npm run fpl:sync): siempre hay datos, sin espera ni CLS;
 *   2. caché de localStorage si es más reciente que el snapshot;
 *   3. refresco en vivo solo si hay endpoint (`VITE_FPL_LIVE`, en desarrollo el proxy /fpl-api) y la caché tiene más de 5 min.
 *   Si el refresco falla, se queda con lo que tenga (caché o snapshot) y marca `status: 'error'`.
 * `stale`: los datos tienen más de 24 h o el último refresco falló. La UI lo dice; nunca oculta los datos.
 */
/** Fuente de todo lo que sale de FPL (la API no está documentada; se cita la web pública). */
export const FPL_SOURCES: Source[] = [{ label: 'Fantasy Premier League (API no oficial)', url: 'https://fantasy.premierleague.com/' }]

export type FplStatus = 'ready' | 'loading' | 'error'
export const STALE_AFTER = 24 * 3_600_000

const SNAPSHOT = snapshot as FplData
const cached = typeof localStorage === 'undefined' ? null : readCache()
const fresher = cached && Date.parse(cached.data.fetchedAt) > Date.parse(SNAPSHOT.fetchedAt)

const data = shallowRef<FplData>(fresher ? cached.data : SNAPSHOT)
const source = ref<'snapshot' | 'cache' | 'live'>(fresher ? 'cache' : 'snapshot')
const status = ref<FplStatus>('ready')
const error = ref<string | null>(null)
let inFlight: Promise<void> | null = null

/** Refresca desde `base` (por defecto VITE_FPL_LIVE). Sin endpoint no hace nada; con caché fresca, tampoco. */
export function refreshFpl(base = import.meta.env.VITE_FPL_LIVE as string | undefined, { force = false } = {}) {
  if (!base) return Promise.resolve()
  const c = readCache()
  if (!force && c && Date.now() - c.savedAt < CACHE_TTL) {
    data.value = c.data
    source.value = 'cache'
    return Promise.resolve()
  }
  inFlight ??= (async () => {
    status.value = 'loading'
    try {
      const { invalid: _invalid, ...fresh } = await fetchFplData(base)
      // Fotos y escudos solo existen para lo que descargó el script: se conservan los del snapshot.
      data.value = { ...fresh, photos: SNAPSHOT.photos, badges: SNAPSHOT.badges }
      source.value = 'live'
      status.value = 'ready'
      error.value = null
      writeCache(data.value)
    } catch (err) {
      status.value = 'error'
      error.value = (err as Error).message
    } finally {
      inFlight = null
    }
  })()
  return inFlight
}

const base = import.meta.env.BASE_URL
function fplPhoto(code: number, name: string): ImageAsset | undefined {
  const entry = data.value.photos.find((p) => p.code === code)
  if (!entry) return undefined
  const url = (w: number, ext: string) => `${base}img/players/${code}-${w}.${ext}`
  const set = (ext: string) => entry.widths.map((w) => `${url(w, ext)} ${w}w`).join(', ')
  const max = entry.widths.at(-1)!
  return {
    src: url(max, 'webp'),
    srcset: set('webp'),
    avifSrcset: set('avif'),
    alt: `Retrato de ${name}.`,
    width: 400,
    height: 500,
    sizes: '(min-width: 1024px) 25vw, 50vw',
    credit: 'Premier League (vía Fantasy Premier League)',
    publishable: false,
  }
}

/** Escudo descargado de la Premier League para un equipo del calendario; undefined si el script no lo bajó. */
function fplCrest(code: number, name: string): ImageAsset | undefined {
  const entry = (data.value.badges ?? []).find((b) => b.code === code)
  if (!entry) return undefined
  const url = (w: number, ext: string) => `${base}img/badges/${code}-${w}.${ext}`
  const set = (ext: string) => entry.widths.map((w) => `${url(w, ext)} ${w}w`).join(', ')
  const max = entry.widths.at(-1)!
  return {
    src: url(max, 'webp'),
    srcset: set('webp'),
    avifSrcset: set('avif'),
    alt: `Escudo de ${name}.`,
    width: 200,
    height: 200,
    sizes: '56px',
    credit: 'Premier League (vía Fantasy Premier League)',
    publishable: false,
  }
}

/** El Arsenal usa su escudo local; el resto, el que descargó el script. Sin escudo, el distintivo tipográfico. */
const withCrest = (team: Team): Team => {
  const crest = team.code ? fplCrest(team.code, team.name) : undefined
  return crest ? { ...team, crest } : team
}

const players = computed(() =>
  data.value.players
    .map((p) => {
      const profile = profiles[p.code]
      const player = toPlayer(p, data.value.team, profile)
      player.photo = profile?.photo ?? (profile?.fplPhoto === false ? undefined : fplPhoto(p.code, player.name))
      return player
    })
    .sort(byPositionAndNumber),
)

let started = false
export function useFpl() {
  if (!started) {
    started = true
    void refreshFpl()
  }
  return {
    players,
    matches: computed(() => data.value.matches.map((m) => ({ ...m, homeTeam: withCrest(m.homeTeam), awayTeam: withCrest(m.awayTeam) }))),
    season: computed(() => data.value.season),
    seasonFinished: computed(() => data.value.seasonFinished),
    fetchedAt: computed(() => data.value.fetchedAt),
    source: readonly(source),
    status: readonly(status),
    error: readonly(error),
    stale: computed(() => status.value === 'error' || Date.now() - Date.parse(data.value.fetchedAt) > STALE_AFTER),
  }
}
