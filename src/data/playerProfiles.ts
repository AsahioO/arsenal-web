import { images } from './images'
import type { PlayerProfile } from '../services/premierLeague/playerService'
import type { ImageAsset, Source } from './types'

/**
 * Datos complementarios de la plantilla (procedencia: «complementario», DESIGN.md §8). FPL no da dorsales
 * (`squad_number` es null en todos), ni nacionalidad, ni trayectoria.
 * - Dorsal y nacionalidad: solo los que coinciden en las dos páginas de `sources` (cruzadas el 2026-12-03).
 * - Biografía: el club de procedencia según la tabla de la plantilla de la temporada. Sin valoraciones ni citas.
 * - Clave: el `code` de FPL, estable entre temporadas. Un jugador que FPL dé de baja (`status: 'u'`) desaparece de la
 *   plantilla aunque siga aquí; uno nuevo sin perfil sale sin dorsal y con el nombre de FPL.
 * - `photo`: los siete retratos locales aportados por el usuario (bloqueados para publicar). El resto usa el retrato
 *   de FPL descargado por scripts/fpl-sync.ts.
 */
export const asOf = '2026-12-03'
export const sources: Source[] = [
  { label: 'Wikipedia: temporada 2026–27 (plantilla)', url: 'https://en.wikipedia.org/wiki/2026%E2%80%9327_Arsenal_F.C._season#First_team_squad' },
  { label: 'Wikipedia: Arsenal F.C. (jugadores)', url: 'https://en.wikipedia.org/wiki/Arsenal_F.C.#Players' },
]

const from = (club: string) => `Llegó al Arsenal procedente del ${club}.`
const ACADEMY = 'Formado en la academia del Arsenal.'

/**
 * `fplPhoto: false`: el retrato del CDN de FPL es anterior al fichaje y lo muestra con la camiseta de otro club
 * (revisado a ojo el 2026-12-03). Se usa el retrato tipográfico hasta que FPL lo actualice.
 */
export const profiles: Record<number, PlayerProfile & { photo?: ImageAsset; fplPhoto?: false }> = {
  154561: { name: 'David Raya', shirtNumber: 1, nationality: 'España', biography: from('Brentford'), photo: images.raya },
  462424: { name: 'William Saliba', shirtNumber: 2, nationality: 'Francia', biography: from('Saint-Étienne') },
  500040: { name: 'Cristhian Mosquera', shirtNumber: 3, nationality: 'España', biography: from('Valencia') },
  198869: { name: 'Ben White', shirtNumber: 4, nationality: 'Inglaterra', biography: from('Brighton & Hove Albion') },
  448104: { name: 'Piero Hincapié', shirtNumber: 5, nationality: 'Ecuador', biography: from('Bayer Leverkusen') },
  226597: { name: 'Gabriel Magalhães', shirtNumber: 6, nationality: 'Brasil', biography: from('Lille') },
  223340: { name: 'Bukayo Saka', shirtNumber: 7, nationality: 'Inglaterra', biography: ACADEMY, photo: images.saka },
  184029: { name: 'Martin Ødegaard', shirtNumber: 8, nationality: 'Noruega', biography: from('Real Madrid'), photo: images.odegaard },
  232413: { name: 'Eberechi Eze', shirtNumber: 10, nationality: 'Inglaterra', biography: from('Crystal Palace'), photo: images.eze },
  445122: { name: 'Jurriën Timber', shirtNumber: 12, nationality: 'Países Bajos', biography: from('Ajax') },
  109745: { name: 'Kepa Arrizabalaga', shirtNumber: 13, nationality: 'España', biography: from('Chelsea'), fplPhoto: false },
  224117: { name: 'Viktor Gyökeres', shirtNumber: 14, nationality: 'Suecia', biography: from('Sporting CP'), photo: images.gyokeres },
  199798: { name: 'Ezri Konsa', shirtNumber: 15, nationality: 'Inglaterra', biography: from('Aston Villa'), fplPhoto: false },
  439509: { name: 'Christos Tzolis', shirtNumber: 17, nationality: 'Grecia', biography: from('Club Brugge'), fplPhoto: false },
  248857: { name: 'Noni Madueke', shirtNumber: 20, nationality: 'Inglaterra', biography: from('Chelsea'), fplPhoto: false },
  195384: { name: 'Mikel Merino', shirtNumber: 23, nationality: 'España', biography: 'Llegó al Arsenal procedente de la Real Sociedad.' },
  219847: { name: 'Kai Havertz', shirtNumber: 29, nationality: 'Alemania', biography: from('Chelsea'), photo: images.havertz },
  437495: { name: 'Illan Meslier', shirtNumber: 30, nationality: 'Francia', biography: 'Llegó al Arsenal con la carta de libertad, tras terminar su contrato con el Leeds United.', fplPhoto: false },
  466075: { name: 'Riccardo Calafiori', shirtNumber: 33, nationality: 'Italia', biography: from('Bolonia') },
  481655: { name: 'Martín Zubimendi', shirtNumber: 36, nationality: 'España', biography: 'Llegó al Arsenal procedente de la Real Sociedad.' },
  208706: { name: 'Bruno Guimarães', shirtNumber: 39, nationality: 'Brasil', biography: from('Newcastle United'), fplPhoto: false },
  204480: { name: 'Declan Rice', shirtNumber: 41, nationality: 'Inglaterra', biography: from('West Ham United'), photo: images.rice },
  499169: { name: 'Myles Lewis-Skelly', shirtNumber: 49, nationality: 'Inglaterra', biography: ACADEMY },
  616077: { name: 'Max Dowman', shirtNumber: 56, nationality: 'Inglaterra', biography: ACADEMY },
}

/** Selección editorial de la Home: el destacado y seis más (los mismos de la Fase 4). Si alguno deja el club, no sale. */
export const homeSquad = [223340, 154561, 462424, 226597, 184029, 204480, 224117]
