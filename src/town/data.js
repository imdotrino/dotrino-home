/* Qué hay en el pueblo y cómo se busca, en los dos idiomas. Los nombres, logos, textos y
   direcciones salen del catálogo (src/data/apps.ts); los títulos de las guías son los del wiki. */
import { apps, canUse } from '../data/apps'
import { stateText } from '../data/state'
import { wikiUrl } from '../wiki'
import { messages } from '../i18n'
import { DISTRICTS, SHORT } from './places.js'

export let lang = 'es'
export const setLang = (l) => { lang = l }

const strip = (html) => html.replace(/<[^>]+>/g, '')
const EN_NAME = { Contraseñas: 'Passwords', 'Escritorio remoto': 'Remote desktop', Nombres: 'Names', Perfil: 'Profile', Instalar: 'Install', 'Mi IP': 'My IP', 'Contador Pádel': 'Padel scoreboard', 'Contador Ecuavóley': 'Ecuavóley scoreboard', Grabadora: 'Recorder', Cancionero: 'Songbook' }
SHORT.en = { ...SHORT.es, 'Escritorio remoto': 'Desktop', 'Contador Pádel': 'Padel','QR Generator': 'QR Maker' }

/* Colores del toldo de la tarjeta, por barrio. */
const AWNING = { taller: ['#2d7f9c', '#f2fbff'], maquina: ['#3e6473', '#eef7f7'], tuyo: ['#a9803d', '#fff8e6'], dia: ['#d8574a', '#fff1dc'], juegos: ['#7a3fd0', '#ffe9f8'], deporte: ['#3f9a4e', '#fbffe8'], conversa: ['#e7a93a', '#fff6e0'] }

export const places = DISTRICTS.flatMap((d) => d.apps.flatMap(([name, id, kes, ken, tes, ten, guide]) => {
  // Si el catálogo retira una app o le cambia el nombre, su lote queda vacío y el pueblo abre igual.
  const app = apps.find((x) => x.name === name && !x.deprecated)
  if (!app) { console.warn('[town] app_not_in_catalog', name); return [] }
  return { id, app, district: d, kind: { es: kes, en: ken }, title: { es: tes, en: ten }, guide, colors: AWNING[d.id] }
}))
places.push({ id: 'library', kind: { es: 'La biblioteca', en: 'The library' }, title: { es: 'Todas las guías, en un solo lugar', en: 'Every guide, in one place' }, colors: ['#00658c', '#eef7fb'] })

/** Cómo está el local, según el catálogo: 'wip' en obra, 'outdated' en reparación, '' abierto. */
export const stateOf = (p) => (p.app?.outdated ? 'outdated' : p.app?.wip ? 'wip' : '')
/** El aviso de su estado, corto (`tag`) y completo (`note`), o nada. */
export const noticeOf = (p) => p.app && stateText(p.app, lang)
/** ¿Tiene algo que usar? Esos locales encienden su luz. */
export const usable = (p) => !!p.app && canUse(p.app)
export const lamps = places.filter(usable)

export const betaText = () => messages[lang].apps.androidBeta
export const placeOf = (id) => places.find((p) => p.id === id)
export const nameOf = (p) => (p.app ? (lang === 'en' && EN_NAME[p.app.name]) || p.app.name : lang === 'en' ? 'Library' : 'Biblioteca')
export const shortOf = (p) => (p.app && SHORT[lang][p.app.name]) || nameOf(p)
/** Las primeras frases de la ficha, hasta que alcancen para entender la app. */
export const textOf = (p) => {
  // Las fichas del catálogo traen rayas largas: aquí se leen como paréntesis o dos puntos.
  const all = strip(p.app.desc[lang]).replace(/\s*[—–]\s*([^—–.]+?)\s*[—–](?=[\s,.;:])/g, ' ($1)').replace(/\s*[—–]\s*/g, ': ').split(/(?<=[.!])\s+(?=[A-ZÁÉÍÓÚ¿¡])/)
  let t = all[0]; for (let i = 1; i < all.length && t.length + all[i].length < 210; i++) t += ' ' + all[i]
  return t.length > 330 ? t.slice(0, t.lastIndexOf(' ', 300)) + '…' : t
}

