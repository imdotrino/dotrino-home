// Recorre el pueblo como una persona, y después lo abre como puede fallarle a una persona de verdad.
// uso: npm run build && npm run preview:town, y node test.mjs [pc] [telefono] [marco] [fallos] [equipos] [manos] [enlaces] [tamanos] [lista] [inicio] [obras] [rutas]   (sin partes: todo; --solo=texto, las que lo lleven en el nombre)
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium, GPU, SOFT, NONE, CSP, SANDBOX, serve, busy, loseFirst, background, chunkWith } from './testkit.mjs'
const only = process.argv.find((a) => a.startsWith('--solo='))?.slice(7), parts = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const part = (name) => !parts.length || parts.includes(name)
const site = await serve(), URL = site.url + '/'
const b = await chromium.launch({ args: GPU })
const errors = []
async function open (opts) {
  const ctx = await b.newContext({ locale: 'es-EC', ...opts })
  await ctx.route(/dotrino\.com|ko-fi|discord/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: r.request().resourceType() === 'script' ? '' : 'ok' }))
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(URL); await page.waitForFunction(() => window.__town); return page
}
const st = (p) => p.evaluate(() => window.__town.state)
const settle = (p) => p.waitForTimeout(3300)
const at = (p, id, y = 1.2) => p.evaluate(([id, y]) => { const T = window.__town, a = T.built[id].at; return T.project(a.x, y, a.z) }, [id, y])
const until = (p, mode, id) => p.waitForFunction(([m, i]) => window.__town.state.mode === m && (!i || window.__town.state.openId === i), [mode, id], { timeout: 9000 })
const ok = (m) => console.log('ok', m)

