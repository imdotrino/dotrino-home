/* Los edificios. Cada uno se dibuja mirando al frente (+z) con la fachada en z = 0 y devuelve
   { group, door, light, tick }. `glass` son los vidrios que se encienden al probar la app. */
import * as THREE from 'three'
import {
  Batch, matte, glow, rnd, pick, archShape, triShape, tileRoof, windowBox, woodDoor, signMesh,
} from './kit.js'

const GLASS_OFF = new THREE.Color(0.075, 0.12, 0.26)
const GLASS_ON = new THREE.Color(1.65, 1.02, 0.42)

function build (fn, { on = GLASS_ON } = {}) {
  const solid = new Batch(), shine = new Batch(), glass = new Batch()
  const group = new THREE.Group()
  const ctx = { b: solid, g: shine, glass, group, ticks: [] }
  ctx.set = (d) => { ctx.door = d }
  fn(ctx)
  group.add(solid.mesh(matte, { cast: true, receive: true }))
  if (shine.parts.length) group.add(shine.mesh(glow))
  const glassMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
  group.add(glass.mesh(glassMat))
  let level = 0
  return {
    group,
    door: ctx.door,
    /** 0 apagado, 1 encendido. */
    setLight (v) { level = v; glassMat.color.copy(GLASS_OFF).lerp(on, v) },
    get level () { return level },
    tick (t, dt) { for (const f of ctx.ticks) f(t, dt, level) },
  }
}

const sign = (group, opts, x, y, z, ry = 0) => {
  const m = signMesh(opts)
  m.position.set(x, y, z + 0.12); m.rotation.set(-0.5, ry, 0)  // hacia quien mira desde arriba
  group.userData.sign = m
  group.add(m)
  return m
}
/** Hueco iluminado detrás de la puerta: se ve al abrirla. */
const inside = (g, x, y, z, w, h, color = '#ffb760') => g.add(new THREE.PlaneGeometry(w, h), color, { x, y: y + h / 2, z, k: 1.5, g: [1.1, 0.7] })
const hinge = (group, mesh, x, y, z, max = -1.75) => {
  const h = new THREE.Group()
  h.position.set(x, y, z); h.add(mesh); group.add(h)
  return { set (v) { h.rotation.y = max * v } }
}
const step = (b, x, w, d = 0.7, h = 0.14) => { b.box(x, 0, d / 2, w, h, d, '#8d8798', { r: 0.04 }) }

/* ── El banco: Vault ── */
export const bank = ({ logo, name }) => build(({ b, g, glass, group, ticks, ...c }) => {
  const stone = '#b9c3d6', light = '#dfe6f2', W = 6
  for (let i = 0; i < 3; i++) b.box(0, i * 0.17, 0.62 - i * 0.2, W + 0.9 - i * 0.25, 0.17, 1.6 - i * 0.4, '#8f97ab', { k: 0.9 + i * 0.08 })
  b.box(0, 0, -2.1, W, 4.3, 3.9, stone, { g: [0.62, 1.05] })
  for (let y = 0; y < 5; y++) b.box(0, 0.85 + y * 0.62, -0.13, W - 0.02, 0.025, 0.05, '#7c87a1')
  for (const x of [-2.55, -1.65, 1.65, 2.55]) {
    b.cyl(x, 0.68, 0.42, 0.2, 0.25, 3.05, light, { n: 18, g: [0.72, 1.1] })
    b.box(x, 0.5, 0.42, 0.64, 0.2, 0.64, light); b.box(x, 3.72, 0.42, 0.6, 0.2, 0.6, light)
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b.cyl(x + Math.cos(a) * 0.215, 0.72, 0.42 + Math.sin(a) * 0.215, 0.028, 0.034, 2.95, stone, { n: 5 }) }
  }
  b.box(0, 3.9, -0.6, W + 0.7, 0.72, 2.7, light, { r: 0.05 })
  b.box(0, 4.6, -0.6, W + 1, 0.16, 2.9, light)
  b.shape(triShape(W + 0.9, 1.35), 1.9, stone, { y: 4.76, z: -1.35 })
  b.shape(triShape(W - 0.5, 0.96), 0.06, '#8e9ab5', { y: 4.88, z: 0.54 })
  // Escudo del frontón, con el verde de Vault.
  const sh = new THREE.Shape()
  sh.moveTo(0, 0.4); sh.quadraticCurveTo(0.2, 0.3, 0.36, 0.28); sh.lineTo(0.36, -0.02); sh.quadraticCurveTo(0.3, -0.3, 0, -0.42)
  sh.quadraticCurveTo(-0.3, -0.3, -0.36, -0.02); sh.lineTo(-0.36, 0.28); sh.quadraticCurveTo(-0.2, 0.3, 0, 0.4)
  g.shape(sh, 0.08, '#2fd0b8', { y: 5.32, z: 0.6, k: 1.7, sx: 0.95, sy: 0.95 })
  b.cyl(0, 5.28, 0.62, 0.075, 0.075, 0.12, '#0b1220', { rx: 0 }); b.box(0, 5.12, 0.7, 0.07, 0.2, 0.04, '#0b1220')
  sign(group, { logo, text: name, w: 3.3, h: 0.56, bg: '#0d2b33', border: '#e6c679' }, 0, 4.27, 0.78)
  // Puerta de bóveda redonda.
  const cy = 1.95, r = 1.12
  b.ring(0, cy, 0.0, r + 0.12, 0.17, '#66718c', { m: 40 })
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; b.ball(Math.cos(a) * (r + 0.12), cy + Math.sin(a) * (r + 0.12), 0.16, 0.05, '#e6c679', { n: 8, m: 6 }) }
  g.add(new THREE.CircleGeometry(r + 0.05, 36), '#ffc766', { y: cy, z: -0.1, k: 1.35, g: [1.1, 0.6] })
  for (let i = -2; i < 3; i++) for (let j = -1; j < 3; j++) b.box(i * 0.4, cy - 0.45 + j * 0.36, -0.08, 0.34, 0.3, 0.05, '#c79a45')
  const d = new Batch()
  d.add(new THREE.CylinderGeometry(r, r * 0.97, 0.3, 40), '#8b97b3', { x: r, rx: Math.PI / 2 })
  d.ring(r, 0, 0.16, r * 0.84, 0.05, '#c9d3e8', { m: 40 }); d.ring(r, 0, 0.16, r * 0.46, 0.04, '#e6c679', { m: 32 })
  for (let i = 0; i < 5; i++) d.box(r, -0.045, 0.24, 1.02, 0.09, 0.08, '#e6c679', { rz: (i / 5) * Math.PI })
  d.add(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 18), '#f5dfa4', { x: r, z: 0.24, rx: Math.PI / 2 })
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3; d.ball(r + Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66, 0.16, 0.055, '#c9d3e8', { n: 8, m: 6 }) }
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.25 })
  c.set(hinge(group, d.mesh(metal, { cast: true }), -r, cy, 0.12, -1.9))
  for (const s of [-1, 1]) windowBox(b, glass, { x: s * 2.1, y: 1.6, z: 0, w: 0.56, h: 1.5, trim: light, arch: true, bars: true })
  for (const s of [-1, 1]) { b.cyl(s * 3.15, 0.0, 1.0, 0.3, 0.22, 0.5, '#6f7993', { n: 12 }); b.ball(s * 3.15, 0.75, 1.0, 0.42, '#2f6b52', { n: 10, m: 8, vary: 0.1 }); b.ball(s * 3.15, 1.2, 1.0, 0.27, '#367a5c', { n: 10, m: 8 }) }
})