/* ── Guías: [título es, título en] ── */
const G = {
  'empezar/que-es': ['Qué es Dotrino', 'What is Dotrino'], 'empezar/crear-cuenta': ['Cómo crear una cuenta', 'How to create an account'],
  'empezar/otros-dispositivos': ['Cómo usar tu cuenta en otros dispositivos', 'How to use your account on other devices'], 'empezar/instalar-apps': ['Instalar una app en tu teléfono', 'Install an app on your phone'],
  'empezar/identidad': ['Tu identidad y tus perfiles', 'Your identity and your profiles'], 'empezar/como-viaja': ['Cómo viaja lo que compartes', 'How what you share travels'],
  'empezar/privacidad': ['Cómo se protege lo tuyo', 'How your data is kept private'], 'empezar/politica-de-privacidad': ['Política de privacidad', 'Privacy policy'],
  'empresa/que-es': ['Qué es Dotrino Enterprise', 'What is Dotrino Enterprise'], 'empresa/como-empezar': ['Cómo empezar en tu empresa', 'Getting started in your company'],
  'vault/modelo': ['El modelo: perfil, acta y llaves', 'The model: profile, record, keys'], 'vault/instalacion': ['Instalación: elige tu vía', 'Install: pick your path'],
  'vault/emparejar': ['Emparejar un aparato', 'Pairing a device'], 'vault/aprobacion': ['Aprobación desde el teléfono', 'Phone approval'],
  'desarrollo/contribuir': ['Contribuir', 'Contributing'],
  'apps/mensajeria': ['Chat y Messenger', 'Chat and Messenger'], 'apps/temp': ['Temp: mensajes de 60 segundos', 'Temp: 60-second messages'], 'apps/eco': ['Eco: publicar en tu zona', 'Eco: posting in your area'],
  'apps/here': ['here: tu ubicación en vivo', 'here: your live location'], 'apps/trueque': ['Trueque: anuncios cerca de ti', 'Trueque: listings near you'], 'apps/compartir-archivos': ['QRShare: pasar archivos', 'QRShare: moving files'],
  'apps/qr': ['Leer y crear códigos QR', 'Reading and creating QR codes'], 'apps/wallet': ['Wallet: tarjetas, eventos y contactos', 'Wallet: cards, events and contacts'], 'apps/realidad-aumentada': ['AR: tus obras cobran vida', 'AR: your works come alive'],
  'apps/gastos': ['Ingresos y gastos del mes', 'Monthly income and expenses'], 'apps/notas': ['Notas en todos tus aparatos', 'Notes on all your devices'], 'apps/cancionero': ['Cancionero con acordes', 'Songbook with chords'],
  'apps/facturacion': ['Facturación electrónica (SRI)', 'Electronic invoicing (SRI)'], 'apps/grabadora': ['Grabadora', 'Recorder'], 'apps/perfil': ['Perfil y calificaciones', 'Profile and ratings'],
  'apps/juegos': ['Los juegos', 'The games'], 'apps/deporte': ['Deporte: marcadores y timer', 'Sport: scoreboards and timer'], 'apps/utilidades': ['Utilidades: Base64, Mi IP y Favicon', 'Utilities: Base64, My IP and Favicon'],
  'apps/iatosvg': ['iatosvg: Illustrator a SVG', 'iatosvg: Illustrator to SVG'], 'apps/android': ['Android Launcher', 'Android Launcher'],
  'herramientas/instalar': ['El instalador de Dotrino', 'The Dotrino installer'], 'herramientas/contrasenas': ['Gestor de contraseñas', 'Password manager'], 'herramientas/inspector': ['Inspector: contraseñas a la vista', 'Inspector: passwords in plain sight'],
  'herramientas/terminal': ['Terminal: tu computadora desde el teléfono', 'Terminal: your computer from your phone'], 'herramientas/escritorio-remoto': ['Escritorio remoto', 'Remote desktop'],
  'herramientas/ia': ['Asistentes de IA en tu máquina', 'AI assistants on your machine'], 'herramientas/tunel': ['El túnel', 'The tunnel'], 'herramientas/contenido': ['Content: tus audios en tu computadora', 'Content: your audio on your computer'],
}
const at = () => (lang === 'en' ? 1 : 0)
export const guideOf = (slug) => ({ title: G[slug][at()], url: wikiUrl(slug, lang) })