if (part('pc')) { // Computadora
  const p = await open({ viewport: { width: 1440, height: 810 } }), wrote = () => p.evaluate(() => document.fonts.ready.then(() => true)); await wrote()
  assert.equal(await p.locator('.hello h1').textContent(), 'Bienvenidos a Dotrino'); await p.waitForTimeout(2800); await settle(p)
  const ids = await p.evaluate(() => Object.keys(window.__town.built)); assert.equal(ids.length, 47)
  // Todos a la vista, y un clic en cada uno entra al suyo
  let worst = 0
  for (const id of ids) {
    const [x, y] = await at(p, id, id === 'library' ? 3 : 0.95); assert.ok(x > 0 && x < 1440 && y > 60 && y < 810, `${id} a la vista`)
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up(); assert.equal((await st(p)).heading, id, `clic en ${id}`)
    const t0 = Date.now(); await until(p, 'shop', id); worst = Math.max(worst, Date.now() - t0)
    if (id !== 'library') { if (id !== 'middlebot') assert.match(await p.getByTestId('town-use').getAttribute('href'), /^https:/); assert.match(await p.locator('.btn.alt').getAttribute('href'), /^https:\/\/wiki\.dotrino\.com\/.+/) }
    await p.keyboard.press('Escape'); await p.waitForTimeout(1050)
  }
  ok(`los 47 locales: un clic desde el mapa entra; el más lejano tarda ${(worst / 1000).toFixed(1)} s`)
  // Rueda: acerca hacia donde está el puntero. Arrastre: mueve sin entrar a nada.
  let [x, y] = await at(p, 'trueque', 1); await p.mouse.move(x, y); for (let i = 0; i < 7; i++) { await p.mouse.wheel(0, -120); await p.waitForTimeout(40) } await p.waitForTimeout(700)
  const near = await at(p, 'trueque', 0), z = await st(p); assert.ok(z.map.d < 40, 'acercó'); assert.ok(Math.hypot(near[0] - x, near[1] - y) < 90, 'el local sigue bajo el puntero'); ok('rueda: acerca al puntero')
  await p.mouse.move(400, 400); await p.mouse.down(); await p.mouse.move(700, 480, { steps: 8 }); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(300)
  const d = await st(p); assert.ok(d.map.x < z.map.x - 3 && d.map.z < z.map.z - 0.8, 'se movió'); assert.equal(d.mode, 'walk'); assert.equal(d.heading, null); ok('arrastrar: mueve el mapa y no entra a ningún local')
  await p.getByTestId('town-whole').click(); await p.waitForTimeout(900); assert.ok((await st(p)).map.d > 80); await p.getByTestId('town-zoom-in').click(); await p.waitForTimeout(500); assert.ok((await st(p)).map.d < 80); await p.getByTestId('town-me').click(); await p.waitForTimeout(700); const h = await st(p); assert.ok(Math.abs(h.map.x - h.x) < 3); ok('botones: todo el pueblo, acercar, volver al muñequito')
  // El punto que agarras se queda bajo el puntero, también si agarras encima de una etiqueta
  for (const on of ['el mapa', 'una etiqueta']) {
    await p.waitForTimeout(1200)
    let px = 620, py = 420
    if (on === 'una etiqueta') { const [vx, vy] = await at(p, 'vault', 1); await p.mouse.move(vx, vy); const r = await p.getByTestId('town-tag').boundingBox(); px = r.x + r.width / 2; py = r.y + r.height / 2 }
    const g = await p.evaluate(([px, py]) => { const c = window.__town.camera, v = c.position.clone().set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(c).sub(c.position), k = -c.position.y / v.y; return [c.position.x + v.x * k, c.position.z + v.z * k] }, [px, py])
    await p.mouse.move(px, py); await p.mouse.down()
    let slip = 0
    for (let i = 1; i <= 8; i++) { const x = px - i * 20, y = py - i * 8; await p.mouse.move(x, y); await p.waitForTimeout(60); const q = await p.evaluate((g) => window.__town.project(g[0], 0, g[1]), g); slip = Math.max(slip, Math.hypot(q[0] - x, q[1] - y)) }
    await p.waitForTimeout(150); await p.mouse.up(); assert.ok(slip < 3, `desde ${on}: el punto se despega ${slip.toFixed(0)} px`); assert.equal((await st(p)).mode, 'walk')
  }
  ok('arrastrar: el punto agarrado no se despega del puntero')
  // A pie
  const a0 = await st(p); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(1200); await p.keyboard.up('ArrowLeft'); const a1 = await st(p); assert.ok(a1.x < a0.x - 2); assert.ok(Math.abs(a1.map.x - a1.x) < 3, 'la vista lo sigue'); ok('flechas: el muñequito camina y la vista lo sigue')
  await p.evaluate(() => window.__town.goTo('vault')); await until(p, 'shop', 'vault'); await p.keyboard.press('Escape'); await p.waitForFunction(() => window.__town.state.near === 'vault'); await p.keyboard.press('Enter'); await until(p, 'shop', 'vault'); ok('Escape sale, Enter entra')
  // Usar una app enciende su luz y se recuerda
  const [tab] = await Promise.all([p.waitForEvent('popup'), p.getByTestId('town-use').click()]); await tab.close(); assert.deepEqual((await st(p)).tried, ['vault']); await p.keyboard.press('Escape')
  // Barra: idioma, donar, perfil
  const bar = p.getByTestId('town-bar'); await bar.locator('[data-lang=en]').click(); assert.equal((await st(p)).lang, 'en'); assert.match(await p.getByTestId('town-lights').textContent(), /1 of 45 lights/)
  assert.equal(await bar.locator('dotrino-support').count(), 1); await bar.locator('.coin button').first().click(); assert.ok(await bar.getByText('Donate', { exact: true }).isVisible()); await p.keyboard.press('Escape'); await bar.locator('.coin [aria-label*="lose"]').first().click({ timeout: 1500 }).catch(() => {})
  await bar.getByTestId('my-profile').click(); const menu = bar.getByTestId('profile-menu'); await menu.waitFor()
  assert.match(await menu.innerText(), /profile/i); const bg = await menu.evaluate((n) => getComputedStyle(n).backgroundColor); assert.match(bg, /^rgb\(/, `fondo sólido: ${bg}`); await bar.getByTestId('my-profile').click(); assert.ok(await menu.isHidden())
  await bar.locator('.coin button').first().click(); await bar.getByText('Contact', { exact: true }).click(); await p.locator('[data-sheet=contact]').waitFor(); assert.equal(p.context().pages().length, 1, 'el formulario abre aquí mismo'); await p.keyboard.press('Escape'); assert.equal(await p.locator('[data-sheet=contact]').count(), 0); assert.match(p.url(), /\/en\/$/)
  await p.reload(); await p.waitForFunction(() => window.__town); const r = await st(p); assert.equal(r.lang, 'en'); assert.deepEqual(r.tried, ['vault']); assert.equal(await p.locator('.hello h1').textContent(), 'Welcome to Dotrino'); ok('barra: idioma, donar, contacto y perfil; al volver recuerda idioma y luces')
  // Gato, en los dos idiomas
  const say = async (q) => { await p.getByTestId('town-ask').fill(q, { timeout: 9000 }); await p.keyboard.press('Enter'); await p.getByTestId('town-again').waitFor({ timeout: 15000 }); const t = await p.locator('.say p').textContent(); console.log('   ', q, '=>', t); return t }
  const again = () => p.getByTestId('town-again').click()
  await p.evaluate(() => window.__town.goCat()); await until(p, 'talk'); assert.match(await say('send a video to my mom'), /QRShare/); await again(); assert.match(await say('where do I keep my passwords'), /Passwords/); await again()
  await p.keyboard.press('Escape'); await bar.locator('[data-lang=es]').click(); await p.evaluate(() => window.__town.goCat()); await until(p, 'talk')
  for (const [q, re] of [['vender una bicicleta usada', /Trueque/], ['estoy aburrido', /Offroad/], ['hablar sin que nadie lea', /Messenger/], ['cuánto gasto al mes', /Expenses/], ['xyzzy plugh', /No encontré/], ['acordes de guitarra', /Cancionero/]]) { assert.match(await say(q), re); if (!/guitarra/.test(q)) await again() }
  await p.getByText('Llévame').click(); await until(p, 'shop', 'songbook'); ok('el gato entiende en español y en inglés, y «Llévame» lleva al local')
  await p.keyboard.press('Escape'); await p.keyboard.press('/'); await p.getByTestId('town-search').fill('sudoku'); await p.keyboard.press('Enter'); await until(p, 'shop', 'sudoku'); ok('buscar y Enter: lleva al local'); await p.keyboard.press('Escape')
  await p.waitForTimeout(1200); await p.keyboard.press('0'); await p.waitForTimeout(800)
  console.log('    tarjeta gráfica', await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'sin dato' }))
  console.log('    rendimiento',JSON.stringify(await p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(), f = () => { if (++n < 90) requestAnimationFrame(f); else res({ fps: Math.round(90000 / (performance.now() - t0)), calls: window.__town.state.calls, tris: window.__town.state.tris }) }; requestAnimationFrame(f) }))))
}
if (part('telefono')) { // Teléfono
  const p = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await p.waitForTimeout(2800); await settle(p)
  const hello = await p.evaluate(() => { const h = document.querySelector('.hello'), a = h.querySelector('h1').getBoundingClientRect(), b = document.querySelector('.tag.cat').getBoundingClientRect(); return { seen: +getComputedStyle(h).opacity, cat: b.width > 0, gap: Math.round(b.top - a.bottom) } })
  assert.ok(hello.seen > 0.9 && hello.cat && hello.gap >= 0, `el globo del gato no tapa el saludo: ${JSON.stringify(hello)}`); ok('teléfono: el saludo queda libre del globo del gato')
  const cdp = await p.context().newCDPSession(p),touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) })
  const d0 = (await st(p)).map; await touch('touchStart', [[150, 450], [240, 450]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[150 - i * 8, 450], [240 + i * 8, 450]]); await p.waitForTimeout(16) } await touch('touchEnd', []); await p.waitForTimeout(300)
  const d1 = (await st(p)).map; assert.ok(d1.d < d0.d * 0.6, 'dos dedos acercan'); await touch('touchStart', [[200, 600]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[200, 600 - i * 25]]); await p.waitForTimeout(16) } await touch('touchEnd', []); await p.waitForTimeout(500)
  const d2 = await st(p); assert.ok(d2.map.z > d1.z + 2, 'un dedo mueve'); assert.equal(d2.heading, null); ok('teléfono: dos dedos acercan, uno mueve')
  await p.getByTestId('town-whole').tap(); await p.waitForTimeout(1500)
  // Con todo el pueblo a la vista: centrado, y los nombres de barrio sin tocar los íconos
  const whole = await p.evaluate(() => {
    const box = (e) => e.getBoundingClientRect(), spots = [...document.querySelectorAll('.spot')].map(box), zones = [...document.querySelectorAll('.zone')]
    const hit = zones.flatMap((z) => { const a = box(z); return spots.some((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) ? [z.textContent] : [] })
    const top = Math.min(...spots.map((r) => r.top), ...zones.map((z) => box(z).top)), bottom = Math.max(...spots.map((r) => r.bottom))
    return { hit, above: Math.round(top - box(document.querySelector('.top')).bottom), below: Math.round(box(document.querySelector('.hello h1')).top - bottom), left: Math.min(...spots.map((r) => r.left)), right: Math.max(...spots.map((r) => r.right)) }
  })
  console.log('    pueblo entero en teléfono', JSON.stringify(whole))
  assert.deepEqual(whole.hit, [], 'nombres de barrio sobre íconos'); assert.ok(whole.left >= 0 && whole.right <= 390, 'todos los íconos dentro'); assert.ok(Math.abs(whole.above - whole.below) < 90, 'centrado')
  ok('teléfono: pueblo entero centrado y nombres sin chocar')
  let [x, y] = await at(p, 'chess', 2.6); await p.touchscreen.tap(x, y); await p.waitForTimeout(900); assert.equal((await st(p)).mode, 'walk'); [x, y] = await at(p, 'chess', 0.95); await p.touchscreen.tap(x, y); await until(p, 'shop', 'chess'); ok('teléfono: desde todo el pueblo, un toque acerca y otro entra')
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.shop a,.shop button,.find,.map button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 40 }).map((e) => e.textContent)), [])
  await p.getByLabel('Salir del local').tap(); await p.getByTestId('town-cat').tap({ timeout: 8000 }); await until(p, 'talk'); ok('teléfono: el globo del gato abre la conversación')
}
assert.deepEqual(errors, []); if (part('pc') || part('telefono')) ok('sin errores en la página')

