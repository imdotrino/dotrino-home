// La lista escrita del inicio: lo que leen los buscadores, los lectores de pantalla sin JavaScript y
// quien se queda sin los archivos de código. Sale de las mismas fuentes que la página: el catálogo
// (src/data/apps.ts), los textos (src/i18n.ts), el wiki (src/wiki.ts) y el plano del pueblo, que tiene
// el título de cada app y su guía (src/town/data.js). Aquí no entra nada del usuario.
import { createServer } from 'vite'

const SITE = 'https://dotrino.com/'

export async function loadSources (root) {
  const server = await createServer({
    root, configFile: false, appType: 'custom', logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true },
  })
  try {
    const [{ apps }, { stateText }, { messages }, wiki, town] = await Promise.all(['/src/data/apps.ts', '/src/data/state.ts', '/src/i18n.ts', '/src/wiki.ts', '/src/town/data.js'].map((f) => server.ssrLoadModule(f)))
    return { apps, stateText, messages, wiki, town }
  } finally { await server.close() }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const link = (url, text, more = '') => `<a href="${esc(url)}"${more}>${esc(text)}</a>`

// El mismo reparto por pestañas que AppsCatalog.vue. Las retiradas no se listan.
const CATS = ['social', 'apps', 'deportes', 'juegos', 'android', 'developers']

export function staticBody ({ apps, stateText, messages, wiki, town }, locale, description) {
  const t = messages[locale], titles = wiki.wikiTitles[locale]
  town.setLang(locale)
  const places = new Map(town.catalog().map((c) => [c.app, c]))
  const page = (slug) => link(wiki.wikiUrl(slug, locale), titles[slug])
  const live = apps.filter((a) => !a.deprecated)
  const groups = [
    ...CATS.map((cat) => [t.tabs[cat], live.filter((a) => !a.wip && !a.outdated && a.cat === cat)]),
    [t.tabs.wip, live.filter((a) => a.wip && !a.outdated)],
    [t.tabs.review, live.filter((a) => a.outdated)],
  ].filter(([, list]) => list.length)
  // Las descripciones del catálogo ya son HTML (la app las pinta con v-html).
  const item = (a) => {
    const c = places.get(a), slug = c?.place.guide, guide = slug && town.guideOf(slug)
    const extra = [guide && link(guide.url, guide.title), a.stores?.appStore && link(a.stores.appStore, 'App Store'), a.stores?.play && link(a.stores.play, 'Google Play'), a.androidBeta && link(a.androidBeta.url, t.apps.androidBeta)].filter(Boolean)
    const note = stateText(a, locale)?.note
    return `<li><h4>${link(a.url, c?.name ?? a.name)}${slug ? `: ${esc(c.line)}` : ''}</h4>${note ? `<p><i>${esc(note)}.</i></p>` : ''}<p>${a.desc[locale]}</p>${extra.length ? `<p>${extra.join(' · ')}</p>` : ''}</li>`
  }
  const other = locale === 'es' ? 'en' : 'es'
  return `
<h1>Dotrino</h1>
<p>${esc(description)}</p>
<p>${link(other === 'en' ? `${SITE}en/` : SITE, other === 'en' ? 'English' : 'Español', ` hreflang="${other}" lang="${other}"`)}</p>
<h2>${esc(t.apps.title)}</h2>
<p>${esc(t.apps.text)}</p>
<p>${['empezar/que-es', 'empresa/que-es', 'empezar/crear-cuenta', 'empezar/otros-dispositivos'].map(page).join(' · ')}</p>
${groups.map(([name, items]) => `<h3>${esc(name)}</h3>\n<ul>${items.map(item).join('\n')}</ul>`).join('\n')}
<h2>${esc(town.t('guides'))}</h2>
${town.shelves().map((s) => `<h3>${esc(s.name)}</h3>\n<ul>${s.books.map((b) => `<li>${link(b.url, b.title)}</li>`).join('')}</ul>`).join('\n')}
<h2>${esc(t.footer.title)}</h2>
<p><strong>${esc(t.footer.what.h)}.</strong> ${esc(t.footer.what.p)} ${page('empezar/identidad')}</p>
<p><strong>${esc(t.footer.how.h)}.</strong> ${esc(t.footer.how.p)} ${page('empezar/como-viaja')}</p>
<p><strong>${esc(t.footer.when.h)}.</strong> ${esc(t.footer.when.p)} ${page('empezar/privacidad')}</p>
<p>${esc(t.footer.tagline)}</p>
<p>${['empezar/apoyar', 'desarrollo/contribuir', 'empezar/politica-de-privacidad'].map(page).join(' · ')}</p>
<p>${esc(t.footer.copy)}</p>
`
}
