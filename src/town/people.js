/* La gente del pueblo: tú (un muñequito con farol), el gato, Claudio y Ángela. */
import * as THREE from 'three'
import { Batch, matte, glow } from './kit.js'

const part = (fn, x = 0, y = 0, z = 0) => {
  const b = new Batch(); fn(b)
  const g = new THREE.Group(); g.position.set(x, y, z); g.add(b.mesh(matte, { cast: true, receive: false }))
  return g
}
const capsule = (b, x, y, z, r, len, color, o = {}) => b.add(new THREE.CapsuleGeometry(r, len, 5, 10), color, { x, y, z, ...o })
const eyes = (b, y, z, dx, r, color = '#1a1420') => { for (const s of [-1, 1]) { b.ball(s * dx, y, z, r, color, { n: 10, m: 8, sy: 1.35, sz: 0.5 }); b.ball(s * dx + r * 0.35, y + r * 0.55, z + r * 0.42, r * 0.3, '#ffffff', { n: 6, m: 5 }) } }

/** Balancea piernas y brazos según cuánto camina (0 quieto, 1 a paso normal). */
function gait (o, t, walk) {
  const s = Math.sin(t * 11) * walk
  if (o.legs) o.legs.forEach((l, i) => { l.rotation.x = s * 0.75 * (i % 2 ? -1 : 1) })
  if (o.arms) o.arms.forEach((a, i) => { if (!a.userData.held) a.rotation.x = -s * 0.6 * (i % 2 ? -1 : 1) + (a.userData.rest || 0) })
  o.body.position.y = Math.abs(Math.cos(t * 11)) * 0.055 * walk + Math.sin(t * 2.1) * 0.012 * (1 - walk)
}

/** Tú: un muñequito de juguete, sin pelo ni rasgos de nadie. */
export function traveller () {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body)
  const skin = '#fff0dc', suit = '#ffc02e', dark = '#e89a12', blue = '#0f7fb0'
  const legs = [-1, 1].map((s) => { const l = part((b) => { capsule(b, 0, -0.1, 0, 0.1, 0.08, suit, { k: 0.92 }); b.ball(0, -0.24, 0.045, 0.125, blue, { n: 16, m: 10, sy: 0.72, sz: 1.3 }) }, s * 0.13, 0.33, 0); body.add(l); return l })
  body.add(part((b) => {
    b.ball(0, 0.5, 0, 0.29, suit, { n: 26, m: 18, sy: 1.02, sz: 0.9, g: [0.84, 1.1] })
    b.ball(0, 0.47, 0.115, 0.185, skin, { n: 20, m: 14, sy: 1.05, sz: 0.85 })
    b.ring(0, 0.72, 0, 0.17, 0.062, blue, { rx: Math.PI / 2, m: 24 })
    // Mochila: es lo que más se ve mientras camina
    b.box(0, 0.36, -0.3, 0.34, 0.34, 0.19, blue, { r: 0.08, seg: 3, g: [0.85, 1.12] }); b.box(0, 0.38, -0.405, 0.22, 0.14, 0.05, '#0b638b', { r: 0.024 }); b.ball(0, 0.53, -0.4, 0.03, suit, { n: 10, m: 8 })
  }))
  const head = part((b) => {
    b.ball(0, 0.27, 0, 0.36, skin, { n: 32, m: 22, sx: 1.06, sy: 0.94, g: [0.94, 1.03] })
    eyes(b, 0.25, 0.335, 0.125, 0.043, '#23263f')
    for (const s of [-1, 1]) { b.ball(s * 0.225, 0.165, 0.268, 0.052, '#ff9d92', { n: 12, m: 8, sz: 0.35, sy: 0.75, ry: s * 0.6 }); b.ball(s * 0.375, 0.26, 0, 0.075, skin, { n: 12, m: 10, sx: 0.6, k: 0.96 }) }
    b.ring(0, 0.185, 0.336, 0.042, 0.011, '#c0566a', { arc: Math.PI, rz: Math.PI, m: 14, rx: -0.12 })
    // Gorrito con pompón
    b.add(new THREE.SphereGeometry(0.375, 30, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), suit, { y: 0.275, rx: -0.38, sx: 1.05, sy: 0.98, g: [0.92, 1.1] })
    b.ring(0, 0.361, -0.035, 0.37, 0.042, dark, { rx: Math.PI / 2 - 0.38, m: 34, sx: 1.05 }); b.ball(0, 0.64, -0.17, 0.09, '#ffffff', { n: 14, m: 10 })
  }, 0, 0.74, 0)
  body.add(head)
  const hand = (b) => { capsule(b, 0, -0.1, 0, 0.075, 0.12, suit); b.ball(0, -0.225, 0, 0.082, skin, { n: 12, m: 8 }) }
  const armR = part(hand, -0.27, 0.62, 0.05); armR.rotation.x = -1.2; armR.userData.held = true
  const armL = part(hand, 0.28, 0.62, 0); armL.rotation.z = 0.42
  body.add(armR, armL)
  // El farol alumbra de verdad
  const lantern = new THREE.Group(); lantern.position.set(-0.27, 0.53, 0.33); lantern.scale.setScalar(0.92)
  const lb = new Batch(), lg = new Batch()
  lb.ring(0, 0.03, 0, 0.06, 0.012, '#2a3350', { m: 14 }); lb.cone(0, -0.09, 0, 0.12, 0.09, '#2a3350', { n: 6 }); lb.cyl(0, -0.34, 0, 0.1, 0.1, 0.035, '#2a3350', { n: 6 })
  for (let i = 0; i < 6; i++) lb.cyl(Math.sin(i * Math.PI / 3) * 0.088, -0.31, Math.cos(i * Math.PI / 3) * 0.088, 0.008, 0.008, 0.22, '#2a3350', { n: 4 })
  lg.cyl(0, -0.3, 0, 0.07, 0.07, 0.19, '#ffc35e', { n: 8, k: 2.6 })
  lantern.add(lb.mesh(matte), lg.mesh(glow))
  const light = new THREE.PointLight('#ffb45a', 6, 8.5, 1.5); light.position.set(-0.25, 0.1, 1.25); lantern.add(light)
  body.add(lantern)
  const o = { root, body, legs, arms: [armL], head, speed: 0 }
  o.tick = (t, walk) => { gait(o, t, walk); lantern.rotation.z = Math.sin(t * 5.5) * 0.16 * walk + Math.sin(t * 1.6) * 0.04; light.intensity = 6 + Math.sin(t * 9) * 0.5 + Math.sin(t * 23) * 0.35 }
  return o
}

