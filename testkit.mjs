// Lo que comparten las pruebas: servidor con la política de la página de fuera, navegadores y averías.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join, extname } from 'node:path'
// Los navegadores de prueba nacen sin la identidad de esta máquina: heredan esta variable.
process.env.DOTRINO_IDENTITY_SOCKET = '/nonexistent'
export const { chromium, firefox, webkit } = createRequire(import.meta.url)('playwright')
export const GPU = ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu']
export const SOFT = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
export const NONE = ['--disable-gpu', '--disable-software-rasterizer']
export const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; worker-src 'none'"
export const SANDBOX = 'allow-scripts allow-popups allow-forms allow-modals'
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2' }

/** El sitio armado (`dist-pueblo/`), con las rutas como las sirve la forja: `/x` es `x.html` o `x/index.html`; `/single`, el archivo único con la política estricta; `/frame?sb=…&css=…`, una página que lo encierra. */
export async function serve () {
  const srv = createServer((q, r) => {
    const u = new URL(q.url, 'http://x'), root = new URL('./', import.meta.url).pathname
    if (u.pathname === '/frame') { r.setHeader('content-type', TYPES['.html']); return r.end(`<!doctype html><body style="margin:0"><style>iframe{border:0;width:100vw;height:100vh;display:block}${u.searchParams.get('css') || ''}</style><iframe sandbox="${u.searchParams.get('sb') ?? SANDBOX}" src="/single"></iframe>`) }
    const at = join(root, u.pathname === '/single' ? 'dist-pueblo-single/pueblo.html' : join('dist-pueblo', u.pathname)), f = [at, `${at}.html`, join(at, 'index.html')].find((n) => existsSync(n) && statSync(n).isFile())
    if (!f) { r.statusCode = 404; return r.end() }
    if (u.pathname === '/single') r.setHeader('content-security-policy', CSP)
    r.setHeader('content-type', TYPES[extname(f)] || 'application/octet-stream'); const body = readFileSync(f); if (/gzip/.test(q.headers['accept-encoding']) && /\.(html|js|css|svg)$/.test(f)) { r.setHeader('content-encoding', 'gzip'); return r.end(gzipSync(body)) } r.end(body)
  }).listen(0, '127.0.0.1')
  await new Promise((ok) => srv.on('listening', ok))
  return { url: `http://127.0.0.1:${srv.address().port}`, close: () => { srv.closeAllConnections(); srv.close() } }
}

/** Ocupa la tarjeta con cálculo puro, en trabajos largos como los de un generador de video, sin gastar su memoria. */
export async function busy (loops = 25000) {
  const b = await chromium.launch({ args: GPU }), page = await b.newPage({ viewport: { width: 1920, height: 1080 } })
  await page.setContent('<canvas width=1920 height=1080></canvas>')
  await page.evaluate((loops) => {
    const g = document.querySelector('canvas').getContext('webgl2'), s = (t, x) => { const o = g.createShader(t); g.shaderSource(o, x); g.compileShader(o); return o }, P = g.createProgram()
    g.attachShader(P, s(g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;gl_Position=vec4(p,0,1);}'))
    g.attachShader(P, s(g.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;out vec4 o;uniform float t;void main(){float v=gl_FragCoord.x*.001+t;for(int i=0;i<${loops};i++)v=sin(v*1.7+float(i))+cos(v+gl_FragCoord.y);o=vec4(v);}`))
    g.linkProgram(P); g.useProgram(P); window.__n = 0
    const px = new Uint8Array(4), f = () => { g.uniform1f(g.getUniformLocation(P, 't'), window.__n++); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); setTimeout(f) }; f()
  }, loops)
  await page.waitForTimeout(1200); return b
}

/** Pierde el primer contexto 3D que pida la página, `ms` después de crearlo (-1: en el acto). Se devuelve con `__gl.restoreContext()`. */
export const loseFirst = (ms) => `(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { const c = g.call(this, t, o); if (c && /webgl/.test(t) && !window.__gl) { window.__gl = c.getExtension('WEBGL_lose_context'); ${ms < 0 ? 'window.__gl.loseContext()' : `setTimeout(() => window.__gl.loseContext(), ${ms})`} } return c } })()`

/** La página nace en una pestaña de fondo: escondida y sin cuadros, hasta `__front()`. */
export const background = `(() => { const raf = window.requestAnimationFrame.bind(window); let q = [], bg = true; window.requestAnimationFrame = (f) => bg ? (q.push(f), 1e9 + q.length) : raf(f); Object.defineProperty(document, 'hidden', { get: () => bg }); Object.defineProperty(document, 'visibilityState', { get: () => bg ? 'hidden' : 'visible' }); window.__front = () => { bg = false; document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); const l = q; q = []; l.forEach((f) => raf(f)) } })()`

/** Los archivos de código que traen ese texto: sus nombres cambian en cada compilación. */
export const chunkWith = (text) => { const dir = new URL('./dist-pueblo/assets/', import.meta.url), names = readdirSync(dir).filter((f) => f.endsWith('.js') && readFileSync(new URL(f, dir), 'utf8').includes(text)); if (!names.length) throw new Error('no chunk has ' + text); return new RegExp(names.map((n) => n.replace(/[.]/g, '\\.')).join('|')) }
