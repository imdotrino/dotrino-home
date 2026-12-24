/* Lo que va encima del pueblo: la barra de Dotrino, rótulos, tarjeta del local, conversación y
   buscador. Todo se vuelve a escribir al cambiar de idioma. */
import imago from '../../images/dotrinoImago.svg?raw'
import * as D from './data.js'
import { places, placeOf, nameOf, shortOf, t } from './data.js'
import { DISTRICTS } from './places.js'
import catHi from './portraits/cat-saludo.webp'
import catPoint from './portraits/cat-senala.webp'
import catFace from './portraits/cat-face.webp'
import catExplain from './portraits/cat-explica.webp'
import catDoubt from './portraits/cat-duda.webp'
import clIdea from './portraits/claudio-idea.webp'
import clPalm from './portraits/claudio-facepalm.webp'
import clLens from './portraits/claudio-lupa.webp'

const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') n.className = v
    else if (k === 'style') n.style.cssText = v
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v)
    else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? '' : v)
  }
  n.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false))
  return n
}
const svg = (path) => { const s = document.createElement('span'); s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`; return s.firstChild }
const ICON = {
  book: '<path d="M12 6.5C10 5 7 4.6 3.5 5v13.2c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.500-1.500V5C17 4.600 14 5 12 6.500zM12 6.500v13.200"/>', find: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>', close: '<path d="M5 5l14 14M19 5 5 19"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', whole: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', more: '<path d="M4 7h16M4 12h16M4 17h16"/>', list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>', info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11.200v5M12 7.800h.01"/>', me: '<circle cx="12" cy="8.500" r="4.200"/><path d="M5 20c.6-4 3.300-5.600 7-5.600s6.400 1.600 7 5.600"/>',
}
const SPINES = ['#b5433c', '#2b7390', '#b8761a', '#447c4d', '#6d4699', '#1f4e79', '#b05f2f']
const out = { target: '_blank', rel: 'noopener' }
const touch = matchMedia('(pointer: coarse)').matches

/* La barra llega aparte: si no llega, el pueblo sigue. */
const loadBar = () => Promise.all([import('@dotrino/topbar'), import('@dotrino/install')]).then(() => customElements.whenDefined('dotrino-topbar'))

export function makeUi (root, on) {
  const barReady = loadBar(); barReady.catch((e) => console.warn('[town] bar_unavailable', e.message))
  const x = (label, fn) => el('button', { class: 'x', type: 'button', 'aria-label': label, onclick: fn }, svg(ICON.close))
  let lit = new Set()

  /* ── La barra de siempre: perfil, donar e idioma ── */
  const brand = el('span', { slot: 'brand', class: 'brand' })
  brand.innerHTML = imago.slice(imago.indexOf('<svg')).replace(/#053674/g, '#ffffff') + '<b>Dotrino</b>'
  brand.querySelector('svg').setAttribute('aria-hidden', 'true')
  const findText = el('span'), find = el('button', { class: 'pill find', type: 'button', 'data-testid': 'town-find', onclick: () => openFinder() }, svg(ICON.find), findText, el('kbd', {}, '/'))
  const bar = el('i'), count = el('span'), lights = el('div', { class: 'pill lights', role: 'status', 'data-testid': 'town-lights' }, el('em'), count, el('div', { class: 'meter' }, bar))
  const install = el('dotrino-install', { slot: 'end', class: 'inst' })
  const top = el('dotrino-topbar', {
    class: 'top', brand: 'Dotrino', 'brand-href': 'https://dotrino.com/', lang: D.lang, profile: true, 'profile-target': '_blank', 'no-back': true, 'support-href': 'https://ko-fi.com/dotrino', 'support-repo': 'imdotrino/dotrino-home', 'support-discord': 'https://discord.gg/D648uq7cth', 'support-contact': true, 'data-testid': 'town-bar',
  }, brand, find, lights, install)
  top.addEventListener('dotrino-lang', (e) => { const l = e.detail?.lang; if ((l === 'es' || l === 'en') && l !== D.lang) on.lang(l) })
  top.addEventListener('cc-support-contact', () => on.sheet('contact'))

  const h1 = el('h1'), hint = el('p'), hello = el('div', { class: 'hello' }, h1, hint)

  /* ── Rótulos: uno por local. También son los botones para teclado y lectores de pantalla. ── */
  const chips = {}, chipBox = el('nav', { class: 'chips3d' })
  for (const p of places) {
    const span = el('span'), n = el('button', { type: 'button', class: 'spot' + (p.app ? '' : ' lib'), 'data-id': p.id, onclick: () => on.go(p.id), onfocus: () => on.look(p.id) }, p.app ? el('img', { src: p.app.logo, alt: '' }) : svg(ICON.book), span, D.stateOf(p) && el('i', { class: 'works ' + D.stateOf(p) }))
    chips[p.id] = { n, span, p }; chipBox.append(n)
  }
  const zones = {}, zoneBox = el('div', { class: 'zones', 'aria-hidden': 'true' })
  for (const d of DISTRICTS) { const n = el('div', { class: 'zone' }); zones[d.id] = n; zoneBox.append(n) }

  /* ── Mapa ── */
  const mapBtn = (icon, fn, id) => el('button', { type: 'button', 'data-testid': id, onclick: fn }, svg(ICON[icon]))
  const zin = mapBtn('plus', () => on.zoom(0.62), 'town-zoom-in'), zout = mapBtn('minus', () => on.zoom(1.6), 'town-zoom-out'), whole = mapBtn('whole', () => on.whole(), 'town-whole'), mine = mapBtn('me', () => on.me(), 'town-me')
  const mapBox = el('div', { class: 'map' }, el('div', {}, zin, zout), whole, mine)

  /* ── La lista y lo demás del inicio ── */
  const listText = el('span'), moreText = el('span')
  const side = el('div', { class: 'side' }, el('button', { type: 'button', class: 'pill', 'data-testid': 'town-list', onclick: () => on.list() }, svg(ICON.list), listText), el('button', { type: 'button', class: 'pill', 'data-testid': 'town-more', onclick: () => on.sheet('more') }, svg(ICON.more), moreText))

  let tagFn = null
  const tag = el('button', { class: 'tag go', type: 'button', hidden: true, 'data-testid': 'town-tag', onclick: () => tagFn && tagFn() })
  const catText = el('span'), catTag = el('button', { class: 'tag cat', type: 'button', 'data-testid': 'town-cat', onclick: () => on.cat() }, el('img', { src: catFace, alt: '' }), catText)

  /* ── Tarjeta del local ── */
  const shop = el('section', { class: 'shop', hidden: true, role: 'dialog', 'data-testid': 'town-shop' })
  let shown = null
  function fillShop () {
    const p = placeOf(shown)
    shop.style.setProperty('--a', p.colors[0]); shop.style.setProperty('--b', p.colors[1]); shop.setAttribute('aria-label', nameOf(p))
    let body
    if (p.app) {
      const g = D.guideOf(p.guide), state = D.stateOf(p), a = p.app, use = D.usable(p), about = el('button', { class: use ? 'btn plain' : 'btn main', type: 'button', 'data-testid': 'town-about', onclick: () => on.sheet('info', a) }, svg(ICON.info), t('about')), row =el('div', { class: 'lit', style: lit.has(p.id) ? '' : 'display:none' }, t('lit'))
      body = [
        el('div', { class: 'who' }, el('img', { src: p.app.logo, alt: '' }), el('div', {}, el('b', {}, nameOf(p)), el('span', {}, p.kind[D.lang]))),
        state && el('p', { class: 'notice ' + state, 'data-testid': 'town-notice' }, el('i', { class: 'works ' + state }), D.noticeOf(p).note),
        el('h2', {}, p.title[D.lang]), el('p', {}, D.textOf(p)), row,
        el('div', { class: 'acts' },
          !use ? about : el('a', { class: 'btn main', href: p.app.url, ...out, 'data-testid': 'town-use', onclick: () => { on.used(p.id); row.style.display = '' } }, t('use', nameOf(p))),
          el('a', { class: 'btn alt', href: g.url, ...out, 'aria-label': `${t('guide')}: ${g.title}` }, svg(ICON.book), g.title),
          use && about,
          a.stores?.appStore && el('a', { class: 'btn plain', href: a.stores.appStore, ...out }, 'App Store'),
          a.stores?.play && el('a', { class: 'btn plain', href: a.stores.play, ...out }, 'Google Play'),
          a.androidBeta && el('a', { class: 'btn plain', href: a.androidBeta.url, ...out }, D.betaText())),
      ]
    } else {
      let n = 0
      body = [
        el('div', { class: 'who' }, el('div', {}, el('b', {}, nameOf(p)), el('span', {}, t('pickBook')))),
        ...D.shelves().map((s) => el('div', { class: 'shelf' }, el('h3', {}, s.name), el('ul', {}, s.books.map((k) => { const i = n++; return el('li', { style: `--in:${[0, 26, 10, 38, 18][i % 5]}px` }, el('a', { class: 'book', href: k.url, ...out, style: `--c:${SPINES[(i * 3) % SPINES.length]}` }, k.title)) })))),
      ]
    }
    shop.replaceChildren(el('div', { class: 'awning' }), el('div', { class: 'card' }, body), x(t('leave'), () => on.leave()))
  }
  function openShop (id) {
    shown = id; shop.className = 'shop enter' + (placeOf(id).app ? '' : ' library'); fillShop(); shop.hidden = false
    requestAnimationFrame(() => requestAnimationFrame(() => shop.classList.remove('enter')))
  }
  const closeShop = () => { shop.hidden = true; shown = null }

  /* ── Conversación ── */
  const face = el('img', { alt: '' }), who = el('header'), line = el('p', { 'aria-live': 'polite' }), foot = el('div', { style: 'display:grid;gap:11px;grid-template-columns:minmax(0,1fr)' })
  const endTalk = x('', () => on.leave())
  const talk = el('section', { class: 'talk', hidden: true, role: 'dialog', 'data-testid': 'town-talk' }, el('div', { class: 'face' }, face), el('div', { class: 'say' }, who, line, foot), endTalk)
  let typing = 0
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  function say (name, img, text, then) {
    clearInterval(typing)
    who.textContent = name; who.style.setProperty('--who', name === 'Claudio' ? '#b3431f' : '#8a5a12')
    face.src = img; foot.replaceChildren()
    if (calm) { line.textContent = text; then && then(); return }
    let i = 0; line.textContent = ''
    const done = () => { clearInterval(typing); talk.removeEventListener('pointerdown', skip); line.textContent = text; then && then() }
    const skip = (e) => { if (!e.target.closest('button,a,input')) done() }
    talk.addEventListener('pointerdown', skip)
    typing = setInterval(() => { i += 2; line.textContent = text.slice(0, i); if (i >= text.length) done() }, 22)
  }
  const chip = (text, fn, main) => el('button', { class: 'chip' + (main ? ' main' : ''), type: 'button', onclick: fn }, text)
  let round = 0
  function askForm () {
    const input = el('input', { type: 'text', placeholder: t('askPh'), 'aria-label': t('askLabel'), 'data-testid': 'town-ask', enterkeyhint: 'send' })
    const all = D.needs(), some = [0, 1, 2].map((i) => all[(round + i) % all.length]); round += 3
    return [el('div', { class: 'chips' }, some.map((n) => chip(n, () => answer(n)))),
      el('form', { class: 'ask', onsubmit: (e) => { e.preventDefault(); if (input.value.trim()) answer(input.value.trim()); else input.focus() } }, input, el('button', { type: 'submit' }, t('ask')))]
  }
  function openTalk (again) {
    talk.hidden = false
    say(t('cat'), again ? catExplain : catHi, t(again ? 'hi2' : 'hi'), () => foot.replaceChildren(...askForm()))
  }
  function answer (query) {
    const r = D.askCat(query)
    on.gesture('cat')
    say(t('cat'), r.right ? catPoint : catDoubt, r.cat, () => {
      typing = setTimeout(() => {
        on.gesture('claudio')
        say('Claudio', r.right ? clPalm : clLens, r.claudio, () => {
          const acts = []
          if (r.right) {
            face.src = clIdea
            acts.push(chip(t('take'), () => on.go(r.right.id), true))
            acts.push(D.usable(r.right) ? el('a', { class: 'chip', href: r.right.url, ...out, 'data-testid': 'town-direct', onclick: () => on.used(r.right.id) }, t('open', r.right.name)) : chip(t('about'), () => on.sheet('info', r.right.app)))
          } else acts.push(chip(t('all'), () => openFinder(''), true))
          const more = chip(t('again'), () => openTalk(true)); more.dataset.testid = 'town-again'; acts.push(more)
          foot.replaceChildren(el('div', { class: 'chips' }, acts))
        })
      }, calm ? 900 : 1000)
    })
  }
  const closeTalk = () => { clearInterval(typing); clearTimeout(typing); talk.hidden = true }

  /* ── Buscador: cada app lleva a su local, o se abre directo ── */
  const input = el('input', { type: 'search', autocomplete: 'off', 'data-testid': 'town-search' }), list = el('div', { class: 'list' }), closeF = x('', () => closeFinder())
  let sel = -1, back = null
  const appRow = (c) => el('div', { class: 'row' }, el('button', { type: 'button', class: 'to', onclick: () => { closeFinder(); on.go(c.id) } }, el('img', { src: c.logo, alt: '', loading: 'lazy' }), el('div', {}, el('b', {}, c.name, c.state && el('i', { class: 'badge ' + c.state }, D.noticeOf(c).tag)), el('span', {}, c.line))), D.usable(c) ? el('a', { class: 'open', href: c.url, ...out, 'aria-label': t('open', c.name), onclick: () => on.used(c.id) }, t('openShort')) : el('button', { type: 'button', class: 'open', 'aria-label': `${t('about')}: ${c.name}`, onclick: () => on.sheet('info', c.app) }, t('about')))
  const guideRow = (g, i) => el('div', { class: 'row' }, el('a', { class: 'to', href: g.url, ...out }, el('i', { class: 'bk', style: `--c:${SPINES[i % SPINES.length]}` }), el('div', {}, el('b', {}, g.title), el('span', {}, g.shelf))))
  const retiredRow = (c) => el('div', { class: 'row gone' }, el('button', { type: 'button', class: 'to', onclick: () => on.sheet('info', c.app) }, el('img', { src: c.logo, alt: '', loading: 'lazy' }), el('div', {}, el('b', {}, c.name))))
  /* Las últimas apps que abriste, contadas en tu navegador por las mismas apps (src/recents.ts). */
  let opened = [], asked = false
  const askRecents = () => { if (asked) return; asked = true; import('../recents').then(async ({ loadRecents, recents }) => { await loadRecents(); const host = (c) => { try { return new URL(c.url).hostname } catch { return '' } }, map = recents.value; opened = D.catalog().filter((c) => map[host(c)]).sort((a, b) => map[host(b)].ts - map[host(a)].ts).slice(0, 5).map((c) => c.id); if (opened.length && !finder.hidden && !input.value.trim()) render() }).catch((e) => console.warn('[town] recents_unavailable', e.message)) }
  function render () {
    const q = input.value.trim(); sel = -1
    const block = (h, rows) => (rows.length ? [el('h3', {}, h), ...rows] : [])
    if (!q) list.replaceChildren(...block(t('recents'), opened.map((id) => appRow(D.catalog().find((c) => c.id === id)))), ...DISTRICTS.flatMap((d) => block(d[D.lang], D.catalog().filter((c) => c.place.district === d).map(appRow))), ...block(t('others'), D.catalog().filter((c) => !c.place.district).map(appRow)), ...block(t('guides'), D.guides().map(guideRow)), ...block(t('retired'), D.retired().map(retiredRow)))
    else {
      const a = D.searchApps(q).slice(0, 8).map((r) => appRow(r.c)), g = D.searchGuides(q).slice(0, 6).map(guideRow)
      list.replaceChildren(...block(t('apps'), a), ...block(t('guides'), g))
      if (!a.length && !g.length) list.replaceChildren(el('div', { class: 'none' }, t('none'))); else mark(0)
    }
    list.scrollTop = 0
  }
  function mark (i) { const rows = [...list.querySelectorAll('.row')]; rows[sel]?.classList.remove('sel'); sel = Math.max(0, Math.min(rows.length - 1, i)); rows[sel]?.classList.add('sel'); rows[sel]?.scrollIntoView({ block: 'nearest' }) }
  input.addEventListener('input', render)
  input.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); mark(sel + 1) } else if (e.key === 'ArrowUp') { e.preventDefault(); mark(sel - 1) } })
  const finder = el('div', { class: 'finder', hidden: true, role: 'dialog', 'data-testid': 'town-finder', onclick: (e) => { if (e.target === finder) closeFinder() } },
    el('div', { class: 'box' }, el('form', { onsubmit: (e) => { e.preventDefault(); list.querySelector('.row.sel .to')?.click() } }, svg(ICON.find), input, closeF), list))
  function openFinder (q) { back = document.activeElement; if (q !== undefined) input.value = q; finder.hidden = false; render(); input.focus(); on.finder(true); askRecents() }
  function closeFinder () { if (finder.hidden) return; finder.hidden = true; back?.focus?.(); on.finder(false) }

  const toast = el('div', { class: 'toast off', role: 'status' })
  let toastT = 0
  root.append(top, hello, zoneBox, chipBox, catTag, tag, side, mapBox, shop, talk, finder, toast)

  /** Todo lo que se lee, en el idioma de ahora. */
  function write () {
    document.documentElement.lang = D.lang; top.setAttribute('lang', D.lang); install.setAttribute('lang', D.lang)
    h1.textContent = t('welcome'); hint.textContent = t(touch ? 'hintTouch' : 'hintMouse')
    findText.textContent = t(innerWidth < 1000 ? 'findShort' : 'find'); find.setAttribute('aria-label', t('find')); input.placeholder = t('findPh'); input.setAttribute('aria-label', t('find')); closeF.setAttribute('aria-label', t('closeFind')); finder.setAttribute('aria-label', t('find'))
    for (const [n, k] of [[zin, 'zoomIn'], [zout, 'zoomOut'], [whole, 'whole'], [mine, 'me']]) { n.setAttribute('aria-label', t(k)); n.title = t(k) }
    chipBox.setAttribute('aria-label', t('shops')); for (const { n, span, p } of Object.values(chips)) { const state = D.stateOf(p); span.textContent = shortOf(p); n.setAttribute('aria-label', `${p.kind[D.lang]}${p.app ? ': ' + nameOf(p) : ''}${state ? ' (' + D.noticeOf(p).tag + ')' : ''}`); chips[p.id].ow = 0 }
    listText.textContent = t('list'); moreText.textContent = t('more')
    for (const d of DISTRICTS) zones[d.id].textContent = d[D.lang]
    catText.textContent = t('catAsk'); talk.setAttribute('aria-label', t('talkTo')); endTalk.setAttribute('aria-label', t('endTalk'))
    setLights(lit); tag.dataset.key = ''
    if (!shop.hidden) fillShop()
    if (!talk.hidden) openTalk()
    if (!finder.hidden) render()
  }
  addEventListener('resize', () => { findText.textContent = t(innerWidth < 1000 ? 'findShort' : 'find') })
  function setLights (ids) { lit = ids; const m = D.lamps.length; count.textContent = t('lights', ids.size, m); lights.setAttribute('aria-label', t('lightsOn', ids.size, m)); lights.classList.toggle('some', ids.size > 0); bar.style.width = `${100 * ids.size / m}%`; for (const id in chips) chips[id].n.classList.toggle('on', ids.has(id) || id === 'library') }

  return {
    barReady, top, chips, zones, chipBox, zoneBox, mapBox, side, write, openShop, closeShop, openTalk, closeTalk, openFinder, closeFinder, setLights, catTag, tag,
    get finding () { return !finder.hidden },
    panel: () => (shop.hidden ? (talk.hidden ? null : talk) : shop),
    hello (mode) { hello.className = 'hello ' + mode },
    toast (text) { toast.textContent = text; toast.classList.remove('off'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.add('off'), 4200) },
    setTag (text, small, fn) {
      if (!text) { tag.hidden = true; tagFn = null; return }
      const key = text + '|' + small
      if (tag.dataset.key !== key) { tag.dataset.key = key; tag.replaceChildren(text, ...(small ? [el('small', {}, small)] : [])) }
      tagFn = fn; tag.hidden = false
    },
    place (which, px, py) { const n = which === 'cat' ? catTag : tag, w = n.offsetWidth, cx = Math.max(w / 2 + 10, Math.min(innerWidth - w / 2 - 10, px)); n.style.transform = `translate(${Math.round(cx - w / 2)}px, ${Math.round(Math.max(top.offsetHeight + 8, py - n.offsetHeight - 10))}px)` },
    /** Si el gato queda fuera de la vista, su globo espera abajo. */
    pinCat (v) { if (v !== catTag.classList.contains('pin')) { catTag.classList.toggle('pin', v); if (v) catTag.style.transform = '' } },
  }
}
