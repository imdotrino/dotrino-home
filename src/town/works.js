/* Obras: lo que se le pone a un local cuando su app está en desarrollo (`wip` en el catálogo) o en
   revisión (`outdated`). Madera, amarillo de grúa y lona naranja: tres colores que ningún barrio
   usa, para que se reconozca también con todo el pueblo a la vista. */
import * as THREE from 'three'
import { Batch, matte, glow, canvasTex, tileRoof } from './kit.js'

const WOOD = '#c08a52', PLANK = '#e0b06e', CRANE = '#ffc02e', TARP = '#ff8a3c', BLUE = '#3f9be8', BLACK = '#1c2033', PLASTER = '#b9b3a8', BRICK = '#b8623f'

/** Una viga entre dos puntos. */
function beam (b, p, q, t, color, o = {}) {
  const a = new THREE.Vector3(...p), v = new THREE.Vector3(...q).sub(a), len = v.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()))
  a.addScaledVector(v, len / 2)
  return b.add(o.round ? new THREE.CylinderGeometry(t / 2, t / 2, len, 6) : new THREE.BoxGeometry(t, len, t), color, { x: a.x, y: a.y, z: a.z, rx: e.x, ry: e.y, rz: e.z, ...o })
}

/** Tela con pliegues, sobre la forma que dé `at(u, v)`: [x, y, z]. */
function cloth (b, color, at, nu = 14, nv = 8) {
  const geo = new THREE.PlaneGeometry(1, 1, nu, nv), p = geo.attributes.position
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...at(p.getX(i) + 0.5, 0.5 - p.getY(i)))
  geo.computeVertexNormals()
  b.add(geo, color, { g: [0.78, 1.08] })
}

export function cone (b, x, z, s = 1, y = 0) {
  b.box(x, y, z, 0.42 * s, 0.06, 0.42 * s, '#e0622a', { r: 0.02 })
  b.cone(x, y + 0.05, z, 0.17 * s, 0.6 * s, '#ff7a33', { n: 14 })
  b.cyl(x, y + 0.23 * s, z, 0.085 * s, 0.118 * s, 0.13 * s, '#ffffff', { n: 14 })
}

/** Andamio: postes, tablas en cada piso y riostras cruzadas. Va de (x0,z0) a (x1,z1). */
function scaffold (b, x0, x1, z0, z1, floors, top) {
  const nz = Math.max(1, Math.round((z1 - z0) / 1.5)), nx = Math.max(1, Math.round((x1 - x0) / 1.6))
  const xs = Array.from({ length: nx + 1 }, (_, i) => x0 + (x1 - x0) * i / nx), zs = Array.from({ length: nz + 1 }, (_, i) => z0 + (z1 - z0) * i / nz)
  for (const x of xs) for (const z of zs) if (x === x0 || x === x1 || z === z0 || z === z1) b.box(x, 0, z, 0.09, top, 0.09, WOOD, { vary: 0.08 })
  for (const y of floors) {
    for (const z of [z0, z1]) b.box((x0 + x1) / 2, y - 0.1, z, x1 - x0 + 0.24, 0.09, 0.07, WOOD)
    for (const x of [x0, x1]) b.box(x, y - 0.1, (z0 + z1) / 2, 0.07, 0.09, z1 - z0 + 0.24, WOOD)
    const wide = x1 - x0 > z1 - z0, n = Math.max(2, Math.round((wide ? z1 - z0 : x1 - x0) / 0.25)), step = (wide ? z1 - z0 : x1 - x0) / n
    for (let i = 0; i < n; i++) wide ? b.box((x0 + x1) / 2, y, z0 + step * (i + 0.5), x1 - x0 + 0.3, 0.06, step * 0.86, PLANK, { vary: 0.1 }) : b.box(x0 + step * (i + 0.5), y, (z0 + z1) / 2, step * 0.86, 0.06, z1 - z0 + 0.3, PLANK, { vary: 0.1 })
  }
  let low = 0.1
  for (const y of floors) { for (let i = 0; i < nz; i++) for (const x of nx > 1 ? [] : [x0, x1]) beam(b, [x, low, zs[i]], [x, y - 0.1, zs[i + 1]], 0.05, WOOD); for (let i = 0; i < nx && nx > 1; i++) beam(b, [xs[i], low, z1], [xs[i + 1], y - 0.1, z1], 0.05, WOOD); low = y }
}

