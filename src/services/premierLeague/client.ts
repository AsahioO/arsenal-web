import type { Match } from '../../data/types.ts'
import { adaptPlayers, type FplPlayer } from './playerService.ts'
import { adaptFixtures, adaptTeams } from './fixtureService.ts'

/**
 * Cliente de Fantasy Premier League (ARCHITECTURE §10). FPL no es una API oficial ni documentada: puede cambiar
 * o caer. Por eso nada de la app depende de ella en tiempo real:
 * - en build, scripts/fpl-sync.ts llama a `fetchFplData` contra FPL y guarda el resultado en src/data/fpl/snapshot.json;
 * - en desarrollo, useFpl puede refrescar a través del proxy de Vite (/fpl-api): FPL no envía CORS.
 * Sin dependencias de Vite ni del DOM salvo localStorage (solo en las funciones de caché).
 */

export const TEAM_NAME = 'Arsenal'

/** Lo que guarda el snapshot y la caché: solo datos derivados de FPL, ya validados y recortados al equipo. */
export interface FplData {
  /** ISO 8601 del momento en que se descargó de FPL. */
  fetchedAt: string
  /** «2026/27», deducida de la primera jornada. */
  season: string
  /** Todas las jornadas terminadas: fin de temporada (o FPL aún con la anterior). */
  seasonFinished: boolean
  currentGameweek: number | null
  team: string
  players: FplPlayer[]
  matches: Match[]
  /** Jugadores con foto en public/img/players/<code>-<ancho>.{avif,webp} (solo lo rellena el script). */
  photos: { code: number; widths: number[] }[]
  /** Escudos de equipo en public/img/badges/<code>-<ancho>.{avif,webp} (solo lo rellena el script). */
  badges: { code: number; widths: number[] }[]
}

export class FplError extends Error {}

/** GET JSON con tiempo máximo. Lanza FplError ante red caída, timeout, HTTP no 2xx o JSON inválido. */
export async function fetchJson(url: string, timeout = 8000): Promise<unknown> {
  let res: Response
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(timeout), headers: { accept: 'application/json' } })
  } catch (err) {
    throw new FplError(`Sin respuesta de ${url}: ${(err as Error).message}`)
  }
  if (!res.ok) throw new FplError(`HTTP ${res.status} en ${url}`)
  try {
    return await res.json()
  } catch {
    throw new FplError(`JSON inválido en ${url}`)
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

/**
 * bootstrap-static + fixtures → FplData. Valida la forma mínima: sin `teams`, `elements` o `events`, o sin el
 * equipo, lanza FplError (quien llama conserva los datos anteriores). Los jugadores o partidos sueltos inválidos
 * se descartan y se cuentan en `invalid`.
 */
export function adaptFpl(bootstrap: unknown, fixtures: unknown, now = new Date()): FplData & { invalid: number } {
  if (!isRecord(bootstrap) || !Array.isArray(bootstrap.teams) || !Array.isArray(bootstrap.elements) || !Array.isArray(bootstrap.events))
    throw new FplError('bootstrap-static sin teams, elements o events')
  if (!Array.isArray(fixtures)) throw new FplError('fixtures no es una lista')
  const team = bootstrap.teams.find((t) => isRecord(t) && t.name === TEAM_NAME)
  if (!isRecord(team) || typeof team.id !== 'number') throw new FplError(`${TEAM_NAME} no aparece en bootstrap-static`)

  const events = bootstrap.events.filter(isRecord)
  const firstDeadline = events.map((e) => Date.parse(String(e.deadline_time))).find((t) => !Number.isNaN(t))
  const year = firstDeadline ? new Date(firstDeadline).getUTCFullYear() : now.getUTCFullYear()
  const current = events.find((e) => e.is_current === true)

  const p = adaptPlayers(bootstrap.elements, team.id)
  const f = adaptFixtures(fixtures, adaptTeams(bootstrap.teams), team.id)
  return {
    fetchedAt: now.toISOString(),
    season: `${year}/${String((year + 1) % 100).padStart(2, '0')}`,
    seasonFinished: events.length > 0 && events.every((e) => e.finished === true),
    currentGameweek: current && typeof current.id === 'number' ? current.id : null,
    team: TEAM_NAME,
    players: p.players,
    matches: f.matches,
    photos: [],
    badges: [],
    invalid: p.invalid + f.invalid,
  }
}

/** Descarga y adapta. `base` es la raíz de la API: https://fantasy.premierleague.com/api (Node) o /fpl-api (proxy de dev). */
export async function fetchFplData(base: string, timeout?: number) {
  const [bootstrap, fixtures] = await Promise.all([fetchJson(`${base}/bootstrap-static/`, timeout), fetchJson(`${base}/fixtures/`, timeout)])
  return adaptFpl(bootstrap, fixtures)
}

/* Caché en localStorage: { data, savedAt }. Se lee aunque esté caducada (es el respaldo si FPL falla). */
export const CACHE_KEY = 'gunners:fpl:v1'
/** Igual que el max-age de FPL: dentro de este margen no se vuelve a pedir. */
export const CACHE_TTL = 5 * 60_000

export function readCache(): { data: FplData; savedAt: number } | null {
  try {
    const raw = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as unknown
    if (!isRecord(raw) || typeof raw.savedAt !== 'number' || !isRecord(raw.data) || !Array.isArray(raw.data.players) || !Array.isArray(raw.data.matches))
      return null
    return raw as { data: FplData; savedAt: number }
  } catch {
    return null
  }
}

export function writeCache(data: FplData) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, savedAt: Date.now() }))
  } catch {
    // Cuota llena o almacenamiento bloqueado: la app sigue con los datos en memoria.
  }
}
