import type { Match, MatchStatus, Team } from '../../data/types.ts'

/**
 * Partidos de FPL → modelo propio (ARCHITECTURE §10). Funciones puras: las comparten el script, el modo en vivo
 * y el smoke test. FPL solo cubre la Premier League: copas y Europa no están (se documenta en la vista).
 */

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const intOrNull = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) ? v : null)

/**
 * `bootstrap-static.teams` → id → Team. Sin nombre o código de 3 letras, el equipo no entra (sus partidos se descartan).
 * `code` (no `id`) es lo que identifica el escudo en el CDN de la Premier League.
 */
export function adaptTeams(teams: unknown): Map<number, Team> {
  const out = new Map<number, Team>()
  if (!Array.isArray(teams)) return out
  for (const t of teams) {
    if (isRecord(t) && typeof t.id === 'number' && typeof t.name === 'string' && typeof t.short_name === 'string')
      out.set(t.id, {
        name: t.name,
        short: t.short_name,
        ...(typeof t.code === 'number' ? { code: t.code } : {}),
      })
  }
  return out
}

/**
 * Estado a partir de los campos de FPL, sin mirar el reloj (eso lo hacen upcoming/pending):
 * - sin `kickoff_time` o sin `event` → postponed (FPL retira la jornada a un partido aplazado);
 * - `finished` → finished; `finished_provisional` → provisional (acabado, pendiente de confirmar);
 * - `started` → live; en otro caso, scheduled.
 */
export function statusOf(f: Record<string, unknown>): MatchStatus {
  if (typeof f.kickoff_time !== 'string' || intOrNull(f.event) === null) return 'postponed'
  if (f.finished === true) return 'finished'
  if (f.finished_provisional === true) return 'provisional'
  if (f.started === true) return 'live'
  return 'scheduled'
}

/** `/fixtures/` del equipo `teamId`, ordenados por fecha (los aplazados sin fecha, al final). */
export function adaptFixtures(fixtures: unknown, teams: Map<number, Team>, teamId: number): { matches: Match[]; invalid: number } {
  if (!Array.isArray(fixtures)) return { matches: [], invalid: 0 }
  let invalid = 0
  const matches: Match[] = []
  for (const f of fixtures) {
    if (!isRecord(f) || (f.team_h !== teamId && f.team_a !== teamId)) continue
    const homeTeam = teams.get(f.team_h as number)
    const awayTeam = teams.get(f.team_a as number)
    const kickoff = typeof f.kickoff_time === 'string' && !Number.isNaN(Date.parse(f.kickoff_time)) ? f.kickoff_time : null
    if (typeof f.id !== 'number' || !homeTeam || !awayTeam || (f.kickoff_time != null && !kickoff)) {
      invalid++
      continue
    }
    const status = statusOf(f)
    const h = intOrNull(f.team_h_score)
    const a = intOrNull(f.team_a_score)
    matches.push({
      id: f.id,
      homeTeam,
      awayTeam,
      kickoffTime: kickoff,
      competition: 'Premier League',
      status,
      // Marcador solo si el partido ha empezado y FPL da los dos: nunca 0–0 por defecto.
      ...(f.started === true && h !== null && a !== null ? { score: { home: h, away: a } } : {}),
      gameweek: intOrNull(f.event),
      ...(f.provisional_start_time === true ? { provisionalTime: true } : {}),
    })
  }
  matches.sort((x, y) => (x.kickoffTime ? Date.parse(x.kickoffTime) : Infinity) - (y.kickoffTime ? Date.parse(y.kickoffTime) : Infinity))
  return { matches, invalid }
}

const at = (m: Match) => (m.kickoffTime ? Date.parse(m.kickoffTime) : NaN)

/** Programados con fecha futura, del más cercano al más lejano. Uno con la hora ya pasada nunca sale como próximo. */
export const upcoming = (matches: Match[], now = Date.now()) => matches.filter((m) => m.status === 'scheduled' && at(m) > now)

/** El próximo partido, o null (temporada terminada o sin calendario). */
export const nextMatch = (matches: Match[], now = Date.now()) => upcoming(matches, now)[0] ?? null

/** Terminados (definitivos y provisionales), del más reciente al más antiguo. */
export const results = (matches: Match[]) => matches.filter((m) => m.status === 'finished' || m.status === 'provisional').reverse()

/** En juego, o programados con la hora pasada que los datos aún no dan como empezados (snapshot sin actualizar). */
export const pending = (matches: Match[], now = Date.now()) =>
  matches.filter((m) => m.status === 'live' || (m.status === 'scheduled' && at(m) <= now))

/** Sin fecha o sin jornada. */
export const postponed = (matches: Match[]) => matches.filter((m) => m.status === 'postponed')