if (part('marco')) { // Un solo archivo, encerrado en un iframe: sin almacenamiento y sin red. Los avisos de la red cortada se cuentan aparte.
  const html = readFileSync(new globalThis.URL('./dist-pueblo-single/pueblo.html', import.meta.url), 'utf8')
  const ctx = await b.newContext({ locale: 'es-EC', viewport: { width: 1440, height: 810 } }), p = await ctx.newPage(), thrown = [], logged = [], asked = new Set()
  await ctx.route('**/*', (r) => {
    const u = r.request().url()
    if (u === 'http://town.test/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0"><iframe sandbox="allow-scripts allow-popups allow-forms" src="/pueblo.html" style="border:0;width:100vw;height:100vh"></iframe>' })
    if (u === 'http://town.test/pueblo.html') return r.fulfill({ contentType: 'text/html', body: html })
    asked.add(u.slice(0, 80)); return r.abort()
  })
  p.on('pageerror', (e) => thrown.push(e.message)); p.on('console', (m) => m.type() === 'error' && logged.push(m.text().slice(0, 140)))
  await p.goto('http://town.test/')
  const f = await (await p.waitForSelector('iframe')).contentFrame(); await f.waitForFunction(() => window.__town, null, { timeout: 30000 })
  assert.equal(await f.evaluate(() => { try { localStorage.getItem('x'); return 'abierto' } catch { return 'cerrado' } }), 'cerrado')
  await p.waitForTimeout(6000)
  const state = () => f.evaluate(() => window.__town.state), bar = f.getByTestId('town-bar')
  await f.getByTestId('town-whole').click(); await p.waitForTimeout(900)
  const [x, y] = await f.evaluate(() => { const T = window.__town, a = T.built.chess.at; return T.project(a.x, 0.95, a.z) })
  await p.mouse.click(x, y); await f.waitForFunction(() => window.__town.state.openId === 'chess', null, { timeout: 9000 })
  const [tab] = await Promise.all([p.waitForEvent('popup'), f.getByTestId('town-use').click()]); await tab.close(); assert.deepEqual((await state()).tried, ['chess'])
  await p.keyboard.press('Escape'); await p.waitForTimeout(1200)
  await bar.locator('[data-lang=en]').click(); assert.equal((await state()).lang, 'en')
  await bar.getByTestId('my-profile').click(); await bar.getByTestId('profile-menu').waitFor(); await bar.getByTestId('my-profile').click()
  await bar.locator('.coin button').first().click(); await bar.getByText('Donate', { exact: true }).waitFor(); await p.keyboard.press('Escape')
  await bar.locator('.coin [aria-label*="lose"]').first().click({ timeout: 1500 }).catch(() => {})
  await f.getByTestId('town-find').click(); await f.getByTestId('town-search').fill('sudoku'); await p.keyboard.press('Enter'); await f.waitForFunction(() => window.__town.state.openId === 'sudoku', null, { timeout: 9000 }); await p.keyboard.press('Escape'); await p.waitForTimeout(1200)
  await f.evaluate(() => window.__town.goCat()); await f.getByTestId('town-ask').fill('guitar chords', { timeout: 9000 }); await p.keyboard.press('Enter'); await f.getByTestId('town-again').waitFor({ timeout: 15000 })
  console.log('    pidió a la red (cortado):', JSON.stringify([...asked])); console.log('    avisos en consola:', JSON.stringify([...new Set(logged)]))
  assert.deepEqual(thrown, []); ok('un solo archivo en iframe aislado: entrar, usar, idioma, perfil, donar, buscar y gato funcionan sin excepciones')
}

/* ── Lo que puede fallarle a una persona de verdad ── */
const wide = { width: 1440, height: 810 }, tally = [], TOWN = "localStorage.setItem('dotrino-home:view', 'town')", PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
/** Una prueba por fallo: se corren todas y al final se dice cuáles no pasaron. */
async function check (name, fn, { browser = b, ctx: opts = {}, init, route } = {}) {
  if (only && !new RegExp(only).test(name)) return
  const ctx = await browser.newContext({ locale: 'es-EC', viewport: wide, ...opts }), p = await ctx.newPage()
  p.setDefaultTimeout(8000)
  try {
    const isTab = (q) => { if (!q.isNavigationRequest()) return false; try { return !q.frame().parentFrame() } catch { return true } }  // una pestaña recién nacida aún no tiene marco
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => (isTab(r.request()) ?r.fulfill({ contentType: 'text/html', body: 'ok' }) : r.abort()))
    if (route) await ctx.route(...route)
    if (init) await p.addInitScript(init)
    await fn(p, ctx); tally.push([name, null]); ok(name)
  } catch (e) { tally.push([name, e]); console.log('FALLA', name, '::', e.message.slice(0, 700)) } finally { await ctx.close() }
}
const alive = (f, ms = 11000) => f.waitForFunction(() => window.__town && document.getElementById('veil').classList.contains('off') && document.documentElement.classList.contains('town-on'), null, { timeout: ms, polling: 100 })
/** La lista está a la vista, dice por qué, y trae las apps: la de verdad, o la escrita si el código no llegó. */
async function plain (f, re, ms = 9000, written) {
  await f.waitForFunction(() => document.documentElement.classList.contains('list-on'), null, { timeout: ms, polling: 100 })
  assert.match(await f.locator('#why').innerText(), re); assert.ok(await f.getByTestId('town-enter').isVisible())
  if (written) { const n = await f.evaluate(() => new Set([...document.querySelectorAll('#static h4 a')].filter((a) => a.offsetParent).map((a) => a.href)).size); assert.equal(n, 46) } else await f.locator('#app .apps-search-input').waitFor()
  assert.equal(await f.evaluate(() => getComputedStyle(document.getElementById('veil')).pointerEvents), 'none')
}
const inFrame = async (p, q = '') => { await p.goto(`${site.url}/frame?${q}`); return (await p.waitForSelector('iframe', { state: 'attached' })).contentFrame() }
const drawn = (f) => f.waitForFunction(() => window.__town.state.calls > 50 && !window.__town.state.lost, null, { timeout: 6000, polling: 100 })
const whole = async (f, p) => { await f.getByTestId('town-whole').click(); await p.waitForTimeout(900) }
const spot = (f, id, y = 0.95) => f.evaluate(([id, y]) => { const T = window.__town, a = T.built[id].at; return T.project(a.x, y, a.z) }, [id, y])