const JACKET = '#1b57b8'

export function cat () {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body)
  const fur = '#e08a3c', stripe = '#a9541d', cream = '#ffe3bd'
  const legs = [-1, 1].map((s) => { const l = part((b) => { capsule(b, 0, -0.24, 0, 0.095, 0.3, '#d9842f'); for (let i = 0; i < 3; i++) b.cyl(0, -0.16 - i * 0.12, 0, 0.099, 0.099, 0.035, stripe, { n: 12 }); b.box(0, -0.62, 0.05, 0.2, 0.13, 0.31, '#f2f4fa', { r: 0.055 }) }, s * 0.135, 0.62, 0); body.add(l); return l })
  body.add(part((b) => {
    b.cyl(0, 0.55, 0, 0.225, 0.275, 0.5, JACKET, { n: 20, g: [0.82, 1.15] }); b.ball(0, 1.03, 0, 0.235, JACKET, { n: 18, m: 10, sy: 0.5, k: 1.12 })
    b.box(0, 0.58, 0.225, 0.17, 0.5, 0.07, '#f1e6d6', { r: 0.03 }); for (const s of [-1, 1]) b.box(s * 0.105, 0.56, 0.24, 0.035, 0.54, 0.06, '#123f8c', { rz: s * -0.03 })
    b.cyl(0, 0.54, 0, 0.285, 0.285, 0.07, '#123f8c', { n: 20 }); b.ring(0, 1.1, 0.01, 0.16, 0.06, '#174ca5', { rx: Math.PI / 2 - 0.12, m: 18 })
  }))
  const head = part((b) => {
    b.ball(0, 0.24, 0, 0.32, fur, { n: 24, m: 16, sx: 1.08, sy: 0.95, g: [0.92, 1.08] })
    for (const s of [-1, 1]) {
      b.cone(s * 0.2, 0.42, 0, 0.13, 0.25, fur, { n: 4, rz: s * -0.28, ry: 0.4 }); b.cone(s * 0.2, 0.43, 0.045, 0.075, 0.17, '#f3a58d', { n: 4, rz: s * -0.28, ry: 0.4 })
      b.ball(s * 0.075, 0.145, 0.275, 0.09, cream, { n: 12, m: 8 })
      b.ball(s * 0.135, 0.275, 0.268, 0.078, '#d6ea7c', { n: 16, m: 12, sz: 0.5, sy: 0.95 }); b.ball(s * 0.128, 0.272, 0.3, 0.036, '#15110f', { n: 10, m: 8, sz: 0.4, sy: 1.55 }); b.ball(s * 0.128 + 0.016, 0.3, 0.314, 0.012, '#ffffff', { n: 6, m: 5 }); b.box(s * 0.14, 0.333, 0.272, 0.17, 0.04, 0.07, '#c9742c', { rz: s * 0.2, r: 0.015 })
      for (let i = 0; i < 3; i++) b.box(s * 0.26, 0.125 + i * 0.035, 0.27, 0.22, 0.006, 0.006, '#fff7e8', { rz: s * (i - 1) * 0.14, ry: s * -0.35 })
      for (let i = 0; i < 2; i++) b.box(s * 0.315, 0.2 + i * 0.08, 0.1, 0.05, 0.03, 0.16, stripe)
    }
    b.ball(0, 0.185, 0.355, 0.032, '#e2736d', { n: 8, m: 6 }); b.ball(0, 0.09, 0.265, 0.07, cream, { n: 10, m: 8 })
    for (const x of [-0.075, 0, 0.075]) b.box(x, 0.4, 0.2, 0.026, 0.13, 0.12, stripe, { rx: -0.55 })
  }, 0, 1.1, 0)
  body.add(head)
  const arm = (s) => part((b) => { capsule(b, 0, -0.17, 0, 0.08, 0.28, JACKET); b.ball(0, -0.4, 0, 0.085, fur, { n: 12, m: 8 }) }, s * 0.29, 1.0, 0)
  const armR = arm(-1), armL = arm(1); armL.rotation.z = 0.22; body.add(armR, armL)
  const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0.05, -0.1, -0.2], [0.2, 0, -0.36], [0.3, 0.24, -0.4], [0.22, 0.42, -0.42]].map((p) => new THREE.Vector3(...p)))
  const tb = new Batch(); tb.add(new THREE.TubeGeometry(curve, 24, 0.055, 8), fur); for (let i = 1; i < 5; i++) { const p = curve.getPoint(i / 5); tb.ball(p.x, p.y, p.z, 0.063, stripe, { n: 8, m: 6, sx: 0.8 }) } tb.ball(0.22, 0.42, -0.42, 0.058, cream, { n: 8, m: 6 })
  const tail = new THREE.Group(); tail.position.set(0, 0.6, -0.2); tail.add(tb.mesh(matte, { cast: true })); body.add(tail)
  const o = { root, body, legs, arms: null, head }
  o.tick = (t, wave = 0) => {
    gait(o, t, 0)
    armR.rotation.z = -0.22 - wave * (2.3 + Math.sin(t * 8) * 0.3); armL.rotation.x = Math.sin(t * 1.4) * 0.06
    head.rotation.z = Math.sin(t * 0.9) * 0.07; head.rotation.y = Math.sin(t * 0.5) * 0.14
    tail.rotation.y = Math.sin(t * 2.2) * 0.45; tail.rotation.z = Math.sin(t * 1.7) * 0.2
  }
  return o
}