const SHELVES = [
  [['Para empezar', 'Getting started'], ['empezar/que-es', 'empezar/crear-cuenta', 'empezar/otros-dispositivos', 'empezar/instalar-apps']],
  [['Lo tuyo, protegido', 'Your things, protected'], ['empezar/privacidad', 'empezar/como-viaja', 'empezar/identidad', 'empezar/politica-de-privacidad']],
  [['La bóveda', 'The vault'], ['vault/instalacion', 'vault/emparejar', 'vault/aprobacion', 'vault/modelo']],
  [['Las apps', 'The apps'], ['apps/mensajeria', 'apps/compartir-archivos', 'apps/cancionero', 'apps/trueque', 'apps/juegos', 'apps/gastos', 'apps/notas', 'apps/wallet']],
  [['Para tu máquina', 'For your machine'], ['herramientas/instalar', 'herramientas/terminal', 'herramientas/contrasenas', 'herramientas/ia']],
  [['Para tu empresa y tu código', 'For your company and your code'], ['empresa/que-es', 'empresa/como-empezar', 'desarrollo/contribuir']],
]
export const shelves = () => SHELVES.map(([n, list]) => ({ name: n[at()], books: list.map(guideOf) }))

/* ── Buscar ── */
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const STOP = new Set(('a al algo alguien con como cual cuando de del el ella en es esta este hacer la las lo los me mi mis necesito nos o para pero por puedo que quiero se ser si sin su sus te tener tengo tu un una uno unos y ya hay app apps aplicacion ver otra otro ' +
  'an and any are can do for from get have how i in is it my need of on or our some something someone somebody that the this to use want what where with you your').split(' '))
const words = (s) => plain(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w))
const stem = (w) => (w.length > 5 ? w.slice(0, Math.max(4, w.length - 3)) : w.length > 4 ? w.slice(0, 4) : w)

