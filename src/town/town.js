/* El pueblo de Dotrino, el inicio de dotrino.com: un mapa visto desde arriba donde cada app es un local. Se
   recorre arrastrando y con zoom, o caminando con el muñequito. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import '@dotrino/theme/theme.css'
import './town.css'
import { places, placeOf, nameOf, shortOf, stateOf, lamps, catalog, setLang, lang, t } from './data.js'
import { loadImage, radialTex, matte, glow, within, reseed } from './kit.js'
import * as shops from './shops.js'
import { house } from './houses.js'
import { aroundWorks } from './works.js'
import { slots, DISTRICTS, BOUNDS, isFree, nearestFree, findPath, blockDisc } from './places.js'
import { makeWorld } from './world.js'
import { traveller, cat, claudio, angela } from './people.js'
import { makeUi } from './ui.js'
import { makeQuality } from './quality.js'
import { nav } from '../nav'
import { dressBar } from '../account'

/** Deja pintar la página entre un trabajo pesado y otro, también en una pestaña de fondo. */
const breathe = () => new Promise((resolve) => { const c = new MessageChannel(), go = () => { c.port1.onmessage = () => resolve(); c.port2.postMessage(0) }; if (document.hidden) go(); else { const t = setTimeout(go, 60); requestAnimationFrame(() => { clearTimeout(t); go() }) } })

