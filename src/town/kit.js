/* Piezas de construcción del pueblo: todo se arma con formas simples y color por vértice, y se
   funde en pocas mallas para que un teléfono lo mueva sin problema. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

let seed = 7
/** Azar repetible: el pueblo sale igual en cada visita. */
export const rnd = (a = 1, b) => {
  seed = (seed * 16807) % 2147483647
  const r = seed / 2147483647
  return b === undefined ? r * a : a + r * (b - a)
}
/** Vuelve al principio del azar: al reintentar, el pueblo es el mismo. */
export const reseed = () => { seed = 7 }
export const pick = (list) => list[Math.floor(rnd(list.length))]

export const matte = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, side: THREE.DoubleSide })
export const glow = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })

const tmpC = new THREE.Color()
const M = THREE.Matrix4

export class Batch {
  constructor () { this.parts = []; this.stack = [new M()] }

  get top () { return this.stack[this.stack.length - 1] }

  /** Todo lo que se añada dentro de `fn` queda movido y girado. */
  at (x, y, z, ry, fn, s = 1, rx = 0, rz = 0) {
    const m = new M().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
      new THREE.Vector3(s, s, s))
    this.stack.push(this.top.clone().multiply(m))
    fn(this)
    this.stack.pop()
    return this
  }

  /** `g`: [abajo, arriba], cuánto se aclara u oscurece el color a lo alto. `k`: brillo. */
  add (geo, color, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, g = null, k = 1, vary = 0 } = {}) {
    let q = geo.index ? geo.toNonIndexed() : geo.clone()
    for (const name of Object.keys(q.attributes)) if (name !== 'position' && name !== 'normal') q.deleteAttribute(name)
    q.applyMatrix4(new M().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new THREE.Vector3(sx, sy, sz)))
    const pos = q.attributes.position
    tmpC.set(color).multiplyScalar(k * (1 + (vary ? rnd(-vary, vary) : 0)))
    const col = new Float32Array(pos.count * 3)
    let lo = 0, span = 1
    if (g) { q.computeBoundingBox(); lo = q.boundingBox.min.y; span = Math.max(1e-4, q.boundingBox.max.y - lo) }
    for (let i = 0; i < pos.count; i++) {
      const f = g ? g[0] + (g[1] - g[0]) * ((pos.getY(i) - lo) / span) : 1
      col[i * 3] = tmpC.r * f; col[i * 3 + 1] = tmpC.g * f; col[i * 3 + 2] = tmpC.b * f
    }
    q.setAttribute('color', new THREE.BufferAttribute(col, 3))
    q.applyMatrix4(this.top)
    this.parts.push(q)
    return this
  }

  /** Caja: `y` es el piso de la caja. `r` redondea los bordes. */
  box (x, y, z, w, h, d, color, o = {}) {
    const geo = o.r ? new RoundedBoxGeometry(w, h, d, o.seg || 2, Math.min(o.r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d)
    return this.add(geo, color, { ...o, x, y: y + h / 2, z })
  }

  cyl (x, y, z, rTop, rBot, h, color, o = {}) {
    return this.add(new THREE.CylinderGeometry(rTop, rBot, h, o.n || 14), color, { ...o, x, y: y + h / 2, z })
  }

  ball (x, y, z, r, color, o = {}) {
    return this.add(new THREE.SphereGeometry(r, o.n || 14, o.m || 10), color, { ...o, x, y, z })
  }

  cone (x, y, z, r, h, color, o = {}) {
    return this.add(new THREE.ConeGeometry(r, h, o.n || 12), color, { ...o, x, y: y + h / 2, z })
  }

  ring (x, y, z, r, t, color, o = {}) {
    return this.add(new THREE.TorusGeometry(r, t, o.n || 8, o.m || 28, o.arc || Math.PI * 2), color, { ...o, x, y, z })
  }

  /** Una forma plana con grosor, mirando al frente. */
  shape (shape, depth, color, o = {}) {
    return this.add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 2, curveSegments: o.curve || 10 }), color, o)
  }

  flat (shape, color, o = {}) { return this.add(new THREE.ShapeGeometry(shape, o.curve || 12), color, o) }

  mesh (material, { cast = false, receive = false } = {}) {
    const geo = mergeGeometries(this.parts, false)
    this.parts = []
    const m = new THREE.Mesh(geo, material)
    m.castShadow = cast
    m.receiveShadow = receive
    return m
  }
}