if (part('fallos')) {
  const hold = () => {}
  await check('la bienvenida saluda, y no habla de faroles', async (p) => { await p.goto(URL, { waitUntil: 'commit' }); const v = p.locator('#veil'); await v.waitFor(); assert.equal(await v.locator('p:visible').innerText(), 'Bienvenidos a Dotrino'); assert.equal(await p.getByTestId('veil-list').innerText(), 'Ver como lista'); assert.ok(await v.locator('.bird svg').isVisible()); assert.ok(await v.locator('.load').isVisible()) }, { route: [/town-.*\.js/, hold] })
  await check('la bienvenida en inglés', async (p) => { await p.goto(URL + 'en/', { waitUntil: 'commit' }); await p.locator('#veil').waitFor(); assert.equal(await p.locator('#veil p:visible').innerText(), 'Welcome to Dotrino'); assert.equal(await p.getByTestId('veil-list').innerText(), 'View as a list') }, { route: [/town-.*\.js/, hold] })
  await check('unas letras que nunca llegan no dejan la bienvenida puesta', async (p) => { await p.goto(URL, { waitUntil: 'commit' }); await alive(p) }, { route: [/\.woff2/, hold] })
  await check('un logo que nunca llega no deja la bienvenida puesta', async (p) => { await p.goto(URL, { waitUntil: 'commit' }); await alive(p) }, { route: [/terminal-.*\.svg/, hold] })
  await check('un logo que falla no deja la bienvenida puesta', async (p) => { await p.goto(URL, { waitUntil: 'commit' }); await alive(p) }, { route: [/terminal-.*\.svg/, (r) => r.abort()] })
  await check('la barra y la cuenta bloqueadas: el pueblo abre y se usa', async (p) => { await p.goto(URL, { waitUntil: 'commit' }); await alive(p); await whole(p, p); await p.mouse.click(...(await spot(p, 'chess')).slice(0, 2)); await until(p, 'shop', 'chess') }, { route: [chunkWith('define("dotrino-topbar"'), (r) => r.abort()] })
  await check('la cuenta que nunca contesta no frena nada', async (p) => { await p.goto(URL, { waitUntil: 'commit' }); await alive(p) }, { route: [/id\.dotrino\.com/, hold] })
  await check('la analítica rota no estorba al pueblo', async (p) => { await p.goto(URL); await alive(p) }, { route: [/goat\.dotrino\.com/, (r) => r.fulfill({ contentType: 'text/javascript', body: 'nope()' })] })
  await check('si el código no llega: mensaje, lista e idioma al momento', async (p) => { await p.goto(URL, { waitUntil: 'commit' }); await plain(p, /Algo falló/); await p.locator('#app [data-lang=en]').click(); await plain(p, /Something went wrong/); assert.match(p.url(), /\/en\/$/) }, { route: [/town-.*\.js/, (r) => r.abort()] })
  await check('a los 12 segundos lo dice; y cuando el pueblo llega, entra solo', async (p) => { const t0 = Date.now(); await p.goto(URL, { waitUntil: 'commit' }); await plain(p, /tardando/, 16000); const s = (Date.now() - t0) / 1000; assert.ok(s > 11 && s < 14.5, `${s} s`); await alive(p) }, { route: [/town-.*\.js/, async (r) => { await new Promise((ok) => setTimeout(ok, 14500)); await r.continue().catch(() => {}) }] })
  await check('si ya estás usando la lista, no te la quita: ofrece entrar', async (p) => { await p.goto(URL, { waitUntil: 'commit' }); await plain(p, /tardando/, 16000); await p.mouse.move(700, 600); await p.mouse.wheel(0, 200); await p.waitForFunction(() => /Entrar al pueblo/.test(document.getElementById('enter').textContent), null, { timeout: 9000, polling: 100 }); await p.getByTestId('town-enter').click(); await alive(p) }, { route: [/town-.*\.js/, async (r) => { await new Promise((ok) => setTimeout(ok, 14500)); await r.continue().catch(() => {}) }] })
  await check('contexto 3D perdido y devuelto: se recupera solo', async (p) => { await p.goto(URL); await alive(p); await p.waitForTimeout(3500); await p.evaluate(() => { window.__x = document.getElementById('scene').getContext('webgl2').getExtension('WEBGL_lose_context'); window.__x.loseContext() }); await p.waitForTimeout(700); await p.evaluate(() => window.__x.restoreContext()); await p.waitForTimeout(1500); await drawn(p)
    const lit = await p.evaluate(() => { const T = window.__town, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 64; c.height = 36; T.render(); g.drawImage(document.getElementById('scene'), 0, 0, 64, 36); const d = g.getImageData(0, 0, 64, 36).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 150) n++; return n / (64 * 36) }); assert.ok(lit > 0.3, `el pueblo se ve otra vez: ${lit}`); assert.equal(await p.evaluate(() => document.documentElement.classList.contains('list-on')), false) })
  await check('contexto 3D perdido sin vuelta: mensaje, y «Reintentar» lo levanta', async (p) => { await p.goto(URL); await alive(p); await p.waitForTimeout(1000); await p.evaluate(() => document.getElementById('scene').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); await plain(p, /tarjeta gráfica/); await p.getByTestId('town-enter').click(); await alive(p); await drawn(p) })
  await check('contexto 3D perdido mientras carga: mensaje, y «Reintentar» lo levanta', async (p) => { await p.goto(URL); await plain(p, /tarjeta gráfica|Algo falló/); await p.getByTestId('town-enter').click(); await alive(p); await drawn(p) }, { init: loseFirst(0) })
  await check('contexto 3D perdido al nacer: mensaje, y «Reintentar» lo levanta', async (p) => { await p.goto(URL); await plain(p, /3D/); await p.getByTestId('town-enter').click(); await alive(p); await drawn(p) }, { init: loseFirst(-1) })
  await check('pestaña de fondo: al traerla al frente está lista', async (p) => { await p.goto(URL); await p.waitForTimeout(13000); assert.equal(await p.evaluate(() => document.documentElement.classList.contains('list-on')), false); await p.evaluate(() => window.__front()); await alive(p, 3000); await p.waitForTimeout(500); await drawn(p) }, { init: background })
  await check('marco escondido al cargar: se ve al enseñarlo', async (p) => { const f = await inFrame(p, 'css=' + encodeURIComponent('iframe{display:none}')); await p.waitForTimeout(3000); await p.addStyleTag({ content: 'iframe{display:block!important}' }); await alive(f); await p.waitForTimeout(5000); await drawn(f); const [x, y] = await spot(f, 'chess'); assert.ok(x > 700 && x < 1440 && y > 60 && y < 400, `Chess en su sitio: ${x}, ${y}`) })
  await check('archivo único con la política estricta: no pide código a nadie', async (p) => { const asked = [], thrown = []; p.on('pageerror', (e) => thrown.push(e.message)); p.on('console', (m) => /Loading the script/.test(m.text()) && asked.push(m.text().slice(0, 90))); const f = await inFrame(p); await alive(f); await p.waitForTimeout(1500); assert.deepEqual([asked, thrown], [[], []]); assert.equal(await f.evaluate(() => document.querySelectorAll('script[type=module]').length), 0) })
  await check('archivo único con allow-same-origin', async (p) => { const f = await inFrame(p, 'sb=' + encodeURIComponent(SANDBOX + ' allow-same-origin')); await alive(f); await drawn(f) })
}

