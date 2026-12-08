/**
 * Legado (DESIGN.md §8). Procedencia: «histórico». Solo hechos verificables, cada uno con su fuente; se comprobaron el
 * 2026-12-03 contra el texto de los artículos citados. Ninguna estadística de FPL se mezcla aquí: lo actual vive en
 * /plantilla y /partidos con su propia nota de procedencia.
 */
import type { Source } from './types'

export interface Milestone {
  year: number
  title: string
  text: string
  source: Source
}

export const asOf = '2026-12-03'

const W = (label: string, path: string): Source => ({ label: `Wikipedia: ${label}`, url: `https://en.wikipedia.org/wiki/${path}` })
const HISTORY_1 = W('History of Arsenal F.C. (1886–1966)', 'History_of_Arsenal_F.C._(1886%E2%80%931966)')
const HISTORY_2 = W('History of Arsenal F.C. (1966–present)', 'History_of_Arsenal_F.C._(1966%E2%80%93present)')
const HIGHBURY = W('Arsenal Stadium', 'Arsenal_Stadium')
const EMIRATES = W('Emirates Stadium', 'Emirates_Stadium')
const INVINCIBLES = W('temporada 2003–04', '2003%E2%80%9304_Arsenal_F.C._season')
const CLUB = W('Arsenal F.C.', 'Arsenal_F.C.')

/** Hitos de la Home: una selección de la cronología. */
export const milestones: Milestone[] = [
  { year: 1886, title: 'Dial Square', text: 'Trabajadores del taller Dial Square del Royal Arsenal de Woolwich fundan el club.', source: HISTORY_1 },
  { year: 1913, title: 'Highbury', text: 'El club cruza Londres hasta el Arsenal Stadium de Highbury. Primer partido el 6 de septiembre: 2–1 al Leicester Fosse.', source: HIGHBURY },
  { year: 1936, title: 'La East Stand', text: 'Se inaugura la nueva East Stand art déco, a juego con la West Stand de 1932.', source: HIGHBURY },
  { year: 2004, title: 'Los Invencibles', text: 'Campeones de liga 2003–04 sin perder: 38 partidos, 26 victorias y 12 empates.', source: INVINCIBLES },
  { year: 2006, title: 'Emirates Stadium', text: 'El 22 de julio abre el Emirates Stadium, la casa actual del club.', source: EMIRATES },
]

/** Cronología completa de /legado, en orden. */
export const timeline: Milestone[] = [
  milestones[0]!,
  { year: 1893, title: 'Woolwich Arsenal', text: 'El club pasa a llamarse Woolwich Arsenal y es el primero del sur de Inglaterra en entrar en la Football League.', source: HISTORY_1 },
  milestones[1]!,
  { year: 1919, title: 'Arsenal, a secas', text: 'Tras la Primera Guerra Mundial entra en la Primera División ampliada, de la que no ha vuelto a bajar. En noviembre adopta el nombre de Arsenal.', source: HISTORY_1 },
  { year: 1931, title: 'El primer título de liga', text: 'Con Herbert Chapman en el banquillo, el Arsenal gana la liga 1930–31, la primera de cinco en esa década.', source: CLUB },
  { year: 1932, title: 'Una estación con su nombre', text: 'El 5 de noviembre, la estación de metro Gillespie Road pasa a llamarse Arsenal, a instancias de Chapman.', source: HIGHBURY },
  milestones[2]!,
  { year: 1971, title: 'El primer doblete', text: 'Liga y FA Cup en la misma temporada, 1970–71, por primera vez en la historia del club.', source: CLUB },
  { year: 1989, title: 'Anfield', text: 'El 26 de mayo, el Arsenal necesita ganar por dos goles en Anfield en la última jornada. Michael Thomas marca el segundo en el último minuto y el título viaja a Londres.', source: HISTORY_2 },
  { year: 1994, title: 'La Recopa', text: 'Segundo título europeo del club: la Recopa de Europa de 1993–94.', source: HISTORY_2 },
  { year: 1998, title: 'El doblete de Wenger', text: 'En su primera temporada completa, Arsène Wenger gana liga y FA Cup. Repite el doblete en 2002.', source: W('Arsène Wenger', 'Ars%C3%A8ne_Wenger') },
  milestones[3]!,
  { year: 2006, title: 'Adiós a Highbury', text: 'El 7 de mayo, contra el Wigan Athletic, se juega el último partido en Highbury. El estadio se convierte en las viviendas de Highbury Square.', source: HIGHBURY },
  milestones[4]!,
  { year: 2026, title: 'Campeones otra vez', text: 'El 19 de mayo, el Arsenal asegura su 14.º título de liga, el primero desde 2003–04, con Mikel Arteta en el banquillo. Ese mismo mes pierde la final de la Champions League ante el PSG en los penaltis.', source: CLUB },
]