function ladder (b, x, z0, z1, h, color = PLANK) {
  for (const s of [-1, 1]) beam(b, [x + s * 0.2, 0, z0], [x + s * 0.2, h, z1], 0.07, color)
  const n = Math.round(h / 0.32); for (let i = 1; i < n; i++) b.box(x, h * i / n, z0 + (z1 - z0) * i / n, 0.4, 0.05, 0.05, color)
}

/** Cinta de peligro con su comba, entre dos postes. */
function tape (b, x0, x1, z, y = 0.74) {
  const n = 14
  for (const x of [x0, x1]) { b.cyl(x, 0, z, 0.035, 0.035, y + 0.12, '#e8ecf6', { n: 8 }); b.cyl(x, 0, z, 0.16, 0.2, 0.07, BLACK, { n: 12 }) }
  const at = (i) => { const u = i / n; return [x0 + (x1 - x0) * u, y - 0.16 * 4 * u * (1 - u)] }
  for (let i = 0; i < n; i++) { const [ax, ay] = at(i), [bx, by] = at(i + 1); b.add(new THREE.BoxGeometry(Math.hypot(bx - ax, by - ay) + 0.01, 0.13, 0.025), i % 2 ? BLACK : '#ffd21f', { x: (ax + bx) / 2, y: (ay + by) / 2, z, rz: Math.atan2(by - ay, bx - ax) }) }
}

/* El letrero amarillo de toda la vida, sin palabras: se entiende en cualquier idioma. */
const PICTO = {
  wip (g) { // alguien con una pala junto a un montón de arena
    g.beginPath(); g.arc(112, 72, 15, 0, 7); g.fill()
    g.lineWidth = 19; g.beginPath(); g.moveTo(107, 98); g.lineTo(93, 137); g.stroke()
    g.lineWidth = 12; g.beginPath(); g.moveTo(93, 137); g.lineTo(108, 158); g.lineTo(104, 186); g.moveTo(93, 137); g.lineTo(76, 160); g.lineTo(64, 184); g.stroke()
    g.lineWidth = 10; g.beginPath(); g.moveTo(110, 100); g.lineTo(128, 126); g.lineTo(146, 126); g.stroke()
    g.lineWidth = 7; g.beginPath(); g.moveTo(112, 104); g.lineTo(162, 154); g.stroke()
    g.beginPath(); g.moveTo(136, 187); g.quadraticCurveTo(168, 130, 200, 187); g.fill()
  },
  outdated (g) { // una llave de tuercas
    g.save(); g.translate(128, 128); g.rotate(Math.PI / 4)
    g.lineWidth = 24; g.beginPath(); g.moveTo(0, -34); g.lineTo(0, 50); g.stroke()
    g.beginPath(); g.arc(0, -46, 31, 0, 7); g.fill(); g.beginPath(); g.arc(0, 54, 19, 0, 7); g.fill()
    g.fillStyle = '#ffc21f'; g.fillRect(-12, -82, 24, 38); g.beginPath(); g.arc(0, 54, 8, 0, 7); g.fill(); g.restore()
  },
}
const signs = {}
function workSign (kind) {
  signs[kind] ||= new THREE.MeshBasicMaterial({
    transparent: true, color: new THREE.Color(1.15, 1.15, 1.15),
    map: canvasTex(256, 256, (g) => {
      const diamond = (r, c) => { g.save(); g.translate(128, 128); g.rotate(Math.PI / 4); g.fillStyle = c; g.beginPath(); g.roundRect(-r, -r, r * 2, r * 2, 16); g.fill(); g.restore() }
      diamond(89, '#14182b'); diamond(83, '#ffc21f'); diamond(76, '#14182b'); diamond(70, '#ffc21f')
      g.fillStyle = g.strokeStyle = '#14182b'; g.lineCap = g.lineJoin = 'round'; PICTO[kind](g)
    }),
  })
  return new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), signs[kind])
}