/* ── El correo: Messenger ── */
export const post = ({ logo, name }) => build(({ b, g, glass, group, ticks, ...c }) => {
  const W = 5.2, wall = '#e9b04c', trim = '#fff3d8', wood = '#6d4128'
  step(b, 0, W + 0.4)
  b.box(0, 0, -1.8, W, 4.55, 3.6, wall, { g: [0.68, 1.06] })
  b.box(0, 0, -1.78, W + 0.06, 0.55, 3.66, '#4a6a86', { g: [0.8, 1] })
  b.box(0, 2.42, -1.78, W + 0.1, 0.12, 3.7, trim)
  for (const s of [-1, 1]) b.box(s * (W / 2 - 0.1), 0, -0.02, 0.26, 4.55, 0.16, trim, { g: [0.75, 1] })
  // Una carta gigante apoyada en el techo: es lo que se ve desde arriba.
  b.at(0, 5.0, 0.35, 0, () => {
    b.box(0, 0, 0, 2.5, 1.65, 0.16, '#fffaf0', { r: 0.05 })
    for (const k of [-1, 1]) { b.box(k * 0.6, 1.02, 0.1, 1.5, 0.07, 0.05, '#d9b98a', { rz: k * 0.62 }); b.box(k * 0.78, 0.33, 0.1, 1.15, 0.06, 0.04, '#e6cfa6', { rz: -k * 0.62 }) }
    b.cyl(0, 0.68, 0.14, 0.23, 0.23, 0.08, '#d23f3a', { n: 20, rx: Math.PI / 2 })
  }, 1, -0.5)
  tileRoof(b, { y: 4.55, z: -1.8, w: W, d: 3.6, h: 1.35, wall })
  // Balcón
  b.box(0, 2.42, 0.42, W - 0.5, 0.12, 0.95, wood)
  for (let i = 0; i <= 18; i++) b.cyl(-W / 2 + 0.3 + i * ((W - 0.6) / 18), 2.54, 0.84, 0.026, 0.026, 0.66, '#8a5534', { n: 6 })
  b.box(0, 3.18, 0.84, W - 0.44, 0.08, 0.12, wood)
  for (const x of [-1.9, -0.65, 0.65, 1.9]) b.box(x, 2.2, 0.35, 0.12, 0.24, 0.7, wood)
  for (const s of [-1, 1]) {
    windowBox(b, glass, { x: s * 1.35, y: 2.75, z: 0, w: 0.86, h: 1.3, trim, shutter: '#2f6d8c' })
  }
  b.box(0, 2.62, 0.02, 0.66, 1.1, 0.08, wood)
  for (let i = 0; i < 16; i++) { const x = -2.1 + i * 0.28; b.ball(x, 2.62 + rnd(0.06), 0.93, 0.13, '#3f7048', { n: 6, m: 5, vary: 0.25 }); if (i % 2) b.ball(x, 2.72, 1.02, 0.06, pick(['#ff7d8a', '#fff', '#ffcf5c']), { n: 6, m: 5 }) }
  windowBox(b, glass, { x: 1.55, y: 0.95, z: 0, w: 1.15, h: 1.05, trim, bars: false })
  inside(g, -0.55, 0.14, 0.02, 1.02, 1.95)
  b.box(-0.55, 0.14, 0.0, 1.3, 2.15, 0.06, trim, { k: 0.95 })
  c.set(hinge(group, woodDoor({ w: 1.02, h: 1.95, color: '#2b5f7d' }), -1.06, 0.14, 0.08))
  // Sobre gigante colgado
  const env = new THREE.Group()
  const e = new Batch(), l = new Batch()
  e.box(0, -0.38, 0, 1.1, 0.74, 0.12, '#fffaf0', { r: 0.05 })
  l.shape(triShape(1.06, 0.4), 0.02, '#cfe3ee', { y: 0.34, z: 0.06, rx: Math.PI, sz: -1 })
  l.ball(0, -0.05, 0.1, 0.1, '#e5484d', { n: 12, m: 8, sz: 0.5, k: 1.3 })
  env.add(e.mesh(matte, { cast: true }), l.mesh(glow))
  env.position.set(-2.05, 1.72, 0.55); env.rotation.y = 0.18
  group.add(env)
  b.box(-2.05, 2.18, 0.4, 0.05, 0.05, 0.7, '#22283a')
  ticks.push((t) => { env.rotation.z = Math.sin(t * 1.3) * 0.045 })
  sign(group, { logo, text: name, w: 3.5, h: 0.56, bg: '#0a4c6c', border: '#ffe0a0' }, 0.2, 2.98, 0.93).position.z = 0.99
  // Buzón
  b.cyl(2.75, 0, 1.2, 0.3, 0.32, 1.0, '#c93b36', { n: 18, g: [0.8, 1.05] }); b.ball(2.75, 1.0, 1.2, 0.3, '#d8463f', { n: 18, m: 8, sy: 0.7 })
  b.box(2.75, 0.82, 1.5, 0.34, 0.06, 0.04, '#2a1218'); b.cyl(2.75, 0, 1.2, 0.35, 0.35, 0.1, '#3a2230', { n: 18 })
})

