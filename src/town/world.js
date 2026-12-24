/* El lugar: calles, plaza, fuente, faroles, parque, cancha, el cerro con sus casas y la noche. */
import * as THREE from 'three'
import { Batch, matte, glow, rnd, pick, canvasTex, pen, pool, radialTex, archShape } from './kit.js'
import { BOUNDS, PLAZA, COL, ROW, colX, rowZ, slots, roadNames, blockRect, blockDisc } from './places.js'

export const FOUNTAIN = { x: PLAZA.x, z: PLAZA.z, r: 2.55 }
export const PARK = { x: colX(-2), z0: rowZ(2) - 3.6, z1: rowZ(3) + 0.7 }
export const COURT = { x: colX(2), z: rowZ(3) - 1.5 }

function cobbles (rx, rz) {
  const S = 1024, H = document.createElement('canvas'); H.width = H.height = S
  const h = pen(H)
  h.fillStyle = '#000'; h.fillRect(0, 0, S, S)
  const color = document.createElement('canvas'); color.width = color.height = S
  const g = pen(color)
  g.fillStyle = '#1d2433'; g.fillRect(0, 0, S, S)
  const rows = 16, ch = S / rows
  for (let r = 0; r < rows; r++) {
    const cols = 12, cw = S / cols, off = r % 2 ? cw / 2 : 0
    for (let c = 0; c < cols; c++) {
      const jx = rnd(-4, 4), jy = rnd(-3, 3), w = cw - 9 + rnd(-6, 3), hh = ch - 8 + rnd(-5, 2), tone = rnd(0.82, 1.14), tint = rnd()
      const base = tint < 0.12 ? [138, 116, 108] : tint < 0.24 ? [92, 112, 132] : [110, 114, 126]
      for (const ox of [0, -S]) {
        const x = c * cw + off + jx + ox + 4, y = r * ch + jy + 4
        if (x > S || x + w < 0) continue
        g.fillStyle = `rgb(${base.map((v) => Math.round(v * tone)).join(',')})`
        g.beginPath(); g.roundRect(x, y, w, hh, 17); g.fill()
        const gr = h.createRadialGradient(x + w / 2, y + hh / 2, 2, x + w / 2, y + hh / 2, w * 0.62)
        const top = Math.round(190 * tone)
        gr.addColorStop(0, `rgb(${top},${top},${top})`); gr.addColorStop(0.7, `rgb(${top - 30},${top - 30},${top - 30})`); gr.addColorStop(1, 'rgb(60,60,60)')
        h.fillStyle = gr; h.beginPath(); h.roundRect(x, y, w, hh, 17); h.fill()
      }
    }
  }
  // De altura a normales: es lo que hace brillar cada piedra con la luz de los faroles.
  const src = h.getImageData(0, 0, S, S).data, out = g.createImageData(S, S), k = 2.4 / 255
  const at = (x, y) => src[(((y + S) % S) * S + ((x + S) % S)) * 4]
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const nx = (at(x - 1, y) - at(x + 1, y)) * k, ny = (at(x, y - 1) - at(x, y + 1)) * k * -1, l = Math.hypot(nx, ny, 1), i = (y * S + x) * 4
    out.data[i] = (nx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255
  }
  const nc = document.createElement('canvas'); nc.width = nc.height = S; pen(nc).putImageData(out, 0, 0)
  const wrap = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(rx, rz); return t }
  return { map: wrap(color, true), normalMap: wrap(nc, false) }
}

/** Muchos charcos de luz en una sola malla. `set(i, k)` cambia el brillo de uno. */
export class Pools {
  constructor () { this.list = [] }
  add (x, z, r, color, k = 0.3, sz = 1) { this.list.push({ x, z, r, sz, c: new THREE.Color(color), k }); return this.list.length - 1 }
  build (scene) {
    const p = [], uv = [], n = this.list.length
    for (const { x, z, r, sz } of this.list) for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, 1], [1, -1], [-1, -1]]) { p.push(x + a * r, 0.075, z + b * r * sz); uv.push((a + 1) / 2, (1 - b) / 2) }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    this.col = new THREE.BufferAttribute(new Float32Array(n * 18), 3); geo.setAttribute('color', this.col)
    this.list.forEach((q, i) => this.set(i, q.k))
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: radialTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
    m.renderOrder = 2; m.frustumCulled = false; scene.add(m)
  }
  set (i, k) { const { c } = this.list[i]; for (let j = 0; j < 6; j++) this.col.setXYZ(i * 6 + j, c.r * k, c.g * k, c.b * k); this.col.needsUpdate = true }
}