if (part('equipos')) {
  {
    const none = await chromium.launch({ args: NONE })
    await check('sin 3D: mensaje, lista, y el buscador abre las apps', async (p) => { const f = await inFrame(p); await plain(f, /no pudo abrir el pueblo en 3D/); await f.getByTestId('apps-search').fill('sudoku'); const [tab] = await Promise.all([p.waitForEvent('popup'), f.locator('#app a[href*="sudoku.dotrino"]').first().click()]); assert.match(tab.url(), /sudoku/); await f.locator('#app [data-lang=en]').click(); await plain(f, /couldn’t open the town in 3D/) }, { browser: none })
    await none.close()
    const soft = await chromium.launch({ args: SOFT })
    await check('3D por programa: sale la lista y ofrece el pueblo', async (p) => { await p.goto(URL); await plain(p, /más ligero con la lista/); assert.equal(await p.evaluate(() => localStorage.getItem('dotrino-home:view')), null) }, { browser: soft })
    await check('3D por programa, si la persona lo pide: baja la calidad y se puede usar', async (p) => {
      await p.goto(URL); await alive(p); await p.waitForTimeout(6000); assert.equal(await p.evaluate(() => window.__town.state.mode), 'walk', 'la llegada terminó a tiempo')
      const fps = await p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(f); else res(n / 4) }; requestAnimationFrame(f) })), q = await p.evaluate(() => window.__town.state.quality)
      console.log('    por programa:', fps, 'cuadros por segundo, calidad', q); assert.ok(q >= 3); assert.ok(fps >= 12, `${fps} cuadros por segundo`)
    }, { browser: soft, init: TOWN })
    await soft.close()
  }
  {
    const hog = await busy()
    await check('tarjeta ocupada en trabajos largos: abre antes del aviso', async (p) => { const t0 = Date.now(); await p.goto(URL, { waitUntil: 'commit' }); await alive(p, 11500); const s = (Date.now() - t0) / 1000; await p.waitForTimeout(5000); const fps = await p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(n / 3) }; requestAnimationFrame(f) })); console.log(`    ocupada: abre en ${s.toFixed(1)} s, ${fps.toFixed(0)} cuadros por segundo, calidad`, await p.evaluate(() => window.__town.state.quality)) })
    await hog.close()
  }
}

if (part('manos')) {
  const ready = async (p) => { await p.goto(URL); await alive(p); await p.waitForTimeout(500) }, mapped = async (p) => { await ready(p); await p.evaluate(() => window.__town.skip()); await whole(p, p) }
  await check('clic durante la llegada: responde', async (p) => { await ready(p); assert.equal((await st(p)).mode, 'intro'); await p.mouse.click(720, 400); await p.waitForTimeout(300); assert.notEqual((await st(p)).mode, 'intro') })
  await check('doble clic en un local: entra a ese, no a otro', async (p) => { await mapped(p); for (const id of ['trueque', 'qrshare', 'notes', 'chess']) { const [x, y] = await spot(p, id); await p.mouse.click(x, y); await p.waitForTimeout(230); await p.mouse.click(x, y); await p.waitForTimeout(120); const s = await st(p); assert.equal(s.heading || s.openId, id); await until(p, 'shop', id); await p.keyboard.press('Escape'); await p.waitForTimeout(1050) } })
  await check('clic lento con el pulso temblando: entra', async (p) => { await mapped(p); const [x, y] = await spot(p, 'sudoku'); await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(350); await p.mouse.move(x + 5, y + 4); await p.waitForTimeout(350); await p.mouse.up(); await until(p, 'shop', 'sudoku') })
  await check('arrastrar desde un rótulo mueve el mapa y no entra', async (p) => { await mapped(p); await p.getByTestId('town-zoom-in').click(); await p.waitForTimeout(900); const [x, y] = await spot(p, 'vault'), a = await st(p); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 160, y - 60, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300); const s = await st(p); assert.ok(s.map.x > a.map.x + 3); assert.equal(s.mode + s.heading, 'walknull') })
  await check('rueda sin parar: no se rompe, y no te saca del local al que entraste', async (p) => {
    await mapped(p); await p.mouse.move(700, 400); for (let i = 0; i < 60; i++) { await p.mouse.wheel(0, i % 20 < 10 ? -300 : 300); await p.waitForTimeout(12) } const s = await st(p); assert.ok(Number.isFinite(s.map.x + s.map.z + s.map.d))
    await p.evaluate(() => window.__town.goTo('vault')); for (let i = 0; i < 200 && (await st(p)).mode !== 'shop'; i++) { await p.mouse.wheel(0, 8); await p.waitForTimeout(30) } for (let i = 0; i < 25; i++) { await p.mouse.wheel(0, 8); await p.waitForTimeout(30) } assert.equal((await st(p)).mode, 'shop', 'la inercia no lo saca')
    await p.waitForTimeout(600); await p.mouse.wheel(0, 120); await p.waitForTimeout(200); assert.equal((await st(p)).mode, 'walk', 'un giro nuevo sí') })
  await check('clic en una casa de fuera: dice que no es una app', async (p) => { await mapped(p); const [x, y] = await p.evaluate(() => window.__town.project(-44, 1, 6)); assert.ok(x > 0 && x < 1440, `a la vista: ${x}`); await p.mouse.click(x, y); await p.waitForTimeout(300); assert.match(await p.locator('.toast:not(.off)').innerText(), /parte del paisaje/); assert.equal((await st(p)).heading, null) })
}