/* ── La peña: Cancionero ── */
export const pena = ({ logo, name }) => build(({ b, g, glass, group, ticks, ...c }) => {
  const W = 5.1, wall = '#c9584a', trim = '#ffe9cf', D = 4
  step(b, 0, W + 0.3)
  b.box(0, 0, -D / 2, W, 3.1, D, wall, { g: [0.66, 1.05] })
  b.box(0, 0, -D / 2 + 0.02, W + 0.06, 0.5, D, '#5a2e3a')
  // Frontón curvo de iglesia chica: distingue la casa a lo lejos.
  const f = new THREE.Shape()
  f.moveTo(-W / 2, 0); f.lineTo(W / 2, 0); f.lineTo(W / 2, 0.55); f.quadraticCurveTo(W * 0.33, 0.55, W * 0.3, 1.1)
  f.quadraticCurveTo(W * 0.2, 1.9, 0, 2.0); f.quadraticCurveTo(-W * 0.2, 1.9, -W * 0.3, 1.1); f.quadraticCurveTo(-W * 0.33, 0.55, -W / 2, 0.55); f.closePath()
  b.shape(f, 0.3, wall, { y: 3.1, z: -0.3, k: 1.02 })
  b.shape(f, 0.12, trim, { y: 3.19, z: -0.22, sx: 1.035, sy: 1.05 })
  tileRoof(b, { y: 3.1, z: -D / 2 - 0.35, w: W - 0.1, d: D - 0.6, h: 1.2, over: 0.2, wall })
  b.box(0, 3.02, 0.02, W + 0.12, 0.12, 0.14, trim)
  // La guitarra de la fachada
  const gt = new THREE.Group(), gb = new Batch(), gg = new Batch()
  gb.add(new THREE.CylinderGeometry(0.52, 0.52, 0.16, 28), '#e39a45', { y: -0.42, rx: Math.PI / 2 })
  gb.add(new THREE.CylinderGeometry(0.4, 0.4, 0.16, 28), '#e39a45', { y: 0.2, rx: Math.PI / 2 })
  gb.box(0, -0.42, 0, 0.6, 0.55, 0.16, '#e39a45')
  gb.add(new THREE.CylinderGeometry(0.17, 0.17, 0.18, 20), '#2b1512', { y: 0.02, rx: Math.PI / 2 })
  gb.box(0, -0.62, 0.09, 0.42, 0.08, 0.05, '#4a241a'); gb.box(0, 0.12, 0.09, 0.15, 1.35, 0.06, '#4a241a'); gb.box(0, 1.44, 0.06, 0.24, 0.32, 0.08, '#5a2c1e')
  for (let i = 0; i < 4; i++) gg.box(-0.045 + i * 0.03, -0.56, 0.135, 0.008, 2.1, 0.008, '#fff2cf', { k: 1.6 })
  gg.ring(0, -0.42, 0.0, 0.57, 0.022, '#ff9a3d', { k: 2, m: 40 }); gg.ring(0, 0.22, 0.0, 0.45, 0.02, '#ff9a3d', { k: 2, m: 40 })
  gt.add(gb.mesh(matte, { cast: true }), gg.mesh(glow))
  gt.position.set(0, 4.02, 0.2); gt.rotation.z = -0.42; gt.scale.setScalar(0.86)
  group.add(gt)
  sign(group, { logo, text: name, w: 3.5, h: 0.56, bg: '#3a1420', border: '#ffc06a' }, 0, 2.66, 0.14)
  inside(g, 0, 0.14, 0.03, 1.5, 2.1, '#ff9d4d')
  b.shape(archShape(1.9, 2.36), 0.05, trim, { y: 0.1, z: -0.01 })
  c.set(hinge(group, woodDoor({ w: 1.5, h: 2.05, color: '#7b3b22' }), -0.75, 0.14, 0.1))
  for (const s of [-1, 1]) windowBox(b, glass, { x: s * 1.78, y: 0.95, z: 0, w: 0.82, h: 1.2, trim, shutter: null, flowers: true, arch: true })
  // Barril y banquitos
  b.at(-2.35, 0, 1.65, 0, () => {
    b.cyl(0, 0, 0, 0.3, 0.3, 0.75, '#7a4a2a', { n: 14, g: [0.8, 1.1] }); b.cyl(0, 0.18, 0, 0.325, 0.325, 0.06, '#2b2430'); b.cyl(0, 0.52, 0, 0.325, 0.325, 0.06, '#2b2430')
    b.cyl(0.62, 0, 0.25, 0.2, 0.17, 0.44, '#8d5a36', { n: 10 }); b.cyl(-0.5, 0, 0.4, 0.2, 0.17, 0.44, '#8d5a36', { n: 10 })
    b.cyl(0.02, 0.75, 0.02, 0.05, 0.06, 0.16, '#cfe3ee', { n: 8 })
  })
  g.ball(-2.21, 0.84, 1.75, 0.05, '#ffc766', { k: 2.4, n: 8, m: 6 })
  // Notas que salen por la puerta
  const notes = [0, 1, 2, 3].map((i) => {
    const n = new Batch()
    n.ball(0, 0, 0, 0.1, '#ffd27a', { sx: 1.25, rz: 0.4, k: 1.7, n: 10, m: 8, sz: 0.5 }); n.box(0.1, 0, 0, 0.03, 0.42, 0.03, '#ffd27a', { k: 1.7 })
    if (i % 2) { n.ball(0.32, 0.05, 0, 0.1, '#ffd27a', { sx: 1.25, rz: 0.4, k: 1.7, n: 10, m: 8, sz: 0.5 }); n.box(0.42, 0.05, 0, 0.03, 0.42, 0.03, '#ffd27a', { k: 1.7 }); n.box(0.26, 0.4, 0, 0.34, 0.07, 0.03, '#ffd27a', { k: 1.7 }) } else n.box(0.17, 0.34, 0, 0.15, 0.06, 0.03, '#ffd27a', { k: 1.7, rz: -0.5 })
    const mat = glow.clone(); mat.transparent = true
    const m = n.mesh(mat); group.add(m)
    return m
  })
  ticks.push((t) => notes.forEach((m, i) => {
    const p = ((t * 0.16 + i / 4) % 1)
    m.position.set(0.9 + Math.sin(p * 7 + i) * 0.35 + p * 0.9, 1.6 + p * 3.1, 0.6 + p * 0.5)
    m.rotation.z = Math.sin(p * 6 + i) * 0.3; m.scale.setScalar(0.65 + p * 0.5)
    m.material.opacity = Math.min(1, p * 5) * (1 - p) * 1.3
  }))
})