export function makeWorld (scene, { low, lang }) {
  const ticks = [], b = new Batch(), g = new Batch(), pools = new Pools()
  const { x0, x1, z0, z1 } = BOUNDS

  /* ── Cielo ── */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#061230') }, mid: { value: new THREE.Color('#164371') }, low: { value: new THREE.Color('#5f7fa6') }, rim: { value: new THREE.Color('#ffa266') } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 p; uniform vec3 top, mid, low, rim;
      void main(){ float h = p.y; vec3 c = mix(low, mid, smoothstep(.0,.2,h)); c = mix(c, top, smoothstep(.16,.6,h));
        c = mix(c, rim, (1.-smoothstep(-.02,.13,h))*.62*smoothstep(.35,-.5,p.z)); gl_FragColor = vec4(c,1.); }`,
  }))
  sky.renderOrder = -10; scene.add(sky)
  const far = new THREE.Group(); scene.add(far)
  const starGeo = new THREE.BufferGeometry(), sp = [], sc = []
  for (let i = 0; i < 620; i++) {
    const a = rnd(-1.9, 1.9), e = Math.pow(rnd(), 1.4) * 1.1 + 0.09
    sp.push(Math.sin(a) * Math.cos(e) * 240, Math.sin(e) * 240, -Math.cos(a) * Math.cos(e) * 240)
    const v = Math.pow(rnd(), 3) * 1.8 + 0.28, w = rnd(); sc.push(v * (0.8 + w * 0.25), v * 0.92, v * (1.15 - w * 0.3))
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); starGeo.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3))
  far.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false })))
  const moon = new THREE.Mesh(new THREE.CircleGeometry(5.4, 48), new THREE.MeshBasicMaterial({
    fog: false, color: new THREE.Color(1.02, 0.98, 0.86), map: canvasTex(256, 256, (c) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256)
      for (const [x, y, r] of [[80, 90, 34], [150, 70, 20], [130, 150, 44], [70, 170, 18], [190, 130, 24], [175, 190, 16]]) { c.fillStyle = 'rgba(150,155,185,.6)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
    }),
  }))
  moon.position.set(-58, 52, -190); far.add(moon)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex, color: new THREE.Color(0.3, 0.38, 0.5), fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  halo.scale.setScalar(46); halo.position.copy(moon.position).add(new THREE.Vector3(0, 0, -1)); far.add(halo)

  /* ── El volcán nevado y los cerros ── */
  const cone = new THREE.ConeGeometry(62, 42, 260, 70, true), cp = cone.attributes.position, cc = []
  const rock = new THREE.Color('#274468'), base = new THREE.Color('#4a6690'), snow = new THREE.Color('#c9d6ff'), t3 = new THREE.Color()
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), a = Math.atan2(z, x), t = (y + 21) / 42
    const ridge = Math.sin(a * 9) * 0.5 + Math.sin(a * 17 + 1.7) * 0.32 + Math.sin(a * 31 + t * 5) * 0.2 + Math.sin(a * 67 + t * 9) * 0.1
    const rad = 1 + ridge * 0.085 * (1.25 - t), flare = 1 + Math.pow(1 - t, 2) * 0.35
    cp.setXYZ(i, x * rad * flare, Math.min(y, 16.6 + ridge * 0.9), z * rad * flare)
    const line = 0.6 + ridge * 0.085
    t3.copy(base).lerp(rock, Math.min(1, t * 1.6)); if (t > line) t3.lerp(snow, Math.min(1, (t - line) * 30) * (0.72 + Math.max(0, -Math.cos(a - 0.7)) * 0.28)); t3.multiplyScalar(0.72 + 0.42 * Math.max(0, Math.sin(a * 9 + 0.9) * 0.4 + 0.5) - (x > 0 ? 0.12 : 0))
    cc.push(t3.r, t3.g, t3.b)
  }
  cone.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3))
  const volcano = new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }))
  volcano.position.set(44, 24, -170); volcano.scale.setScalar(1.25); far.add(volcano)
  const ridgeLine = (z, y0, amp, color, s) => {
    const sh = new THREE.Shape(); sh.moveTo(-240, -30)
    for (let x = -240; x <= 240; x += 4) sh.lineTo(x, y0 + Math.sin(x * 0.045 + s) * amp + Math.sin(x * 0.11 + s * 2) * amp * 0.4 + Math.sin(x * 0.31 + s) * amp * 0.1)
    sh.lineTo(240, -30)
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color, fog: false })); m.position.z = z; far.add(m)
  }
  ridgeLine(-140, 12, 4.6, '#2c4c72', 1.2); ridgeLine(-108, 9, 3.4, '#1f3a5c', 4.1)

  /* ── El campo alrededor: sube al norte, y a los lados se vuelve cerro ── */
  const out = (x, z) => Math.max(x0 - x, x - x1, z0 - z, 0), outS = (z) => Math.max(0, z - z1)
  const hillY = (x, z) => { const d = Math.max(0, out(x, z) - 1.2); return Math.min(11, d * 0.27) + Math.sin(x * 0.21 + z * 0.13) * Math.min(1, d * 0.1) * 0.8 - Math.max(0, outS(z) - 1) * 0.2 }
  const hill = new THREE.PlaneGeometry(260, 190, 104, 76); hill.rotateX(-Math.PI / 2); hill.translate(0, 0, -5)
  const hp = hill.attributes.position, hc = [], gA = new THREE.Color('#2f6656'), gB = new THREE.Color('#1f4a50')
  for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), z = hp.getZ(i); hp.setY(i, hillY(x, z) - 0.1); t3.copy(gA).lerp(gB, Math.min(1, (out(x, z) + outS(z)) / 26)).multiplyScalar(0.92 + Math.sin(x * 0.7) * Math.sin(z * 0.9) * 0.08); hc.push(t3.r, t3.g, t3.b) }
  hill.setAttribute('color', new THREE.Float32BufferAttribute(hc, 3)); hill.computeVertexNormals()
  const hillMesh = new THREE.Mesh(hill, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); hillMesh.receiveShadow = true; scene.add(hillMesh)
  const walls = ['#d9a06a', '#c97a6a', '#8fa3c9', '#e0cfa8', '#7fa7a0', '#b98ab0', '#d9b45f']
  const cottage = (x, z, dim, turn) => {
    const y = hillY(x, z) - 0.3, w = rnd(2.3, 3.6), h = rnd(2, 3.4), dd = rnd(2.2, 3), wall = pick(walls)
    b.at(x, y, z, turn, () => {
      b.box(0, 0, 0, w, h, dd, wall, { k: dim, g: [0.6, 1.1] })
      const run = dd / 2 + 0.25, rh = rnd(0.7, 1.1), len = Math.hypot(run, rh), an = Math.atan2(rh, run)
      for (const s of [1, -1]) b.box(0, h + rh / 2 - 0.05, s * run / 2, w + 0.4, 0.1, len, '#a04a34', { rx: s * an, k: dim * 1.25, vary: 0.15 })
    })
    for (let i = 0; i < 2 + (h > 2.8 ? 2 : 0); i++) { const lit = rnd() < 0.62, q = lit ? g : b; q.at(x, y, z, turn, () => q.box((i % 2 ? 1 : -1) * w * 0.24, 0.8 + Math.floor(i / 2) * 1.25, dd / 2 + 0.01, 0.44, 0.6, 0.02, lit ? pick(['#ffc26b', '#ffae4d', '#ffdca0', '#ffd08a']) : '#152238', { k: lit ? rnd(0.75, 1.5) : 1 })) }
  }
  for (let row = 0; row < 5; row++) for (let x = -58 + rnd(4); x < 58; x += rnd(3.6, 6)) cottage(x, z0 - 4.6 - row * 4.6 + rnd(-1, 1), 0.66 - row * 0.05, rnd(-0.3, 0.3))
  for (const s of [-1, 1]) for (let c = 0; c < 3; c++) for (let z = -14 + rnd(4); z < 30; z += rnd(5, 9)) cottage(s * (x1 + 6 + c * 6.5 + rnd(-1, 1)), z, 0.62 - c * 0.05, rnd(-0.4, 0.4) - s * 0.25)

  // Al sur, el barrio de abajo: es lo que se ve bajo el mirador con el pueblo entero en vertical.
  for (let row = 0; row < 7; row++) for (let x = -52 + rnd(4); x < 52; x += rnd(4.2, 7.5)) cottage(x, z1 + 5.5 + row * 5.2 + rnd(-1.2, 1.2), 0.6 - row * 0.035, Math.PI + rnd(-0.3, 0.3))

  /* ── El piso ── */
  const FW = x1 - x0, FD = z1 - z0, cob = cobbles(FW / 6, FD / 6)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(FW, FD), new THREE.MeshStandardMaterial({ ...cob, color: '#dbe2f0', roughness: 0.46, metalness: 0.06, normalScale: new THREE.Vector2(1, 1) }))
  floor.rotation.x = -Math.PI / 2; floor.position.z = (z0 + z1) / 2; floor.receiveShadow = true; scene.add(floor)

  /* ── Manzanas: vereda, jardín entre casas y faroles en cada hueco ── */
  const lampSpots = []
  const lamp = (x, z, two = true) => {
    lampSpots.push([x, z]); blockDisc(x, z, 0.16, 0.2)
    b.cyl(x, 0, z, 0.17, 0.24, 0.3, '#1c2740', { n: 10 }); b.cyl(x, 0.3, z, 0.05, 0.08, 2.6, '#26324f', { n: 8 })
    if (two) b.box(x, 2.8, z, 0.9, 0.05, 0.05, '#26324f')
    for (const s of two ? [-1, 1] : [0]) { const y = two ? 2.22 : 2.86; g.cyl(x + s * 0.42, y, z, 0.17, 0.11, 0.34, '#ffcf80', { n: 6, k: 2.2 }); b.cone(x + s * 0.42, y + 0.34, z, 0.24, 0.18, '#1c2740', { n: 6 }) }
    pools.add(x, z + 0.2, 4.4, '#ff9d45', 0.34, 0.85)
  }
  const blocks = []
  for (const s of Object.values(slots)) if (s !== slots.library) { const q = blocks.find((k) => k.z === s.z && Math.sign(Math.round(k.x1 / 14)) === Math.sign(Math.round(s.x / 14)) && Math.abs(s.x - k.x1) < COL + 0.1); if (q) q.x1 = s.x; else blocks.push({ z: s.z, x0: s.x, x1: s.x }) }
  const shrub = (x, z, r, c = '#3a7a56') => { b.add(new THREE.IcosahedronGeometry(r, 1), c, { x, y: r * 0.72, z, vary: 0.16, g: [0.55, 1.3] }) }
  for (const k of blocks) {
    const a = k.x0 - 2.35, c = k.x1 + 2.35, w = c - a + 0.7, m = (a + c) / 2
    b.box(m, 0, k.z - 1.55, w, 0.07, 5.3, '#a7abb8', { r: 0.03, seg: 1 }); b.box(m, 0.02, k.z - 1.55, w - 0.3, 0.07, 5.0, '#7f8595', { r: 0.03, seg: 1 })
    for (let i = 0; i < Math.round(w); i++) b.box(a - 0.2 + i * (w - 0.3) / Math.round(w) + 0.35, 0.075, k.z + 0.62, (w - 0.3) / Math.round(w) - 0.06, 0.025, 0.86, '#9097a7', { vary: 0.1 })
    blockRect(a, c, k.z - 3.65 - 1.1, k.z + 0.35)
    for (let x = k.x0; x < k.x1 - 1; x += COL) {
      const gx = x + COL / 2
      b.box(gx, 0.08, k.z - 1.7, 1.36, 0.06, 3.7, '#3b7458', { vary: 0.1 })
      for (let i = 0; i < 4; i++) shrub(gx + rnd(-0.35, 0.35), k.z - 0.4 - i * 0.85, rnd(0.34, 0.52), pick(['#3a7a56', '#4b8a58', '#2f6a5a']))
      for (let i = 0; i < 5; i++) b.ball(gx + rnd(-0.5, 0.5), rnd(0.5, 0.75), k.z - 0.1 - rnd(1.4), 0.08, pick(['#ff7d8a', '#ffcf5c', '#fff', '#ff9ad5']), { n: 6, m: 5, k: 1.2 })
      lamp(gx, k.z + 1.0)
    }
  }
  blockRect(-4.9, 4.9, slots.library.z - 6, slots.library.z + 1.35)

  /* ── La plaza ── */
  const F = FOUNTAIN
  const ringAt = (r, w, color, n) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; b.box(F.x + Math.sin(a) * r, 0.01, F.z + Math.cos(a) * r, (Math.PI * 2 * r) / n - 0.05, 0.03, w, color, { ry: a, vary: 0.12 }) } }
  ringAt(3.1, 0.62, '#c3c3cb', 26); ringAt(5.6, 0.34, '#a3a8b8', 48); ringAt(5.98, 0.3, '#5f8fb0', 52)
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + Math.PI / 12; for (let k = 0; k < 4; k++) b.box(F.x + Math.sin(a) * (3.62 + k * 0.48), 0.01, F.z + Math.cos(a) * (3.62 + k * 0.48), 0.2, 0.028, 0.42, '#a3a8b8', { ry: a, vary: 0.14 }) }
  b.at(F.x, 0, F.z, 0, () => {
    b.cyl(0, 0, 0, 2.05, 2.15, 0.16, '#84899a', { n: 40 })
    b.add(new THREE.LatheGeometry([[1.72, 0.1], [1.72, 0.56], [1.66, 0.66], [2.0, 0.66], [2.0, 0.54], [1.9, 0.5], [1.92, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 44), '#bdbfca')
    b.cyl(0, 0.1, 0, 0.24, 0.42, 1.25, '#b0b3c0', { n: 18, g: [0.8, 1.1] })
    b.add(new THREE.LatheGeometry([[0.1, 1.3], [0.55, 1.36], [0.92, 1.56], [0.98, 1.56], [0.62, 1.24], [0.2, 1.12]].map(([x, y]) => new THREE.Vector2(x, y)), 34), '#c8cad4')
    b.cyl(0, 1.3, 0, 0.13, 0.2, 0.5, '#b0b3c0', { n: 14 })
  })
  blockDisc(F.x, F.z, 2.2)
  const water = new THREE.MeshStandardMaterial({ color: '#2f8fc4', emissive: '#0f5f93', emissiveIntensity: 1.1, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.94 })
  for (const [r, y] of [[1.72, 0.52], [0.86, 1.52]]) { const w = new THREE.Mesh(new THREE.CircleGeometry(r, 40), water); w.rotation.x = -Math.PI / 2; w.position.set(F.x, y, F.z); scene.add(w) }
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 6, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 1.25, 1.6) }), 150)
  const dm = new THREE.Object3D(); drops.frustumCulled = false; scene.add(drops)
  ticks.push((t) => {
    for (let i = 0; i < 150; i++) {
      const p = (t * 0.85 + i * 0.618) % 1, a = (i % 10) / 10 * Math.PI * 2 + 0.2
      dm.position.set(F.x + Math.sin(a) * (0.93 + p * 0.55), 1.54 + p * 0.34 - p * p * 1.36, F.z + Math.cos(a) * (0.93 + p * 0.55)); dm.scale.set(1, 1.5 + p * 1.5, 1); dm.updateMatrix(); drops.setMatrixAt(i, dm.matrix)
    }
    drops.instanceMatrix.needsUpdate = true
  })
  const bird = bigBird(); bird.position.set(F.x, 1.78, F.z); bird.scale.setScalar(1.15); scene.add(bird)
  pools.add(F.x, F.z, 5.6, '#4aa8ff', 0.3)

  /* ── Árboles, bancas y macetas ── */
  const tree = (x, z, s = 1, c = pick(['#3b8060', '#2f6a54', '#4a8a58']), y = 0) => b.at(x, y, z, rnd(6), () => {
    b.cyl(0, 0, 0, 0.12, 0.2, 1.5, '#5c4136', { n: 7 })
    for (const [px, py, pz, r] of [[0, 2.3, 0, 0.95], [0.6, 2.0, 0.2, 0.62], [-0.55, 2.05, 0.25, 0.66], [0.1, 2.0, -0.6, 0.66], [0.1, 2.95, 0.05, 0.62]]) b.add(new THREE.IcosahedronGeometry(r, 1), c, { x: px, y: py, z: pz, vary: 0.13, g: [0.55, 1.35] })
  }, s)
  const bench = (x, z, ry) => { blockDisc(x, z, 0.55, 0.2); b.at(x, 0, z, ry, () => {
    for (let i = 0; i < 3; i++) { b.box(0, 0.42, -0.14 + i * 0.16, 1.5, 0.05, 0.13, '#b87843'); b.box(0, 0.6 + i * 0.15, -0.26, 1.5, 0.11, 0.04, '#b87843') }
    for (const s of [-1, 1]) { b.box(s * 0.64, 0, 0, 0.07, 0.42, 0.42, '#26324f'); b.box(s * 0.64, 0.4, -0.27, 0.06, 0.6, 0.05, '#26324f') }
  }) }
  const planter = (x, z, colors) => { blockDisc(x, z, 0.5, 0.25); b.at(x, 0, z, 0, () => {
    b.cyl(0, 0, 0, 0.5, 0.38, 0.46, '#b5654a', { n: 16, g: [0.8, 1.1] }); b.cyl(0, 0.42, 0, 0.55, 0.55, 0.08, '#c9785a', { n: 16 })
    for (let i = 0; i < 16; i++) { const a = rnd(6.28), r = rnd(0.42); b.ball(Math.sin(a) * r, 0.55 + rnd(0.18), Math.cos(a) * r, 0.14, '#3a7350', { n: 7, m: 5, vary: 0.2 }); b.ball(Math.sin(a) * r, 0.68 + rnd(0.18), Math.cos(a) * r, 0.075, pick(colors), { n: 7, m: 5, k: 1.15 }) }
  }) }
  for (const [x, z, c] of [[-3.4, -9.3, ['#ff7d8a', '#ffd0d6']], [3.4, -9.3, ['#ffcf5c', '#fff']], [-7.6, 0.6, ['#ff9ad5', '#fff']], [7.6, 0.6, ['#8fb8ff', '#fff']]]) planter(x, z, c)
  for (const [x, z] of [[-7.6, -9.4], [7.6, -9.4]]) { b.ring(x, 0.05, z, 0.8, 0.1, '#a3a8b8', { rx: Math.PI / 2, m: 22 }); b.cyl(x, 0, z, 0.76, 0.76, 0.06, '#3b7458', { n: 20 }); tree(x, z, 1.05); blockDisc(x, z, 0.75) }
  bench(-6.6, -3.4, 1.35); bench(-3.6, 2.6, 3.0)
  for (const [x, z] of [[-4.9, -8.4], [4.9, -8.4], [-7.7, -5.8], [7.7, -5.8], [-6.4, 2.6], [6.4, 2.6]]) lamp(x, z)

  /* ── Parque con laguna, en los dos lotes libres del oeste ── */
  const P = PARK, pm = (P.z0 + P.z1) / 2, pd = P.z1 - P.z0
  b.box(P.x, 0, pm, 5.5, 0.1, pd, '#a7abb8', { r: 0.04, seg: 1 }); b.box(P.x, 0.03, pm, 5.1, 0.1, pd - 0.4, '#478a5e', { r: 0.04, seg: 1 })
  const lake = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 1 + Math.sin(a * 3) * 0.09 + Math.sin(a * 2 + 1) * 0.1; lake[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 1.75 * r, Math.sin(a) * 3.3 * r) }
  b.flat(lake, '#c9b98e', { x: P.x, y: 0.145, z: pm + 1, rx: -Math.PI / 2, sx: 1.12, sy: 1.07 })
  const pond = new THREE.Mesh(new THREE.ShapeGeometry(lake, 20), water); pond.rotation.x = -Math.PI / 2; pond.position.set(P.x, 0.16, pm + 1); scene.add(pond)
  const duck = (x, z, ry) => b.at(x, 0.16, z, ry, () => { b.ball(0, 0.12, 0, 0.2, '#fff', { n: 10, m: 8, sz: 1.35, sy: 0.8 }); b.ball(0, 0.36, 0.2, 0.11, '#fff', { n: 10, m: 8 }); b.cone(0, 0.32, 0.33, 0.05, 0.12, '#ff9a3d', { rx: Math.PI / 2, n: 6 }) })
  duck(P.x - 0.4, pm + 0.2, 0.7); duck(P.x + 0.5, pm + 0.9, 0.2); duck(P.x + 0.2, pm + 2.6, -0.8)
  for (let i = 0; i < 5; i++) b.cyl(P.x + rnd(-1, 1), 0.165, pm + rnd(-1.4, 3.4), 0.22, 0.22, 0.015, '#3f9a5e', { n: 12 })
  // Puentecito
  for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12; b.box(P.x - 2.1 + t * 4.2, 0.2 + Math.sin(t * Math.PI) * 0.45, pm + 1.75, 0.33, 0.06, 0.9, '#b87843', { vary: 0.12 }) }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6; b.cyl(P.x - 2.1 + t * 4.2, 0.2 + Math.sin(t * Math.PI) * 0.45, pm + 1.75 + s * 0.45, 0.03, 0.03, 0.42, '#7a4b2b', { n: 5 }) }
  for (const [dx, z, s] of [[-1.6, P.z0 + 1, 0.95], [1.5, P.z0 + 1.5, 1.05], [-1.9, P.z0 + 3.6, 0.8], [1.8, P.z1 - 1.3, 0.85], [-1.8, P.z1 - 1.2, 0.95]]) tree(P.x + dx, z, s)
  for (let i = 0; i < 26; i++) b.ball(P.x + rnd(-2.3, 2.3), 0.2, P.z0 + rnd(0.4, 4), 0.07, pick(['#ff7d8a', '#ffcf5c', '#fff', '#c9a0ff']), { n: 6, m: 5, k: 1.2 })
  blockRect(P.x - 2.75, P.x + 2.75, P.z0, P.z1); lamp(P.x - 3.2, pm + 0.4, false); lamp(P.x + 3.2, pm + 0.4, false); pools.add(P.x, pm + 1, 3.6, '#4aa8ff', 0.18, 1.2)

  /* ── La cancha, en el lote libre del este ── */
  const C = COURT
  b.box(C.x, 0, C.z, 5.4, 0.08, 5.4, '#a7abb8', { r: 0.03, seg: 1 }); b.box(C.x, 0.02, C.z, 5.0, 0.08, 5.0, '#c9694a'); b.box(C.x, 0.03, C.z, 4.1, 0.08, 3.6, '#3c7fae')
  for (const [x, z, w, d] of [[0, -1.8, 4.1, 0.07], [0, 1.8, 4.1, 0.07], [-2.05, 0, 0.07, 3.6], [2.05, 0, 0.07, 3.6], [0, 0, 0.07, 3.6]]) b.box(C.x + x, 0.05, C.z + z, w, 0.07, d, '#ffffff')
  for (const s of [-1, 1]) b.cyl(C.x, 0.1, C.z + s * 2.1, 0.05, 0.06, 1.9, '#e6edf7', { n: 8 })
  for (let i = 0; i < 5; i++) b.box(C.x, 1.2 + i * 0.16, C.z, 0.025, 0.025, 4.2, '#ffffff'); for (let i = 0; i <= 16; i++) b.box(C.x, 1.2, C.z - 2.1 + i * 0.2625, 0.02, 0.64, 0.02, '#ffffff')
  b.ball(C.x + 1.2, 0.3, C.z + 0.9, 0.2, '#fdf6e4', { n: 14, m: 10 })
  for (const [sx, sz] of [[-1, -1], [1, -1]]) { b.cyl(C.x + sx * 2.5, 0, C.z + sz * 2.5, 0.05, 0.07, 3.2, '#26324f', { n: 8 }); g.box(C.x + sx * 2.5, 3.1, C.z + sz * 2.5, 0.5, 0.26, 0.12, '#eaf6ff', { k: 1.9 }) }
  blockRect(C.x - 2.7, C.x + 2.7, C.z - 2.7, C.z + 2.7, 0.2); pools.add(C.x, C.z, 4, '#dff0ff', 0.3)

  /* ── Bordes ── */
  for (let x = x0 + 1; x <= x1 - 1; x += rnd(2.6, 4)) { tree(x, z0 - 1 + rnd(-0.8, 0.4), rnd(0.9, 1.25), undefined, 0); if (rnd() < 0.55) shrub(x + 1.6, z0 + 0.1, 0.5) }
  for (const s of [-1, 1]) for (let z = z0 + 2; z < z1; z += rnd(2.8, 4.6)) tree(s * (x1 + 1.2 + rnd(0.8)), z, rnd(0.85, 1.2))
  for (const s of [-1, 1]) { b.box(s * (x1 - 0.2), 0, (z0 + z1) / 2, 0.4, 0.14, FD, '#8b8f9f') }
  b.box(0, 0, z0 + 0.2, FW, 0.14, 0.4, '#8b8f9f')
  // Baranda del mirador, al sur
  for (let x = x0 + 0.5; x <= x1 - 0.5; x += 0.6) b.cyl(x, 0.1, z1 - 0.5, 0.07, 0.1, 0.5, '#9fa3b0', { n: 6 })
  b.box(0, 0, z1 - 0.5, FW, 0.12, 0.42, '#8b8f9f'); b.box(0, 0.6, z1 - 0.5, FW, 0.12, 0.44, '#b3b7c4')
  for (let x = -32; x <= 32; x += 16) { bench(x + 5, z1 - 1.7, Math.PI); lamp(x, z1 - 1.5, false) }
  for (const s of [-1, 1]) for (const r of [1, 2, 3]) lamp(s * 10.6, rowZ(r) - 1.6, false)

  scene.add(b.mesh(matte, { cast: true, receive: true })); scene.add(g.mesh(glow))

  /* ── Nombres pintados en la calle ── */
  const roads = new THREE.Group(); scene.add(roads)
  const names = roadNames.map((n) => {
    const c = document.createElement('canvas'); c.width = 768; c.height = 128
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.92, color: new THREE.Color(1.15, 1.08, 0.9) }))
    m.rotation.x = -Math.PI / 2; m.position.set(n.x, 0.085, n.z); m.renderOrder = 3; roads.add(m)
    return (l) => { const q = pen(c); q.clearRect(0, 0, 768, 128); q.font = '700 92px Comfortaa'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff3d6'; q.fillText(n.d[l], 384, 68); tex.needsUpdate = true }
  })
  const setLang = (l) => names.forEach((f) => f(l)); setLang(lang)

  /* ── Guirnaldas ── */
  const COLORS = [[2.4, 1.35, 0.45], [2.4, 0.6, 0.55], [0.6, 1.5, 2.3], [2.3, 1.7, 0.7], [0.8, 2.0, 0.95]], gp = [], gl = []
  const garland = (from, to, n = 14, sag = 0.9) => {
    const at = (t) => { const p = from.clone().lerp(to, t); p.y -= Math.sin(t * Math.PI) * sag; return p }
    for (let i = 0; i < 20; i++) gl.push(at(i / 20), at((i + 1) / 20))
    for (let i = 0; i < n; i++) gp.push([at((i + 0.7) / (n + 0.4)), COLORS[i % 5]])
  }
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  for (const s of [-1, 1]) { garland(V(s * 4.3, 5.2, slots.library.z), V(s * 13.0, 3.6, -11), 16, 1); garland(V(s * 4.9, 2.9, -8.4), V(s * 7.7, 2.9, -5.8), 7, 0.4); garland(V(s * 7.7, 2.9, -5.8), V(s * 6.4, 2.9, 2.6), 10, 0.6) }
  garland(V(-6.4, 2.9, 2.6), V(6.4, 2.9, 2.6), 18, 0.7)
  for (const r of [1, 2, 3, 4]) for (const s of [-1, 1]) garland(V(s * 8.7, 3.4, rowZ(r) - 0.4), V(s * 12.6, 3.4, rowZ(r) - 0.4), 7, 0.5)
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gl), new THREE.LineBasicMaterial({ color: '#0e1530' })))
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 7, 5), new THREE.MeshBasicMaterial(), gp.length), bc = new THREE.Color()
  gp.forEach(([p, c], i) => { dm.position.copy(p); dm.scale.setScalar(1); dm.updateMatrix(); bulbs.setMatrixAt(i, dm.matrix); bulbs.setColorAt(i, bc.setRGB(...c)) }); bulbs.frustumCulled = false; scene.add(bulbs)

  /* ── Luces de verdad ── */
  scene.add(new THREE.HemisphereLight('#9dbbe6', '#4a3f4a', 1.75))
  const key = new THREE.DirectionalLight('#c4d6ff', 1.95)
  key.position.set(-34, 52, 44); key.target.position.set(0, 0, 7)
  key.castShadow = true; key.shadow.mapSize.setScalar(low ? 2048 : 4096)
  Object.assign(key.shadow.camera, { left: -52, right: 52, top: 40, bottom: -40, near: 1, far: 150 })
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.05; key.shadow.radius = 2.5
  scene.add(key, key.target)
  const fl = new THREE.PointLight('#58b8ff', 9, 9, 1.7); fl.position.set(F.x, 2.2, F.z + 1.6); scene.add(fl)

  return { sun: key, roads, floor, bird, pools, lampSpots, far, sky, setLang, tick (t, dt) { for (const f of ticks) f(t, dt) } }
}

/** El pájaro de la fuente: piedra y un poco de azul Dotrino. */
function bigBird () {
  const g = new Batch(), c = '#cfe0f5'
  g.ball(0, 0.48, 0, 0.3, c, { sx: 0.82, sy: 0.95, sz: 1.2, n: 20, m: 14, g: [0.8, 1.15] })
  g.ball(0, 0.86, 0.22, 0.2, c, { n: 18, m: 12 }); g.cone(0, 0.8, 0.44, 0.06, 0.2, '#ffd27a', { rx: Math.PI / 2, n: 8 })
  const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.quadraticCurveTo(0.3, 0.62, 0.98, 0.86); wing.quadraticCurveTo(0.92, 0.5, 0.74, 0.32); wing.quadraticCurveTo(0.66, 0.12, 0.46, 0.04); wing.quadraticCurveTo(0.3, -0.14, 0, -0.16); wing.closePath()
  for (const s of [-1, 1]) g.at(s * 0.18, 0.56, 0, s * 0.42, () => g.shape(wing, 0.05, c, { sx: s, g: [0.75, 1.25], bevel: 0.015 }))
  const tail = new THREE.Shape(); tail.moveTo(-0.09, 0); tail.lineTo(0.09, 0); tail.lineTo(0.2, 0.52); tail.lineTo(0, 0.42); tail.lineTo(-0.2, 0.52); tail.closePath()
  g.shape(tail, 0.05, c, { y: 0.46, z: -0.26, rx: -1.85 })
  for (const s of [-1, 1]) { g.ball(s * 0.12, 0.9, 0.36, 0.03, '#0d2340', { n: 8, m: 6 }); g.cyl(s * 0.08, 0, 0.04, 0.03, 0.03, 0.26, '#ffd27a', { n: 6 }) }
  const grp = new THREE.Group(); grp.add(g.mesh(matte, { cast: true })); return grp
}