/** Arma el pueblo. Se puede volver a llamar («Reintentar»): `signal` apaga el intento anterior. */
async function open (boot, signal) {
  // Con la lista a la vista o una ventana encima, el pueblo no escucha a nadie.
  const away = () => boot.view !== 'town' || boot.sheet
  const addEventListener = (name, fn, o) => window.addEventListener(name, (e) => { if (!/^(key|pointer|gesture)/.test(name) || !away()) fn(e) }, { ...o, signal })
  reseed()
  const KEY = 'dotrino-town:v1'
  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } })()
  const tried = new Set((saved.tried || []).filter((id) => lamps.some((p) => p.id === id)))
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ tried: [...tried] })) } catch { /* modo privado: las luces duran lo que la visita */ } }
  setLang(boot.lang)

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const low = matchMedia('(pointer: coarse)').matches || innerWidth < 720
  const gestures = { cat: 0, claudio: 0 }, canvas = document.getElementById('scene')

  const ui = makeUi(document.getElementById('ui'), {
    // Una app que todavía no tiene local se abre por su ficha.
    go: (id) => { if (placeOf(id)) goTo(id); else boot.open('info', catalog().find((c) => c.id === id)?.app) }, sheet: (what, app) => boot.open(what, app), list: () => boot.choose('list'), finder: (on) => backLayer('finder', on, () => ui.closeFinder()), cat: () => goCat(), leave: () => leave(), used: (id) => lightUp(id), gesture: (who) => { gestures[who] = 1 },
    look: (id) => { if (mode === 'walk') showOn(id) },
    zoom: (k) => { skip(); fly({ d: m.d * k }) }, whole: () => { skip(); leave(); fly(whole()) }, me: () => { skip(); leave(); fly({ x: pos.x, z: pos.z + 0.5, d: NEAR }) },
    lang: (l) => boot.setLang(l),
  })
  addEventListener('dotrino-home:lang', () => {
    if (boot.lang === lang) return
    setLang(boot.lang); ui.write(); canvas.setAttribute('aria-label', t('scene')); if (world) { world.setLang(lang); built.library.group.userData.sign.userData.write(nameOf(placeOf('library'))); measure() }
  })
  /* El volver del teléfono cierra el buscador, el local o la charla antes de salir de la página. */
  const layers = {}
  function backLayer (name, on, close) {
    if (on && !layers[name]) layers[name] = nav().open(() => { delete layers[name]; close() })
    else if (!on && layers[name]) { const l = layers[name]; delete layers[name]; l.close() }
  }
  canvas.setAttribute('aria-label', t('scene'))
  let world = null
  const built = {}
  ui.setLights(tried); ui.write()

  /* El perfil de la barra es el de siempre: el mismo que en la app y en las demás páginas. */
  ui.barReady.then(() => { if (!signal.aborted) dressBar(ui.top) }, () => {})

  addEventListener('keydown', (e) => {
    if (e.key === '/' && !typing()) { e.preventDefault(); ui.openFinder() }
    if (e.key === 'Escape') { if (ui.finding) ui.closeFinder(); else leave() }
  })

  /* ── Escena ── */
  let renderer
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }) } catch { throw new Error(canvas.getContext('webgl2')?.isContextLost() ? 'webgl_lost' : 'webgl_unavailable') }
  const gl = renderer.getContext(), mark = (name) => performance.mark('town:' + name); mark('renderer')
  signal.addEventListener('abort', () => { renderer.setAnimationLoop(null); renderer.dispose(); gl.getExtension('WEBGL_lose_context')?.loseContext() })
  // Preguntar por errores tras cada programa detiene la página hasta que la tarjeta conteste.
  renderer.debug.checkShaderErrors = false

  /* Si la tarjeta suelta la escena, el navegador suele devolverla en un momento: se espera, y si no, se dice. */
  let lost = false, lostT = 0
  canvas.addEventListener('webglcontextlost', () => { lost = true; if (boot.state === 'ready') ui.toast(t('recover')); clearTimeout(lostT); lostT = setTimeout(() => { if (lost && !signal.aborted) boot.fail('lost') }, 4000) }, { signal })
  canvas.addEventListener('webglcontextrestored', () => { lost = false; clearTimeout(lostT); quality?.afterLoss(); if (up) { last = performance.now(); boot.ready() } }, { signal })
  let up = false, quality = null, last = 0
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2('#2f557e', 0.0098)
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 700)
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })
  const composer = new EffectComposer(renderer, target)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.27, 0.45, 1.0)
  composer.addPass(bloom); composer.addPass(new OutputPass())

  // Letras y logos: si alguno no llega, el pueblo abre igual sin él.
  const [logoList] = await Promise.all([
    Promise.all(places.filter((p) => p.app).map(async (p) => [p.id, await within(loadImage(p.app.logo), 4000)])),
    within(Promise.all([document.fonts.load('700 40px Comfortaa'), document.fonts.load('700 20px Quicksand')]), 3000), breathe(),
  ])
  signal.throwIfAborted()
  mark('files'); const logos = Object.fromEntries(logoList)
  world = makeWorld(scene, { low, lang }); await breathe(); signal.throwIfAborted()

  /* ── Locales: seis hechos a mano, la biblioteca, y las casas comunes fundidas por barrio ── */
  const MAKERS = { vault: 'bank', messenger: 'post', songbook: 'pena', qrshare: 'parcels', offroad: 'arcade', trueque: 'market', library: 'library' }
  const LIGHT = { vault: '#4fe0d0', messenger: '#ffc873', songbook: '#ff8f4a', qrshare: '#7fe0ff', offroad: '#d06bff', trueque: '#ffe08a', library: '#ffd08a' }
  const SIZE = { vault: 0.74, messenger: 0.86, songbook: 0.84, qrshare: 0.86, offroad: 0.86, trueque: 0.86, library: 0.93 }
  const DOOR_X = { messenger: -0.55, qrshare: -0.32 }
  const OFF = new THREE.Color(0.075, 0.12, 0.26), ON = new THREE.Color(1.65, 1.02, 0.42), tc = new THREE.Color()
  const invisible = new THREE.MeshBasicMaterial({ visible: false }), hits = [], bulk = {}
  places.forEach((p, i) => {
    const at = slots[p.id], maker = MAKERS[p.id], size = SIZE[p.id] || 1
    const s = maker ? shops[maker]({ logo: logos[p.id], name: p.app ? shortOf(p) : nameOf(p) }) : house({ state: stateOf(p), id: p.id, logo: logos[p.id], name: shortOf(p), tint: at.tint, i, roofs: at.district.roof })
    if (maker && stateOf(p)) aroundWorks(s.group, stateOf(p), size); s.group.position.set(at.x, 0, at.z); s.group.scale.setScalar(size); scene.add(s.group); s.group.updateMatrixWorld(true)
    const dx = (maker ? DOOR_X[p.id] || 0 : s.doorX) * size
    s.at = at; s.stand = new THREE.Vector3(at.x + dx, 0, at.z + (p.id === 'library' ? 2.6 : 1.75)); s.front = new THREE.Vector3(at.x + dx, 0, at.z)
    s.color = LIGHT[p.id] || '#ffbf6e'; s.pool = world.pools.add(at.x, at.z + 1.2, p.id === 'library' ? 5.4 : 3.5, s.color, 0.1, 0.8)
    if (s.parts) {
      const q = bulk[at.district.id] ||= { b: [], g: [], glass: [], n: 0 }
      for (const k of ['b', 'g', 'glass']) for (const geo of s.parts[k].parts) { geo.applyMatrix4(s.group.matrixWorld); q[k].push(geo) }
      const count = s.parts.glass.parts.reduce((n, geo) => n + geo.attributes.position.count, 0)
      s.glass = { q, from: q.n, count }; q.n += count
    }
    s.opening = 0; s.lit = p.app ? (tried.has(p.id) ? 1 : 0) : 1; s.want = s.lit; s.shownLight = -1
    const box = new THREE.Mesh(new THREE.BoxGeometry(p.id === 'library' ? 9 : 5.4, 5, 5.2), invisible)
    box.position.set(at.x, 2.5, at.z - 1.5); box.userData.go = p.id; box.updateMatrixWorld(); hits.push(box)
    built[p.id] = s
  })
  for (const q of Object.values(bulk)) {
    const solid = new THREE.Mesh(mergeGeometries(q.b, false), matte); solid.castShadow = solid.receiveShadow = true
    q.mesh = new THREE.Mesh(mergeGeometries(q.glass, false), glow); q.base = q.mesh.geometry.attributes.color.array.slice()
    scene.add(solid, new THREE.Mesh(mergeGeometries(q.g, false), glow), q.mesh)
  }
  function setGlass (s, v) {
    if (!s.glass) return s.setLight(v)
    const { q, from, count } = s.glass, a = q.mesh.geometry.attributes.color
    tc.copy(OFF).lerp(ON, v)
    for (let i = from; i < from + count; i++) a.setXYZ(i, q.base[i * 3] * tc.r, q.base[i * 3 + 1] * tc.g, q.base[i * 3 + 2] * tc.b)
    a.needsUpdate = true
  }
  world.pools.build(scene)

  /* Pocas luces de verdad, que se mudan a los faroles y locales más cercanos a lo que se mira. */
  const spots = [...world.lampSpots.map(([x, z]) => ({ x, y: 2.4, z: z + 0.5, c: '#ffa550', k: 9 })), ...Object.values(built).map((s) => ({ x: s.at.x, y: 2.6, z: s.at.z + 2.6, c: s.color, k: 6, s }))]
  const roving = Array.from({ length: low ? 4 : 6 }, () => { const l = new THREE.PointLight('#fff', 0, 11, 1.6); l.userData = { spot: null, k: 0 }; scene.add(l); return l })

  /* ── Gente ── */
  const HOME = [-3.5, -0.7], CAT = [3.7, -0.7]
  const me = traveller(); me.root.position.set(HOME[0], 0, HOME[1]); me.root.rotation.y = me.root.userData.face = 0.35; scene.add(me.root)
  const kitty = cat(); kitty.root.position.set(CAT[0], 0, CAT[1]); kitty.root.rotation.y = -0.12; scene.add(kitty.root)
  const box = claudio(); box.root.position.set(CAT[0] + 1.2, 0, CAT[1] - 0.15); box.root.rotation.y = -0.38; scene.add(box.root)
  const ang = [2.35, slots.library.z + 2.2], angie = angela(); angie.root.position.set(ang[0], 0, ang[1]); angie.root.rotation.y = 0.1; scene.add(angie.root)
  blockDisc(CAT[0], CAT[1], 0.5, 0.25); blockDisc(CAT[0] + 1.2, CAT[1] - 0.15, 0.5, 0.25); blockDisc(ang[0], ang[1], 0.4, 0.25)
  const npc = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, 1.6), invisible); npc.position.set(CAT[0] + 0.6, 1.2, CAT[1]); npc.userData.cat = true; npc.updateMatrixWorld(); hits.push(npc)
  const blob = new THREE.MeshBasicMaterial({ map: radialTex, color: '#000814', transparent: true, opacity: 0.62, depthWrite: false })
  const folk = [[me.root, 0.62], [kitty.root, 0.6], [box.root, 0.75], [angie.root, 0.55]].map(([r, w]) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, w * 2), blob); s.rotation.x = -Math.PI / 2; s.position.y = 0.05; s.renderOrder = 1; r.add(s); r.traverse((o) => { o.castShadow = false }); return r })

  const marker = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.3, 0.6), transparent: true, opacity: 0, depthWrite: false }))
  marker.rotation.x = -Math.PI / 2; marker.position.y = 0.1; marker.renderOrder = 4; scene.add(marker)

  /* ── El mapa: qué se mira y a qué distancia ── */
  const FOV = 30, K = 2 * Math.tan(FOV * Math.PI / 360), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const q = clamp((v - a) / (b - a), 0, 1); return q * q * (3 - 2 * q) }
  const pitchAt = (d) => lerp(0.9, 1.1, smooth(24, 90, d))
  let mode = 'intro', NEAR = 30, FAR = 90, narrow = false
  const m = { x: 0, z: 2, d: 60 }, c = { ...m }, vel = { x: 0, z: 0 }
  const probe = new THREE.PerspectiveCamera(FOV, 1, 0.5, 700), ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), nd = new THREE.Vector2(), g3 = new THREE.Vector3()
  const mapView = (q) => ({ x: q.x, y: 0, z: q.z, d: q.d, p: pitchAt(q.d), yaw: 0, fov: FOV })
  function putCamera (cam, v) {
    const h = Math.cos(v.p) * v.d
    cam.position.set(v.x + Math.sin(v.yaw) * h, v.y + Math.sin(v.p) * v.d, v.z + Math.cos(v.yaw) * h); cam.lookAt(v.x, v.y, v.z)
    if (cam.fov !== v.fov) { cam.fov = v.fov; cam.updateProjectionMatrix() }
    cam.updateMatrixWorld()
  }
  /** Punto del suelo bajo el puntero, para un encuadre dado del mapa. */
  function groundAt (px, py, q) {
    putCamera(probe, mapView(q)); nd.set((px + off.x) / innerWidth * 2 - 1, 1 - (py + off.y) / innerHeight * 2); ray.setFromCamera(nd, probe)
    return ray.ray.intersectPlane(ground, g3) ? [g3.x, g3.z] : null
  }
  const hold = (q) => { const f = smooth(NEAR, FAR, q.d); q.d = clamp(q.d, 13, FAR * 1.06); q.x = clamp(q.x, lerp(-37, -14, f), lerp(37, 14, f)); q.z = clamp(q.z, lerp(-15, Math.min(0, wholeZ), f), lerp(31, Math.max(14, wholeZ), f)); return q }
  function zoomAt (k, px, py) {
    const a = groundAt(px, py, m); m.d = clamp(m.d * k, 13, FAR * 1.06); const b = groundAt(px, py, m)
    if (a && b) { m.x += a[0] - b[0]; m.z += a[1] - b[1] } hold(m); vel.x = vel.z = 0
  }
  /** El encuadre que muestra el pueblo entero, libre de la barra y del saludo. */
  const whole = () => ({ x: 0, z: wholeZ, d: FAR })
  let wholeZ = 6
  function measure () {
    const w = innerWidth, h = innerHeight; narrow = w / h < 0.95; probe.aspect = w / h; probe.updateProjectionMatrix()
    NEAR = clamp((narrow ? 15 : 34) / (K * w / h), 20, 52)
    const barH = ui.top.offsetHeight || 60, top = 1 - 2 * (barH + 26) / h, bottom = -1 + 2 * (narrow ? 120 : 82) / h
    const look = (z) => {
      putCamera(probe, mapView({ x: 0, z, d: FAR }))
      return { n: g3.set(36.6, 4, -15.5).project(probe).y, s: g3.set(36.2, 0, 29.6).project(probe).y, wide: Math.abs(g3.set(36.2, 0, 26.6).project(probe).x) }
    }
    for (FAR = 44; FAR < 420; FAR += 2) {
      if (narrow) {
        // En vertical manda el ancho: se busca por dónde mirar para que el pueblo quede al medio.
        let lo = -40, hi = 60
        for (let i = 0; i < 30; i++) { wholeZ = (lo + hi) / 2; const v = look(wholeZ); if (v.n + v.s > top + bottom) hi = wholeZ; else lo = wholeZ }
        const v = look(wholeZ); if (v.n <= top && v.s >= bottom && v.wide <= 0.97) break
      } else {
        let ok = false
        for (wholeZ = 24; wholeZ > -6; wholeZ -= 0.5) { const v = look(wholeZ); if (v.n <= top && v.s >= bottom && v.wide <= 0.985) { ok = true; break } }
        if (ok) break
      }
    }
  }
  const fly = (to) => { Object.assign(m, to); hold(m); vel.x = vel.z = 0; follow = false }
  const showOn = (id) => { const s = built[id].at; fly({ x: s.x, z: s.z + 1, d: Math.min(m.d, NEAR * 1.25) }) }
  let follow = false

  /* ── Encuadres especiales, y el paso de uno a otro ── */
  const freeW = () => (narrow ? innerWidth : innerWidth - 470) / innerHeight
  function wanted () {
    if (mode === 'intro') return { x: 0, y: narrow ? 2.6 : 1.9, z: -9, d: narrow ? 25 : 17.2, p: narrow ? 0.4 : 0.21, yaw: 0, fov: narrow ? 64 : 50 }
    if (mode === 'shop') { const s = built[openId].at, lib = openId === 'library'; return { x: s.x, y: lib ? 2.6 : 1.9, z: s.z - (lib ? 0.6 : 0.3), d: Math.max(lib ? 20 : 14.6, (lib ? 10.4 : 7) / (K * freeW())), p: 0.72, yaw: 0, fov: FOV } }
    // En vertical manda el ancho: se aleja hasta que quepan el gato y Claudio.
    if (mode === 'talk') return { x: CAT[0] + (narrow ? 0.66 : 0.1), y: 1.15, z: CAT[1], d: narrow ? Math.max(4.15, 2.5 / (2 * Math.tan(30 * Math.PI / 180) * innerWidth / innerHeight)) : 4.15, p: 0.16, yaw: narrow ? 0.08 : 0.2, fov: narrow ? 60 : 50 }
    return mapView(c)
  }
  /** Mezcla de encuadres: con zoom, el destino se acerca derecho a su lugar en la pantalla. */
  function mix (a, b, k) {
    const d = a.d * Math.pow(b.d / a.d, k), r = Math.abs(a.d - b.d) / Math.max(a.d, b.d), s = r > 0.08 ? (a.d - d) / (a.d - b.d) : k, q = lerp(k, s, smooth(0.08, 0.4, r))
    return { x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), z: lerp(a.z, b.z, q), d, p: lerp(a.p, b.p, k), yaw: lerp(a.yaw, b.yaw, k), fov: lerp(a.fov, b.fov, k) }
  }
  let view = null, from = null, mt = 1, dur = 1
  const cut = (s) => { from = view && { ...view }; mt = from && !calm ? 0 : 1; dur = s }

  /* ── Caminar ── */
  let path = [], heading = null, openId = null, speed = 0, pace = 6.4
  const pos = me.root.position
  const lengthOf = (list) => { let L = 0, px = pos.x, pz = pos.z; for (const [x, z] of list) { L += Math.hypot(x - px, z - pz); px = x; pz = z } return L }
  function start (x, z, next, haste) {
    if (mode === 'shop' || mode === 'talk') { closePanels(); cut(0.9) }
    mode = 'walk'; ui.hello('gone'); heading = next; path = findPath(pos.x, pos.z, x, z)
    const L = lengthOf(path); pace = haste ? Math.max(6.4, L / clamp(L / 11, 0.35, 1.5)) : Math.max(6.4, L / 3.2)
    const [mx, mz] = path.at(-1); marker.position.x = mx; marker.position.z = mz; marker.material.opacity = 1; marker.userData.t = 0
  }
  function goTo (id) {
    if (openId === id && mode === 'shop') return
    if (ui.finding) ui.closeFinder()
    const s = built[id]
    if (heading === id && path.length) { [pos.x, pos.z] = path.at(-1); return arrive() }  // segundo clic: ya
    skip(); start(s.stand.x, s.stand.z, id, true)
    // La vista va por delante: el local se acerca mientras el muñequito corre a la puerta.
    const near = { x: s.at.x, z: s.at.z + 1.5, d: Math.min(m.d, NEAR * 0.8) }; back = { ...m }; Object.assign(c, m); Object.assign(m, near); hold(m)
  }
  let back = null
  const CAT_SPOT = [CAT[0] - 1.35, CAT[1] + 1.45]
  function goCat () {
    if (mode === 'talk') return
    if (heading === 'cat' && path.length) { [pos.x, pos.z] = CAT_SPOT; return arrive() }
    skip(); back = { ...m }; start(...CAT_SPOT, 'cat', true); fly({ x: CAT[0], z: CAT[1] + 1, d: Math.min(m.d, NEAR * 0.8) })
  }
  function arrive () {
    const h = heading; heading = null; path = []; speed = 0; openedAt = performance.now()
    if (h === 'cat') { mode = 'talk'; cut(1); me.root.userData.face = Math.PI - 0.75; ui.setTag(null); ui.openTalk() } else if (h) { mode = 'shop'; openId = h; cut(0.85); me.root.userData.face = Math.PI; ui.setTag(null); ui.openShop(h) }
    if (h) backLayer('panel', true, () => leave())
  }
  function closePanels () { ui.closeShop(); ui.closeTalk(); openId = null; backLayer('panel', false) }
  function leave () {
    if (mode !== 'shop' && mode !== 'talk') return
    // Se vuelve al mapa como estaba.
    closePanels(); mode = 'walk'; if (back) { Object.assign(m, hold({ ...back })); Object.assign(c, m) } back = null; cut(0.9)
  }
  function skip () { if (mode === 'intro') { mode = 'walk'; Object.assign(c, m); cut(0.9); ui.hello('gone') } else if (mode === 'walk') ui.hello('gone') }

  function lightUp (id) {
    if (tried.has(id)) return
    tried.add(id); save(); ui.setLights(tried); built[id].want = 1
    const left = lamps.length - tried.size
    if (left) ui.toast(t('litUp', nameOf(placeOf(id)), left)); else { ui.toast(t('litAll')); party = 7 }
  }

  /* ── Ratón, dedos y rueda ── */
  let hover = null, press = null, dragged = false, lastTap = null, lastWheel = 0, openedAt = 0
  const fingers = new Map()
  function spotAt (px, py) {  // los rótulos se tocan como si fueran el local
    if (chipK < 0.4) return null
    for (const id in ui.chips) { const q = ui.chips[id]; if (q.on && px > q.x - 3 && px < q.x + q.w + 3 && py > q.y - 4 && py < q.y + q.h + 4) return { go: id } }
    return null
  }
  function under (px, py) {
    const s = spotAt(px, py); if (s) return s
    nd.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); ray.setFromCamera(nd, camera)
    const h = ray.intersectObjects(hits)[0]; if (h) return h.object.userData
    return ray.ray.intersectPlane(ground, g3) ? { ground: [g3.x, g3.z] } : null
  }
  /* Los globos flotan sobre el mapa: se arrastra y se hace zoom también desde ellos. Un toque sin
     mover sigue siendo su botón. */
  const surfaces = [canvas, ui.tag, ui.catTag]
  const grab = (id) => { if (!canvas.hasPointerCapture(id)) canvas.setPointerCapture(id) }
  for (const n of surfaces) n.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return
    if (n === canvas) { grab(e.pointerId); document.activeElement?.blur?.() }
    fingers.set(e.pointerId, [e.clientX, e.clientY])
    dragged = fingers.size > 1; press = fingers.size === 1 ? { x: e.clientX, y: e.clientY, g: null, onMap: n === canvas } : null; pinch = null; vel.x = vel.z = 0
  })
  let pinch = null, lastMove = 0
  addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) { if (e.pointerType === 'mouse' && e.target === canvas) hover = under(e.clientX, e.clientY); return }
    fingers.set(e.pointerId, [e.clientX, e.clientY])
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], gap = Math.hypot(a[0] - b[0], a[1] - b[1]); dragged = true; for (const id of fingers.keys()) grab(id)
      if (mode === 'intro') skip()
      if (mode !== 'walk') return
      if (!pinch) { Object.assign(m, c); pinch = { gap, g: groundAt(...mid, c) } }
      m.d = clamp(m.d * pinch.gap / Math.max(20, gap), 13, FAR * 1.06); pinch.gap = Math.max(20, gap)
      const n = groundAt(...mid, m); if (n && pinch.g) { m.x += pinch.g[0] - n[0]; m.z += pinch.g[1] - n[1] } hold(m); Object.assign(c, m); follow = false; mt = 1
      return
    }
    if (!press) return
    if (!dragged && Math.hypot(e.clientX - press.x, e.clientY - press.y) < (e.pointerType === 'mouse' ? 9 : 14)) return
    if (!dragged) { dragged = true; grab(e.pointerId); if (mode === 'intro') { skip(); mt = 1 } if (mode === 'walk') { Object.assign(m, c); press.g = groundAt(press.x, press.y, c); follow = false; ui.hello('gone') } }
    if (mode !== 'walk' || !press.g) return
    const n = groundAt(e.clientX, e.clientY, m); if (!n) return
    const ox = m.x, oz = m.z, now = performance.now(), dt = Math.max(0.008, (now - lastMove) / 1000); m.x += press.g[0] - n[0]; m.z += press.g[1] - n[1]; hold(m); Object.assign(c, m); mt = 1
    if (dt < 0.1) { vel.x = lerp(vel.x, (m.x - ox) / dt, 0.4); vel.z = lerp(vel.z, (m.z - oz) / dt, 0.4) } else vel.x = vel.z = 0
    lastMove = now
  })
  function lift (e) {
    if (!fingers.delete(e.pointerId)) return
    if (fingers.size) { press = null; pinch = null; return }
    if (performance.now() - lastMove > 90) vel.x = vel.z = 0
    if (!dragged && press?.onMap && e.type === 'pointerup') tap(e.clientX, e.clientY)
    press = null
  }
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift)
  canvas.addEventListener('pointerleave', (e) => { if (!surfaces.includes(e.relatedTarget)) hover = null })
  function tap (px, py) {
    // El segundo clic de un doble clic va al mismo sitio que el primero, aunque el mapa ya se esté moviendo.
    const now = performance.now(), twice = lastTap && now - lastTap.t < 450 && Math.hypot(px - lastTap.x, py - lastTap.y) < 14; lastTap = { t: now, x: px, y: py }
    if (twice) return
    const u = under(px, py); if (!u) return skip()
    if (u.ground && mode !== 'shop' && mode !== 'talk' && (u.ground[0] < BOUNDS.x0 || u.ground[0] > BOUNDS.x1 || u.ground[1] < BOUNDS.z0 || u.ground[1] > BOUNDS.z1)) { skip(); return ui.toast(t('outside')) }
    // En un teléfono, con todo el pueblo a la vista, el primer toque acerca.
    if (mode === 'walk' && unit < 8.5 && innerWidth < 720) { const s = u.go ? built[u.go].at : { x: u.ground?.[0] ?? CAT[0], z: u.ground?.[1] ?? CAT[1] }; ui.hello('gone'); return fly({ x: s.x, z: s.z, d: NEAR * 1.15 }) }
    if (u.go) goTo(u.go); else if (u.cat) goCat(); else if (u.ground) { skip(); start(clamp(u.ground[0], BOUNDS.x0, BOUNDS.x1), clamp(u.ground[1], BOUNDS.z0, BOUNDS.z1), null) }
  }
  for (const n of surfaces) n.addEventListener('wheel', (e) => {
    e.preventDefault(); const now = performance.now(), rolling = now - lastWheel < 250; lastWheel = now
    // La inercia de la rueda con la que llegaste no te saca del local: hace falta un giro nuevo.
    if (mode === 'shop' || mode === 'talk') { if (e.deltaY > 0 && !rolling && now - openedAt > 500) leave(); return }
    skip(); follow = false
    const dy = e.deltaY * (e.deltaMode === 1 ? 32 : 1)
    zoomAt(Math.exp(clamp(dy, -240, 240) * (e.ctrlKey ? 0.009 : 0.0016)), e.clientX, e.clientY)
  }, { passive: false })
  for (const n of ['gesturestart', 'gesturechange']) addEventListener(n, (e) => e.preventDefault())

  /* ── Teclado ── */
  const keys = new Set(), MOVE = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }
  const focused = () => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a }
  const typing = () => /INPUT|TEXTAREA/.test(focused()?.tagName || '')
  addEventListener('keydown', (e) => {
    if (typing() || e.ctrlKey || e.metaKey || e.altKey) return
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
    if (MOVE[k]) { e.preventDefault(); keys.add(k); focused()?.blur?.(); skip();if (mode !== 'walk') { closePanels(); mode = 'walk'; back = null; Object.assign(m, hold({ x: pos.x, z: pos.z, d: NEAR })); Object.assign(c, m); cut(0.8) } path = []; heading = null; if (!follow) { follow = true; if (m.d > NEAR * 1.35) m.d = NEAR } }
    if (k === '+' || k === '=') { skip(); m.d *= 0.75; hold(m) } if (k === '-') { skip(); m.d *= 1.33; hold(m) } if (k === '0') { skip(); fly(whole()) }
    if ((k === 'Enter' || k === 'e') && mode === 'walk' && near && !/BUTTON|^A$/.test(focused()?.tagName || '')) { if (near === 'cat') goCat(); else goTo(near) }
  })
  addEventListener('keyup', (e) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key))
  addEventListener('blur', () => keys.clear())

  /* ── Fuegos artificiales al encender todo ── */
  const SP = 420, fwGeo = new THREE.BufferGeometry(), fwP = new Float32Array(SP * 3).fill(-999), fwC = new Float32Array(SP * 3), fwV = new Float32Array(SP * 3), fwL = new Float32Array(SP)
  fwGeo.setAttribute('position', new THREE.BufferAttribute(fwP, 3)); fwGeo.setAttribute('color', new THREE.BufferAttribute(fwC, 3))
  const fw = new THREE.Points(fwGeo, new THREE.PointsMaterial({ map: radialTex, size: 1.3, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); fw.frustumCulled = false; scene.add(fw)
  let party = 0, nextBurst = 0, fwi = 0
  function fireworks (tt, dt) {
    if (party > 0) { party -= dt; if (tt > nextBurst) { nextBurst = tt + 0.36; const col = new THREE.Color().setHSL(Math.random(), 0.9, 0.6), x = view.x + (Math.random() - 0.5) * view.d * 0.6, y = 7 + Math.random() * 5, z = view.z + (Math.random() - 0.5) * view.d * 0.3; for (let i = 0; i < 60; i++) { const k = fwi++ % SP, u = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - u * u), v = 6 + Math.random() * 1.5; fwP.set([x, y, z], k * 3); fwV.set([Math.cos(a) * q * v, u * v, Math.sin(a) * q * v], k * 3); fwL[k] = 1; fwC.set([col.r * 3, col.g * 3, col.b * 3], k * 3) } } } else if (fwi === 0) return
    for (let k = 0; k < SP; k++) { if (fwL[k] <= 0) continue; fwL[k] -= dt * 0.62; const d = Math.exp(-1.4 * dt); for (let j = 0; j < 3; j++) { fwV[k * 3 + j] *= d; fwP[k * 3 + j] += fwV[k * 3 + j] * dt; fwC[k * 3 + j] *= Math.exp(-1.3 * dt) } fwV[k * 3 + 1] -= 2.4 * dt; if (fwL[k] <= 0) fwP[k * 3 + 1] = -999 }
    fwGeo.attributes.position.needsUpdate = fwGeo.attributes.color.needsUpdate = true
  }

  /* ── Tamaño ── */
  function resize () {
    const w = innerWidth, h = innerHeight, all = m.d > FAR * 0.94
    if (!w || !h) return  // un marco que todavía no se enseña: ya avisará cuando tenga tamaño
    camera.aspect = w / h; measure(); if (all) Object.assign(m, whole()); hold(m)
    const dpr = Math.min(devicePixelRatio || 1, low ? 1.75 : 2) * quality.scale
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h)
    camera.updateProjectionMatrix()
  }
  quality = makeQuality({ scene, camera, renderer, composer, bloom, sun: world.sun, resize: () => resize(), onCrawl: () => { if (boot.pref === 'town') ui.toast(t('crawl')); else boot.toList('crawl') } })
  addEventListener('resize', resize); resize(); ui.barReady.then(() => { if (!signal.aborted) measure() }, () => {})
  Object.assign(m, narrow ? { x: 0, z: 2.5, d: NEAR * 1.5 } : whole()); Object.assign(c, m)

  const v3 = new THREE.Vector3(), off = { x: 0, y: 0 }
  const project = (x, y, z) => { v3.set(x, y, z).project(camera); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight, v3.z < 1 && Math.abs(v3.x) < 1.05] }
  let near = null, clock = 0, chipK = 0, unit = 20, introT = 0

  /* Rótulos: se leen de lejos y se borran cuando ya se lee el letrero del local. */
  function labels () {
    unit = innerHeight / (K * view.d); const show = mode === 'walk' || mt < 1 || (mode === 'intro')
    const want = show && mode !== 'intro' && view.fov < 31 ? 1 - smooth(30, 38, unit) : 0; chipK = want
    const tiny = unit < 11.5, z = unit < 13
    world.roads.visible = !(z && show && mode !== 'intro')  // con el rótulo encima, el pintado sobra
    ui.chipBox.style.opacity = chipK; ui.chipBox.classList.toggle('tiny', tiny); ui.zoneBox.style.opacity = z && show && mode !== 'intro' ? 1 : 0
    const s = clamp(unit / 17, 0.86, 1.3) * (tiny ? clamp(unit / 6.4, 0.72, 1) : 1)
    if (chipK > 0.01) for (const id in ui.chips) {
      const q = ui.chips[id], a = built[id].at, [x, y] = project(a.x, tiny ? 2.6 : 0.95, a.z + (id === 'library' ? 1.2 : 0.3)); if (q.tiny !== tiny || !q.ow) { q.tiny = tiny; q.ow = q.n.offsetWidth; q.oh = q.n.offsetHeight }
      q.on = x > -80 && x < innerWidth + 80 && y > 0 && y < innerHeight + 30; q.w = q.ow * s; q.h = q.oh * s; q.x = x - q.w / 2; q.y = y - q.h / 2
      q.n.style.visibility = q.on ? '' : 'hidden'; if (q.on) q.n.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) scale(${s.toFixed(3)})`
      q.n.classList.toggle('hot', hover?.go === id)
    } else for (const id in ui.chips) ui.chips[id].n.style.visibility = chipK || document.activeElement === ui.chips[id].n ? '' : 'hidden'
    if (z) for (const d of DISTRICTS) { const list = d.apps.map((a) => slots[a[1]]), cx = (Math.min(...list.map((q) => q.x)) + Math.max(...list.map((q) => q.x))) / 2, cz = Math.min(...list.map((q) => q.z)), [x, y] = project(cx, 2.6, cz - 4.8), n = ui.zones[d.id]; n.style.transform = `translate(${x - n.offsetWidth / 2}px,${y - 6}px)` }
  }

  function step (dt) {
    clock += dt
    const tt = clock
    /* Llegada: la plaza y el volcán, y de ahí se levanta el mapa. */
    if (mode === 'intro') { introT += dt; if (introT > (calm ? 0 : 2.6)) { mode = 'walk'; cut(2.6); ui.hello('map') } }

    /* Movimiento */
    let vx = 0, vz = 0, fast = 1
    if (mode === 'walk') {
      for (const k of keys) { vx += MOVE[k][0]; vz += MOVE[k][1] }
      if (vx || vz) { const l = Math.hypot(vx, vz); vx /= l; vz /= l; pace = 7 } else if (path.length) {
        let left = pace * dt
        while (path.length && left > 0) { const [px, pz] = path[0], dx = px - pos.x, dz = pz - pos.z, d = Math.hypot(dx, dz); if (d > 1e-4) { vx = dx / d; vz = dz / d } if (d <= left) { pos.x = px; pos.z = pz; path.shift(); left -= d } else { pos.x += vx * left; pos.z += vz * left; left = 0 } }
        fast = Math.min(1.5, pace / 6.4); if (!path.length) arrive()
      }
      if (keys.size && (vx || vz)) { const s = pace * dt; if (!isFree(pos.x, pos.z)) [pos.x, pos.z] = nearestFree(pos.x, pos.z); if (isFree(pos.x + vx * s, pos.z + vz * s)) { pos.x += vx * s; pos.z += vz * s } else if (isFree(pos.x + vx * s, pos.z)) pos.x += vx * s; else if (isFree(pos.x, pos.z + vz * s)) pos.z += vz * s }
      if (vx || vz) me.root.userData.face = Math.atan2(vx, vz)
    }
    speed += ((vx || vz ? 1 : 0) - speed) * Math.min(1, dt * 11)
    const f = me.root.userData.face ?? 0, cur = me.root.rotation.y
    me.root.rotation.y = cur + Math.atan2(Math.sin(f - cur), Math.cos(f - cur)) * Math.min(1, dt * 12)
    me.tick(tt * fast, speed)
    gestures.cat = Math.max(0, gestures.cat - dt * 0.35); gestures.claudio = Math.max(0, gestures.claudio - dt * 0.35)
    const dCat = Math.hypot(pos.x - CAT[0], pos.z - CAT[1])
    kitty.tick(tt, mode === 'intro' || (mode === 'walk' && dCat < 5) ? 0.5 + 0.5 * Math.sin(Math.min(1.57, tt)) : gestures.cat > 0.4 ? 0.5 : 0)
    box.tick(tt, gestures.claudio); angie.tick(tt, Math.hypot(pos.x - ang[0], pos.z - ang[1]) < 5 ? 1 : 0)

    /* Locales */
    let best = null, bd = 2.3
    for (const p of places) {
      const s = built[p.id], open = openId === p.id ? 1 : 0
      if (Math.abs(s.opening - open) > 0.002) { s.opening += (open - s.opening) * Math.min(1, dt * 5); s.door.set(s.opening) }
      if (s.lit !== s.want) s.lit = Math.min(s.want, s.lit + dt * 0.7)
      const flick = s.lit > 0 && s.lit < 1 ? (Math.sin(tt * 47) > -0.2 ? 1 : 0.4) : 1, L = p.app ? s.lit * flick : 0.42
      if (L !== s.shownLight) { s.shownLight = L; setGlass(s, L); world.pools.set(s.pool, p.app ? 0.12 + 0.42 * L : 0.42) }
      s.tick(tt, dt)
      const d = Math.hypot(pos.x - s.stand.x, pos.z - s.stand.z); if (d < bd) { bd = d; best = p.id }
    }
    near = mode === 'walk' ? (dCat < 2.1 ? 'cat' : best) : null
    world.tick(tt, dt)
    if (marker.material.opacity > 0) { marker.userData.t += dt; const q = marker.userData.t; marker.scale.setScalar(1 + Math.sin(q * 6) * 0.12); marker.material.opacity = path.length ? Math.max(0.35, 1 - q * 0.5) : Math.max(0, marker.material.opacity - dt * 4) }

    /* Cámara */
    if (follow && mode === 'walk') { const e = 1 - Math.exp(-dt * 6); m.x = lerp(m.x, pos.x, e); m.z = lerp(m.z, pos.z + 0.4, e); hold(m) }
    if (!press && Math.hypot(vel.x, vel.z) > 0.4) { m.x += vel.x * dt; m.z += vel.z * dt; const e = Math.exp(-4.6 * dt); vel.x *= e; vel.z *= e; hold(m); if (mode === 'walk') { c.x = m.x; c.z = m.z } }
    const e = calm ? 1 : 1 - Math.exp(-dt * (path.length ? 5 : 9))
    { const d0 = c.d, d1 = c.d * Math.pow(m.d / c.d, e), r = Math.abs(d0 - m.d) / m.d, q = r > 0.02 ? (d0 - d1) / (d0 - m.d) : e; c.d = d1; c.x = lerp(c.x, m.x, q); c.z = lerp(c.z, m.z, q) }
    const to = wanted()
    if (mt < 1 && from) { mt = Math.min(1, mt + dt / dur); view = mix(from, to, mt * mt * mt * (mt * (mt * 6 - 15) + 10)) } else view = to
    putCamera(camera, view)
    if (!calm && mode === 'intro') { camera.position.x += Math.sin(tt * 0.35) * 0.8; camera.updateMatrixWorld() }
    const pn = ui.panel(); let ox = 0, oy = mode === 'intro' ? innerHeight * (narrow ? 0.05 : 0.045) : 0  // al llegar, la gente queda encima del saludo
    if (pn) { const r = pn.getBoundingClientRect(), tb = ui.top.offsetHeight; if (mode === 'talk') oy = Math.min(r.height * 0.5, innerHeight * 0.22); else if (narrow) oy = (r.height - tb) / 2 + 6; else ox = (innerWidth - r.left) / 2 }
    const ok = calm ? 1 : Math.min(1, dt * 5)
    off.x += (ox - off.x) * ok; off.y += (oy - off.y) * ok
    if (Math.abs(off.x) + Math.abs(off.y) > 0.5) camera.setViewOffset(innerWidth, innerHeight, off.x, off.y, innerWidth, innerHeight); else if (camera.view) camera.clearViewOffset()
    scene.fog.density = 0.24 / Math.max(24, view.d)
    renderer.toneMappingExposure = lerp(1.12, 1.55, smooth(34, 96, Math.min(96, view.d)))
    world.far.visible = view.p < 0.8
    // De lejos la gente crece un poco, como fichas de un tablero.
    const big = 1.12 + 0.95 * smooth(NEAR * 0.9, 90, Math.min(view.d, 90)) * (mode === 'intro' ? 0 : 1); for (const r of folk) r.scale.setScalar(big)
    fireworks(tt, dt)

    /* Luces de verdad: las más cercanas al centro de la vista, sin saltos */
    const lx = mode === 'walk' && path.length ? pos.x : view.x, lz = view.z + 1, dim = 1 - smooth(34, 66, view.d) * 0.999
    const nearest = dim > 0.01 ? spots.map((s) => [Math.hypot(s.x - lx, (s.z - lz) * 1.3), s]).sort((a, b) => a[0] - b[0]).slice(0, roving.length).map((q) => q[1]) : []
    for (const l of roving) {
      const u = l.userData, stay = u.spot && nearest.includes(u.spot)
      u.k = clamp(u.k + (stay ? dt : -dt) * 3.2, 0, 1)
      if (!stay && u.k === 0) { u.spot = nearest.find((s) => !roving.some((o) => o.userData.spot === s)) || null; if (u.spot) { l.position.set(u.spot.x, u.spot.y, u.spot.z); l.color.set(u.spot.c) } }
      l.intensity = u.spot ? u.spot.k * u.k * dim * (u.spot.s ? 0.6 + u.spot.s.lit * 0.7 + u.spot.s.opening * 0.5 : 1) : 0
    }

    /* Etiquetas */
    labels()
    const walking = mode === 'walk', [kx, ky, kv] = project(CAT[0], 2 * big, CAT[1])
    ui.catTag.hidden = !(walking && heading === null) || (view.fov > 36); ui.pinCat(narrow || !kv || ky < 60 || ky > innerHeight - 30); if (!ui.catTag.classList.contains('pin') && !ui.catTag.hidden) ui.place('cat', kx, ky)
    ui.mapBox.classList.toggle('off', !walking && mode !== 'intro'); ui.side.classList.toggle('off', !walking && mode !== 'intro')
    canvas.style.cursor = press && dragged ? 'grabbing' : hover?.go || hover?.cat ? 'pointer' : 'grab'
    const over = walking && !(press && dragged) ? (hover?.go || (near !== 'cat' && unit > 14 ? near : null)) : null
    if (over && heading !== over) {
      const p = placeOf(over), s = built[over].at, [sx, sy, sv] = project(s.x, over === 'library' ? 8 : 4.4, s.z - 1.2)
      if (sv) { ui.setTag(near === over ? (over === 'library' ? t('enterLib') : t('enter', nameOf(p))) : nameOf(p), p.title[lang], () => goTo(over)); ui.place('tag', sx, sy) } else ui.setTag(null)
    } else ui.setTag(null)
  }

  /* Un cuadro: el tiempo va a su paso aunque la máquina no dé para muchos, y un fallo suelto no lo apaga. */
  last = performance.now()
  let bad = 0
  function loop (now) {
    const raw = Math.max(0, (now - last) / 1000); last = now
    try {
      const n = Math.min(5, Math.max(1, Math.ceil(raw / 0.05))); for (let i = 0; i < n; i++) step(Math.min(raw / n, 0.05))
      if (lost) return
      renderer.info.autoReset = false; renderer.info.reset(); quality.draw(); quality.frame(raw); bad = 0
    } catch (e) { if (++bad === 1) console.error('[town] frame_failed', e); if (bad > 20) { renderer.setAnimationLoop(null); boot.fail('error') } }
  }

  /* Los programas de la tarjeta se preparan sin detener la página: con la tarjeta ocupada es lo que más tarda. */
  await breathe(); signal.throwIfAborted()
  mark('built'); ui.hello('arrive'); step(0.016)
  await quality.prepare(); signal.throwIfAborted(); mark('compiled')
  renderer.shadowMap.needsUpdate = true
  while (lost || gl.isContextLost()) { await new Promise((r) => setTimeout(r, 100)); signal.throwIfAborted() }
  await quality.calibrate(breathe); signal.throwIfAborted()
  introT = 0; up = true; last = performance.now(); mark('ready'); boot.ready()
  // Con la lista a la vista no se pinta nada.
  const run = () => { last = performance.now(); quality.rest(); renderer.setAnimationLoop(boot.view === 'town' ? (n) => { if (!window.__townStill) loop(n) } : null) }
  addEventListener('dotrino-home:view', run); run()
  document.addEventListener('visibilitychange', () => { last = performance.now(); quality.rest() }, { signal })

  // Para las pruebas: adelantar el tiempo sin esperar cuadros.
  window.__town = { render: () => quality.draw(), quality, step (s) { for (let i = 0; i < s * 30; i++) step(1 / 30); quality.draw() }, goTo, goCat, leave, lightUp, fly, whole, skip, get state () { return { quality: quality.level, lost, mode, openId, heading, near, x: pos.x, z: pos.z, map: { ...m }, unit, tried: [...tried], lang, calls: renderer.info.render.calls, tris: renderer.info.render.triangles } }, built, scene, camera, project }
}

let life = null
export async function start (boot) {
  life?.abort(); const mine = life = new AbortController()
  delete window.__town; document.getElementById('ui').replaceChildren()
  try { await open(boot, mine.signal) } catch (e) {
    if (mine.signal.aborted) return
    console.error('[town] start_failed', e.message); boot.fail({ webgl_unavailable: 'no3d', webgl_lost: 'lost' }[e.message] || 'error')
  }
}
