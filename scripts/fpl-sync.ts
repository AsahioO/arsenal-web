/**
 * Genera el snapshot de FPL (ARCHITECTURE §10): npm run fpl:sync
 * 1. Descarga bootstrap-static y fixtures, los valida y adapta al modelo propio (mismas funciones que la app).
 * 2. Escribe src/data/fpl/snapshot.json. Si FPL falla o la respuesta no es válida, sale con código 1 y NO toca
 *    el snapshot anterior: la app sigue funcionando con él.
 * 3. Descarga el retrato de cada jugador (CDN de la Premier League, PNG), lo recorta a 4:5, lo aplana sobre
 *    #151515 y lo exporta a public/img/players/<code>-<ancho>.{avif,webp}. Fotos con copyright: uso personal,
 *    `publishable: false` (decisión del usuario, Fase 7). Las ya descargadas no se repiten (--force para rehacerlas).
 *    Sin ImageMagick o si una descarga falla, ese jugador queda sin foto y la UI pinta el retrato tipográfico.
 * 4. Descarga el escudo de cada equipo del calendario (CDN) a public/img/badges/<code>-<ancho>.{avif,webp}.
 *    Mismo criterio que las fotos: con copyright y `publishable: false`; si falta, el equipo usa su código de 3 letras.
 * Node ≥ 22.18 ejecuta TypeScript sin compilar (type stripping); sin dependencias.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fetchFplData } from '../src/services/premierLeague/client.ts'

const API = 'https://fantasy.premierleague.com/api'
/** Retratos por orden de preferencia: 500×500 (se recorta a 4:5) y, si no existe, 220×280 (ya en 4:5). */
const PHOTO_SOURCES = [
  (code: number) => ({ url: `https://resources.premierleague.com/premierleague/photos/players/250x250/p${code}.png`, crop: true, widths: [240, 400] }),
  (code: number) => ({ url: `https://resources.premierleague.com/premierleague25/photos/players/110x140/${code}.png`, crop: false, widths: [220] }),
]
/** Escudos de equipo: el CDN sirve 200×200 con transparencia; se exportan estos anchos. */
const CREST_URL = (code: number) => `https://resources.premierleague.com/premierleague/badges/t${code}.png`
const CREST_WIDTHS = [50, 100, 200]
const SNAPSHOT = 'src/data/fpl/snapshot.json'
const PHOTOS = 'public/img/players'
const BADGES = 'public/img/badges'
const force = process.argv.includes('--force')

const data = await fetchFplData(API, 20_000).catch((err: Error) => {
  console.error(`FPL no disponible: ${err.message}\nSe conserva el snapshot anterior.`)
  process.exit(1)
})
if (!data.players.length) console.warn('Aviso: FPL no tiene jugadores del equipo (¿cambio de temporada?). La UI mostrará la plantilla vacía.')
if (data.invalid) console.warn(`Aviso: ${data.invalid} entradas inválidas descartadas.`)

let magick = true
try {
  execFileSync('magick', ['-version'], { stdio: 'ignore' })
} catch {
  magick = false
  console.warn('Aviso: sin ImageMagick no se generan fotos; se usará el retrato tipográfico.')
}

mkdirSync(PHOTOS, { recursive: true })
mkdirSync(BADGES, { recursive: true })
const tmp = mkdtempSync(join(tmpdir(), 'fpl-photos-'))
const photos: { code: number; widths: number[] }[] = []
const files = (code: number, widths: number[]) => widths.flatMap((w) => ['avif', 'webp'].map((ext) => join(PHOTOS, `${code}-${w}.${ext}`)))
for (const p of magick ? data.players : []) {
  const done = PHOTO_SOURCES.map((src) => src(p.code).widths).find((widths) => files(p.code, widths).every((f) => existsSync(f)))
  if (!force && done) {
    photos.push({ code: p.code, widths: done })
    continue
  }
  const errors: string[] = []
  for (const source of PHOTO_SOURCES) {
    const { url, crop, widths } = source(p.code)
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000) })
      if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) throw new Error(`HTTP ${res.status}`)
      const png = join(tmp, `${p.code}.png`)
      writeFileSync(png, Buffer.from(await res.arrayBuffer()))
      for (const w of widths) {
        const args = [png, '-background', '#151515', '-alpha', 'remove', '-alpha', 'off', ...(crop ? ['-gravity', 'center', '-crop', '400x500+0+0', '+repage'] : []), '-strip', '-resize', `${w}x`]
        execFileSync('magick', [...args, '-quality', '50', join(PHOTOS, `${p.code}-${w}.avif`)])
        execFileSync('magick', [...args, '-quality', '75', join(PHOTOS, `${p.code}-${w}.webp`)])
      }
      photos.push({ code: p.code, widths })
      break
    } catch (err) {
      errors.push((err as Error).message)
    }
  }
  if (!photos.some((f) => f.code === p.code)) console.warn(`Aviso: sin foto para ${p.secondName} (${p.code}): ${errors.join(', ')}`)
}

/** Equipos que aparecen en el calendario (el Arsenal incluido, por si cambia de escudo). */
const crestCodes = new Set<number>()
for (const m of data.matches) for (const team of [m.homeTeam, m.awayTeam]) if (team.code) crestCodes.add(team.code)

const badges: { code: number; widths: number[] }[] = []
const badgeFiles = (code: number, widths: number[]) => widths.flatMap((w) => ['avif', 'webp'].map((ext) => join(BADGES, `${code}-${w}.${ext}`)))
for (const code of magick ? crestCodes : []) {
  if (!force && badgeFiles(code, CREST_WIDTHS).every((f) => existsSync(f))) {
    badges.push({ code, widths: CREST_WIDTHS })
    continue
  }
  try {
    const res = await fetch(CREST_URL(code), { signal: AbortSignal.timeout(20_000) })
    if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) throw new Error(`HTTP ${res.status}`)
    const png = join(tmp, `t${code}.png`)
    writeFileSync(png, Buffer.from(await res.arrayBuffer()))
    for (const w of CREST_WIDTHS) {
      execFileSync('magick', [png, '-strip', '-resize', `${w}x`, '-quality', '50', join(BADGES, `${code}-${w}.avif`)])
      execFileSync('magick', [png, '-strip', '-resize', `${w}x`, '-quality', '75', join(BADGES, `${code}-${w}.webp`)])
    }
    badges.push({ code, widths: CREST_WIDTHS })
  } catch (err) {
    console.warn(`Aviso: sin escudo para el equipo ${code}: ${(err as Error).message}`)
  }
}

rmSync(tmp, { recursive: true, force: true })

const { invalid: _invalid, ...snapshot } = data
writeFileSync(SNAPSHOT, JSON.stringify({ ...snapshot, photos, badges }, null, 1) + '\n')
console.log(
  `Snapshot ${snapshot.season} · ${snapshot.players.length} jugadores · ${snapshot.matches.length} partidos · ${photos.length} fotos · ${badges.length} escudos · ${snapshot.fetchedAt}`,
)