/** Lo que va en la vereda, igual para cualquier local: letrero, conos y cinta, sin tapar la puerta. */
function frontage (b, group, kind, side, w) {
  const edge = w / 2, x = side * (edge - 0.35)
  b.cyl(x, 0, 1.12, 0.05, 0.05, 1.5, '#5c6580', { n: 8 }); const s = workSign(kind); s.position.set(x, 1.72, 1.22); s.rotation.x = -0.5; group.add(s)
  if (kind === 'wip') { tape(b, Math.min(side * 0.1, x), Math.max(side * 0.1, x), 1.34); cone(b, side * -0.02, 1.62, 1.1); cone(b, -side * (edge - 0.1), 1.2, 1.1) } else { cone(b, side * 0.35, 1.25, 1.1); b.box(side * 1.05, 0, 1.2, 0.56, 0.28, 0.3, '#d23f3a', { r: 0.04 }); b.box(side * 1.05, 0.34, 1.2, 0.3, 0.05, 0.06, BLACK) }
}

/** La grúa: mástil y brazo de celosía, contrapeso y luz de aviso. Devuelve de dónde cuelga el cable. */
function crane (b, g, x, z, y0, y1, dir, reach) {
  const w = 0.17, n = Math.round((y1 - y0) / 0.46), h = (y1 - y0) / n
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(x + sx * w, y0, z + sz * w, 0.075, y1 - y0, 0.075, CRANE)
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const f = i % 2 ? 1 : -1; beam(b, [x - f * w, y0 + i * h, z + s * w], [x + f * w, y0 + (i + 1) * h, z + s * w], 0.05, CRANE); beam(b, [x + s * w, y0 + i * h, z - f * w], [x + s * w, y0 + (i + 1) * h, z + f * w], 0.05, CRANE) }
  b.box(x, y0, z, 0.72, 0.12, 0.72, '#7c8598')
  const far = x + dir * reach, back = x - dir * 0.95, mid = (far + back) / 2, len = Math.abs(far - back)
  for (const s of [-1, 1]) b.box(mid, y1, z + s * w, len, 0.075, 0.075, CRANE)
  b.box(mid, y1 + 0.32, z, len * 0.94, 0.075, 0.075, CRANE)
  const m = Math.round(len / 0.42); for (let i = 0; i < m; i++) for (const s of [-1, 1]) { const a = back + (far - back) * i / m, q = back + (far - back) * (i + 1) / m; beam(b, [a, y1 + (i % 2 ? 0.34 : 0.04), z + (i % 2 ? 0 : s * w)], [q, y1 + (i % 2 ? 0.04 : 0.34), z + (i % 2 ? s * w : 0)], 0.045, CRANE) }
  b.box(back, y1 - 0.36, z, 0.5, 0.5, 0.52, '#7c8598', { r: 0.04 }); b.box(x + dir * 0.02, y1 - 0.56, z + 0.36, 0.42, 0.5, 0.36, '#ffffff', { r: 0.05 }); g.box(x + dir * 0.02, y1 - 0.4, z + 0.55, 0.3, 0.22, 0.01, '#7fdcff', { k: 0.9 })
  g.ball(x, y1 + 0.5, z, 0.11, '#ff5d3d', { k: 2.1, n: 10, m: 8 })
}