/** Los dos estadios: texto propio sobre hechos de la fuente. */
export const stadiums = {
  highbury: {
    title: 'Highbury',
    years: '1913–2006',
    paragraphs: [
      'Archibald Leitch diseñó el estadio original, levantado a toda prisa durante el verano de 1913 junto a la estación de Gillespie Road. Fue la casa del Arsenal entre el 6 de septiembre de 1913 y el 7 de mayo de 2006.',
      'En los años treinta, Claude Ferrier y William Binnie lo rehicieron en estilo art déco: la West Stand abrió en 1932 y la East Stand en 1936. La East Stand está protegida como edificio de grado II.',
      'Tras el último partido, la Clock End y la North Bank se derribaron. Las fachadas de la East y la West se integraron en Highbury Square, un conjunto de viviendas.',
    ],
    source: HIGHBURY,
  },
  emirates: {
    title: 'Emirates Stadium',
    years: 'Desde 2006',
    paragraphs: [
      'El club compró en 2000 un polígono industrial y de residuos en Ashburton Grove, a unos pasos de Highbury. El estadio se terminó en 2006 y costó 390 millones de libras.',
      'Abrió el 22 de julio de 2006 con el partido homenaje a Dennis Bergkamp contra el Ajax. El primer partido de liga fue un 1–1 contra el Aston Villa, el 19 de agosto.',
      'Tiene capacidad para 60.704 espectadores.',
    ],
    source: EMIRATES,
  },
}

/** Los Invencibles: cifras de la liga 2003–04. */
export const invincibles = {
  figures: [
    { value: 38, label: 'partidos' },
    { value: 26, label: 'victorias' },
    { value: 12, label: 'empates' },
    { value: 0, label: 'derrotas' },
  ],
  paragraphs: [
    'Ningún equipo había terminado una liga inglesa sin perder desde el Preston North End de 1888–89. La Premier League encargó un trofeo de oro para conmemorarlo.',
    'La racha siguió en la temporada siguiente hasta los 49 partidos de liga sin derrota, un récord.',
  ],
  source: INVINCIBLES,
}

export interface Figure {
  name: string
  role: string
  years: string
  text: string
  source: Source
}

export const figures: Figure[] = [
  {
    name: 'Herbert Chapman',
    role: 'Entrenador',
    years: '1925–1934',
    text: 'Ganó las primeras ligas del club y convenció al metro de Londres para rebautizar la estación de Gillespie Road como Arsenal. Murió en enero de 1934, siendo todavía entrenador.',
    source: W('Herbert Chapman', 'Herbert_Chapman'),
  },
  {
    name: 'Tony Adams',
    role: 'Defensa y capitán',
    years: 'Toda su carrera',
    text: 'Conocido como «Mr. Arsenal», jugó 19 años en el club, 672 partidos. Es el único que ha capitaneado un equipo campeón de liga en tres décadas distintas.',
    source: W('Tony Adams', 'Tony_Adams'),
  },
  {
    name: 'Arsène Wenger',
    role: 'Entrenador',
    years: '1996–2018',
    text: 'Primer entrenador extranjero en ganar el doblete de Premier League y FA Cup, en 1998, y lo repitió en 2002. Con siete títulos es el entrenador con más FA Cups.',
    source: W('Arsène Wenger', 'Ars%C3%A8ne_Wenger'),
  },
  {
    name: 'Dennis Bergkamp',
    role: 'Delantero',
    years: '1995–2006',
    text: 'Llegó desde el Inter de Milán en 1995. Su partido homenaje, contra el Ajax, fue el primero que se jugó en el Emirates.',
    source: W('Dennis Bergkamp', 'Dennis_Bergkamp'),
  },
  {
    name: 'Thierry Henry',
    role: 'Delantero',
    years: '1999–2007, 2012',
    text: 'Máximo goleador de la historia del club, con 228 goles.',
    source: W('Thierry Henry', 'Thierry_Henry'),
  },
]

/** Todas las fuentes de la página, sin repetir, para la nota final. */
export const sources: Source[] = [...new Map([...timeline, ...figures, stadiums.highbury, stadiums.emirates, invincibles].map((x) => [x.source.url, x.source])).values()]
