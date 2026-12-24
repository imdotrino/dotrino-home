/* Qué tan fino se pinta el pueblo. Si el aparato no alcanza, baja solo: primero la nitidez, después
   el brillo y al final las sombras. Si más tarde le sobra, vuelve a subir. */
import * as THREE from 'three'

const LEVELS = [
  { scale: 1, samples: 4, bloom: true, shadow: 4096 },
  { scale: 0.75, samples: 4, bloom: true, shadow: 4096 },
  { scale: 0.75, samples: 0, bloom: false, shadow: 4096 },
  { scale: 0.6, samples: 0, bloom: false, shadow: 0 },
  { scale: 0.5, samples: 0, bloom: false, shadow: 0, plain: true },
]
const LAST = LEVELS.length - 1
const SLOW = 1 / 27, FAST = 1 / 48  // segundos por cuadro para bajar y para subir

export function makeQuality ({ scene, camera, renderer, composer, bloom, sun, resize, onCrawl }) {
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info')
  const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  // Sin tarjeta, el procesador hace todo el trabajo: se empieza abajo en vez de descubrirlo a tirones.
  const soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)
  const full = sun.shadow.mapSize.x
  let level = 0, span = 0, n = 0, settle = 0, easy = 0, raises = soft ? 0 : 2, crawled = false, shadowMax = full

  /* Materiales y luces baratos: la luz de cada farol pintada en el piso se queda, la que se calcula no. */
  const cheap = new Map(), swapped = new Map(), dark = new Set()
  const sunDir = sun.position.clone().sub(sun.target.position).normalize()
  /** La luz de la luna y del cielo, calculada una sola vez y guardada en el color de cada punto. */
  function bake (geo) {
    const lit = geo.userData.lit ||= geo.attributes.color, n = geo.attributes.normal
    geo.userData.plain ||= (() => {
      const a = new Float32Array(lit.count * 3)
      for (let i = 0; i < lit.count; i++) {
        const up = n.getY(i) * 0.5 + 0.5, k = Math.max(0, n.getX(i) * sunDir.x + n.getY(i) * sunDir.y + n.getZ(i) * sunDir.z) * 0.6
        a[i * 3] = lit.getX(i) * (0.13 + 0.12 * up + k * 0.55); a[i * 3 + 1] = lit.getY(i) * (0.1 + 0.21 * up + k * 0.67); a[i * 3 + 2] = lit.getZ(i) * (0.13 + 0.34 * up + k)
      }
      return new THREE.BufferAttribute(a, 3)
    })()
    geo.setAttribute('color', geo.userData.plain)
  }
  function plainLook (on) {
    if (on === (swapped.size > 0)) return
    if (!on) { for (const [o, m] of swapped) { o.material = m; if (m.vertexColors) o.geometry.setAttribute('color', o.geometry.userData.lit) } swapped.clear(); for (const l of dark) l.visible = true; dark.clear(); return }
    scene.traverse((o) => {
      if (o.isPointLight && o.visible) { dark.add(o); o.visible = false }
      const m = o.material; if (!m?.isMeshStandardMaterial) return
      if (!cheap.has(m)) cheap.set(m, new THREE.MeshBasicMaterial({ color: m.color.clone().multiplyScalar(m.vertexColors ? 1 : 0.62), map: m.map, vertexColors: m.vertexColors, side: m.side, transparent: m.transparent, opacity: m.opacity }))
      if (m.vertexColors) bake(o.geometry)
      swapped.set(o, m); o.material = cheap.get(m)
    })
  }

  function apply () {
    const q = LEVELS[level], size = Math.min(q.shadow, shadowMax)
    plainLook(!!q.plain)
    bloom.enabled = q.bloom; sun.castShadow = size > 0
    if (size && sun.shadow.mapSize.x !== size) { sun.shadow.mapSize.setScalar(size); sun.shadow.map?.dispose(); sun.shadow.map = null }
    for (const t of [composer.renderTarget1, composer.renderTarget2]) if (t.samples !== q.samples) { t.samples = q.samples; t.dispose() }
    renderer.shadowMap.needsUpdate = true; resize(); rest()
  }
  function rest () { span = n = easy = 0; settle = 0.6 }
  const set = (l) => { level = Math.max(0, Math.min(LAST, l)); apply() }

  const quality = {
    get level () { return level }, get scale () { return LEVELS[level].scale }, name, soft, rest, set,
    /** En el nivel más bajo se pinta directo a la pantalla, sin pasos intermedios. */
    draw () { if (LEVELS[level].plain) renderer.render(scene, camera); else composer.render() },
    /** Se llama en cada cuadro con lo que tardó. */
    frame (raw) {
      if (raw > 3) return rest()  // la página estuvo parada, no lenta
      if (settle > 0) { settle -= raw; return }
      span += raw; n++
      if (span < 1.2 || n < 4) return
      const avg = span / n; span = n = 0
      if (avg > SLOW) { easy = 0; if (level < LAST) set(level + (avg > SLOW * 2.5 ? 2 : 1)); else if (avg > 0.14 && !crawled) { crawled = true; onCrawl() } } else if (avg < FAST && level && raises) { if ((easy += 1.2) > 7) { raises--; set(level - 1) } } else easy = 0
    },
    /** La tarjeta soltó la escena: se vuelve con menos peso, que casi siempre fue falta de memoria. */
    afterLoss () { shadowMax = Math.min(shadowMax, 2048); raises = 0; set(Math.max(level, 2)) },
    /** Compila lo que se va a usar sin bloquear, con el mismo destino en que después se pinta. */
    async prepare () {
      const plane = new THREE.PlaneGeometry(), passes = new THREE.Scene(), before = renderer.getRenderTarget()
      if (bloom.enabled) for (const material of [bloom.materialHighPassFilter, ...bloom.separableBlurMaterials, bloom.compositeMaterial, bloom.blendMaterial]) passes.add(new THREE.Mesh(plane, material))
      if (!LEVELS[level].plain) renderer.setRenderTarget(composer.renderTarget1)
      const ready = Promise.all([renderer.compileAsync(scene, camera), renderer.compileAsync(passes, camera)])
      renderer.setRenderTarget(before)
      await Promise.race([ready, new Promise((r) => setTimeout(r, 30000))]); plane.dispose()
    },
    /** Pinta unos cuadros detrás de la bienvenida y baja lo que haga falta antes de enseñar el pueblo. */
    async calibrate (breathe) {
      const px = new Uint8Array(4), draw = () => { quality.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) }
      for (let i = 0; i < 3; i++) {
        draw(); if (!i) performance.mark('town:drawn'); await breathe()
        const t = performance.now(); draw(); const ms = performance.now() - t
        if (ms < 60 || level === LAST) break
        set(level + (ms > 160 ? 2 : 1)); await breathe()
      }
    },
  }
  if (soft) { level = LAST; plainLook(true); sun.castShadow = false; bloom.enabled = false; for (const t of [composer.renderTarget1, composer.renderTarget2]) t.samples = 0 }
  return quality
}