if (part('enlaces')) {
  // Cada uno abre en otra pestaña desde el marco aislado
  await check('desde el marco, todo enlace abre en otra pestaña', async (p) => {
    const f = await inFrame(p); await alive(f); await f.evaluate(() => window.__town.skip()); const opened = async (what, re, go) => { const [tab] = await Promise.all([p.waitForEvent('popup'), go()]).catch((e) => { throw new Error(`${what}: ${e.message.split('\n')[0]}`) }); assert.match(tab.url(), re, what); await tab.close() }
    await f.evaluate(() => window.__town.goTo('chess')); await f.getByTestId('town-use').waitFor(); await opened('Usar', /chess/, () => f.getByTestId('town-use').click()); await opened('guía', /wiki\.dotrino\.com/, () => f.locator('.btn.alt').click()); await f.getByLabel('Salir del local').click(); await p.waitForTimeout(1100)
    await f.evaluate(() => window.__town.goTo('library')); await f.locator('.book').first().waitFor(); const books = await f.locator('.book').count(); for (let i = 0; i < books; i++) await opened('libro ' + i, /wiki\.dotrino\.com/, () => f.locator('.book').nth(i).click()); await f.getByLabel('Salir del local').click()
    const bar = f.getByTestId('town-bar'); await opened('marca', /dotrino\.com/, () => bar.locator('a.brand').click())
    await bar.getByTestId('my-profile').click(); const menu = bar.getByTestId('profile-menu'); await menu.waitFor(); const n = await menu.locator('a:visible').count(); assert.ok(n > 0)
    for (let i = 0; i < n; i++) { if (await menu.isHidden()) await bar.getByTestId('my-profile').click(); await opened('perfil ' + i, /dotrino\.com/, () => menu.locator('a:visible').nth(i).click()) } if (await menu.isVisible()) await bar.getByTestId('my-profile').click()
    await bar.locator('.coin button').first().click(); await bar.getByText('Contacto', { exact: true }).click(); await f.locator('[data-sheet=contact]').waitFor(); await p.keyboard.press('Escape')
    if (!await bar.getByText('Donar', { exact: true }).isVisible()) await bar.locator('.coin button').first().click(); await opened('donar', /ko-fi/, async () => { await bar.getByText('Donar', { exact: true }).click(); const kofi = bar.locator('a[href*="ko-fi"]:visible').first(); if (await kofi.count()) await kofi.click() })
    console.log(`    probados: Usar, guía, ${books} libros, marca, ${n} del perfil y Donar; Contacto abre dentro`)
  })
  await check('si el marco no deja abrir pestañas, sale la dirección para copiarla', async (p) => {
    const f = await inFrame(p, 'sb=allow-scripts'); await alive(f); await f.evaluate(() => window.__town.goTo('chess')); await f.getByTestId('town-use').click(); const n = f.getByTestId('town-linknote'); await n.waitFor(); assert.match(await n.innerText(), /copia esta dirección[\s\S]*https:\/\/chess/); await n.getByRole('button').click(); assert.ok(await n.isHidden())
    await f.evaluate(() => document.querySelector('.top').dispatchEvent(new CustomEvent('cc-support-contact'))); await f.locator('[data-sheet=contact]').waitFor(); assert.ok(await n.isHidden())
  })
}