/** Cuerpo de atrás a medio techar: tejas en una mitad, vigas a la vista en la otra, y una lona. */
export function openRoof (b, { y, w, d, z, color, wall, side }) {
  const h = 0.72, over = 0.24, half = w * 0.46
  tileRoof(b, { x: -side * (w - half) / 2, y, z, w: half, d, h, over: 0.2, color, wall })
  const x0 = side > 0 ? -w / 2 + half + 0.2 : -w / 2 - over, x1 = side > 0 ? w / 2 + over : w / 2 - half - 0.2, run = d / 2 + over
  b.box((x0 + x1) / 2, y - 0.02, z, x1 - x0 - 0.3, 0.05, d - 0.24, '#2b2338')
  for (let i = 0; i < 6; i++) { const x = x0 + 0.1 + (x1 - x0 - 0.2) * i / 5; for (const s of [-1, 1]) beam(b, [x, y - 0.06, z + s * run], [x, y + h + 0.04, z], 0.12, PLANK, { vary: 0.08 }) }
  for (const s of [-1, 1]) for (const k of [0.12, 0.52]) b.box((x0 + x1) / 2, y - 0.02 + (h + 0.02) * k, z + s * run * (1 - k), x1 - x0 + 0.1, 0.07, 0.1, WOOD)
  b.box((x0 + x1) / 2, y + h - 0.02, z, x1 - x0 + 0.2, 0.15, 0.13, WOOD)
  // La lona cuelga por delante, sobre las vigas del borde
  const cx = side * (w / 2 - 0.62)
  cloth(b, TARP, (u, v) => { const q = v * 1.7, down = Math.max(0, q - 1), up = Math.min(1, q); return [cx + (u - 0.5) * (1.45 + v * 0.12), y + (h + 0.13) * (1 - up) - down * 1.02 + 0.09 + Math.sin(u * 19 + v * 3) * 0.035, z + run * up + 0.03 + Math.sin(u * 15) * 0.05 * (0.3 + v)] }, 18, 10)
}

/** Pared a medio pintar: revoque a la vista y, donde falta, ladrillo. */
export function rawWall (b, { x0, x1, y, h, z, side }) {
  const n = 5, w = (x1 - x0) / n
  // El borde de la pintura baja en escalones, como lo deja un rodillo
  for (let i = 0; i < n; i++) { const k = side > 0 ? i : n - 1 - i, top = h * [0.42, 0.7, 0.88, 1, 1][k]; b.box(x0 + w * (i + 0.5), y, z, w + 0.005, top, 0.03, PLASTER, { vary: 0.03 }) }
  const cx = side > 0 ? x1 - 0.68 : x0 + 0.68
  for (let r = 0; r < Math.floor((h - 0.15) / 0.17); r++) { const len = [3, 4, 4, 3, 4, 3, 2, 3, 2, 3, 2][r % 11]; for (let i = 0; i < len; i++) { const x = cx + side * ((len / 2 - i - 0.5) * -0.3 + (4 - len) * 0.15 + (r % 2 ? 0.05 : -0.05)); if (x > x0 + 0.13 && x < x1 - 0.13) b.box(x, y + 0.06 + r * 0.17, z + 0.02, 0.27, 0.14, 0.03, BRICK, { vary: 0.14 }) } }
}

