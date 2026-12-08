import { images } from './images'
import type { Source, Story } from './types'
export const asOf = '2026-12-03'

const AUTHOR = 'Redacción de THE GUNNERS (pieza del proyecto)'
const EMIRATES: Source = { label: 'Wikipedia: Emirates Stadium', url: 'https://en.wikipedia.org/wiki/Emirates_Stadium' }
const HIGHBURY: Source = { label: 'Wikipedia: Arsenal Stadium', url: 'https://en.wikipedia.org/wiki/Arsenal_Stadium' }

export const stories: Story[] = [
  {
    slug: 'veinte-anos-en-ashburton-grove',
    category: 'Pieza del proyecto',
    title: 'Veinte años en Ashburton Grove',
    standfirst:
      'El Emirates abrió en julio de 2006 a unos pasos de Highbury. Dos décadas después, 60.704 asientos y un barrio que aprendió a vivir alrededor de la grada.',
    image: images.emiratesAereo,
    caption: 'El Emirates visto desde el aire, con las vías del tren a un lado y las calles de Holloway al otro.',
    author: AUTHOR,
    publishedAt: '2026-12-03',
    body: [
      'Antes de que hubiera estadio, Ashburton Grove era un polígono industrial con una planta de residuos. El club lo compró en 2000, buscando una salida a un Highbury que se había quedado pequeño, y un año después el ayuntamiento aprobó el proyecto.',
      'La obra terminó en 2006 y costó 390 millones de libras. El 22 de julio de ese año, el partido homenaje a Dennis Bergkamp contra el Ajax estrenó el césped. Menos de un mes después llegó la liga: 1–1 contra el Aston Villa.',
      'Desde arriba se entiende lo que significó el traslado. El estadio no se fue lejos: sigue en el mismo norte de Londres, encajado entre las vías y las casas, a un paseo del viejo campo. El barrio que antes caminaba hacia Highbury camina ahora unas calles más allá.',
      'Hoy caben 60.704 personas. Es una cifra que dice poco hasta que se llena.',
    ],
    sources: [EMIRATES],
  },
  {
    slug: 'el-estadio-en-silencio',
    category: 'Pieza del proyecto',
    title: 'El estadio en silencio',
    standfirst: 'Lo que queda del día de partido cuando se apagan los cánticos: rojo, césped y espera.',
    image: images.estadioVacio,
    caption: 'El interior del Emirates sin público.',
    author: AUTHOR,
    publishedAt: '2026-12-03',
    body: [
      'Un estadio vacío enseña lo que el partido tapa. Las gradas rojas, una fila detrás de otra, hasta la cubierta. El césped segado a rayas. El cielo, que en el Emirates entra por el centro abierto del techo.',
      'Caben 60.704 personas y en esta foto no hay ninguna. Esa es toda la pieza: el sitio esperando a que vuelva el ruido.',
    ],
    sources: [EMIRATES],
  },
  {
    slug: 'donde-cuelgan-las-camisetas',
    category: 'Pieza del proyecto',
    title: 'Donde cuelgan las camisetas',
    standfirst: 'Un recorrido por el vestuario local antes de que llegue nadie.',
    image: images.vestuario,
    caption: 'El vestuario local del Emirates, con las camisetas colgadas en las taquillas.',
    author: AUTHOR,
    publishedAt: '2026-12-03',
    body: [
      'Cada camiseta en su taquilla, cada taquilla con su nombre. Nadie se ha sentado todavía. Es el único momento del día en que el vestuario está ordenado.',
      'La foto no necesita más contexto que ese: el sitio donde un equipo se convierte en equipo, unos minutos antes de salir.',
    ],
  },
  {
    slug: 'de-highbury-a-highbury-square',
    category: 'Pieza del proyecto',
    title: 'De Highbury a Highbury Square',
    standfirst: 'Cuando el Arsenal se fue, el estadio no desapareció del todo: sus fachadas art déco siguen en pie, con viviendas detrás.',
    image: images.highburyEastStand,
    caption: 'La fachada de la East Stand en 2024, con el rótulo «Arsenal Stadium» todavía sobre la entrada.',
    author: AUTHOR,
    publishedAt: '2026-12-03',
    body: [
      'Highbury fue la casa del Arsenal durante casi 93 años, entre el 6 de septiembre de 1913 y el 7 de mayo de 2006. El último partido, contra el Wigan Athletic, cerró la temporada y el estadio.',
      'Lo más reconocible del campo eran sus dos tribunas art déco, diseñadas por Claude Ferrier y William Binnie: la West Stand abrió en 1932 y la East Stand en 1936. Cuando llegó el derribo, la Clock End y la North Bank cayeron, pero las fachadas de las dos tribunas se quedaron.',
      'La East Stand está protegida como edificio de grado II, y por eso sigue ahí. Detrás de ella ya no hay grada, sino Highbury Square, un conjunto de viviendas que ocupa el lugar del antiguo campo.',
      'La foto lo resume: un muro blanco, ventanales rojos y un nombre que ya no anuncia partidos.',
    ],
    sources: [HIGHBURY],
  },
]

/** Fuentes de las piezas, sin repetir (para la nota del índice y de la Home). */
export const sources: Source[] = [...new Map(stories.flatMap((s) => s.sources ?? []).map((s) => [s.url, s])).values()]
