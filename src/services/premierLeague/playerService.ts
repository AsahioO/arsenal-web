import type { ImageAsset, Player, PlayerStatistics, Position } from '../../data/types.ts'

/**
 * Jugadores de FPL → modelo propio (ARCHITECTURE §10). Funciones puras sobre JSON: las usan el script
 * scripts/fpl-sync.ts (Node), el refresco en vivo de desarrollo y el smoke test. Sin imports de Vite.
 * Imports con extensión .ts para que Node los ejecute con su type stripping nativo.
 */

/** Lo que guarda el snapshot de cada jugador: solo datos de FPL, sin nada editorial. */
export interface FplPlayer {
  id: number
  code: number
  firstName: string
  secondName: string
  /** FPL rellena `known_name` en pocos casos («Gabriel Magalhães»). */
  knownName: string
  position: Position
  availability: Player['availability']
  news: string
  birthDate: string | null
  statistics: PlayerStatistics
}

/** Datos complementarios verificados (src/data/playerProfiles.ts). */
export interface PlayerProfile {
  name?: string
  shirtNumber?: number
  nationality?: string
  biography?: string
}

const POSITIONS: Record<number, Position> = { 1: 'Portero', 2: 'Defensa', 3: 'Centrocampista', 4: 'Delantero' }
const AVAILABILITY = new Set(['a', 'd', 'i', 's', 'n'])

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const str = (v: unknown) => (typeof v === 'string' ? v : '')

/**
 * Valida y adapta `bootstrap-static.elements` del equipo `teamId`.
 * - Fuera: `status: 'u'` (FPL marca así a quien ha dejado el club: traspaso, cesión o libre) y entradas inválidas.
 * - Una estadística ausente cuenta 0; un jugador sin id, code, nombre o posición válida se descarta.
 * Devuelve también cuántas entradas se descartaron por inválidas, para avisar en el script.
 */
export function adaptPlayers(elements: unknown, teamId: number): { players: FplPlayer[]; invalid: number } {
  if (!Array.isArray(elements)) return { players: [], invalid: 0 }
  let invalid = 0
  const players: FplPlayer[] = []
  for (const e of elements) {
    if (!isRecord(e) || e.team !== teamId) continue
    const position = POSITIONS[num(e.element_type)]
    const status = str(e.status)
    if (status === 'u') continue
    if (!num(e.id) || !num(e.code) || !position || !(str(e.second_name) || str(e.web_name))) {
      invalid++
      continue
    }
    players.push({
      id: num(e.id),
      code: num(e.code),
      firstName: str(e.first_name),
      secondName: str(e.second_name) || str(e.web_name),
      knownName: str(e.known_name),
      position,
      availability: (AVAILABILITY.has(status) ? status : 'a') as Player['availability'],
      news: str(e.news),
      birthDate: /^\d{4}-\d{2}-\d{2}$/.test(str(e.birth_date)) ? str(e.birth_date) : null,
      statistics: {
        minutes: num(e.minutes),
        starts: num(e.starts),
        goals: num(e.goals_scored),
        assists: num(e.assists),
        cleanSheets: num(e.clean_sheets),
        yellowCards: num(e.yellow_cards),
        redCards: num(e.red_cards),
        saves: num(e.saves),
      },
    })
  }
  return { players, invalid }
}

/** «Martin Ødegaard» → «martin-odegaard». ponytail: NFD + mapa corto para las letras que no se descomponen (ø, ß…). */
export const slugify = (s: string) =>
  s
    .replace(/[øØ]/g, 'o')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/**
 * Une FPL con el perfil complementario y la foto. El nombre visible sale del perfil (forma corriente, verificada);
 * si no hay perfil, de FPL (`known_name` o nombre y apellidos). El slug se deriva del nombre visible.
 */
export function toPlayer(p: FplPlayer, team: string, profile?: PlayerProfile, photo?: ImageAsset): Player {
  const name = profile?.name ?? (p.knownName || `${p.firstName} ${p.secondName}`.trim())
  return {
    id: p.id,
    code: p.code,
    name,
    slug: slugify(name),
    team,
    position: p.position,
    shirtNumber: profile?.shirtNumber,
    nationality: profile?.nationality,
    photo,
    statistics: p.statistics,
    biography: profile?.biography,
    availability: p.availability,
    news: p.news || undefined,
  }
}

const ORDER: Position[] = ['Portero', 'Defensa', 'Centrocampista', 'Delantero']
/** Por posición y, dentro de cada una, por dorsal (los que no tienen dorsal verificado, al final). */
export const byPositionAndNumber = (a: Player, b: Player) =>
  ORDER.indexOf(a.position) - ORDER.indexOf(b.position) || (a.shirtNumber ?? 999) - (b.shirtNumber ?? 999) || a.name.localeCompare(b.name)