/* ── Encomiendas: QRShare. El mural es un QR de verdad. ── */
/* El QR de https://qrshare.dotrino.com/, una fila por número: el mural se lee con el teléfono. */
const MURAL = [533786495, 274371905, 390141277, 392130141, 390222429, 272875329, 534074751, 1063168, 383888459, 261285873, 15044902, 363336913, 83388684, 280449735, 333626999, 397955538, 130643098, 128145710, 341831940, 103730852, 264690172, 1588511, 534013786, 274195737, 390272501, 391938330, 391875621, 273493370, 534269802]
export const parcels = ({ logo, name }) => build(({ b, g, glass, group, ticks, ...c }) => {
  const W = 5.3, wall = '#3a93a8', trim = '#eafaff'
  step(b, 0, W + 0.3)
  b.box(0, 0, -1.8, W, 3.5, 3.6, wall, { g: [0.64, 1.05] })
  b.box(0, 3.5, -1.8, W + 0.24, 0.34, 3.84, trim, { r: 0.05 })
  b.box(0, 3.84, -1.8, W - 0.2, 0.1, 3.3, '#26313f')
  b.box(0, 0, -1.78, W + 0.06, 0.42, 3.62, '#234b5b')
  for (const s of [-1, 1]) b.box(s * (W / 2 - 0.09), 0, 0.0, 0.2, 3.5, 0.12, trim, { g: [0.7, 1] })
  // Mural
  const size = 1.75, n = MURAL.length, cell = size / (n + 4), x0 = 1.42, y0 = 0.98
  g.box(x0, y0, 0.03, size, size, 0.06, '#f6fbff', { k: 0.93 })
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (MURAL[r] >> (n - 1 - k) & 1) g.box(x0 - size / 2 + (k + 2.5) * cell, y0 + size - (r + 3) * cell, 0.065, cell * 1.02, cell * 1.02, 0.01, '#07222e', { k: 0.7 })
  b.box(x0, y0 - 0.1, 0.0, size + 0.2, size + 0.2, 0.06, '#1f5162')
  sign(group, { logo, text: name, w: 3.2, h: 0.56, bg: '#10283a', border: '#8fe0f2' }, -0.35, 3.05, 0.13)
  // Ventanilla de despacho
  windowBox(b, glass, { x: -1.72, y: 1.1, z: 0, w: 1.15, h: 1.2, trim })
  b.box(-1.72, 0.92, 0.28, 1.6, 0.1, 0.6, '#a8693d')
  for (let i = 0; i < 7; i++) b.at(-1.72 - 0.78 + i * 0.26, 2.55, 0.35, 0, () => b.box(0, -0.06, 0, 0.26, 0.06, 0.85, i % 2 ? '#f6fbff' : '#f0a63a', { rx: 0.42 }))
  inside(g, -0.32, 0.14, 0.02, 0.92, 1.95)
  b.box(-0.32, 0.14, 0, 1.18, 2.12, 0.06, trim)
  c.set(hinge(group, woodDoor({ w: 0.92, h: 1.95, color: '#e08a2e' }), -0.78, 0.14, 0.08))
  // Paquetes
  const pk = (x, y, z, w, h, d, ry, col = '#c08a56') => b.at(x, y, z, ry, () => { b.box(0, 0, 0, w, h, d, col, { g: [0.85, 1.08] }); b.box(0, 0, 0, w * 0.18, h + 0.012, d + 0.012, '#e9d3ae'); b.box(w * 0.28, h * 0.5, d / 2 + 0.004, w * 0.24, h * 0.26, 0.01, '#ffffff') })
  pk(2.95, 0, 0.95, 0.8, 0.62, 0.66, 0.2); pk(3.05, 0.62, 0.95, 0.52, 0.42, 0.5, -0.25, '#b47c49'); pk(2.45, 0, 1.55, 0.5, 0.4, 0.46, 0.5, '#d09a63')
  pk(-2.2, 1.02, 0.34, 0.34, 0.26, 0.3, 0.2); pk(-2.75, 0, 1.0, 0.62, 0.72, 0.6, -0.2, '#b47c49')
  // Dos teléfonos en el techo pasándose algo: es lo que hace la app.
  for (const s of [-1, 1]) {
    b.at(s * 1.35, 3.9, -0.7, -s * 0.35, () => {
      b.box(0, 0, 0, 0.82, 1.45, 0.14, '#141b2b', { r: 0.07 })
    })
    g.at(s * 1.35, 3.9, -0.7, -s * 0.35, () => g.box(0, 0.12, 0.075, 0.68, 1.2, 0.01, s < 0 ? '#39c2e6' : '#ffb347', { k: 1.25, g: [0.8, 1.2] }))
  }
  const dots = [0, 1, 2, 3, 4].map(() => { const d = new Batch(); d.ball(0, 0, 0, 0.075, '#bdf3ff', { k: 2.4, n: 10, m: 8 }); const m = d.mesh(glow); group.add(m); return m })
  ticks.push((t) => dots.forEach((m, i) => { const p = (t * 0.42 + i * 0.07) % 1; m.position.set(-0.95 + p * 1.9, 4.75 + Math.sin(p * Math.PI) * 0.75, -0.6); m.scale.setScalar(1.15 - i * 0.18) }))
})