/* ── Formas que se repiten ── */

export const archShape = (w, h) => {
  const s = new THREE.Shape()
  const r = w / 2
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r)
  s.absarc(0, h - r, r, 0, Math.PI, false)
  s.lineTo(-r, 0)
  return s
}

export const triShape = (w, h) => {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath()
  return s
}

/** Techo de tejas a dos aguas, con la cumbrera de lado a lado. `y` es donde apoya. */
export function tileRoof (b, { x = 0, y, z = 0, w, d, h, over = 0.35, color = '#a8492f', wall = '#ddd' }) {
  const run = d / 2 + over
  const len = Math.hypot(run, h)
  const ang = Math.atan2(h, run)
  const tw = w + over * 2
  for (const side of [1, -1]) {
    b.at(x, y, z, side === 1 ? 0 : Math.PI, () => {
      b.add(new THREE.BoxGeometry(tw, 0.12, len), color, { y: h / 2, z: run / 2, rx: ang, k: 0.62 })
      const n = Math.round(tw / 0.27)
      for (let i = 0; i < n; i++) {
        const tx = -tw / 2 + (i + 0.5) * (tw / n)
        b.add(new THREE.CylinderGeometry(0.1, 0.12, len + 0.06, 6, 1), color, { x: tx, y: h / 2 + 0.07, z: run / 2, rx: ang + Math.PI / 2, vary: 0.2, k: 1.05 })
      }
      // Los aleros llevan un canto claro: es lo que recorta el techo contra la noche.
      b.box(0, -0.1, run - 0.02, tw, 0.1, 0.1, '#5a3324')
    })
  }
  b.add(new THREE.CylinderGeometry(0.13, 0.13, tw + 0.06, 8), color, { x, y: y + h + 0.06, z, rz: Math.PI / 2, k: 1.15 })
  for (const s of [1, -1]) b.shape(triShape(d, h * (d / 2) / run), 0.1, wall, { x: x + s * (w / 2 - 0.05) - 0.05, y, z, ry: Math.PI / 2, k: 0.9 })
}

/** Ventana con marco, cruz y contraventanas. El vidrio va aparte (`glass`) para poder encenderlo. */
export function windowBox (b, glass, { x, y, z, w = 0.8, h = 1.1, trim = '#f3e9d6', shutter = null, flowers = false, arch = false, bars = false }) {
  if (arch) {
    b.shape(archShape(w + 0.22, h + 0.11), 0.09, trim, { x, y: y - 0.02, z: z - 0.02 })
    glass.flat(archShape(w, h), '#ffffff', { x, y, z: z + 0.085 })
  } else {
    b.box(x, y - 0.1, z, w + 0.2, h + 0.2, 0.12, trim)
    glass.add(new THREE.PlaneGeometry(w, h), '#ffffff', { x, y: y + h / 2, z: z + 0.07, g: [1.15, 0.8] })
  }
  b.box(x, y, z + 0.08, 0.05, arch ? h - 0.05 : h, 0.05, trim)
  b.box(x, y + h * 0.55, z + 0.08, w, 0.05, 0.05, trim)
  b.box(x, y - 0.17, z + 0.1, w + 0.34, 0.08, 0.28, trim, { k: 0.95 })
  if (bars) for (let i = 1; i < 5; i++) b.cyl(x - w / 2 + (w / 5) * i, y, z + 0.14, 0.018, 0.018, h, '#1c2233', { n: 5 })
  if (shutter) {
    for (const s of [-1, 1]) {
      b.box(x + s * (w / 2 + 0.27), y - 0.04, z + 0.06, 0.32, h + 0.08, 0.06, shutter)
      for (let i = 0; i < 6; i++) b.box(x + s * (w / 2 + 0.27), y + 0.08 + i * (h / 6), z + 0.1, 0.24, 0.05, 0.03, shutter, { k: 1.35 })
    }
  }
  if (flowers) {
    b.box(x, y - 0.32, z + 0.22, w + 0.2, 0.2, 0.24, '#7a4630')
    for (let i = 0; i < 9; i++) {
      b.ball(x - w / 2 + rnd(w), y - 0.06 + rnd(0.08), z + 0.2 + rnd(0.12), 0.09, '#3d6b46', { n: 6, m: 5, vary: 0.2 })
      b.ball(x - w / 2 + rnd(w), y + 0.01 + rnd(0.1), z + 0.26 + rnd(0.1), 0.055, pick(['#ff6f7d', '#ffc857', '#ff9ad5', '#ffffff']), { n: 6, m: 5 })
    }
  }
}