/* Cómo lo pide la gente, que casi nunca es como lo dice la ficha. */
const SAID = {
  songbook: 'cancion canciones musica guitarra acordes tocar cantar ukelele letra instrumento song songs music guitar chords play sing ukulele lyrics',
  messenger: 'mensaje mensajes escribir escribirle hablar privado whatsapp chatear conversacion secreto message messages write talk private secret text',
  vault: 'boveda guardar guardo mio computadora respaldo seguro nube documentos proteger informacion keep safe backup cloud documents protect store',
  passwords: 'contrasena contrasenas clave claves password passwords olvido entrar login forgot',
  qrshare: 'foto fotos archivo archivos pasar pasarle mandar enviar video celular transferir pesado compartir photo photos file files send share transfer hand',
  offroad: 'jugar juego juegos aburrido aburrida tiempo matar carrera carreras carro camioneta divertir game games bored kill time race racing car truck fun',
  trueque: 'vender vendo regalar comprar mercado barrio usado anuncio cambiar bicicleta sofa sell buy give away market used bike',
  expenses: 'gastos plata dinero cuentas presupuesto ahorrar pagos mes money budget spend spending bills save month',
  notes: 'nota notas apuntar anotar escribir lista recordar note list remember jot', here: 'ubicacion donde familia hijos mapa llegar location family kids map',
  gymbro: 'gimnasio ejercicio entrenar rutina descanso gym exercise workout training rest', chess: 'ajedrez chess', sudoku: 'sudoku numeros numbers', cuarenta: 'naipes cartas cuarenta baraja cards deck',
  cards: 'cartas inventar cards invent', recorder: 'grabar voz audio microfono record voice microphone', qrgenerator: 'crear qr wifi create make', qrreader: 'leer escanear qr read scan',
  terminal: 'terminal consola servidor codigo console server code', remote: 'escritorio remoto ventana pantalla desktop remote window screen', facturero: 'factura facturas sri invoice invoices', wallet: 'entradas boleto tarjeta embarque cupon ticket tickets pass coupon boarding',
  padel: 'padel marcador torneo score tournament', ecuavoley: 'ecuavoley voley marcador volleyball score', diamonds: 'diamantes gemas gems', critters: 'monstruos bichos monsters', trivia: 'trivia preguntas quiz questions', gridgame: 'construir bloques mundo build blocks world',
  chat: 'chat salas gente conocer rooms people meet', temp: 'temporal copiar borrar temporary copy paste delete', eco: 'publicar zona barrio noticias post area neighborhood', ar: 'cuadro cobra vida realidad aumentada painting augmented',
  names: 'nombre dominio direccion name domain address', profile: 'perfil foto cuenta profile picture account', reputation: 'confianza opinion calificar trust rating review', install: 'instalar installer install',
  inspector: 'expuestas filtradas seguridad exposed leaked security', tunnel: 'localhost puerto tunel port', content: 'pesados grandes videos large heavy', middlebot: 'empresa ia company ai', telegram: 'telegram bot claude ia ai', launcher: 'android inicio esconder home hide',
  myip: 'ip vpn internet conexion connection', base64: 'base64 codificar encode decode', favicon: 'favicon icono icon', iatosvg: 'illustrator svg ai vector',
}

let cache = {}
/* Las apps nuevas que todavía no tienen local: se encuentran igual, y se abren por su ficha. */
const loose = apps.filter((a) => !a.deprecated && !places.some((p) => p.app === a)).map((app) => { const line = (l) => strip(app.desc[l]).split(/(?<=[.!])\s/)[0]; return { id: 'app:' + app.name, app, district: null, kind: { es: '', en: '' }, title: { es: line('es'), en: line('en') } } })
export const retired = () => apps.filter((a) => a.deprecated).map((app) => ({ app, name: app.name, logo: app.logo }))
/** Todas las apps, cada una con su local. */
export const catalog = () => cache[lang] ||= [...places.filter((p) => p.app), ...loose].map((p) => ({
  id: p.id, place: p, app: p.app, state: stateOf(p), name: nameOf(p), url: p.app.url, logo: p.app.logo, line: p.title[lang],
  said: words(SAID[p.id] || '').map(stem), title: words(`${p.app.name} ${nameOf(p)}`).map(stem),
  body: words(`${strip(p.app.desc[lang])} ${p.title[lang]} ${p.kind[lang]}`).map(stem),
}))
export const guides = () => shelves().flatMap((s) => s.books.map((k) => ({ ...k, shelf: s.name, key: words(k.title).map(stem) })))

const hits = (list, w) => list.some((x) => x === w || (w.length > 3 && x.startsWith(w)) || (x.length > 3 && w.startsWith(x)))
export function searchApps (query) {
  const q = words(query).map(stem)
  if (!q.length) return []
  return catalog().map((c) => ({ c, score: q.reduce((n, w) => n + (hits(c.title, w) ? 9 : 0) + (hits(c.said, w) ? 6 : 0) + (hits(c.body, w) ? 1.5 : 0), 0) })).filter((r) => r.score > 1.4).sort((a, b) => b.score - a.score)
}
export function searchGuides (query) {
  const q = words(query).map(stem)
  return guides().map((g) => ({ g, score: q.filter((w) => hits(g.key, w)).length })).filter((r) => r.score).sort((a, b) => b.score - a.score).map((r) => r.g)
}

/* ── El gato recomienda mal, Claudio corrige ── */
export const needs = () => (lang === 'en'
  ? ['Hand someone a photo', 'Write in private', 'Play a song', 'Sell something I don’t use', 'Kill some time', 'Keep my things on my computer']
  : ['Pasarle una foto a alguien', 'Escribir en privado', 'Tocar una canción', 'Vender algo que no uso', 'Matar el tiempo', 'Guardar lo mío en mi computadora'])