/* ── El arcade: Offroad ── */
export const arcade = ({ logo, name }) => build(({ b, g, glass, group, ticks, ...c }) => {
  const W = 5.6, body = '#3b2a72'
  step(b, 0, W + 0.3)
  b.box(0, 0, -1.9, W, 3.3, 3.8, body, { g: [0.65, 1.1] })
  b.box(0, 3.3, -1.7, W - 0.8, 0.55, 3.2, body, { k: 1.15 }); b.box(0, 3.85, -1.6, W - 1.7, 0.4, 2.9, body, { k: 1.3 })
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.box(s * (W / 2 - 0.12 - i * 0.2), 0, 0.02, 0.1, 3.3 + i * 0.12, 0.16 + i * 0.05, '#5a43a4', { g: [0.7, 1.1] })
  // Marquesina con neones que corren
  b.box(0, 2.5, 0.55, W + 0.1, 0.72, 1.2, '#22184a', { r: 0.12 })
  sign(group, { logo, text: name, w: 3.3, h: 0.58, bg: '#1a1038', border: '#ff5fc4', fg: '#fff6d6', glowText: 1.4 }, 0, 2.87, 1.17)
  const lamps = []
  const col = ['#ff4fb8', '#ffb52e', '#37d6ff']
  for (let i = 0; i < 3; i++) {
    const n = new Batch(); const c0 = col[i]
    for (let k = i; k < 26; k += 3) { const x = -W / 2 + 0.12 + k * ((W - 0.24) / 25); for (const y of [2.53, 3.2]) n.ball(x, y, 1.17, 0.05, '#ffe7a8', { k: 1, n: 8, m: 6 }) }
    // Arcos de neón del remate
    n.ring(0, 3.42, -0.0, 1.75 - i * 0.24, 0.045, c0, { k: 1.5, m: 40, arc: Math.PI })
    n.box(0, 0.24 + i * 0.16, 0.13, W - 0.1, 0.045, 0.04, c0, { k: 1.4 })
    const mat = glow.clone(); const m = n.mesh(mat); group.add(m); lamps.push(mat)
  }
  ticks.push((t) => lamps.forEach((m, i) => m.color.setScalar(0.55 + 1.0 * Math.max(0, Math.sin(t * 3.4 - i * 2.1)))))
  // Camioneta en píxeles, la del logo
  b.at(0, 3.9, 0.12, -0.32, () => {
    const u = 0.052
    const px = (x, y, w, h, d, color, o) => b.box((x + w / 2 - 32) * u, (38 - y - h) * u + 0.45, 0, w * u, h * u, d, color, o)
    px(11, 26, 24, 12, 1.0, '#c22a20'); px(35, 17, 12, 21, 1.0, '#ee4437'); px(47, 26, 9, 12, 1.0, '#ee4437'); px(38, 19, 9.3, 7, 0.86, '#9fd8ff'); px(11, 23, 24, 3, 1.06, '#ee4437')
    for (const wx of [14, 41]) for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14), '#17171b', { x: (wx + 6 - 32) * u, y: 0.36, z: s * 0.46, rx: Math.PI / 2 }); b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.27, 10), '#9a9aa6', { x: (wx + 6 - 32) * u, y: 0.36, z: s * 0.46, rx: Math.PI / 2 }) }
  }, 1.0)
  g.at(0, 3.9, 0.12, -0.32, () => { for (const s of [-1, 1]) g.box((54.8 - 32) * 0.052, 0.72, s * 0.32, 0.1, 0.17, 0.2, '#fff6b0', { k: 2.6 }) })
  // Entrada de vidrio y máquinas a los lados
  inside(g, 0, 0.14, 0.03, 1.7, 2.1, '#b46bff')
  b.box(0, 0.14, 0, 1.94, 2.24, 0.05, '#ff5fc4', { k: 0.6 })
  const d = new Batch(); d.box(0.85, 0, 0, 1.7, 2.1, 0.06, '#2b1c5c'); d.box(0.85, 0.7, 0.03, 1.3, 1.15, 0.03, '#59d5ff', { k: 0.55 }); d.box(1.5, 0.75, 0.08, 0.05, 0.6, 0.05, '#ffd27a')
  c.set(hinge(group, d.mesh(matte, { cast: true }), -0.85, 0.14, 0.1))
  const cab = (x, z, ry, color, screen) => {
    b.at(x, 0.14, z, ry, () => {
      b.box(0, 0, 0, 0.78, 1.0, 0.72, color, { g: [0.75, 1.1] }); b.box(0, 1.0, -0.12, 0.78, 0.82, 0.48, color, { k: 1.1 }); b.box(0, 0.98, 0.18, 0.76, 0.09, 0.4, '#1a1430', { rx: 0.22 })
      b.cyl(-0.18, 1.05, 0.24, 0.02, 0.02, 0.14, '#ddd', { n: 6 }); b.ball(-0.18, 1.21, 0.24, 0.05, '#ff4d5e', { n: 8, m: 6 })
    })
    g.at(x, 0.14, z, ry, () => { g.box(0, 1.16, 0.13, 0.6, 0.42, 0.01, screen, { k: 1.3, rx: -0.12 }); g.box(0, 1.65, 0.14, 0.7, 0.14, 0.02, '#ffd36b', { k: 1.5 }); g.ball(0.08, 1.1, 0.3, 0.03, '#ffd36b', { k: 1.6, n: 6, m: 5 }); g.ball(0.2, 1.1, 0.3, 0.03, '#5cf0a0', { k: 1.6, n: 6, m: 5 }) })
  }
  cab(-1.55, 0.35, 0.12, '#e0417d', '#48d7ff'); cab(-2.35, 0.45, 0.25, '#2a8fd6', '#ffe26b'); cab(1.55, 0.35, -0.12, '#f08a24', '#8dff9d'); cab(2.35, 0.45, -0.25, '#7b4be0', '#ff8ad0')
  for (const s of [-1, 1]) glass.add(new THREE.PlaneGeometry(1.5, 0.42), '#ffffff', { x: s * 1.95, y: 2.2, z: 0.05 })
  for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) b.box(-2.75 + i * 0.5, 0.0, 0.75 + j * 0.5, 0.5, 0.02 + ((i + j) % 2) * 0.004, 0.5, (i + j) % 2 ? '#241a44' : '#8f84b8')
}, { on: new THREE.Color(1.3, 0.55, 1.9) })

