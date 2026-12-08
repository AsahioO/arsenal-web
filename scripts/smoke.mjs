/**
 * Smoke test (Fases 2 y 3), sin dependencias: Chromium headless controlado por CDP con el WebSocket de Node.
 *   CHROME=/ruta/a/chrome npm run smoke      (requiere `npm run build` antes)
 * Comprueba: rutas y alias en el build de producción, recarga directa, navegación en cliente con reseteo
 * de scroll, carga de fuentes por ruta, errores de consola, registro de plugins GSAP, ciclo de vida de
 * useGsap (scope, matchMedia y limpieza) y Lenis con/sin reduced-motion (contra el servidor de desarrollo,
 * que expone los módulos de src/). Fase 3: /design-system (accesibilidad básica y desbordamiento por breakpoint),
 * menú-cortina (foco, Tab, Escape, bloqueo de scroll, navegación, reduced-motion) y useCountdown.
 * Fase 4: Home (secciones, imágenes, desbordamiento, CLS, enlaces, estados vacíos de Matchday,
 * reduced-motion) y el próximo partido del menú.
 * Fase 5: cortina entre rutas (sin destello, navegación rápida, atrás/adelante, menú abierto, navegación abortada),
 * preloader, estado final de hero y revelados, header al hacer scroll, reduced-motion y ScrollTriggers sin fugas.
 * Fase 6: cursor propio, magnetismo, lista con retrato flotante (ratón y teclado), profundidad del hero, reduced-motion,
 * alternativa táctil y fugas de listeners y animaciones. Usa una segunda instancia de Chromium con puntero fino
 * (--blink-settings): Emulation.setEmulatedMedia no emula `pointer` ni `hover`.
 * Fase 7: servicios FPL con JSON sintético (Node importa los .ts), snapshot, /plantilla (filtro), fichas, /partidos,
 * refresco en vivo y caché con el dominio Fetch de CDP (éxito, caché fresca, fallo con respaldo, cambio de temporada),
 * páginas internas (accesibilidad básica, desbordamiento, reduced-motion) y créditos de las fotos.
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const CHROME = process.env.CHROME
if (!CHROME) throw new Error('Define CHROME con la ruta a un binario de Chromium/Chrome')

const PREVIEW = 'http://localhost:4173'
const DEV = 'http://localhost:5179'
const DEBUG_PORT = 9333
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const children = []
const profile = mkdtempSync(join(tmpdir(), 'gunners-smoke-'))
const fineProfile = mkdtempSync(join(tmpdir(), 'gunners-smoke-fine-'))
const FINE_PORT = 9335

function start(cmd, args) {
  const child = spawn(cmd, args, { stdio: 'ignore' })
  children.push(child)
  return child
}

async function waitFor(fn, label, timeout = 8000) {
  const end = Date.now() + timeout
  for (;;) {
    try {
      const v = await fn()
      if (v) return v
    } catch {}
    if (Date.now() > end) throw new Error(`Timeout esperando: ${label}`)
    await sleep(100)
  }
}

async function cdp(port = DEBUG_PORT) {
  const targets = await waitFor(async () => (await fetch(`http://127.0.0.1:${port}/json/list`)).json(), 'chrome')
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
  await new Promise((r) => ws.addEventListener('open', r, { once: true }))
  let id = 0
  const pending = new Map()
  const listeners = []
  ws.addEventListener('message', ({ data }) => {
    const msg = JSON.parse(data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result)
    } else if (msg.method) listeners.forEach((l) => l(msg))
  })
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject })
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }
  return { send, evaluate, on: (fn) => listeners.push(fn), close: () => ws.close() }
}

let failures = 0
async function check(label, fn) {
  try {
    await fn()
    console.log(`  ok  ${label}`)
  } catch (err) {
    failures++
    console.log(`  FAIL ${label}\n       ${err.message.slice(0, 800).replaceAll('\n', '\n       ')}`)
  }
}

try {
  start('npx', ['vite', 'preview', '--port', '4173', '--strictPort'])
  // --bypass-lock: Vite 8 rechaza un segundo dev server del proyecto; el del smoke usa su propio puerto y puede convivir con `npm run dev`.
  start('npx', ['vite', '--port', '5179', '--strictPort', '--bypass-lock'])
  start(CHROME, ['--headless=new', `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--window-size=1440,900', 'about:blank'])
  await waitFor(() => fetch(PREVIEW).then((r) => r.ok), 'vite preview')
  await waitFor(() => fetch(DEV).then((r) => r.ok), 'vite dev')

  const page = await cdp()
  const errors = []
  const requests = []
  page.on(({ method, params }) => {
    if (method === 'Runtime.exceptionThrown') {
      // Headless puede cargar extensiones internas del navegador: no son errores del sitio.
      if (!params.exceptionDetails.url?.startsWith('chrome-extension://')) errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text)
    }
    if (method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(params.type)) errors.push(`console.${params.type}: ${params.args.map((a) => a.value ?? a.description).join(' ')}`)
    if (method === 'Log.entryAdded' && params.entry.level === 'error') errors.push(`${params.entry.text} ${params.entry.url ?? ''}`)
    if (method === 'Network.requestWillBeSent') requests.push(params.request.url)
  })
  for (const domain of ['Runtime', 'Log', 'Network', 'Page']) await page.send(`${domain}.enable`)
  await page.send('Network.setCacheDisabled', { cacheDisabled: true })
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })

  const h1 = () => page.evaluate(`document.querySelector('h1')?.textContent.trim()`)
  async function load(url) {
    requests.length = 0
    await page.send('Page.navigate', { url })
    await waitFor(h1, `h1 en ${url}`)
    await page.evaluate('document.fonts.ready.then(() => true)')
  }

  console.log('\nRutas (build de producción, recarga directa)')
  // Fase 7: las fichas con un slug inexistente muestran su propio h1 de «no encontrado» (antes, el placeholder).
  const routes = [
    ['/', 'Más allá del fútbol'],
    ['/plantilla', 'La plantilla'],
    ['/plantilla/ejemplo', 'Jugador no encontrado'],
    ['/partidos', 'Día de partido'],
    ['/historias', 'Historias'],
    ['/historias/ejemplo', 'Historia no encontrada'],
    ['/legado', 'Legado'],
    ['/squad', 'La plantilla'],
    ['/squad/ejemplo', 'Jugador no encontrado'],
    ['/matchday', 'Día de partido'],
    ['/stories', 'Historias'],
    ['/heritage', 'Legado'],
    ['/no-existe', 'Página no encontrada'],
  ]
  for (const [path, title] of routes) {
    await check(`${path} → "${title}"`, async () => {
      await load(PREVIEW + path)
      assert.equal(await h1(), title)
      const gothic = requests.some((u) => u.includes('grenze-gotisch'))
      // La gótica solo viaja con Legado: su ruta y la sección Legado de la Home.
      assert.equal(gothic, title === 'Legado' || path === '/', `gótica cargada: ${gothic}`)
    })
  }

  console.log('\nFuentes y slug')
  await check('Archivo y Atkinson cargadas en el home; la gótica no fuera de Legado', async () => {
    await load(PREVIEW + '/')
    const loaded = await page.evaluate(`[...document.fonts].filter(f => f.status === 'loaded').map(f => f.family)`)
    assert.ok(loaded.some((f) => f.includes('Archivo')), loaded.join())
    assert.ok(loaded.some((f) => f.includes('Atkinson')), loaded.join())
    await load(PREVIEW + '/plantilla')
    const inner = await page.evaluate(`[...document.fonts].filter(f => f.status === 'loaded').map(f => f.family)`)
    assert.ok(!inner.some((f) => f.includes('Grenze')), inner.join())
    await load(PREVIEW + '/')
    assert.ok(requests.filter((u) => u.includes('archivo-latin')).length === 1, 'Archivo se pide una sola vez (preload + CSS)')
  })
  await check('Grenze Gotisch cargada en /legado', async () => {
    await load(PREVIEW + '/legado')
    assert.ok(await page.evaluate(`document.fonts.check('400 48px "Grenze Gotisch Variable"')`))
  })
  await check('el slug llega a la vista', async () => {
    await load(PREVIEW + '/plantilla/bukayo-saka')
    assert.equal(await h1(), 'Bukayo Saka')
  })

  console.log('\nNavegación en cliente')
  await check('clic en enlace: cambia vista y título, scroll vuelve a 0', async () => {
    await load(PREVIEW + '/')
    await page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
    await waitFor(() => page.evaluate('window.scrollY > 0'), 'scroll hacia abajo')
    await page.evaluate(`document.querySelector('a[href="/partidos"]').click()`)
    await waitFor(async () => (await h1()) === 'Día de partido', 'vista partidos')
    await waitFor(() => page.evaluate('window.scrollY === 0'), 'scroll reseteado')
    assert.equal(await page.evaluate('document.title'), 'Día de partido | THE GUNNERS')
    assert.equal(await page.evaluate('location.pathname'), '/partidos')
  })

  console.log('\nGSAP, useGsap y Lenis (servidor de desarrollo)')
  await load(DEV + '/')
  const mods = `
    const vueUrl = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/.vite/deps/vue.js'));
    const { createApp, h, ref } = await import(vueUrl);
    const { gsap, ScrollTrigger, SplitText, Flip } = await import('/src/animations/gsap.ts');
    const { useGsap } = await import('/src/composables/useGsap.ts');
    const { useLenis } = await import('/src/composables/useLenis.ts');`
  await check('plugins registrados y funcionales', async () => {
    const r = await page.evaluate(`(async () => { ${mods}
      const { Observer } = await import('/src/animations/gsap.ts');
      const p = document.createElement('p'); p.textContent = 'Uno dos tres'; document.body.append(p);
      const split = SplitText.create(p, { type: 'lines', mask: 'lines' });
      const lines = split.lines.length, masked = split.masks.length === lines;
      const flip = Flip.getState(p).elementStates.length;
      const obs = Observer.create({ target: p, type: 'pointer' }); const observer = obs.isEnabled; obs.kill();
      const st = ScrollTrigger.create({ trigger: p }); const trigger = ScrollTrigger.getAll().includes(st); st.kill();
      const tween = gsap.to(p, { scrollTrigger: p, x: 1 }); const pluginHooked = !!tween.scrollTrigger; tween.scrollTrigger.kill(); tween.kill();
      split.revert(); p.remove();
      return { lines, masked, flip, observer, trigger, pluginHooked };
    })()`)
    assert.deepEqual(r, { lines: 1, masked: true, flip: 1, observer: true, trigger: true, pluginHooked: true })
  })
  await check('useGsap: scope, condiciones, re-ejecución por matchMedia y limpieza al desmontar', async () => {
    const mount = await page.evaluate(`(async () => { ${mods}
      const outside = document.createElement('div'); outside.className = 'box'; document.body.append(outside);
      const host = document.createElement('div'); document.body.append(host);
      // Se cuentan solo los triggers del componente de prueba: la Home de fondo también crea y revierte los suyos al cambiar de breakpoint.
      const t = window.__t = { runs: 0, cond: null, outside, host, own: () => ScrollTrigger.getAll().filter((s) => s.trigger === t.inner).length };
      const Comp = { setup() {
        const scope = ref(null);
        useGsap(scope, (media) => { t.runs++; t.cond = media;
          gsap.to('.box', { x: 100, duration: 10 });
          ScrollTrigger.create({ trigger: '.box', start: 'top bottom' });
        });
        return () => h('div', { ref: scope }, [h('div', { class: 'box' })]);
      } };
      t.app = createApp(Comp); t.app.mount(host); t.inner = host.querySelector('.box');
      return { runs: t.runs, cond: t.cond, triggers: t.own(),
               innerTweens: gsap.getTweensOf(t.inner).length, outsideTweens: gsap.getTweensOf(outside).length };
    })()`)
    assert.equal(mount.runs, 1)
    assert.deepEqual(mount.cond, { desktop: true, tablet: false, mobile: false, reduceMotion: false, finePointer: mount.cond.finePointer })
    assert.equal(mount.triggers, 1)
    assert.equal(mount.innerTweens, 1)
    assert.equal(mount.outsideTweens, 0, 'el selector se escapó del scope')

    await page.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    await waitFor(() => page.evaluate('window.__t.runs === 2'), 're-ejecución al pasar a móvil')
    const m = await page.evaluate(`(async () => { ${mods} return { cond: __t.cond, triggers: __t.own() }; })()`)
    assert.equal(m.cond.mobile, true)
    assert.equal(m.cond.desktop, false)
    assert.equal(m.triggers, 1, 'el trigger anterior no se revirtió')

    const un = await page.evaluate(`(async () => { ${mods}
      __t.app.unmount();
      return { triggers: __t.own(), tweens: gsap.getTweensOf(__t.inner).length };
    })()`)
    assert.deepEqual(un, { triggers: 0, tweens: 0 })
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  })
  await check('Lenis activo por defecto, desactivado con reduced-motion y restaurado al volver', async () => {
    await load(DEV + '/')
    const lenisOn = () => page.evaluate(`(async () => { ${mods} return !!useLenis().lenis && document.documentElement.classList.contains('lenis'); })()`)
    assert.equal(await lenisOn(), true)
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await waitFor(async () => (await lenisOn()) === false, 'Lenis destruido')
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
    await waitFor(lenisOn, 'Lenis recreado')
  })
  await check('Lenis.stop/start (menú) y resetScroll', async () => {
    const r = await page.evaluate(`(async () => { ${mods}
      const l = useLenis(); l.stop(); const stopped = l.lenis.isStopped; l.start();
      window.scrollTo(0, 100);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const scrolled = window.scrollY; l.resetScroll();
      return { stopped, started: !l.lenis.isStopped, scrolled: scrolled > 0, y: window.scrollY };
    })()`)
    assert.deepEqual(r, { stopped: true, started: true, scrolled: true, y: 0 })
  })
  await check('reduced-motion desde la carga: sin Lenis, scroll nativo', async () => {
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await load(DEV + '/plantilla')
    assert.equal(await page.evaluate(`(async () => { ${mods} return useLenis().lenis; })()`), null)
    await page.send('Emulation.setEmulatedMedia', { features: [] })
  })

  console.log('\nFase 3: design system, menú y reloj (build de producción)')
  const key = async (k, code, vk) => {
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk })
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk })
  }
  const menuState = () =>
    page.evaluate(`(() => {
      const d = document.getElementById('site-menu'), btn = document.querySelector('header .menu-btn');
      const a = document.activeElement;
      return { open: d.open, expanded: btn.getAttribute('aria-expanded'), focusInside: d.contains(a),
               focusOnPageOutside: !!a && a !== document.body && !d.contains(a),
               focusOnButton: document.activeElement === btn, overflow: getComputedStyle(document.documentElement).overflow,
               lenisStopped: document.documentElement.classList.contains('lenis-stopped') };
    })()`)
  const openMenuFromHeader = () => page.evaluate(`(() => { const b = document.querySelector('header .menu-btn'); b.focus(); b.click(); })()`)

  await check('/design-system: un h1, alt en imágenes, nombres accesibles, ids únicos, lang', async () => {
    await load(PREVIEW + '/design-system')
    const r = await page.evaluate(`(() => {
      const named = (el) => (el.getAttribute('aria-label') || el.textContent).trim().length > 0;
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
      return {
        h1: document.querySelectorAll('h1').length,
        imgsWithoutAlt: [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).length,
        unnamed: [...document.querySelectorAll('a, button')].filter(e => !named(e)).map(e => e.outerHTML.slice(0, 80)),
        dupIds: ids.filter((id, i) => ids.indexOf(id) !== i),
        lang: document.documentElement.lang,
        categories: document.querySelectorAll('nav[aria-label="Categorías"] a').length,
      };
    })()`)
    assert.deepEqual(r, { h1: 1, imgsWithoutAlt: 0, unnamed: [], dupIds: [], lang: 'es', categories: 8 })
  })
  await check('/design-system sin desbordamiento horizontal a 1440, 1024, 768 y 390', async () => {
    const over = []
    for (const [width, height, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true]]) {
      await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
      await sleep(300)
      const sw = await page.evaluate('document.documentElement.scrollWidth')
      if (sw > width) over.push(`${width}px → scrollWidth ${sw}`)
    }
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    assert.deepEqual(over, [])
  })
  await check('menú: abre, foco dentro, scroll bloqueado; Tab no llega a la página; Escape cierra y devuelve el foco', async () => {
    await load(PREVIEW + '/design-system')
    await openMenuFromHeader()
    await waitFor(async () => (await menuState()).open, 'menú abierto')
    const opened = await menuState()
    assert.deepEqual(opened, { open: true, expanded: 'true', focusInside: true, focusOnPageOutside: false, focusOnButton: false, overflow: 'hidden', lenisStopped: true })
    // <dialog> modal: el resto de la página es inerte. Tras el último enlace el foco puede pasar a la UI
    // del navegador (activeElement = body) y vuelve al menú; nunca a un elemento de la página detrás.
    let returned = false
    for (let i = 0; i < 9; i++) {
      await key('Tab', 'Tab', 9)
      const st = await menuState()
      assert.ok(!st.focusOnPageOutside, `el foco llegó a la página tras ${i + 1} Tab`)
      if (i > 6 && st.focusInside) returned = true
    }
    assert.ok(returned, 'el foco no volvió al menú tras recorrerlo')
    await key('Escape', 'Escape', 27)
    await waitFor(async () => !(await menuState()).open, 'menú cerrado')
    const closed = await menuState()
    assert.deepEqual(closed, { open: false, expanded: 'false', focusInside: false, focusOnPageOutside: true, focusOnButton: true, overflow: 'visible', lenisStopped: false })
  })
  await check('menú: un destino navega y cierra el menú', async () => {
    await openMenuFromHeader()
    await waitFor(async () => (await menuState()).open, 'menú abierto')
    await page.evaluate(`document.querySelector('#site-menu a.menu__link[href="/plantilla"]').click()`)
    await waitFor(async () => (await h1()) === 'La plantilla', 'vista plantilla')
    await waitFor(async () => !(await menuState()).open, 'menú cerrado tras navegar')
    assert.equal(await page.evaluate('location.pathname'), '/plantilla')
    assert.equal((await menuState()).overflow, 'visible')
  })
  await check('menú con reduced-motion: abre y cierra (fundido), foco devuelto', async () => {
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await load(PREVIEW + '/design-system')
    await openMenuFromHeader()
    await waitFor(async () => (await menuState()).open, 'menú abierto')
    assert.equal((await menuState()).overflow, 'hidden')
    await key('Escape', 'Escape', 27)
    await waitFor(async () => !(await menuState()).open, 'menú cerrado')
    assert.equal((await menuState()).focusOnButton, true)
    await page.send('Emulation.setEmulatedMedia', { features: [] })
  })
  await check('useCountdown: cálculo correcto, se detiene en cero y limpia el intervalo al desmontar', async () => {
    await load(DEV + '/')
    const r = await page.evaluate(`(async () => {
      const vueUrl = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/.vite/deps/vue.js'));
      const { createApp, h } = await import(vueUrl);
      const { timeLeft, useCountdown } = await import('/src/composables/useCountdown.ts');
      const now = Date.UTC(2026, 0, 1);
      const calc = timeLeft(now + ((4 * 24 + 12) * 3600 + 37 * 60 + 9) * 1000, now);
      const past = timeLeft(now - 1000, now);
      const mount = (target) => { const s = {}; const host = document.createElement('div'); document.body.append(host);
        const app = createApp({ setup() { Object.assign(s, useCountdown(target, () => (s.completed = true))); return () => h('i') } });
        app.mount(host); return { s, app, host }; };
      const live = mount(Date.now() + 60_000);
      const runningBefore = live.s.isRunning();
      live.app.unmount(); live.host.remove();
      const done = mount(Date.now() - 1);
      const r = { calc: [calc.days, calc.hours, calc.minutes, calc.seconds], past: past.total, runningBefore,
                  runningAfterUnmount: live.s.isRunning(), pastRunning: done.s.isRunning(), completed: !!done.s.completed };
      done.app.unmount(); done.host.remove();
      return r;
    })()`)
    assert.deepEqual(r, { calc: [4, 12, 37, 9], past: 0, runningBefore: true, runningAfterUnmount: false, pastRunning: false, completed: true })
  })

  console.log('\nFase 4: Home')
  const scrollThrough = () =>
    page.evaluate(`(async () => {
      const step = innerHeight / 2;
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60));
      }
      await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
      window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 300));
      return true;
    })()`)

  await check('Home: un h1, las 6 secciones y lang', async () => {
    await load(PREVIEW + '/')
    const r = await page.evaluate(`(() => ({
      h1: document.querySelectorAll('h1').length,
      sections: ['#hero-title', '#partido', '#squad-title', '#stories-title', '#heritage-title', 'body > #app > footer, footer.footer']
        .filter(s => !document.querySelector(s)),
      lang: document.documentElement.lang,
    }))()`)
    assert.deepEqual(r, { h1: 1, sections: [], lang: 'es' })
  })
  await check('Home: imágenes con alt, width/height; hero eager + fetchpriority high en AVIF; resto lazy', async () => {
    await load(PREVIEW + '/')
    const r = await page.evaluate(`(() => {
      const imgs = [...document.querySelectorAll('main img')];
      const hero = document.querySelector('.hero img');
      return {
        total: imgs.length,
        bad: imgs.filter(i => !i.alt.trim() || !i.getAttribute('width') || !i.getAttribute('height')).map(i => i.src.slice(-40)),
        hero: [hero.loading, hero.getAttribute('fetchpriority'), hero.currentSrc.includes('.avif')],
        notLazy: imgs.filter(i => i !== hero && i.loading !== 'lazy').length,
      };
    })()`)
    assert.deepEqual(r, { total: 18 /* Fase 7: 12; + escudo local y del rival en cada una de las 3 tarjetas de la Home */, bad: [], hero: ['eager', 'high', true], notLazy: 0 })
  })
  await check('Home sin desbordamiento horizontal a 1440, 1024, 768 y 390', async () => {
    const over = []
    for (const [width, height, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true]]) {
      await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
      await sleep(300)
      const sw = await page.evaluate('document.documentElement.scrollWidth')
      if (sw > width) over.push(`${width}px → scrollWidth ${sw}`)
    }
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    assert.deepEqual(over, [])
  })
  await check('Home: CLS < 0,1 al cargar y recorrer la página (1440 y 390)', async () => {
    const results = []
    for (const [width, height, mobile] of [[1440, 900, false], [390, 844, true]]) {
      await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
      await load(PREVIEW + '/')
      await scrollThrough()
      const cls = await page.evaluate(`new Promise(r => {
        let sum = 0;
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) sum += e.value }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => r(sum), 200);
      })`)
      results.push([width, Math.round(cls * 1000) / 1000])
    }
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    assert.ok(results.every(([, v]) => v < 0.1), JSON.stringify(results))
  })
  await check('Home: tras recorrerla, todas las fotos quedan reveladas (sin clip-path pendiente)', async () => {
    await load(PREVIEW + '/')
    await scrollThrough()
    await sleep(1600)
    const hidden = await page.evaluate(`[...document.querySelectorAll('.reveal__frame')]
      .filter(f => { const c = getComputedStyle(f).clipPath; return c !== 'none' && !/inset\\(0(px)? 0%? ?0?(px)?/.test(c) && c !== 'inset(0px)' }).length`)
    assert.equal(hidden, 0)
  })
  await check('Home: enlaces internos resuelven a rutas existentes; externos con rel=noopener; ancla #partido existe', async () => {
    await load(DEV + '/')
    const r = await page.evaluate(`(async () => {
      const { router } = await import('/src/router/index.ts');
      const links = [...document.querySelectorAll('a[href]')];
      const internal = links.map(a => a.getAttribute('href')).filter(h => h.startsWith('/'));
      return {
        internal: internal.length,
        broken: internal.filter(h => router.resolve(h).name === 'not-found'),
        externalNoRel: links.filter(a => /^https?:/.test(a.getAttribute('href')) && !(a.rel || '').includes('noopener')).map(a => a.href),
        anchors: links.map(a => a.getAttribute('href')).filter(h => h.startsWith('#')).filter(h => !document.querySelector(h)),
      };
    })()`)
    assert.ok(r.internal > 10, `solo ${r.internal} enlaces internos`)
    assert.deepEqual({ broken: r.broken, externalNoRel: r.externalNoRel, anchors: r.anchors }, { broken: [], externalNoRel: [], anchors: [] })
  })
  await check('Matchday: estados sin partido, partido empezado, sin resultados y con cuenta regresiva', async () => {
    await load(DEV + '/')
    const r = await page.evaluate(`(async () => {
      const vueUrl = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/.vite/deps/vue.js'));
      const { createApp, h } = await import(vueUrl);
      const Comp = (await import('/src/components/home/HomeMatchday.vue')).default;
      const team = (n) => ({ name: n, short: n.slice(0, 3).toUpperCase() });
      const match = (offset) => ({ id: 1, homeTeam: team('Local'), awayTeam: team('Visitante'), competition: 'Prueba', kickoffTime: new Date(Date.now() + offset).toISOString(), status: 'scheduled', gameweek: 1 });
      const render = (props) => { const host = document.createElement('div'); document.body.append(host);
        const app = createApp({ render: () => h(Comp, { asOf: '2026-12-03', sources: [], ...props }) }); app.mount(host);
        const out = { text: host.textContent, timer: !!host.querySelector('[role=timer]') }; app.unmount(); host.remove(); return out; };
      const none = render({ match: null, results: [] });
      const past = render({ match: match(-60_000), results: [] });
      const live = render({ match: match(3_600_000), results: [] });
      return {
        none: [none.text.includes('Próximo partido por confirmar'), none.text.includes('Sin resultados verificados'), none.timer],
        past: [past.text.includes('El partido ya ha empezado'), past.timer],
        live: [live.timer, live.text.includes('Programado')],
      };
    })()`)
    assert.deepEqual(r, { none: [true, true, false], past: [true, false], live: [true, true] })
  })
  await check('Home con reduced-motion: fotos visibles sin animar', async () => {
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await load(PREVIEW + '/')
    await scrollThrough()
    const r = await page.evaluate(`[...document.querySelectorAll('.reveal')].map(f => [
      getComputedStyle(f.querySelector('.reveal__frame')).clipPath,
      getComputedStyle(f.querySelector('.reveal__stripe')).transform,
    ]).filter(([clip, stripe]) => clip !== 'none' || stripe !== 'matrix(0, 0, 0, 1, 0, 0)')`)
    await page.send('Emulation.setEmulatedMedia', { features: [] })
    assert.deepEqual(r, [])
  })
  await check('menú: muestra el próximo partido y su enlace lleva a #partido', async () => {
    await load(PREVIEW + '/')
    await openMenuFromHeader()
    await waitFor(async () => (await menuState()).open, 'menú abierto')
    assert.ok(await page.evaluate(`document.querySelector('#site-menu .menu__next')?.innerText.includes('Próximo partido')`))
    await page.evaluate(`document.querySelector('#site-menu .menu__next a').click()`)
    await waitFor(async () => !(await menuState()).open, 'menú cerrado')
    await waitFor(() => page.evaluate(`Math.abs(document.getElementById('partido').getBoundingClientRect().top) < 2`), 'scroll a #partido')
  })
  await check('Home: solo las fotos de Wikimedia Commons llevan atribución', async () => {
    await load(PREVIEW + '/')
    const r = await page.evaluate(`(() => {
      const texts = [...document.querySelectorAll('.caption__attribution')].map((el) => el.innerText);
      return { count: texts.length, texts };
    })()`)
    assert.equal(r.count, 2)
    assert.ok(r.texts.some((t) => t.includes('Arne Müseler') && t.includes('CC BY-SA 3.0 DE')))
    assert.ok(r.texts.some((t) => t.includes('Matt Brown') && t.includes('CC BY 2.0')))
  })

  console.log('\nFase 5: movimiento (cortina, preloader, hero, scroll y header)')
  // scaleY de la cortina compartida (matrix(a, b, c, d, …) → d) y menú abierto.
  const curtainY = `(() => { const m = getComputedStyle(document.querySelector('.page-curtain')).transform; return m === 'none' ? 1 : +m.slice(7, -1).split(',')[3] })()`
  const curtain = () => page.evaluate(curtainY)
  // Registra, cada vez que la vista cambia en el DOM, si la cortina cubría (o el menú rojo): sin destello de la vista vieja.
  const watchSwaps = () =>
    page.evaluate(`(() => {
      window.__swaps = [];
      const app = document.getElementById('app');
      new MutationObserver((list) => {
        if (!list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && !n.classList.contains('preloader')))) return;
        window.__swaps.push({ path: location.pathname, y: ${curtainY}, menu: document.getElementById('site-menu').open });
      }).observe(app, { childList: true });
      return true;
    })()`)
  const swaps = () => page.evaluate('window.__swaps')
  // La URL cambia antes que la vista (popstate): se espera también el título, que fija afterEach al confirmar.
  const titles = { '/': 'THE GUNNERS', '/partidos': 'Día de partido', '/plantilla': 'La plantilla', '/historias': 'Historias', '/legado': 'Legado' }
  const settled = (path, timeout = 3000) =>
    waitFor(
      async () =>
        (await page.evaluate('location.pathname + "|" + document.title')) === `${path}|${path === '/' ? titles[path] : `${titles[path]} | THE GUNNERS`}` &&
        (await curtain()) === 0,
      `${path} con la cortina retirada`,
      timeout,
    )
  const covered = (list) => list.every((s) => s.y > 0.99 || s.menu)

  await check('cortina: cubre antes de cambiar la vista, la descubre y queda en 0', async () => {
    await load(PREVIEW + '/')
    assert.equal(await curtain(), 0)
    await watchSwaps()
    await page.evaluate(`document.querySelector('header a[href="/partidos"]').click()`)
    await waitFor(async () => (await curtain()) > 0.2, 'la cortina sube')
    await settled('/partidos')
    const s = await swaps()
    assert.ok(s.length >= 1 && covered(s), JSON.stringify(s))
    assert.equal(await page.evaluate('document.title'), 'Día de partido | THE GUNNERS')
  })
  await check('navegación rápida: tres clics seguidos acaban en la última ruta y sin cortina en menos de 3 s', async () => {
    await watchSwaps()
    await page.evaluate(`(async () => {
      for (const to of ['/plantilla', '/historias', '/legado']) {
        document.querySelector('footer a[href="' + to + '"]').click(); await new Promise(r => setTimeout(r, 120));
      }
    })()`)
    await settled('/legado')
    assert.equal(await h1(), 'Legado')
    const s = await swaps()
    assert.ok(covered(s), JSON.stringify(s))
  })
  await check('atrás y adelante: misma cortina, scroll arriba y ruta correcta', async () => {
    // Todo en cliente (sin load): Page.navigate puede volver antes de que el documento nuevo sustituya al anterior.
    await page.evaluate(`document.querySelector('footer a[href="/"]').click()`)
    await settled('/')
    await page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
    await waitFor(() => page.evaluate('window.scrollY > 0'), 'scroll abajo')
    await page.evaluate(`document.querySelector('footer a[href="/historias"]').click()`)
    await settled('/historias')
    await watchSwaps()
    await page.evaluate('history.back()')
    await settled('/')
    await waitFor(() => page.evaluate('window.scrollY === 0'), 'scroll arriba al volver')
    await page.evaluate('history.forward()')
    await settled('/historias')
    const s = await swaps()
    assert.ok(s.length >= 2 && covered(s), JSON.stringify(s))
  })
  await check('menú abierto al navegar: sin destello, el menú se cierra y la cortina queda en 0', async () => {
    await load(PREVIEW + '/legado')
    await openMenuFromHeader()
    await waitFor(async () => (await menuState()).open, 'menú abierto')
    await sleep(900)
    await watchSwaps()
    await page.evaluate(`document.querySelector('#site-menu a.menu__link[href="/plantilla"]').click()`)
    await settled('/plantilla')
    await waitFor(async () => !(await menuState()).open, 'menú cerrado')
    const s = await swaps()
    assert.ok(s.length >= 1 && covered(s), JSON.stringify(s))
    assert.equal((await menuState()).overflow, 'visible')
  })
  await check('preloader: primera visita de la sesión, < 3,5 s; no se repite; una tecla lo salta', async () => {
    await page.evaluate('sessionStorage.clear()')
    await load(PREVIEW + '/')
    assert.ok(await page.evaluate(`!!document.querySelector('.preloader')`), 'no apareció el preloader')
    const t0 = Date.now()
    await waitFor(() => page.evaluate(`!document.querySelector('.preloader')`), 'preloader retirado', 3500)
    await waitFor(async () => (await curtain()) === 0, 'cortina retirada', 1500)
    console.log(`       (preloader: ${Date.now() - t0} ms tras el primer h1)`)
    await load(PREVIEW + '/')
    assert.ok(await page.evaluate(`!document.querySelector('.preloader')`), 'el preloader se repitió')
    await page.evaluate('sessionStorage.clear()')
    await load(PREVIEW + '/partidos')
    await waitFor(() => page.evaluate(`!!document.querySelector('.preloader')`), 'preloader en /partidos')
    const t1 = Date.now()
    await key('a', 'KeyA', 65)
    await waitFor(() => page.evaluate(`!document.querySelector('.preloader')`), 'preloader saltado', 1500)
    assert.ok(Date.now() - t1 < 1500)
    await waitFor(async () => (await curtain()) === 0, 'cortina retirada tras saltar', 1500)
  })
  await check('Home: tras la entrada y el recorrido no queda texto dividido, oculto ni recortado', async () => {
    await load(PREVIEW + '/')
    await sleep(2500)
    await scrollThrough()
    await sleep(1800)
    const r = await page.evaluate(`(() => ({
      split: document.querySelectorAll('.title div, h1 div').length,
      hiddenTitles: [...document.querySelectorAll('.title')].filter(e => getComputedStyle(e).opacity !== '1').map(e => e.textContent.trim()),
      heroClip: getComputedStyle(document.querySelector('.hero__media')).clipPath,
      heroSecondary: [...document.querySelectorAll('.hero__lead, .hero__next > *')].filter(e => getComputedStyle(e).opacity !== '1').length,
      clippedItems: [...document.querySelectorAll('.squad__list > li, .heritage__list > li, .matchday__list > li')].filter(e => getComputedStyle(e).clipPath !== 'none').length,
      h1: document.querySelector('h1').textContent.replace(/\\s+/g, ' ').trim(),
    }))()`)
    assert.deepEqual(r, { split: 0, hiddenTitles: [], heroClip: 'none', heroSecondary: 0, clippedItems: 0, h1: 'Más allá del fútbol' })
    // El reloj va ligado al scroll en desktop: se comprueba con el reloj en el centro de la pantalla.
    await page.evaluate(`document.querySelector('.matchday__clock').scrollIntoView({ block: 'center' })`)
    await sleep(900)
    const clockHidden = await page.evaluate(`[...document.querySelectorAll('.clock__in')].filter(e => {
      const b = e.getBoundingClientRect(), m = e.parentElement.getBoundingClientRect(); return b.top - m.top > 1 }).length`)
    assert.equal(clockHidden, 0)
  })
  await check('header: transparente arriba, se oculta al bajar, vuelve al subir y es visible con foco', async () => {
    await load(PREVIEW + '/')
    const st = () => page.evaluate(`(() => { const h = document.querySelector('header.site-header'); return { solid: h.classList.contains('is-solid'), hidden: h.classList.contains('is-hidden') } })()`)
    assert.deepEqual(await st(), { solid: false, hidden: false })
    await page.evaluate('window.scrollTo(0, 1600)')
    await waitFor(async () => (await st()).hidden, 'oculto al bajar')
    assert.equal((await st()).solid, true)
    await page.evaluate('window.scrollTo(0, 1000)')
    await waitFor(async () => !(await st()).hidden, 'visible al subir')
    await page.evaluate('window.scrollTo(0, 2200)')
    await waitFor(async () => (await st()).hidden, 'oculto otra vez')
    await page.evaluate(`document.querySelector('header .brand').focus()`)
    await sleep(600)
    assert.equal(await page.evaluate(`getComputedStyle(document.querySelector('header.site-header')).transform`), 'none')
  })
  await check('reduced-motion: sin cortina, hero sin dividir ni ocultar, titulares visibles y header fijo', async () => {
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await load(PREVIEW + '/')
    const r = await page.evaluate(`(() => ({
      split: document.querySelectorAll('.title div').length,
      hidden: [...document.querySelectorAll('.title, .hero__lead, .hero__next > *')].filter(e => getComputedStyle(e).opacity !== '1').length,
      heroClip: getComputedStyle(document.querySelector('.hero__media')).clipPath,
    }))()`)
    assert.deepEqual(r, { split: 0, hidden: 0, heroClip: 'none' })
    // Muestrea la cortina en cada frame durante la navegación: no debe moverse nunca.
    await page.evaluate(`(() => { window.__maxY = 0; const tick = () => { window.__maxY = Math.max(window.__maxY, ${curtainY}); if (!window.__stop) requestAnimationFrame(tick) }; window.__stop = false; tick(); return true })()`)
    await page.evaluate(`document.querySelector('header a[href="/partidos"]').click()`)
    await settled('/partidos')
    await sleep(300)
    assert.equal(await page.evaluate('window.__stop = true, window.__maxY'), 0)
    await load(PREVIEW + '/')
    await page.evaluate('window.scrollTo(0, 1600)')
    await sleep(400)
    const h = await page.evaluate(`(() => { const h = document.querySelector('header.site-header'); return { solid: h.classList.contains('is-solid'), hidden: h.classList.contains('is-hidden') } })()`)
    assert.deepEqual(h, { solid: true, hidden: false })
    await page.send('Emulation.setEmulatedMedia', { features: [] })
  })
  await check('navegación abortada por un guard: la cortina vuelve a 0 (servidor de desarrollo)', async () => {
    await load(DEV + '/legado')
    await sleep(3500) // preloader de la primera visita en este origen
    const r = await page.evaluate(`(async () => {
      const { router } = await import('/src/router/index.ts');
      const off = router.beforeResolve(() => false);
      await router.push('/partidos');
      off();
      return location.pathname;
    })()`)
    assert.equal(r, '/legado')
    await waitFor(async () => (await curtain()) === 0, 'cortina retirada tras abortar', 2000)
  })
  await check('sin fugas: los ScrollTriggers vuelven al mismo número tras ir y volver 3 veces (desarrollo)', async () => {
    await load(DEV + '/')
    await sleep(800)
    const counts = await page.evaluate(`(async () => {
      const { router } = await import('/src/router/index.ts');
      const { ScrollTrigger } = await import('/src/animations/gsap.ts');
      const wait = (ms) => new Promise(r => setTimeout(r, ms));
      const out = [ScrollTrigger.getAll().length];
      for (let i = 0; i < 3; i++) {
        await router.push('/partidos'); await wait(900);
        await router.push('/'); await wait(900);
        out.push(ScrollTrigger.getAll().length);
      }
      return out;
    })()`)
    assert.ok(counts.every((c) => c === counts[0]), JSON.stringify(counts))
  })

  console.log('\nFase 6: cursor, retratos y profundidad (puntero fino emulado)')
  start(CHROME, ['--headless=new', `--remote-debugging-port=${FINE_PORT}`, `--user-data-dir=${fineProfile}`, '--no-first-run', '--blink-settings=primaryHoverType=2,primaryPointerType=4', '--window-size=1440,900', 'about:blank'])
  const fine = await cdp(FINE_PORT)
  fine.on(({ method, params }) => {
    if (method === 'Runtime.exceptionThrown') {
      if (!params.exceptionDetails.url?.startsWith('chrome-extension://')) errors.push(`[fino] ${params.exceptionDetails.exception?.description ?? params.exceptionDetails.text}`)
    }
    if (method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(params.type)) errors.push(`[fino] console.${params.type}: ${params.args.map((a) => a.value ?? a.description).join(' ')}`)
  })
  for (const domain of ['Runtime', 'Page']) await fine.send(`${domain}.enable`)
  await fine.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  // Sin preloader: no es lo que se prueba aquí (tiene su propia comprobación).
  await fine.send('Page.addScriptToEvaluateOnNewDocument', { source: `sessionStorage.setItem('gunners:intro', '1')` })
  const fineLoad = async (url) => {
    await fine.send('Page.navigate', { url })
    await waitFor(() => fine.evaluate(`!!document.querySelector('h1') && document.readyState === 'complete'`), `h1 en ${url} (fino)`)
    await fine.evaluate('document.fonts.ready.then(() => true)')
    await sleep(2200) // entrada del hero
  }
  const mouse = (x, y) => fine.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
  const glide = async (x0, y0, x1, y1, ms = 400) => {
    const n = Math.max(2, Math.round(ms / 16))
    for (let i = 1; i <= n; i++) {
      await mouse(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)
      await sleep(16)
    }
  }
  const box = (sel) => fine.evaluate(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2, bottom: r.bottom, right: r.right } })()`)
  // Traslación x/y de un elemento (matriz del transform calculado).
  const shift = (sel) => fine.evaluate(`(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector('${sel}')).transform); return { x: m.e, y: m.f } })()`)
  const cursorState = () => fine.evaluate(`(() => { const c = document.querySelector('.cursor'); const m = new DOMMatrix(getComputedStyle(c).transform); return { state: c.dataset.state, tone: c.dataset.tone, label: c.textContent.trim(), visible: c.classList.contains('is-visible'), opacity: +getComputedStyle(c).opacity, x: m.e, y: m.f } })()`)
  const scrollFine = async (sel, offset) => {
    await fine.evaluate(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); window.scrollTo(0, scrollY + r.top - ${offset}); return true })()`)
    await sleep(1400)
  }

  await check('cursor: solo con puntero fino; sigue al ratón y tiene estados (reposo, enlace, texto, «Ver») y color por superficie', async () => {
    await fineLoad(PREVIEW + '/')
    // Antes de mover el ratón manda el cursor nativo (nunca se queda la página sin cursor visible).
    const a11y = await fine.evaluate(`(() => { const c = document.querySelector('.cursor'); return { hidden: c.getAttribute('aria-hidden'), pe: getComputedStyle(c).pointerEvents, cls: document.documentElement.classList.contains('has-cursor') } })()`)
    assert.deepEqual(a11y, { hidden: 'true', pe: 'none', cls: false })
    await glide(600, 400, 700, 300)
    await sleep(500)
    assert.equal(await fine.evaluate(`document.documentElement.classList.contains('has-cursor')`), true)
    let c = await cursorState()
    assert.ok(c.visible && c.state === 'default' && Math.abs(c.x - 700) < 2 && Math.abs(c.y - 300) < 2, JSON.stringify(c))
    // Texto corrido: el punto se funde y vuelve el cursor nativo.
    const lead = await box('.hero__lead')
    await glide(700, 300, lead.x + 40, lead.cy)
    await sleep(400)
    c = await cursorState()
    assert.ok(c.state === 'text' && c.opacity === 0, JSON.stringify(c))
    assert.deepEqual(await fine.evaluate(`[getComputedStyle(document.querySelector('.hero__lead')).cursor, getComputedStyle(document.querySelector('.hero__head')).cursor]`), ['auto', 'none'])
    const menuBtn = await box('.menu-btn')
    await glide(lead.x + 40, lead.cy, menuBtn.cx, menuBtn.cy)
    await sleep(300)
    assert.equal((await cursorState()).state, 'link')
    // Pieza enlazada sobre marfil: disco con «Ver» y tono oscuro.
    await scrollFine('.story', 120)
    const story = await box('.story')
    await glide(400, 100, story.cx, story.y + 100)
    await sleep(400)
    c = await cursorState()
    assert.ok(c.state === 'label' && c.label === 'Ver' && c.tone === 'dark', JSON.stringify(c))
  })

  await check('magnetismo: el botón Menú se acerca al puntero (≤ 8px), sin tocar su transform, y vuelve a 0 al salir', async () => {
    await fine.evaluate('window.scrollTo(0, 0)')
    await sleep(1200)
    const b = await box('.menu-btn')
    await glide(b.cx - 60, b.cy + 40, b.cx + 18, b.cy + 12)
    await sleep(700)
    const t = await fine.evaluate(`(() => { const e = document.querySelector('.menu-btn'); return { translate: e.style.translate, transform: e.style.transform } })()`)
    const [tx, ty] = (t.translate.match(/-?[\d.]+/g) ?? []).map(Number)
    assert.ok(tx > 0 && ty > 0 && tx <= 8 && ty <= 8 && !t.transform, JSON.stringify(t))
    await glide(b.cx + 18, b.cy + 12, 700, 450)
    await sleep(900)
    assert.equal(await fine.evaluate(`document.querySelector('.menu-btn').style.translate`), '')
  })

  await check('menú abierto: el cursor propio se oculta y vuelve el cursor nativo; al cerrar, regresa', async () => {
    await fine.evaluate(`document.querySelector('.menu-btn').click()`)
    await waitFor(() => fine.evaluate(`document.getElementById('site-menu').open`), 'menú abierto (fino)')
    await sleep(400)
    try {
      const open = await fine.evaluate(`[+getComputedStyle(document.querySelector('.cursor')).opacity, getComputedStyle(document.body).cursor, +getComputedStyle(document.documentElement).opacity]`)
      assert.deepEqual(open, [0, 'auto', 1])
    } finally {
      // Siempre se cierra: un menú abierto dejaría la página inerte para las comprobaciones siguientes.
      await fine.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
      await fine.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
      await waitFor(async () => !(await fine.evaluate(`document.getElementById('site-menu').open`)), 'menú cerrado (fino)')
    }
    await sleep(300)
    assert.equal(await fine.evaluate(`getComputedStyle(document.body).cursor`), 'none')
  })

  // Estado de la lista: retrato de arriba (z-index mayor), visibilidad y si hay algún retrato completo.
  const indexState = () =>
    fine.evaluate(`(() => {
      const float = document.querySelector('.index__float');
      const ps = [...float.children];
      const top = ps.reduce((a, b) => (+getComputedStyle(b).zIndex || 0) > (+getComputedStyle(a).zIndex || 0) ? b : a);
      const r = float.getBoundingClientRect();
      return { top: top.dataset.slug, opacity: +getComputedStyle(float).opacity, left: r.left, cy: r.top + r.height / 2, listRight: document.querySelector('.index__list').getBoundingClientRect().right };
    })()`)
  const rowsFine = () =>
    fine.evaluate(`[...document.querySelectorAll('.index__row')].map(r => { const b = r.getBoundingClientRect(); return { slug: r.getAttribute('href').split('/').pop(), x: b.left + 160, cy: b.top + b.height / 2 } })`)

  await check('retratos: el hover muestra el retrato de la fila sin tapar la lista, lo sigue en vertical, nunca queda vacío al cruzar las filas y se oculta al salir', async () => {
    assert.ok(await fine.evaluate(`!!document.querySelector('.index') && !document.querySelector('.squad__list')`), 'con puntero fino desde 1024 debe verse la lista')
    await scrollFine('.index', 40)
    const rows = await rowsFine()
    assert.equal(rows.length, 7)
    await glide(rows[0].x, rows[0].cy - 60, rows[0].x, rows[0].cy)
    await sleep(700)
    const s0 = await indexState()
    assert.ok(s0.top === rows[0].slug && s0.opacity === 1 && s0.left >= s0.listRight - 1, JSON.stringify(s0))
    // Muestreo por frame mientras se cruzan las 7 filas deprisa: en cada frame tiene que haber un retrato completo.
    await fine.evaluate(`(() => {
      window.__empty = 0; window.__frames = 0;
      const full = (p) => (getComputedStyle(p).clipPath.match(/-?[\\d.]+/g) ?? ['1']).every((n) => +n === 0);
      const tick = () => { window.__frames++; if (![...document.querySelector('.index__float').children].some(full)) window.__empty++; window.__raf = requestAnimationFrame(tick) };
      window.__raf = requestAnimationFrame(tick);
      return true;
    })()`)
    await glide(rows[0].x, rows[0].cy, rows[6].x, rows[6].cy, 450)
    await sleep(700)
    const sampled = await fine.evaluate(`(() => { cancelAnimationFrame(window.__raf); return { empty: window.__empty, frames: window.__frames } })()`)
    assert.ok(sampled.frames > 20 && sampled.empty === 0, JSON.stringify(sampled))
    const s6 = await indexState()
    assert.ok(s6.top === rows[6].slug && s6.cy > s0.cy && s6.left >= s6.listRight - 1, JSON.stringify(s6))
    await glide(rows[6].x, rows[6].cy, rows[6].x, 10)
    await sleep(500)
    assert.equal((await indexState()).opacity, 0)
  })

  await check('retratos con teclado: Tab ancla el retrato junto a la fila enfocada; al salir del foco se oculta', async () => {
    await fine.evaluate(`document.querySelectorAll('.index__row')[1].focus()`)
    await fine.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    await fine.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    await sleep(800)
    const rows = await rowsFine()
    const s = await indexState()
    assert.equal(await fine.evaluate(`document.activeElement === document.querySelectorAll('.index__row')[2]`), true)
    assert.ok(s.top === rows[2].slug && s.opacity === 1 && Math.abs(s.cy - rows[2].cy) < 2, JSON.stringify({ s, row: rows[2] }))
    await fine.evaluate(`document.activeElement.blur()`)
    await sleep(500)
    assert.equal((await indexState()).opacity, 0)
  })

  await check('profundidad: el titular y la foto del hero se desplazan en sentidos opuestos (≤ 12 y ≤ 5 px), el texto pequeño no, y vuelven a 0 al salir', async () => {
    await fine.evaluate('window.scrollTo(0, 0)')
    await sleep(1200)
    await glide(700, 450, 100, 120, 300)
    await sleep(1000)
    const head = await shift('.hero__head')
    const img = await shift('.hero__layer')
    const lead = await shift('.hero__lead')
    assert.ok(head.x < -1 && head.y < -1 && head.x >= -12 && head.y >= -12, `titular ${JSON.stringify(head)}`)
    assert.ok(img.x > 1 && img.x <= 5 && img.y > 1 && img.y <= 5, `foto ${JSON.stringify(img)}`)
    assert.deepEqual(lead, { x: 0, y: 0 })
    // Salir del hero: se baja la página para que el puntero quede fuera.
    await fine.evaluate('window.scrollTo(0, 500)')
    await sleep(300)
    await glide(100, 120, 700, 860, 200)
    await sleep(1000)
    const back = await shift('.hero__head')
    assert.ok(Math.abs(back.x) < 0.5, JSON.stringify(back))
  })

  await check('reduced-motion con puntero fino: sin cursor propio, retrato anclado que no sigue al ratón y hero quieto', async () => {
    await fine.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    try {
      await fineLoad(PREVIEW + '/')
      await glide(600, 400, 120, 120)
      await sleep(500)
      assert.deepEqual(await fine.evaluate(`[document.documentElement.classList.contains('has-cursor'), document.querySelector('.cursor').classList.contains('is-visible'), getComputedStyle(document.body).cursor]`), [false, false, 'auto'])
      assert.deepEqual(await shift('.hero__head'), { x: 0, y: 0 })
      await scrollFine('.index', 40)
      // Fila 3: centrada en ella, el retrato no toca los límites de la lista (en las primeras filas se limita al borde superior).
      const rows = await rowsFine()
      await glide(rows[3].x, rows[3].cy - 40, rows[3].x, rows[3].cy)
      await sleep(500)
      const a = await indexState()
      await glide(rows[3].x, rows[3].cy, rows[3].x + 300, rows[3].cy + 10)
      await sleep(600)
      const b = await indexState()
      assert.ok(a.top === rows[3].slug && a.opacity === 1 && a.left === b.left && a.cy === b.cy && Math.abs(a.cy - rows[3].cy) < 2, JSON.stringify({ a, b, row: rows[3] }))
    } finally {
      await fine.send('Emulation.setEmulatedMedia', { features: [] })
    }
  })

  await check('táctil: a 1024 sin hover y a 390, rejilla de tarjetas enlazadas (sin lista ni cursor); con ratón a 1000, también rejilla', async () => {
    for (const [w, h] of [[1024, 768], [390, 844]]) {
      await page.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false })
      await load(PREVIEW + '/')
      const r = await page.evaluate(`({ index: !!document.querySelector('.index'), cards: document.querySelectorAll('.squad .player .card-link').length, cursor: document.documentElement.classList.contains('has-cursor') })`)
      assert.deepEqual(r, { index: false, cards: 7, cursor: false }, `${w}px`)
    }
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await fine.send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 800, deviceScaleFactor: 1, mobile: false })
    await fineLoad(PREVIEW + '/')
    assert.deepEqual(await fine.evaluate(`[!!document.querySelector('.index'), document.querySelectorAll('.squad .player .card-link').length]`), [false, 7])
    await fine.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  })

  await check('sin fugas (Fase 6): listeners de window y document y animaciones de GSAP estables tras ir y volver 3 veces (desarrollo, puntero fino)', async () => {
    await fineLoad(DEV + '/')
    // Se mide en reposo: con la entrada del hero aún en curso, sus tweens cuentan y el número varía sin que haya fuga.
    await sleep(2500)
    const types = {}
    const typeLog = []
    const counts = async () => {
      const n = []
      for (const expression of ['window', 'document']) {
        const { result } = await fine.send('Runtime.evaluate', { expression })
        const { listeners } = await fine.send('DOMDebugger.getEventListeners', { objectId: result.objectId })
        n.push(listeners.length)
        types[expression] = listeners.map((l) => l.type).sort().join(',')
      }
      n.push(await fine.evaluate(`import('/src/animations/gsap.ts').then(m => m.gsap.globalTimeline.getChildren(true, true, true).length)`))
      return n
    }
    const out = [await counts()]
    for (let i = 0; i < 3; i++) {
      await fine.evaluate(`import('/src/router/index.ts').then(async ({ router }) => { await router.push('/partidos'); await new Promise(r => setTimeout(r, 1200)); await router.push('/'); await new Promise(r => setTimeout(r, 4000)); return true })`)
      out.push(await counts())
      typeLog.push(types.window)
    }
    assert.ok(out.every((c) => JSON.stringify(c) === JSON.stringify(out[0])), JSON.stringify(out) + ' · window: ' + typeLog.join(' | '))
  })
  fine.close()

  console.log('\nFase 7: FPL, páginas internas y créditos')
  // Servicios: funciones puras importadas por Node (type stripping nativo), con JSON sintético.
  const fx = await import('../src/services/premierLeague/fixtureService.ts')
  const pl = await import('../src/services/premierLeague/playerService.ts')
  const fplClient = await import('../src/services/premierLeague/client.ts')
  const T0 = Date.parse('2026-12-03T12:00:00Z')
  const el = (o) => ({ id: 1, code: 100, team: 1, element_type: 3, status: 'a', first_name: 'Ana', second_name: 'Uno', web_name: 'Uno', known_name: '', news: '', minutes: 90, goals_scored: 1, assists: 0, starts: 1, ...o })
  const fixture = (o) => ({ id: 1, event: 1, team_h: 1, team_a: 2, kickoff_time: '2026-12-01T15:00:00Z', started: true, finished: true, finished_provisional: true, team_h_score: 2, team_a_score: 1, provisional_start_time: false, ...o })
  const bootstrap = (elements, events = [{ id: 1, deadline_time: '2026-08-21T17:30:00Z', finished: false, is_current: true }]) => ({
    teams: [{ id: 1, name: 'Arsenal', short_name: 'ARS' }, { id: 2, name: 'Rival', short_name: 'RIV' }],
    element_types: [], events, elements,
  })

  await check('servicios FPL: jugadores (bajas fuera, campos ausentes, inválidos descartados) y slug', () => {
    const { players, invalid } = pl.adaptPlayers(
      [el({}), el({ id: 2, code: 200, status: 'u' }), el({ id: 3, code: 300, team: 2 }), el({ id: 4, code: 400, element_type: 9 }), el({ id: 5, code: 500, minutes: undefined, goals_scored: 'x', news: null }), 'basura'],
      1,
    )
    assert.deepEqual(players.map((p) => p.code), [100, 500])
    assert.equal(invalid, 1)
    assert.deepEqual([players[1].statistics.minutes, players[1].statistics.goals, players[1].news], [0, 0, ''])
    assert.deepEqual(pl.adaptPlayers(null, 1), { players: [], invalid: 0 })
    assert.equal(pl.slugify('Martin Ødegaard'), 'martin-odegaard')
    assert.equal(pl.toPlayer(players[0], 'Arsenal', { name: 'Ana Uno', shirtNumber: 9 }).slug, 'ana-uno')
    assert.equal(pl.toPlayer(players[0], 'Arsenal').shirtNumber, undefined)
  })
  await check('servicios FPL: estados de partido, marcador solo si lo hay, próximo nunca en el pasado', () => {
    const teams = fx.adaptTeams(bootstrap([]).teams)
    const raw = [
      fixture({ id: 1 }), // final
      fixture({ id: 2, finished: false, kickoff_time: '2026-12-02T20:00:00Z' }), // provisional
      fixture({ id: 3, finished: false, finished_provisional: false, kickoff_time: '2026-12-03T11:30:00Z', team_h_score: 0, team_a_score: 0 }), // en juego
      fixture({ id: 4, started: false, finished: false, finished_provisional: false, kickoff_time: '2026-12-03T10:00:00Z', team_h_score: null, team_a_score: null }), // hora pasada, sin empezar
      fixture({ id: 5, started: false, finished: false, finished_provisional: false, kickoff_time: '2026-12-06T16:30:00Z', team_h_score: null, team_a_score: null, provisional_start_time: true }),
      fixture({ id: 6, started: false, finished: false, finished_provisional: false, kickoff_time: null, event: null, team_h_score: null, team_a_score: null }), // aplazado
      fixture({ id: 7, team_h: 5, team_a: 6 }), // otro equipo
      fixture({ id: 8, team_a: 99 }), // rival desconocido: inválido
      fixture({ id: 9, started: true, finished: false, finished_provisional: false, kickoff_time: '2026-12-03T11:00:00Z', team_h_score: null, team_a_score: null }), // empezado sin marcador
    ]
    const { matches, invalid } = fx.adaptFixtures(raw, teams, 1)
    assert.equal(invalid, 1)
    const by = Object.fromEntries(matches.map((m) => [m.id, m]))
    assert.deepEqual([1, 2, 3, 4, 5, 6, 9].map((id) => by[id].status), ['finished', 'provisional', 'live', 'scheduled', 'scheduled', 'postponed', 'live'])
    assert.deepEqual(by[1].score, { home: 2, away: 1 })
    assert.deepEqual([by[4].score, by[5].score, by[6].score, by[9].score], [undefined, undefined, undefined, undefined])
    assert.equal(by[5].provisionalTime, true)
    assert.equal(matches.at(-1).id, 6, 'los aplazados sin fecha van al final')
    assert.equal(fx.nextMatch(matches, T0).id, 5)
    assert.ok(fx.upcoming(matches, T0).every((m) => Date.parse(m.kickoffTime) > T0))
    assert.deepEqual(fx.pending(matches, T0).map((m) => m.id).sort(), [3, 4, 9])
    assert.deepEqual(fx.results(matches).map((m) => m.id), [2, 1])
    assert.equal(fx.nextMatch(matches, Date.parse('2026-12-07T00:00:00Z')), null)
  })
  await check('servicios FPL: cambio de temporada (sin jugadores, jornadas terminadas) y respuestas incompletas', () => {
    const d = fplClient.adaptFpl(bootstrap([], [{ id: 38, deadline_time: '2027-05-30T13:30:00Z', finished: true }]), [])
    assert.deepEqual([d.players.length, d.matches.length, d.seasonFinished, d.season], [0, 0, true, '2027/28'])
    assert.equal(fplClient.adaptFpl(bootstrap([el({})]), []).season, '2026/27')
    assert.throws(() => fplClient.adaptFpl({ teams: [] }, []), fplClient.FplError)
    assert.throws(() => fplClient.adaptFpl({ ...bootstrap([]), teams: [{ id: 2, name: 'Rival', short_name: 'RIV' }] }, []), /Arsenal/)
    assert.throws(() => fplClient.adaptFpl(bootstrap([]), { error: 'x' }), fplClient.FplError)
  })
  await check('snapshot FPL: válido, solo plantilla actual, dorsales verificados, fotos y escudos existentes', async () => {
    const { readFileSync, existsSync } = await import('node:fs')
    const snap = JSON.parse(readFileSync('src/data/fpl/snapshot.json', 'utf8'))
    assert.ok(snap.players.length > 15 && snap.matches.length > 0, `${snap.players.length} jugadores`)
    assert.ok(!Number.isNaN(Date.parse(snap.fetchedAt)))
    assert.ok(snap.photos.every((p) => p.widths.every((w) => existsSync(`public/img/players/${p.code}-${w}.avif`) && existsSync(`public/img/players/${p.code}-${w}.webp`))))
    assert.ok(snap.badges.length > 0 && snap.badges.every((b) => b.widths.every((w) => existsSync(`public/img/badges/${b.code}-${w}.avif`) && existsSync(`public/img/badges/${b.code}-${w}.webp`))), 'escudos del snapshot')
    assert.ok(snap.matches.every((m) => m.score === undefined || ['live', 'provisional', 'finished'].includes(m.status)), 'marcador en un partido no empezado')
  })

  await check('/plantilla: filtro por posición (recuento, ?pos=, recarga) y sin jugadores que han dejado el club', async () => {
    await load(PREVIEW + '/plantilla')
    const state = () => page.evaluate(`({ cards: document.querySelectorAll('.squad-page__grid .player').length, count: document.querySelector('.squad-page__count').textContent.trim(),
      pressed: [...document.querySelectorAll('.squad-page__filter[aria-pressed=true]')].map(b => b.textContent.trim()), pos: [...document.querySelectorAll('.squad-page__grid .player__data')].map(d => d.textContent),
      text: document.body.innerText, q: location.search })`)
    const all = await state()
    assert.ok(all.cards > 15 && all.count === `${all.cards} jugadores`, JSON.stringify(all.count))
    assert.deepEqual(all.pressed, ['Todos'])
    for (const gone of ['Martinelli', 'Jesus', 'Nwaneri', 'Fábio Vieira', 'Reiss Nelson']) assert.ok(!all.text.includes(gone), gone)
    await page.evaluate(`[...document.querySelectorAll('.squad-page__filter')].find(b => b.textContent.trim() === 'Defensas').click()`)
    await waitFor(() => page.evaluate(`location.search === '?pos=defensas'`), '?pos=defensas')
    await sleep(800)
    const def = await state()
    assert.ok(def.cards > 3 && def.cards < all.cards && def.pos.every((t) => t.includes('Defensa')), JSON.stringify(def.pos))
    assert.deepEqual(def.pressed, ['Defensas'])
    await load(PREVIEW + '/plantilla?pos=porteros')
    const gk = await state()
    assert.ok(gk.cards >= 2 && gk.pos.every((t) => t.includes('Portero')) && gk.pressed[0] === 'Porteros', JSON.stringify(gk))
    assert.ok((await page.evaluate(`document.querySelector('.squad-page__credit')?.textContent`)).includes('Uso personal, no publicables'))
  })
  await check('ficha: datos FPL y complementarios con su procedencia; slug inexistente; tarjeta sin foto ni dorsal', async () => {
    await load(PREVIEW + '/plantilla/bukayo-saka')
    const r = await page.evaluate(`({ title: document.title, stats: document.querySelectorAll('.profile__stats > div').length, kinds: [...document.querySelectorAll('.data-note__kind')].map(e => e.textContent),
      dorsal: document.querySelector('.profile__facts')?.textContent.includes('7'), caption: document.querySelector('.caption__credit')?.textContent ?? '' })`)
    assert.deepEqual([r.title, r.stats, r.dorsal], ['Bukayo Saka | THE GUNNERS', 7, true])
    assert.deepEqual(r.kinds, ['Fantasy Premier League.', 'Datos complementarios.'])
    assert.ok(r.caption.includes('no publicable'), r.caption)
    await load(PREVIEW + '/plantilla/gabriel-martinelli')
    assert.equal(await h1(), 'Jugador no encontrado')
    await load(DEV + '/')
    const card = await page.evaluate(`(async () => {
      const vueUrl = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/.vite/deps/vue.js'));
      const { createApp, h } = await import(vueUrl);
      const Comp = (await import('/src/components/football/PlayerCard.vue')).default;
      const host = document.createElement('div'); document.body.append(host);
      const app = createApp({ render: () => h(Comp, { player: { id: 1, code: 1, name: 'Nuevo Fichaje', slug: 'nuevo-fichaje', team: 'Arsenal', position: 'Defensa', availability: 'a' } }) });
      app.mount(host);
      const out = { img: !!host.querySelector('img'), initials: host.querySelector('.player__initials')?.textContent, dorsal: host.textContent.includes('Dorsal') };
      app.unmount(); host.remove(); return out;
    })()`)
    assert.deepEqual(card, { img: false, initials: 'NF', dorsal: false })
  })
  await check('/partidos: próximo en el futuro con reloj no negativo, listas separadas, sin marcador en programados', async () => {
    await load(PREVIEW + '/partidos')
    const r = await page.evaluate(`(() => {
      const next = document.querySelector('.fixtures__next');
      const rows = (id) => [...document.querySelectorAll('[aria-labelledby=' + id + '] .match')];
      const digits = [...document.querySelectorAll('.clock .number')].map(n => n.textContent.trim());
      return {
        nextFuture: next ? Date.parse(next.querySelector('time').getAttribute('datetime')) > Date.now() : null,
        nextGoals: next ? next.querySelectorAll('.match__goals').length : null,
        upcoming: rows('proximos').map(m => [m.dataset.status, m.querySelectorAll('.match__goals').length]),
        results: rows('resultados').map(m => [m.dataset.status, m.querySelectorAll('.match__goals').length]),
        negative: digits.some(d => d.includes('-')),
        zone: document.querySelector('.page-head__lead').textContent.includes(Intl.DateTimeFormat().resolvedOptions().timeZone),
      };
    })()`)
    assert.deepEqual([r.nextFuture, r.nextGoals, r.negative, r.zone], [true, 0, false, true])
    assert.ok(r.upcoming.length > 0 && r.upcoming.every(([s, g]) => s === 'scheduled' && g === 0), JSON.stringify(r.upcoming))
    assert.ok(r.results.length > 0 && r.results.every(([s, g]) => ['finished', 'provisional'].includes(s) && g === 2), JSON.stringify(r.results))
  })

  // Refresco en vivo (desarrollo): el dominio Fetch de CDP intercepta /fpl-api y responde con JSON sintético o con un 500.
  const live = { mode: 'ok', hits: 0, payload: null }
  const synthetic = (players, events) => ({ bootstrap: bootstrap(players, events), fixtures: [fixture({ id: 77, kickoff_time: '2027-01-10T15:00:00Z', started: false, finished: false, finished_provisional: false, team_h_score: null, team_a_score: null })] })
  page.on(({ method, params }) => {
    if (method !== 'Fetch.requestPaused') return
    live.hits++
    if (live.mode === 'fail') return void page.send('Fetch.fulfillRequest', { requestId: params.requestId, responseCode: 500, body: '' })
    const body = params.request.url.includes('bootstrap-static') ? live.payload.bootstrap : live.payload.fixtures
    page.send('Fetch.fulfillRequest', { requestId: params.requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'application/json' }], body: Buffer.from(JSON.stringify(body)).toString('base64') })
  })
  const fplState = () => page.evaluate(`import('/src/composables/useFpl.ts').then(m => { const f = m.useFpl(); return { source: f.source.value, status: f.status.value, stale: f.stale.value, players: f.players.value.map(p => p.name), season: f.season.value } })`)
  const refresh = (force = true) => page.evaluate(`import('/src/composables/useFpl.ts').then(m => m.refreshFpl('/fpl-api', { force: ${force} })).then(() => true)`)
  const errorsBefore = errors.length
  await check('FPL en vivo: datos nuevos, caché fresca sin petición, fallo con respaldo en caché y en snapshot, aviso de desactualizado', async () => {
    await page.send('Fetch.enable', { patterns: [{ urlPattern: '*/fpl-api/*' }] })
    try {
      await load(DEV + '/')
      await page.evaluate(`localStorage.removeItem('gunners:fpl:v1'), true`)
      live.payload = synthetic([el({ first_name: 'Prueba', second_name: 'En Vivo', code: 999999 })])
      await refresh()
      let s = await fplState()
      assert.deepEqual([s.source, s.status, s.stale, s.players], ['live', 'ready', false, ['Prueba En Vivo']])
      assert.ok(await page.evaluate(`!!JSON.parse(localStorage.getItem('gunners:fpl:v1')).savedAt`), 'caché escrita')
      const hits = live.hits
      await refresh(false)
      assert.equal(live.hits, hits, 'con caché de menos de 5 min no se pide nada')
      live.mode = 'fail'
      await refresh()
      s = await fplState()
      assert.deepEqual([s.source, s.status, s.stale, s.players], ['cache', 'error', true, ['Prueba En Vivo']], 'conserva lo último bueno (la caché fresca que acaba de leer)')
      await page.evaluate(`import('/src/router/index.ts').then(({ router }) => router.push('/partidos')).then(() => true)`)
      await waitFor(() => page.evaluate(`document.querySelector('.data-note__stale')?.textContent.includes('desactualizados')`), 'aviso de desactualizado en /partidos')
      // Recarga con caché caducada y FPL caído: arranca con la caché (más reciente que el snapshot) y la mantiene.
      await page.evaluate(`(() => { const c = JSON.parse(localStorage.getItem('gunners:fpl:v1')); c.savedAt = 0; localStorage.setItem('gunners:fpl:v1', JSON.stringify(c)); return true })()`)
      await load(DEV + '/')
      await refresh(false)
      s = await fplState()
      assert.deepEqual([s.source, s.status, s.players], ['cache', 'error', ['Prueba En Vivo']])
      // Sin caché y FPL caído: snapshot.
      await page.evaluate(`localStorage.removeItem('gunners:fpl:v1'), true`)
      await load(DEV + '/')
      await refresh()
      s = await fplState()
      assert.ok(s.source === 'snapshot' && s.status === 'error' && s.players.length > 15, JSON.stringify(s).slice(0, 200))
    } finally {
      live.mode = 'ok'
      await page.send('Fetch.disable')
    }
  })
  await check('cambio de temporada en vivo: plantilla y partidos vacíos con aviso, sin datos de la temporada anterior', async () => {
    await page.send('Fetch.enable', { patterns: [{ urlPattern: '*/fpl-api/*' }] })
    try {
      await load(DEV + '/plantilla')
      live.payload = { bootstrap: bootstrap([], [{ id: 38, deadline_time: '2027-05-30T13:30:00Z', finished: true }]), fixtures: [] }
      await refresh()
      await waitFor(() => page.evaluate(`document.querySelector('.squad-page__empty')?.textContent.includes('No se muestran jugadores de temporadas anteriores')`), 'plantilla vacía')
      assert.equal(await page.evaluate(`document.querySelectorAll('.player').length`), 0)
      await page.evaluate(`import('/src/router/index.ts').then(({ router }) => router.push('/partidos')).then(() => true)`)
      await waitFor(() => page.evaluate(`document.body.innerText.includes('La temporada ha terminado')`), 'aviso de fin de temporada').catch(async (err) => {
        const s = await fplState().catch(() => null)
        const view = await page.evaluate(`({ h1: document.querySelector('h1')?.textContent.trim(), fixtures: !!document.querySelector('.fixtures'), squad: !!document.querySelector('.squad-page'), text: document.querySelector('main')?.innerText.slice(0, 300) })`)
        throw new Error(`${err.message} · ${await page.evaluate('location.pathname')} · ${JSON.stringify(s)?.slice(0, 160)} · ${JSON.stringify(view)}`)
      })
      assert.equal(await page.evaluate(`document.querySelectorAll('.match').length`), 0)
    } finally {
      await page.send('Fetch.disable')
      await page.evaluate(`localStorage.removeItem('gunners:fpl:v1'), true`)
      // Los 500 simulados dejan «Failed to load resource» en consola: son esperados (solo los de /fpl-api).
      for (let i = errors.length - 1; i >= errorsBefore; i--) if (errors[i].includes('/fpl-api/')) errors.splice(i, 1)
    }
  })

  const innerPages = ['/plantilla', '/plantilla/bukayo-saka', '/partidos', '/historias', '/historias/veinte-anos-en-ashburton-grove', '/legado']
  await check('páginas internas: un h1, lang, alt e ids únicos; sin desbordamiento a 1440, 1024, 768 y 390', async () => {
    const bad = []
    for (const path of innerPages) {
      await load(PREVIEW + path)
      const r = await page.evaluate(`(() => { const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
        return { h1: document.querySelectorAll('h1').length, lang: document.documentElement.lang, noAlt: [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).length, dup: ids.filter((id, i) => ids.indexOf(id) !== i) } })()`)
      if (r.h1 !== 1 || r.lang !== 'es' || r.noAlt || r.dup.length) bad.push(`${path}: ${JSON.stringify(r)}`)
      for (const [width, height, mobile] of [[1024, 768, false], [768, 1024, true], [390, 844, true], [1440, 900, false]]) {
        await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
        await sleep(250)
        const sw = await page.evaluate('document.documentElement.scrollWidth')
        if (sw > width) bad.push(`${path} ${width}px → scrollWidth ${sw}`)
      }
    }
    assert.deepEqual(bad, [])
  })
  await check('páginas internas con reduced-motion: titulares y fotos visibles sin animar', async () => {
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    const bad = []
    try {
      for (const path of innerPages) {
        await load(PREVIEW + path)
        await scrollThrough()
        const r = await page.evaluate(`({ hidden: [...document.querySelectorAll('h1, h2')].filter(h => +getComputedStyle(h).opacity < 1).length,
          clipped: [...document.querySelectorAll('.reveal__frame')].filter(f => getComputedStyle(f).clipPath !== 'none').length })`)
        if (r.hidden || r.clipped) bad.push(`${path}: ${JSON.stringify(r)}`)
      }
    } finally {
      await page.send('Emulation.setEmulatedMedia', { features: [] })
    }
    assert.deepEqual(bad, [])
  })
  await check('historias y legado: firma, fecha, crédito de cada foto, fuentes enlazadas y procedencia', async () => {
    await load(PREVIEW + '/historias/el-estadio-en-silencio')
    let r = await page.evaluate(`({ byline: document.querySelector('.article__byline')?.innerText, credit: document.querySelector('.caption__credit')?.innerText, sources: document.querySelectorAll('.article__sources a[href^="https://"]').length, paragraphs: document.querySelectorAll('.article__text p').length })`)
    assert.ok(r.byline.includes('THE GUNNERS') && r.byline.includes('2026'), r.byline)
    assert.ok(r.credit.includes('Arsenal FC') && r.credit.includes('no publicable'), r.credit)
    assert.ok(r.sources >= 1 && r.paragraphs >= 2, JSON.stringify(r))
    await load(PREVIEW + '/historias/veinte-anos-en-ashburton-grove')
    assert.ok((await page.evaluate(`document.querySelector('.caption__attribution')?.innerText`)).includes('Arne Müseler'))
    await load(PREVIEW + '/legado')
    r = await page.evaluate(`({ items: document.querySelectorAll('.legacy__timeline > li').length, unsourced: [...document.querySelectorAll('.legacy__timeline > li, .legacy__person')].filter(li => !li.querySelector('a[href^="https://"]')).length, kind: document.querySelector('.data-note__kind')?.textContent, gothic: document.querySelectorAll('.gothic').length })`)
    assert.deepEqual(r, { items: 15, unsourced: 0, kind: 'Registro histórico.', gothic: 1 })
  })
  await check('Home: las fotos sin licencia CC muestran crédito y «no publicable»; Commons mantiene su atribución', async () => {
    await load(PREVIEW + '/')
    const r = await page.evaluate(`({ credits: [...document.querySelectorAll('.caption__credit')].map(e => e.innerText), attributions: document.querySelectorAll('.caption__attribution').length })`)
    assert.equal(r.attributions, 2)
    assert.ok(r.credits.length >= 2 && r.credits.every((t) => t.includes('no publicable')), JSON.stringify(r.credits))
  })

  console.log('\nConsola')
  await check('sin errores ni avisos en consola', () => {
    assert.deepEqual(errors, [])
  })

  page.close()
} finally {
  children.forEach((c) => c.kill())
  rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  rmSync(fineProfile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
}

console.log(failures ? `\n${failures} comprobación(es) fallida(s)` : '\nTodo correcto')
process.exit(failures ? 1 : 0)