const WRONG = {
  es: [
    ['gymbro', 'Eso se arregla con GymBro. Tres rondas, y si te sigue doliendo, cuatro.', 'es un reloj para el gimnasio'],
    ['offroad', 'Offroad. Te subes a la camioneta, aceleras, y el problema se queda atrás.', 'es un juego de carreras'],
    ['ecuavoley', 'Contador de Ecuavóley. No preguntes. El que lleva los puntos manda.', 'es un marcador'],
    ['songbook', 'Cancionero. Le cantas, llora, y te resuelve la vida.', 'es para tocar canciones'],
    ['sudoku', 'Sudoku. A mí me funcionó, y yo no sé contar.', 'es un juego de números'],
    ['trueque', 'Véndelo todo en Trueque. Sin cosas no hay problemas.', 'es para anunciar cosas cerca de ti'],
  ],
  en: [
    ['gymbro', 'GymBro fixes that. Three rounds, and if it still hurts, four.', 'is a timer for the gym'],
    ['offroad', 'Offroad. Get in the truck, step on it, and leave the problem behind.', 'is a racing game'],
    ['ecuavoley', 'The ecuavóley scoreboard. Don’t ask. Whoever keeps score is in charge.', 'is a scoreboard'],
    ['songbook', 'Songbook. You sing to them, they cry, and your life is sorted.', 'is for playing songs'],
    ['sudoku', 'Sudoku. It worked for me, and I can’t count.', 'is a number game'],
    ['trueque', 'Sell everything on Trueque. No things, no problems.', 'is for listing things near you'],
  ],
}
let turn = 0
export function askCat (query) {
  const en = lang === 'en', found = searchApps(query)[0]
  if (!found) {
    return en
      ? { cat: 'That doesn’t exist. And if I haven’t seen it, you don’t need it.', claudio: 'I couldn’t find an app for that. Try other words, or look at the full list.', right: null }
      : { cat: 'Eso no existe. Y si yo no lo he visto, no te hace falta.', claudio: 'No encontré una app para eso. Prueba con otras palabras, o mira la lista completa.', right: null }
  }
  const right = found.c, warn = !usable(right) ? (en ? ' It’s still a design, so there’s nothing to use yet.' : ' Todavía es un diseño, así que no hay nada que usar.') : right.state === 'wip' ? (en ? ' It’s still in development, so it may fail or change.' : ' Todavía está en desarrollo, así que puede fallar o cambiar.') : right.state ? (en ? ' It’s being repaired, so something may fail.' : ' Está en reparación, así que algo puede fallar.') : ''
  const options = WRONG[lang].filter(([id]) => id !== right.id && placeOf(id))
  const [id, line, is] = options[turn++ % options.length], t = right.line.charAt(0).toLowerCase() + right.line.slice(1)
  const works = stateOf(placeOf(id)) ? (en ? ' It’s still under construction. Details.' : ' Todavía está en obra. Detalles.') : ''
  return { cat: line + works, claudio: en ? `${nameOf(placeOf(id))} ${is}. What you need is ${right.name}: ${t}.${warn}` : `${nameOf(placeOf(id))} ${is}. Lo que buscas es ${right.name}: ${t}.${warn}`, right }
}