/** Puerta de madera con bisagra: devuelve un grupo que gira. */
export function woodDoor ({ w = 1, h = 2, color = '#7a4b2b', knob = '#ffd27a' }) {
  const b = new Batch()
  b.box(w / 2, 0, 0, w, h, 0.09, color, { g: [0.8, 1.1] })
  for (const [py, ph] of [[0.14, h * 0.36], [h * 0.5, h * 0.42]]) b.box(w / 2, py, 0.05, w * 0.68, ph, 0.04, color, { k: 1.3 })
  b.ball(w * 0.87, h * 0.46, 0.1, 0.055, knob, { n: 8, m: 6, k: 1.4 })
  return b.mesh(matte, { cast: true })
}

/* ── Texturas dibujadas ── */

/* Se dibuja con el procesador: con la tarjeta ocupada, cada lienzo esperaría su turno. */
export const pen = (c) => c.getContext('2d', { willReadFrequently: true })

export const canvasTex = (w, h, draw, { srgb = true, repeat = false } = {}) => {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(pen(c), w, h)
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

export const radialTex = canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.25, 'rgba(255,255,255,.55)')
  r.addColorStop(0.6, 'rgba(255,255,255,.14)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r; g.fillRect(0, 0, 128, 128)
})

/** Charco de luz en el piso: lo que hace que un farol parezca alumbrar. */
export function pool (x, z, r, color, k = 0.5, sz = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2 * sz), new THREE.MeshBasicMaterial({
    map: radialTex, color: new THREE.Color(color).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }))
  m.rotation.x = -Math.PI / 2
  m.position.set(x, 0.03, z)
  m.renderOrder = 2
  return m
}

/** Lo que dé la promesa, o `null` si falla o no llega a tiempo. */
export const within = (promise, ms) => Promise.race([promise.catch((e) => { console.warn('[town] skipped', e?.message || e); return null }), new Promise((r) => setTimeout(r, ms, null))])

export const loadImage = (src) => new Promise((resolve, reject) => {
  const i = new Image()
  i.onload = () => resolve(i)
  i.onerror = () => reject(new Error('image_load_failed: ' + src.slice(0, 80)))
  i.src = src
})

/** Letrero con el logo y el nombre de la app. `userData.write(texto)` lo vuelve a pintar. */
export function signMesh ({ logo, text, w, h, bg = '#14305c', fg = '#ffffff', border = '#ffd27a', glowText = 1.25, font = 'Comfortaa', px = 1024 }) {
  const W = px, H = Math.round(px * h / w)
  const draw = (g, str) => {
    g.clearRect(0, 0, W, H)
    g.fillStyle = border; g.beginPath(); g.roundRect(0, 0, W, H, H * 0.2); g.fill()
    g.fillStyle = bg; g.beginPath(); g.roundRect(H * 0.045, H * 0.045, W - H * 0.09, H * 0.91, H * 0.165); g.fill()
    const s = H * 0.66
    let size = H * 0.52
    g.font = `700 ${size}px ${font}`
    const room = W - H * 0.42 - (logo ? s + H * 0.2 : 0)
    const tw = g.measureText(str).width
    if (tw > room) size *= room / tw
    g.font = `700 ${size}px ${font}`
    const total = g.measureText(str).width + (logo ? s + H * 0.2 : 0)
    let x = (W - total) / 2
    if (logo) { g.drawImage(logo, x, (H - s) / 2, s, s); x += s + H * 0.2 }
    g.fillStyle = fg; g.textBaseline = 'middle'
    g.fillText(str, x, H * 0.53)
  }
  const tex = canvasTex(W, H, (g) => draw(g, text))
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, color: new THREE.Color(1, 1, 1).multiplyScalar(glowText) }))
  m.userData.write = (str) => { draw(pen(tex.image), str); tex.needsUpdate = true }
  return m
}
