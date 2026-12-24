// El inicio es un pueblo en 3D (o su lista): sin esto, el HTML que sale del build no trae ni un texto
// ni un enlace para quien lo lee sin ejecutar JavaScript, y un lienzo no dice nada a un buscador.
//
// Este script escribe en `<main id="static">` lo mismo que la página enseña: cada app con su título,
// su descripción y su guía, todas las guías y los textos del pie, sacado de las MISMAS fuentes que usa
// la app (scripts/static-body.mjs). Se retira cuando monta la lista de verdad (src/shell.ts).
//
// Y da a la versión en inglés una dirección propia, `/en/`, con su título, su
// descripción y el `hreflang` que la une a la española: antes el inglés solo existía
// tras pulsar un botón, así que no se podía indexar.
//
// Es la cáscara pública de la herramienta: aquí no entra nada del usuario.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { loadSources, staticBody } from './static-body.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const dist = resolve(root, 'dist')

const SITE = 'https://dotrino.com/'
const url = { es: SITE, en: `${SITE}en/` }

// La copy en español sale del index.html (fuente única); esta es su versión inglesa.
const en = {
  title: 'Dotrino, Security and Privacy for Your Information',
  description:
    'Your passwords, your files, your conversations and your identity: encrypted and on your own computer. More than 30 free apps where you decide what you share, with whom and when.',
  twitter:
    'Your passwords, files, conversations and identity, encrypted and on your own computer. 30+ free apps where you decide what you share and with whom.',
}

const sources = await loadSources(root)

/* ---------------- el HTML ---------------- */
// Un reemplazo que no encuentra lo que busca es un build roto, no un build distinto.
const swap = (html, from, to, what) => {
  if (!html.includes(from)) throw new Error(`prerender: ${what} not found in dist/index.html`)
  return html.split(from).join(to)
}
const pick = (html, re, what) => {
  const m = html.match(re)
  if (!m) throw new Error(`prerender: ${what} not found in dist/index.html`)
  return m[1]
}

const src = await readFile(resolve(dist, 'index.html'), 'utf8')
const es = {
  title: pick(src, /<title>([^<]*)<\/title>/, 'title'),
  description: pick(src, /<meta name="description" content="([^"]*)"/, 'description'),
  twitter: pick(src, /<meta name="twitter:description" content="([^"]*)"/, 'twitter:description'),
}

const alternates = `<link rel="alternate" hreflang="es" href="${url.es}" />
    <link rel="alternate" hreflang="en" href="${url.en}" />
    <link rel="alternate" hreflang="x-default" href="${url.es}" />`

const page = (locale, html, description) => {
  const other = locale === 'es' ? 'en_US' : 'es_ES'
  html = swap(html, '<link rel="canonical"', `${alternates}\n    <meta property="og:locale:alternate" content="${other}" />\n    <link rel="canonical"`, 'canonical')
  return swap(html, '</main>', `${staticBody(sources, locale, description)}</main>`, '#static')
}

await writeFile(resolve(dist, 'index.html'), page('es', src, es.description), 'utf8')

let enHtml = src
enHtml = swap(enHtml, '<html lang="es" data-theme="light">', '<html lang="en" data-theme="light">', 'html lang')
enHtml = swap(enHtml, es.title, en.title, 'title')
enHtml = swap(enHtml, es.description, en.description, 'description')
enHtml = swap(enHtml, es.twitter, en.twitter, 'twitter:description')
enHtml = swap(enHtml, 'content="es_ES"', 'content="en_US"', 'og:locale')
enHtml = swap(enHtml, `<link rel="canonical" href="${SITE}"`, `<link rel="canonical" href="${url.en}"`, 'canonical href')
enHtml = swap(enHtml, `<meta property="og:url" content="${SITE}"`, `<meta property="og:url" content="${url.en}"`, 'og:url')
// La página vive un nivel más abajo: lo que el build dejó relativo sube uno.
enHtml = enHtml.replace(/(\s(?:src|href)=")\.\//g, '$1../')
// El service worker se registra relativo a la página, y desde /en/ no existe: solo sirve
// para que el home sea instalable, y eso ya lo hace la raíz.
enHtml = enHtml.replace(/\s*<script[^>]*registerSW\.js[^>]*><\/script>/, '')

await mkdir(resolve(dist, 'en'), { recursive: true })
await writeFile(resolve(dist, 'en', 'index.html'), page('en', enHtml, en.description), 'utf8')

const count = sources.apps.filter((a) => !a.deprecated).length
console.log(`✓ index.html and en/index.html prerendered (${count} apps)`)