/* ── El mercado: Trueque ── */
export const market = ({ logo, name }) => build(({ b, g, glass, group, ticks, ...c }) => {
  const W = 5.4, wood = '#7c5030'
  b.box(0, 0, -1.6, W, 0.12, 3.4, '#8d8798')
  for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) for (const z of [0.05, -3.1]) b.box(x, 0, z, 0.18, z ? 3.0 : 3.0, 0.18, wood, { g: [0.75, 1.1] })
  b.box(0, 0, -3.2, W, 3.0, 0.16, '#4f7d5a', { g: [0.6, 1] })
  for (const s of [-1, 1]) b.box(s * (W / 2 - 0.05), 0, -1.7, 0.1, 1.7, 2.9, '#5b8a63', { g: [0.65, 1] })
  // Toldo a rayas
  const n = 12
  for (let i = 0; i < n; i++) {
    const x = -W / 2 - 0.15 + (i + 0.5) * ((W + 0.3) / n), color = i % 2 ? '#fff7e2' : '#46a457', w = (W + 0.3) / n
    b.box(x, 2.92, -0.9, w, 0.07, 4.35, color, { rx: 0.2 })
    b.box(x, 2.23, 1.27, w, 0.3, 0.05, color); b.add(new THREE.CylinderGeometry(w / 2, w / 2, 0.05, 14, 1, false, -Math.PI / 2, Math.PI), color, { x, y: 2.24, z: 1.27, rx: Math.PI / 2 })
  }
  b.box(0, 0.12, 0.35, W - 1.5, 0.85, 0.8, '#96623a', { g: [0.75, 1.08], x: 0 }); b.box(0, 0.95, 0.4, W - 1.3, 0.09, 1.0, '#c08850')
  // Cajones con fruta y cosas usadas
  const crate = (x, z, y, color, r, tilt = 0.3) => b.at(x, y, z, 0, () => {
    b.box(0, 0, 0, 0.78, 0.22, 0.6, '#b07a45'); b.box(0, 0.05, 0.31, 0.8, 0.05, 0.02, '#7c5030')
    for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) b.ball(-0.29 + i * 0.145, 0.24 + rnd(0.04), -0.2 + k * 0.135, r, color, { n: 8, m: 6, vary: 0.22 })
  }, 1, tilt)
  crate(-1.45, 0.45, 1.03, '#ff8a2b', 0.085); crate(-0.55, 0.45, 1.03, '#e23c3c', 0.08); crate(0.4, 0.45, 1.03, '#9bd24a', 0.085); crate(1.35, 0.45, 1.03, '#ffd23f', 0.08)
  crate(-2.1, 1.45, 0.25, '#7a4bc2', 0.075, 0.45); crate(2.15, 1.45, 0.25, '#ff6f91', 0.08, 0.45)
  b.box(-2.1, 0, 1.4, 0.8, 0.26, 0.6, '#7c5030'); b.box(2.15, 0, 1.4, 0.8, 0.26, 0.6, '#7c5030')
  // Bicicleta de segunda mano
  b.at(3.15, 0, 0.7, -0.5, () => {
    for (const x of [-0.45, 0.5]) { b.ring(x, 0.36, 0, 0.33, 0.03, '#1b2030', { m: 24 }); for (let i = 0; i < 4; i++) b.cyl(x, 0.05, 0, 0.007, 0.007, 0.62, '#aab', { n: 4, rz: i * Math.PI / 4 }) }
    const tube = (x1, y1, x2, y2) => b.cyl((x1 + x2) / 2, (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) / 2, 0, 0.028, 0.028, Math.hypot(x2 - x1, y2 - y1), '#ff5d5d', { n: 6, rz: -Math.atan2(x2 - x1, y2 - y1) })
    tube(-0.45, 0.36, -0.2, 0.75); tube(-0.2, 0.75, 0.35, 0.8); tube(0.02, 0.36, 0.35, 0.8); tube(0.02, 0.36, -0.2, 0.75); tube(-0.45, 0.36, 0.02, 0.36); tube(0.5, 0.36, 0.33, 0.95)
    b.box(-0.22, 0.8, 0, 0.26, 0.06, 0.12, '#2a1a18'); b.box(0.33, 0.95, 0, 0.05, 0.05, 0.46, '#2a1a18')
  })
  sign(group, { logo, text: name, w: 3.2, h: 0.58, bg: '#17402a', border: '#ffe08a' }, 0, 3.18, 1.02)
  // El fondo iluminado del puesto y sus focos
  glass.add(new THREE.PlaneGeometry(W - 0.5, 1.5), '#ffffff', { y: 1.9, z: -3.08, k: 0.55 })
  for (let i = 0; i < 5; i++) { b.cyl(-2 + i, 2.05, 0.8, 0.008, 0.008, 0.45, '#111', { n: 4 }); g.ball(-2 + i, 2.0, 0.8, 0.075, '#ffd98a', { k: 2.4, n: 10, m: 8 }) }
  // Pin de «cerca de ti», con sus ondas
  const pin = new THREE.Group(), p = new Batch()
  p.ball(0, 0.62, 0, 0.36, '#ff5d5d', { k: 1.35, n: 20, m: 14 }); p.add(new THREE.ConeGeometry(0.31, 0.62, 20), '#ff5d5d', { y: 0.2, rx: Math.PI, k: 1.35 }); p.ball(0, 0.64, 0.27, 0.15, '#ffffff', { k: 1.6, n: 12, m: 8, sz: 0.7 })
  pin.add(p.mesh(glow)); pin.position.set(0, 4.05, -0.6); group.add(pin)
  const waves = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.55, 0.5), transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(0, 3.95, -0.6); group.add(m); return m })
  ticks.push((t) => { pin.position.y = 4.1 + Math.sin(t * 2) * 0.09; pin.rotation.y = Math.sin(t * 0.8) * 0.5; waves.forEach((m, i) => { const q = (t * 0.35 + i / 3) % 1; m.scale.setScalar(0.25 + q * 2.1); m.material.opacity = (1 - q) * 0.75 }) })
  c.set({ set () {} })
})

