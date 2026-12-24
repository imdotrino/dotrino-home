/* Entrada del inicio. Es pequeña a propósito: el pueblo en 3D y la lista llegan aparte, y solo
   lo que se va a ver. Qué se ve lo decide el arranque escrito en index.html (`window.__boot`). */
import { probe } from './probe'
import { asError } from './lib/errors'

const boot = window.__boot

let shell: Promise<typeof import('./shell')> | null = null
/** La lista y las ventanas (contacto, fichas, «Más»). En el pueblo se piden cuando hacen falta. */
const loadShell = () => {
  shell ??= import('./shell')
  shell.catch((e) => { shell = null; console.error('[home] shell_unavailable', e.message) })
  return shell
}
boot.open = (what, app) => { loadShell().then((s) => s.open(what, app), () => { /* ya quedó dicho en la consola */ }) }

let tries = 0
boot.start = async () => {
  boot.started = true
  // Un lienzo que ya perdió su contexto no sirve para otro intento.
  if (tries++) { const old = document.getElementById('scene')!; old.replaceWith(old.cloneNode()) }
  const why = probe(document.getElementById('scene') as HTMLCanvasElement)
  if (why === 'no3d' || (why === 'weak' && boot.pref !== 'town')) return boot.fail(why)
  let town: typeof import('./town/town.js')
  try { town = await import('./town/town.js') } catch (e) { console.error('[home] town_unavailable', asError(e).message); return boot.lostFile() }
  await town.start(boot)
}

const idle = (fn: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 1500))
const onView = () => { if (boot.view === 'list') loadShell(); else if (boot.state === 'ready') idle(loadShell) }
addEventListener('dotrino-home:view', onView)

/* #contacto abre el formulario y sale de la dirección antes de abrirlo: si se quedara, al cerrar se
   volvería a esa dirección y se abriría otra vez. */
const onHash = (e?: Event) => {
  if (location.hash !== '#contacto') return
  const contact = () => boot.open!('contact')
  // Con la página ya abierta, el enlace sumó un paso al historial: se deshace, y el volver queda como estaba.
  if (e) { addEventListener('popstate', contact, { once: true }); return history.back() }
  try { history.replaceState(history.state, '', location.pathname + location.search) } catch { /* un marco sin dirección propia */ }
  contact()
}
addEventListener('hashchange', onHash)

boot.address()
onView()
onHash()
if (boot.state === 'loading') boot.start()