if (part('tamanos')) {
  for (const [name, width, height, zoom] of [['1920x1080', 1920, 1080, 1], ['1280x640', 1280, 640, 1], ['1100x600', 1100, 600, 1], ['1440x810 al 125%', 1152, 648, 1.25], ['1440x810 al 150%', 960, 540, 1.5]]) {
    await check(`ventana ${name}: todo a la vista y al alcance`, async (p) => {
      const inside = async (what, loc) => { const r = await loc.boundingBox(); assert.ok(r && r.x >= -1 && r.y >= -1 && r.x + r.width <= width + 1 && r.y + r.height <= height + 1, `${what} se sale: ${JSON.stringify(r)}`); return r }
      await p.goto(URL); await alive(p); await p.waitForTimeout(700); await inside('saludo', p.locator('.hello h1')); await p.waitForTimeout(6000)
      const hid = await p.evaluate(() => { const T = window.__town, top = document.querySelector('.top').getBoundingClientRect().bottom; return Object.keys(T.built).filter((id) => { const a = T.built[id].at, [x, y] = T.project(a.x, 1, a.z); return x < 0 || x > innerWidth || y < top || y > innerHeight }) }); assert.deepEqual(hid, [])
      for (const id of ['town-find', 'town-zoom-in', 'town-me']) await inside(id, p.getByTestId(id))
      const top = await p.getByTestId('town-bar').boundingBox()
      const row = await Promise.all(['.brand b', '.find', '.lights'].map((s) => p.locator('.top ' + s).boundingBox())), es = await p.locator('.top [data-lang=es]').boundingBox()
      for (const [i, r] of [...row, es].entries()) if (i) { const q = row[i - 1]; assert.ok(r.x >= q.x + q.width + 4, `la barra se encima: ${JSON.stringify([q, r])}`) }
      for (const id of ['vault', 'library']) { await p.evaluate((id) => window.__town.goTo(id), id); await until(p, 'shop', id); await p.waitForTimeout(700); const r = await inside('tarjeta de ' + id, p.getByTestId('town-shop')); assert.ok(r.y >= top.height - 1, 'la tarjeta no se mete bajo la barra'); if (id === 'vault') await inside('Usar', p.getByTestId('town-use')); await p.getByLabel('Salir del local').click(); await p.waitForTimeout(1000) }
      await p.evaluate(() => window.__town.goCat()); await until(p, 'talk'); await p.getByTestId('town-ask').waitFor({ timeout: 15000 }); await p.waitForTimeout(400); const r = await inside('charla', p.getByTestId('town-talk')); assert.ok(r.y > top.height + 40)
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    }, { ctx: { viewport: { width, height }, deviceScaleFactor: zoom } })
  }
}
/* ── El inicio: lista, ventanas, estados y rutas ── */
const isList = (p) => p.waitForFunction(() => document.documentElement.classList.contains('list-on') && document.querySelector('#app .apps-search-input'), null, { timeout: 9000, polling: 100 })
const noOverflow = async (p) => assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'nada se sale a lo ancho')
if (part('lista')) {
  for (const [size, opts] of [['1440x810', {}], ['390x844', PHONE]]) for (const [l, path, see, enter] of [['es', '', 'Ver como lista', 'Entrar al pueblo'], ['en', 'en/', 'View as a list', 'Go into the town']]) {
    await check(`${size} ${l}: «${see}» se ve, se recuerda, y vuelve al pueblo`, async (p) => {
      await p.goto(URL + path); await alive(p); const go = p.getByTestId('town-list'); assert.equal((await go.innerText()).trim(), see); const r = await go.boundingBox(); assert.ok(r.height >= 40 && r.y > 0)
      await go.click(); await isList(p); await noOverflow(p); assert.equal(await p.getByTestId('town-enter').innerText(), enter); assert.ok(await p.locator('#why').isVisible()); assert.equal(await p.locator('#static').count(), 0)
      await p.reload(); await isList(p); assert.equal(await p.evaluate(() => !!window.__town), false, 'con la lista no se baja el 3D')
      await p.getByTestId('town-enter').click(); await alive(p); await drawn(p); await p.reload(); await alive(p)
    }, { ctx: opts })
  }
  await check('la lista desde la bienvenida, sin esperar al 3D', async (p) => { await p.goto(URL, { waitUntil: 'commit' }); await p.getByTestId('veil-list').click(); await isList(p) }, { route: [/town-.*\.js/, () => {}] })
  await check('con teclado: el primer paso es «Ver como lista»', async (p) => { await p.goto(URL); await alive(p); await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.id), 'skip'); await p.keyboard.press('Enter'); await isList(p) })
  await check('menos movimiento: sale la lista, y el pueblo si se pide', async (p) => { await p.goto(URL); await isList(p); assert.match(await p.locator('#why').innerText(), /menos movimiento/); await p.getByTestId('town-enter').click(); await alive(p) }, { ctx: { reducedMotion: 'reduce' } })
  await check('aparato flojo: sale la lista, y el pueblo si se pide', async (p) => { await p.goto(URL); await isList(p); assert.match(await p.locator('#why').innerText(), /más ligero/); await p.getByTestId('town-enter').click(); await alive(p) }, { init: "Object.defineProperty(navigator, 'deviceMemory', { get: () => 2 })" })
  await check('sin nada de código: queda la lista escrita, con las 46 apps', async (p) => { await p.goto(URL); await plain(p, /Algo falló/, 9000, true) }, { route: [/assets\/.*\.js/, (r) => r.abort()] })
  await check('sin JavaScript: la lista escrita se lee entera', async (p) => { await p.goto(URL); assert.equal(await p.locator('#static h4 a').count(), 46); assert.ok(await p.locator('#static h1').isVisible()); assert.equal(await p.locator('#switch').isVisible(), false); assert.equal(await p.locator('#veil').isVisible(), false) }, { ctx: { javaScriptEnabled: false } })
  await check('lista: pestañas, en desarrollo, retiradas y ficha', async (p) => { await p.goto(URL + '#aplicaciones'); await isList(p); await p.getByTestId('apps-search').fill('facturero'); assert.match(await p.getByTestId('app-state').first().innerText(), /En desarrollo/); await p.getByTestId('apps-search').fill(''); const tabs = await p.locator('#aplicaciones [role=tab], #aplicaciones .apps-tab, #aplicaciones .tab').allInnerTexts(); assert.ok(tabs.some((x) => /desarrollo/i.test(x)), tabs.join('|')); assert.ok(tabs.some((x) => /retirad|deprecad|obsolet/i.test(x)), tabs.join('|')) })
}
if (part('inicio')) {
  for (const [size, opts] of [['1440x810', {}], ['390x844', PHONE]]) {
    await check(`${size}: «Más» trae video, guías, contacto, WhatsApp, solicitar app, retiradas y pie`, async (p) => {
      await p.goto(URL); await alive(p); await p.getByTestId('town-more').click(); const m = p.getByTestId('town-more-panel'); await m.waitFor(); await noOverflow(p); assert.ok(await m.getByTestId('intro-video').isVisible()); assert.ok(await m.locator('a[href*="wiki.dotrino.com"]').count() >= 5); assert.ok(await m.getByTestId('more-whatsapp').isVisible()); assert.ok(await m.locator('textarea, input').count() >= 1); assert.match(await m.innerText(), /Dotrino IA/); assert.ok(await m.locator('a[href*="politica-de-privacidad"]').count())
      await m.getByTestId('more-contact').click(); await p.locator('[data-sheet=contact]').waitFor(); await p.keyboard.press('Escape'); assert.equal(await p.locator('[data-sheet=contact]').count(), 0); assert.ok(await m.isVisible()); await p.keyboard.press('Escape'); assert.equal(await m.count(), 0); assert.equal((await st(p)).mode !== 'shop', true)
    }, { ctx: opts })
    await check(`${size}: «Qué es» abre la ficha sobre el pueblo, y volver la cierra`, async (p) => { await p.goto(URL); await alive(p); await p.evaluate(() => window.__town.goTo('ar')); await until(p, 'shop', 'ar'); assert.equal((await p.getByTestId('town-notice').innerText()).trim(), 'En desarrollo: ya la puedes probar, pero puede fallar o cambiar'); await p.getByTestId('town-about').click(); const s = p.locator('[data-sheet=info]'); await s.waitFor(); assert.match(await s.innerText(), /AR[\s\S]*En desarrollo/); await p.goBack(); await s.waitFor({ state: 'detached' }); assert.equal((await st(p)).openId, 'ar'); await p.goBack(); await until(p, 'walk'); assert.equal(p.url(), URL) }, { ctx: opts })
  }
  for (const [name, path, re] of [['pueblo', '', /Escríbenos|Contacto/], ['inglés', 'en/', /Contact/]]) await check(`#contacto abre el formulario al llegar y otra vez después (${name})`, async (p) => { await p.goto(URL + path + '#contacto'); const c = p.locator('[data-sheet=contact]'); await c.waitFor(); assert.match(await c.innerText(), re); assert.ok(await c.locator('textarea').isVisible()); await p.keyboard.press('Escape'); await c.waitFor({ state: 'detached' }); assert.equal(new globalThis.URL(p.url()).hash, ''); await p.evaluate(() => { location.hash = 'contacto' }); await c.waitFor(); await p.goBack(); await c.waitFor({ state: 'detached' }); await p.waitForTimeout(500); assert.equal(p.url(), URL + path); assert.equal(await c.count(), 0) })
  await check('#aplicaciones llega a la lista, sin guardarla como elección', async (p) => { await p.goto(URL + '#aplicaciones'); await isList(p); await p.waitForTimeout(1200); const y = await p.evaluate(() => document.getElementById('aplicaciones').getBoundingClientRect().top); assert.ok(y < 300, `a la vista: ${y}`); await p.goto('about:blank'); await p.goto(URL); await alive(p) })
  await check('con el formulario abierto, el teclado no mueve el pueblo', async (p) => { await p.goto(URL); await alive(p); await p.evaluate(() => { window.__town.skip(); location.hash = 'contacto' }); await p.locator('[data-sheet=contact] textarea').click(); const a = await st(p); await p.keyboard.type('was d/0'); await p.waitForTimeout(500); const z = await st(p); assert.ok(Math.hypot(a.x - z.x, a.z - z.z) < 0.01); assert.equal(await p.getByTestId('town-finder').isVisible(), false); assert.equal(await p.locator('[data-sheet=contact] textarea').inputValue(), 'was d/0') })
  await check('el idioma mueve la dirección y se conserva', async (p) => { await p.goto(URL + '?x=1'); await alive(p); await p.getByTestId('town-bar').locator('[data-lang=en]').click(); assert.match(p.url(), /\/en\/\?x=1$/); await p.reload(); await alive(p); assert.equal((await st(p)).lang, 'en'); await p.getByTestId('town-bar').locator('[data-lang=es]').click(); assert.match(p.url(), /[0-9]\/\?x=1$/) })
  await check('la barra ofrece instalar cuando el navegador lo permite', async (p) => { await p.goto(URL); await alive(p); assert.equal(await p.getByTestId('town-bar').locator('dotrino-install').count(), 1); await p.getByTestId('town-list').click(); await isList(p); assert.equal(await p.locator('#app dotrino-install').count(), 1) })
}
if (part('obras')) {
  // El estado sale solo del catálogo: se cambia el dato y se mira la casita, el rótulo, la tarjeta y el buscador.
  const swap = [chunkWith('imdotrino/dotrino-sudoku'),async (r) => { const x = await r.fetch(); let t = await x.text(); for (const [a, z] of [['name:"QRShare"', 'wip:!0,name:"QRShare"'], ['name:"Sudoku"', 'outdated:{es:"Falta X.",en:"X."},name:"Sudoku"'], ['wip:!0', 'wip:!1']]) { assert.ok(t.includes(a), a); t = t.replace(a, z) } await r.fulfill({ response: x, body: t }) }]
  const marks = (p) => p.evaluate(() => [...document.querySelectorAll('.spot')].filter((n) => n.querySelector('.works')).map((n) => n.dataset.id + (n.querySelector('.outdated') ? ':outdated' : '')).sort())
  await check('en diseño: Middlebot no ofrece usarla en ningún sitio, en los dos idiomas', async (p) => {
    for (const [path, about, note, page, wip] of [['', 'Qué es', /todavía es un diseño/, 'Ver su página', 'En Desarrollo'], ['en/', 'What it is', /still a design/, 'See its page', 'In Development']]) {
      await p.goto(URL + path); await alive(p); await p.evaluate(() => window.__town.goTo('middlebot')); await until(p, 'shop', 'middlebot')
      assert.match(await p.getByTestId('town-notice').innerText(), note); assert.equal(await p.getByTestId('town-use').count(), 0); assert.equal((await p.getByTestId('town-about').innerText()).trim(), about); assert.match(await p.locator('.btn.alt').getAttribute('href'), /herramientas\/ia\/$/)
      await p.getByTestId('town-about').click(); const s = p.locator('[data-sheet=info]'); await s.waitFor(); assert.match(await s.innerText(), note); assert.equal((await s.locator('.app-button').innerText()).trim(), page); await p.keyboard.press('Escape'); await s.waitFor({ state: 'detached' }); await p.keyboard.press('Escape'); await until(p, 'walk')
      await p.getByTestId('town-find').click(); await p.getByTestId('town-search').fill('middlebot'); const row = p.getByTestId('town-finder').locator('.row.sel'); assert.equal((await row.locator('.open').innerText()).trim(), about); assert.equal(await row.locator('a').count(), 0); await p.keyboard.press('Escape')
      await p.goto(URL + path + '#aplicaciones'); await p.reload(); await isList(p); await p.locator('.apps-tab', { hasText: wip }).click(); const cards = p.locator('.app-card'); assert.equal(await cards.count(), 8); for (const n of ['Middlebot', 'Nombres', 'Cards']) assert.equal(await cards.filter({ hasText: n }).getByTestId('app-state').count(), 1, n)
      const card = cards.filter({ hasText: 'Middlebot' }); assert.equal(await card.locator('a[href*="middlebot.dotrino.com"]').count(), 0); await card.locator('.app-logo-link').click(); await s.waitFor(); await p.evaluate(() => { location.hash = '' })
    }
  })
  await check('hoy: ocho casitas en obra, y ninguna en reparación', async (p) => { await p.goto(URL); await alive(p); assert.deepEqual(await marks(p), ['ar', 'content', 'remote', 'facturero', 'gridgame', 'middlebot', 'names', 'cards'].sort()); await p.getByTestId('town-find').click(); await p.getByTestId('town-search').fill('facturero'); assert.match(await p.getByTestId('town-finder').innerText(), /En desarrollo/) })
  await check('si cambia el catálogo, cambian la casita, el rótulo, la tarjeta y el buscador', async (p) => { await p.goto(URL); await alive(p); const m = await marks(p); assert.ok(m.includes('qrshare') || m.length === 8, m.join()); assert.ok(m.includes('sudoku:outdated'), m.join()); await p.evaluate(() => window.__town.goTo('sudoku')); await until(p, 'shop', 'sudoku'); assert.match(await p.getByTestId('town-notice').innerText(), /En reparación/) }, { route: swap })
  await check('el gato y Claudio avisan si recomiendan una en obra', async (p) => { await p.goto(URL + 'en/'); await alive(p); for (const [l, q, re] of [['en', 'animate a painting with the camera', /development/i], ['es', 'hacer facturas para el SRI', /desarrollo/i]]) { await p.getByTestId('town-bar').locator(`[data-lang=${l}]`).click(); await p.evaluate(() => { window.__town.leave(); window.__town.goCat() }); await until(p, 'talk'); await p.getByTestId('town-ask').fill(q); await p.keyboard.press('Enter'); let said = ''; await p.waitForFunction((r) => (window.__said = (window.__said || '') + document.querySelector('.say p').textContent) && new RegExp(r, 'i').test(window.__said), re.source, { timeout: 15000, polling: 60 }); await p.getByTestId('town-again').waitFor({ timeout: 15000 }); said = await p.locator('.say p').innerText(); console.log('   ', q, '=>', said); await p.evaluate(() => { window.__said = '' }) } })
}
if (part('rutas')) {
  const get = async (path) => { const r = await fetch(site.url + path); return [r.status, await r.text()] }
  for (const [path, l, words] of [['/', 'es', ['Haz que un cuadro o una foto cobre vida', 'En desarrollo: ya la puedes probar']], ['/en/', 'en', ['Build and explore a world', 'In development: you can try it now']]]) await check(`HTML de ${path}: títulos, descripciones y enlaces de las 46 apps y las guías`, async () => {
    const [code, html] = await get(path), body = html.slice(html.indexOf('<main id="static"'), html.indexOf('</main>')); assert.equal(code, 200); assert.match(html, new RegExp(`<html lang="${l}"`)); assert.equal((body.match(/<h4>/g) || []).length, 46); assert.ok(new Set(body.match(/https:\/\/wiki\.dotrino\.com\/[^"]+/g)).size >= 25); for (const w of words) assert.ok(body.replace(/\s+/g, ' ').includes(w), w)
    assert.match(html, new RegExp(`rel="canonical" href="https://dotrino.com/${l === 'en' ? 'en/' : ''}"`)); for (const k of ['hreflang="es"', 'hreflang="en"', 'og:image', 'application/ld+json', 'goat.dotrino.com', 'name="description"']) assert.ok(html.includes(k), k)
  })
  await check('rutas viejas y archivos del sitio', async () => { for (const [path, re] of [['/que-es', /wiki\.dotrino\.com\/empezar\/que-es/], ['/enterprise', /wiki\.dotrino\.com\/empresa\/que-es/], ['/sitemap.xml', /dotrino\.com\/en\//], ['/robots.txt', /Sitemap/i], ['/manifest.webmanifest', /Dotrino/], ['/nodes.json', /./], ['/dotrino-push-sw.js', /push/], ['/sw.js', /./], ['/og.jpg', /./]]) { const [code, text] = await get(path); assert.equal(code, 200, path); assert.match(text, re, path) } })
}
await b.close(); site.close()
const lost = tally.filter(([, e]) => e)
if (tally.length) console.log(`fallos: ${tally.length - lost.length} de ${tally.length} pasan`)
if (lost.length) { console.log('NO PASAN:\n - ' + lost.map(([n]) => n).join('\n - ')); process.exitCode = 1 }