export function claudio () {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body)
  const c = '#dd7350'
  const legs = [[-0.22, 0.14], [0.22, 0.14], [0.22, -0.14], [-0.22, -0.14]].map(([x, z]) => { const l = part((b) => b.box(0, -0.2, 0, 0.13, 0.22, 0.13, c, { r: 0.03, k: 0.88 }), x, 0.2, z); body.add(l); return l })
  const core = part((b) => { b.box(0, 0, 0, 0.86, 0.6, 0.6, c, { r: 0.085, seg: 3, g: [0.86, 1.1] }); for (const s of [-1, 1]) b.box(s * 0.17, 0.27, 0.3, 0.075, 0.17, 0.02, '#1d1312', { r: 0.009 }) }, 0, 0.18, 0)
  body.add(core)
  const arm = (s) => part((b) => b.box(s * 0.1, -0.075, 0, 0.24, 0.15, 0.17, c, { r: 0.05, k: 0.96 }), s * 0.42, 0.48, 0)
  const aL = arm(-1), aR = arm(1); body.add(aL, aR)
  const o = { root, body, legs, arms: null }
  o.tick = (t, up = 0) => { gait(o, t + 1.3, 0); body.position.y += Math.max(0, Math.sin(t * 2.6)) * 0.03; aR.rotation.z = 0.15 + Math.sin(t * 2.6) * 0.12 + up * 0.9; aL.rotation.z = -0.15 - Math.sin(t * 2.6 + 0.6) * 0.12 }
  return o
}