/* ── La biblioteca ── */
export const library = ({ name }) => build(({ b, g, glass, group, ticks, ...c }) => {
  const W = 9, wall = '#e4d3b4', trim = '#fff6e2', blue = '#1d6f92'
  const spines = ['#c0453f', '#2f7f9c', '#e0a03a', '#4d8c57', '#7a4fa8', '#d9d2c2', '#1f4e79', '#c96f3b']
  for (let i = 0; i < 4; i++) b.box(0, i * 0.16, 0.85 - i * 0.22, 5.4 - i * 0.35, 0.16, 2.0 - i * 0.44, '#a49b98', { k: 0.85 + i * 0.07, r: 0.03 })
  b.box(0, 0, -2.6, W, 5.2, 5, wall, { g: [0.62, 1.06] })
  b.box(0, 0, -2.58, W + 0.1, 0.64, 5.04, '#8c7f86')
  b.box(0, 5.2, -2.6, W + 0.5, 0.3, 5.5, trim, { r: 0.05 }); b.box(0, 5.02, -2.6, W + 0.24, 0.2, 5.24, trim, { k: 0.9 })
  for (const s of [-1, 1]) for (const x of [4.35, 2.35]) b.box(s * x, 0.64, 0, 0.3, 4.4, 0.2, trim, { g: [0.8, 1] })
  // Columnas hechas de libros
  for (const s of [-1, 1]) {
    let y = 0.64
    for (let i = 0; y < 3.86; i++) {
      const h = rnd(0.26, 0.42), w = rnd(0.86, 1.06), d = rnd(0.66, 0.8), color = spines[(i * 3 + (s > 0 ? 2 : 0)) % spines.length]
      b.at(s * 1.62, y, 0.62, rnd(-0.13, 0.13), () => {
        b.box(0, 0, 0, w, 0.045, d, color); b.box(0, h - 0.045, 0, w, 0.045, d, color); b.box(-s * (w / 2 - 0.02), 0, 0, 0.05, h, d, color)
        b.box(0, 0.04, 0, w - 0.08, h - 0.08, d - 0.08, '#f3e7cc'); b.box(0, 0, d / 2 - 0.01, w * 0.98, h, 0.03, color, { k: 1.12 }); b.box(0, h * 0.3, d / 2 + 0.008, w * 0.5, h * 0.36, 0.012, '#ffe2a0')
      })
      y += h
    }
  }
  b.box(0, 3.86, 0.3, 4.7, 0.52, 1.7, trim, { r: 0.05 }); b.shape(triShape(4.9, 1.25), 1.4, wall, { y: 4.38, z: -0.35 }); b.shape(triShape(5.2, 1.36), 0.1, trim, { y: 4.36, z: 1.0 }); b.shape(triShape(4.3, 1.04), 0.06, wall, { y: 4.46, z: 1.08, k: 0.86 })
  // Libro abierto en el frontón
  const pg = new THREE.Shape(); pg.moveTo(0, 0); pg.quadraticCurveTo(0.4, 0.2, 0.86, 0.04); pg.lineTo(0.86, 0.5); pg.quadraticCurveTo(0.4, 0.68, 0, 0.46); pg.closePath()
  for (const s of [-1, 1]) g.shape(pg, 0.04, '#fff3cf', { sx: s * 0.8, sy: 0.8, y: 4.62, z: 1.18, k: 1.35 })
  sign(group, { text: name, w: 3.6, h: 0.46, bg: '#0b4a66', border: '#ffe2a0' }, 0, 4.12, 1.2)
  inside(g, 0, 0.64, 0.03, 1.7, 2.6, '#ffc26b')
  b.shape(archShape(2.2, 3.05), 0.06, trim, { y: 0.62, z: -0.02 })
  const dl = woodDoor({ w: 0.86, h: 2.5, color: '#1b5f7e' }), dr = woodDoor({ w: 0.86, h: 2.5, color: '#1b5f7e' })
  const hl = hinge(group, dl, -0.86, 0.64, 0.1), hg = new THREE.Group()
  dr.scale.x = -1; hg.add(dr); hg.position.set(0.86, 0.64, 0.1); group.add(hg)
  c.set({ set (v) { hl.set(v); hg.rotation.y = 1.75 * v } })
  // Ventanales con estantes
  for (const s of [-1, 1]) {
    const x = s * 3.35, y0 = 1.15
    windowBox(b, glass, { x, y: y0, z: 0, w: 1.45, h: 2.9, trim, arch: true })
    for (let r = 0; r < 4; r++) {
      let bx = x - 0.66
      while (bx < x + 0.6) { const w = rnd(0.07, 0.14), h = rnd(0.3, 0.46); if (rnd() > 0.12) b.box(bx + w / 2, y0 + 0.06 + r * 0.6, 0.09, w * 0.92, h, 0.03, pick(spines), { k: 0.55 }); bx += w }
      b.box(x, y0 + r * 0.6, 0.09, 1.42, 0.05, 0.05, '#5a3a26')
    }
  }
  // Techo, cúpula y el pájaro
  const hip = new THREE.ConeGeometry(1, 1, 4, 1); hip.rotateY(Math.PI / 4)
  b.add(hip, '#a8492f', { y: 6.05, z: -2.6, sx: 6.9, sy: 1.15, sz: 4.1, k: 0.9 })
  for (let i = 0; i < 5; i++) b.box(0, 5.55 + i * 0.2, -2.6, 9.4 - i * 1.6, 0.07, 5.5 - i * 0.95, '#c45a3a', { k: 0.9 })
  b.cyl(0, 5.7, -2.3, 1.2, 1.3, 1.3, wall, { n: 12, g: [0.8, 1.05] }); b.cyl(0, 6.95, -2.3, 1.42, 1.42, 0.14, trim, { n: 24 })
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + Math.PI / 12; b.at(Math.sin(a) * 1.2, 5.85, -2.3 + Math.cos(a) * 1.2, a, () => b.shape(archShape(0.42, 0.95), 0.05, trim)); glass.at(Math.sin(a) * 1.26, 5.9, -2.3 + Math.cos(a) * 1.26, a, () => glass.flat(archShape(0.3, 0.8), '#ffffff')) }
  b.add(new THREE.SphereGeometry(1.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), blue, { y: 7.08, z: -2.3, g: [0.75, 1.3] })
  for (let i = 0; i < 12; i++) b.add(new THREE.TorusGeometry(1.31, 0.03, 5, 16, Math.PI / 2), '#e6c679', { y: 7.08, z: -2.3, ry: (i / 12) * Math.PI * 2 })
  b.cyl(0, 8.3, -2.3, 0.05, 0.12, 0.5, '#e6c679', { n: 10 })
})