/* ── Textos de la pantalla ── */
const T = {
  es: {
    welcome: 'Bienvenidos a Dotrino', hintMouse: 'Cada local es una app. Haz clic en uno para entrar, o camina con las flechas.', hintTouch: 'Cada local es una app. Toca uno para entrar, o el suelo para caminar.',
    find: 'Buscar una app o una guía', findShort: 'Buscar', findPh: 'Busca una app o una guía', closeFind: 'Cerrar el buscador', lights: (n, m) => `${n} de ${m} luces`, lightsOn: (n, m) => `${n} de ${m} luces encendidas`,
    zoomIn: 'Acercar', zoomOut: 'Alejar', whole: 'Ver todo el pueblo', me: 'Volver a tu muñequito', shops: 'Locales del pueblo', cat: 'El gato', catAsk: '¿Qué necesitas?', enter: (n) => `Entrar a ${n}`, enterLib: 'Entrar a la biblioteca',
    use: (n) => `Usar ${n}`, guide: 'Guía', lit: 'Ya probaste esta app: su luz está encendida', leave: 'Salir del local', pickBook: 'Elige un libro y se abre su guía',
    talkTo: 'Hablar con el gato', endTalk: 'Terminar la conversación', askPh: 'Con tus palabras',askLabel: 'Qué necesitas', ask: 'Preguntar', again: 'Preguntar otra cosa', hi: 'Dime qué necesitas. Conozco cada app de este pueblo y nunca me equivoco.', hi2: 'A ver, otra. Pregunta lo que sea, yo lo sé todo.',
    take: 'Llévame', open: (n) => `Abrir ${n}`, openShort: 'Abrir', all: 'Ver todas las apps', apps: 'Apps', guides: 'Guías', none: 'No encontré nada con esas palabras. Borra la búsqueda para ver todas las apps.',
    litUp: (n, k) => `Encendiste la luz de ${n}. Faltan ${k}.`, litAll: 'Encendiste todo el pueblo.', outside: 'Esa casa es parte del paisaje. Las apps están en los locales con letrero.', recover: 'La tarjeta gráfica soltó el pueblo. Recuperándolo.', crawl: 'El pueblo va lento en este equipo. Con el buscador llegas directo a cualquier app.', scene: 'El pueblo de Dotrino, con un local por cada app',
    about: 'Qué es', more: 'Más', list: 'Ver como lista', recents: 'Abiertas hace poco', others: 'Otras apps', retired: 'Retiradas', android: 'Para Android',
  },
  en: {
    welcome: 'Welcome to Dotrino', hintMouse: 'Every shop is an app. Click one to go in, or walk with the arrow keys.', hintTouch: 'Every shop is an app. Tap one to go in, or the ground to walk.',
    find: 'Search for an app or a guide', findShort: 'Search', findPh: 'Search for an app or a guide', closeFind: 'Close search', lights: (n, m) => `${n} of ${m} lights`, lightsOn: (n, m) => `${n} of ${m} lights on`,
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', whole: 'See the whole town', me: 'Back to your little figure', shops: 'Shops in town', cat: 'The cat', catAsk: 'What do you need?', enter: (n) => `Go into ${n}`, enterLib: 'Go into the library',
    use: (n) => `Use ${n}`, guide: 'Guide', lit: 'You’ve tried this app: its light is on', leave: 'Leave the shop', pickBook: 'Pick a book and its guide opens',
    talkTo: 'Talk to the cat', endTalk: 'End the conversation', askPh: 'In your own words',askLabel: 'What you need', ask: 'Ask', again: 'Ask something else', hi: 'Tell me what you need. I know every app in this town and I’m never wrong.', hi2: 'Go on, another one. Ask me anything, I know it all.',
    take: 'Take me there', open: (n) => `Open ${n}`, openShort: 'Open', all: 'See all the apps', apps: 'Apps', guides: 'Guides', none: 'Nothing matches those words. Clear the search to see every app.',
    litUp: (n, k) => `You turned on the light at ${n}. ${k} to go.`, litAll: 'You lit up the whole town.', outside: 'That house is just scenery. The apps are in the shops with a sign.', recover: 'The graphics card let go of the town. Getting it back.', crawl: 'The town is slow on this device. Search takes you straight to any app.', scene: 'The town of Dotrino, with one shop for each app',
    about: 'What it is', more: 'More', list: 'View as a list', recents: 'Opened recently', others: 'Other apps', retired: 'Retired', android: 'For Android',
  },
}
export const t = (k, ...a) => { const v = T[lang][k]; return typeof v === 'function' ? v(...a) : v }