export function angela () {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body)
  const skin = '#f6cdb0', hair = '#5a3533'
  const legs = [-1, 1].map((s) => { const l = part((b) => { capsule(b, 0, -0.24, 0, 0.08, 0.34, '#3f7fc4'); b.box(0, -0.6, 0.04, 0.17, 0.12, 0.28, '#f7f8ff', { r: 0.05 }) }, s * 0.105, 0.6, 0); body.add(l); return l })
  body.add(part((b) => {
    b.cyl(0, 0.56, 0, 0.175, 0.2, 0.46, '#1f63c4', { n: 18, g: [0.85, 1.12] }); b.box(0, 0.6, 0.15, 0.15, 0.42, 0.07, '#ffffff', { r: 0.03 }); b.cyl(0, 0.54, 0, 0.21, 0.21, 0.06, '#154a96', { n: 18 }); b.ball(0, 1.0, 0, 0.18, '#1f63c4', { n: 14, m: 8, sy: 0.45 }); b.cyl(0, 1.0, 0, 0.06, 0.07, 0.12, skin, { n: 10 })
  }))
  const head = part((b) => {
    b.ball(0, 0.22, 0.01, 0.275, skin, { n: 22, m: 16, sy: 0.98 })
    b.ball(0, 0.27, -0.055, 0.305, hair, { n: 22, m: 16 }); b.ball(0, 0.05, -0.14, 0.255, hair, { n: 16, m: 12, sy: 1.3 })
    for (const s of [-1, 1]) {
      capsule(b, s * 0.255, 0.02, 0.05, 0.07, 0.34, hair, { rz: s * 0.09 }); b.ball(s * 0.285, -0.2, 0.07, 0.085, hair, { n: 10, m: 8 })
      b.ball(s * 0.1, 0.2, 0.262, 0.052, '#ffffff', { n: 12, m: 8, sz: 0.4, sy: 1.2 }); b.ball(s * 0.1, 0.195, 0.28, 0.04, '#2f8fe6', { n: 12, m: 8, sz: 0.4, sy: 1.25 }); b.ball(s * 0.1, 0.195, 0.293, 0.02, '#10203c', { n: 8, m: 6, sz: 0.4, sy: 1.3 }); b.ball(s * 0.1 + 0.014, 0.222, 0.3, 0.011, '#ffffff', { n: 6, m: 5 }); b.box(s * 0.1, 0.258, 0.27, 0.105, 0.016, 0.03, hair)
      b.ball(s * 0.16, 0.115, 0.235, 0.034, '#f59c94', { n: 8, m: 6, sz: 0.3 })
    }
    for (let i = -3; i <= 3; i++) b.ball(i * 0.07, 0.375 - Math.abs(i) * 0.014, 0.205 - Math.abs(i) * 0.02, 0.075, hair, { n: 8, m: 8, sy: 1.25 })
    b.box(0, 0.095, 0.278, 0.06, 0.014, 0.01, '#c9625c'); b.box(0.235, 0.34, 0.15, 0.13, 0.05, 0.04, '#2f8fe6', { ry: 0.7, rz: -0.3 })
  }, 0, 1.06, 0)
  body.add(head)
  const arm = (s) => part((b) => { capsule(b, 0, -0.16, 0, 0.065, 0.28, '#1f63c4'); b.ball(0, -0.37, 0, 0.06, skin, { n: 10, m: 8 }) }, s * 0.22, 0.98, 0)
  const aL = arm(1), aR = arm(-1); aL.rotation.set(-0.95, 0, -0.25); aR.rotation.z = -0.2; body.add(aL, aR)
  body.add(part((b) => { b.box(0, 0, 0, 0.36, 0.05, 0.27, '#c0453f'); b.box(0, 0.045, 0, 0.33, 0.04, 0.24, '#fff3d6') }, 0.14, 0.72, 0.31))
  const o = { root, body, legs, arms: null, head }
  o.tick = (t, wave = 0) => { gait(o, t + 2, 0); head.rotation.y = Math.sin(t * 0.6) * 0.16; aR.rotation.z = -0.2 - wave * (2.35 + Math.sin(t * 9) * 0.28) }
  return o
}