/** La obra de una casa común. Devuelve dónde y cómo cuelga el objeto de la terraza. */
export function houseWorks (b, g, group, { w, side, backH }) {
  const s0 = side * (w / 2 + 0.12), s1 = side * (w / 2 + 0.66), top = backH + 1.35
  scaffold(b, Math.min(s0, s1), Math.max(s0, s1), -3.5, -0.2, [2.3, backH + 0.2], top)
  const f0 = side * 0.18, f1 = side * (w / 2 + 0.05); scaffold(b, Math.min(f0, f1), Math.max(f0, f1), 0.42, 0.92, [1.72], 1.84)
  crane(b, g, -side * 1.9, -1.4, 2.46, 6.1, side, 2.75)
  // Material en la terraza: tablas, ladrillos y un balde
  for (let i = 0; i < 4; i++) b.box(side * 1.55, 2.47 + i * 0.075, -0.4, 1.15, 0.06, 0.24, PLANK, { vary: 0.12, ry: i * 0.05 })
  for (let i = 0; i < 9; i++) b.box(-side * 1.9 + (i % 3) * 0.23 * side, 2.47 + Math.floor(i / 3) * 0.13, -0.3, 0.21, 0.12, 0.3, BRICK, { vary: 0.12 })
  b.cyl(side * 0.75, 1.78, 0.68, 0.13, 0.1, 0.24, '#e8ecf6', { n: 12 }); b.cyl(side * 0.75, 2.0, 0.68, 0.11, 0.11, 0.03, BLUE, { n: 12 })
  frontage(b, group, 'wip', side, w)
  return { y: 3.14, tilt: side * 0.13, turn: side * 0.22, hang (pb) { let hi = 0; for (const q of pb.parts) { q.computeBoundingBox(); hi = Math.max(hi, q.boundingBox.max.y) } const at = 3.14 + hi * 1.42; for (const s of [-1, 1]) for (const f of [-1, 1]) beam(b, [s * 0.5, at - 0.28, -0.92 + f * 0.16], [0, at + 0.3, -1.4 + 0.42], 0.035, BLACK); b.box(0, at + 0.26, -0.98, 0.2, 0.2, 0.12, '#ff5d3d', { r: 0.04 }); beam(b, [0, at + 0.4, -0.98], [0, 6.12, -1.24], 0.045, BLACK) } }
}

/** En reparación: la casa entera, con una lona sobre el techo, una escalera y herramientas. */
export function houseRepair (b, group, { w, side, backH }) {
  const cx = side * (w / 2 - 1.15), run = 1.75 / 2 + 0.24
  cloth(b, BLUE, (u, v) => { const k = Math.abs(v * 2 - 1); return [cx + (u - 0.5) * 1.7, backH + 0.72 * (1 - k * 0.85) + 0.26 + Math.sin(u * 17) * 0.03, -2.75 + (v * 2 - 1) * run * 0.9] }, 16, 10)
  for (const [i, k] of [[-0.6, 0.5], [0.6, 0.5], [-0.6, -0.5], [0.6, -0.5]]) b.box(cx + i, backH + 0.72 * 0.58 + 0.3, -2.75 + k * run * 0.9, 0.3, 0.1, 0.15, BRICK)
  ladder(b, side * 1.9, 1.05, 0.16, 3.1)
  b.cyl(side * 0.7, 0.1, 0.62, 0.14, 0.11, 0.26, '#e8ecf6', { n: 12 }); b.cyl(side * 0.7, 0.34, 0.62, 0.12, 0.12, 0.03, TARP, { n: 12 })
  frontage(b, group, 'outdated', side, w)
}

/** La misma señal para un edificio hecho a mano: va alrededor, sin tocarlo. */
export function aroundWorks (group, kind, size) {
  const b = new Batch(), g = new Batch(), w = 5.2 / size
  b.at(0, 0, 0, 0, () => {
    if (kind === 'wip') {
      scaffold(b, w / 2 - 0.35, w / 2 + 0.2, -3.4, 0.3, [2.2, 4.1], 5.2); crane(b, g, -w / 2 + 0.3, -3.1, 0, 6.6, 1, 2.6)
      beam(b, [-w / 2 + 2.3, 6.6, -3.1], [-w / 2 + 2.3, 5.75, -3.1], 0.045, BLACK); b.box(-w / 2 + 2.3, 5.1, -3.1, 0.8, 0.62, 0.7, PLANK, { ry: 0.3 })
      cloth(b, TARP, (u, v) => [w / 2 - 0.42 + Math.sin(u * 14) * 0.05, 4.1 - v * 1.7, -3.2 + u * 2.4 + Math.sin(v * 5) * 0.05])
    } else ladder(b, w / 2 - 0.55, 1.0, 0.1, 3.4)
    frontage(b, group, kind, 1, w)
  }, 1)
  group.add(b.mesh(matte, { cast: true, receive: true })); if (g.parts.length) group.add(g.mesh(glow))
}
