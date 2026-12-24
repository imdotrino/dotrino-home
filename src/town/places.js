/* El plano: qué app va en qué barrio, cómo se llama su local y su guía. Una fila por app.
   [app del catálogo, id, local es, local en, título es, título en, guía del wiki] */
export const SHORT = { es: { 'Dotrino Messenger': 'Messenger', 'Dotrino Vault': 'Vault', 'Dotrino Terminal': 'Terminal', 'Escritorio remoto': 'Escritorio', 'Dotrino Tunnel': 'Tunnel', 'Android Launcher': 'Launcher', 'Favicon Generator': 'Favicon', 'QR Generator': 'QR Maker', 'Dotrino Chess': 'Chess', 'Dotrino Chat': 'Chat', 'Cuarenta (40)': 'Cuarenta', 'Contador Pádel': 'Pádel', 'Contador Ecuavóley': 'Ecuavóley', 'GymBro Timer': 'GymBro' }, en: {} }
export const DISTRICTS = [
  { id: 'taller', roof: ['#2f7fae', '#3f98bd'], es: 'El taller', en: 'The workshop', tint: ['#4f8fb0', '#6fa6b8', '#3f7a9c', '#88b4c0'], rows: [[-4, 0], [-4, 1]], per: 4, apps: [
    ['QRShare', 'qrshare', 'Encomiendas', 'Parcel office', 'Pásale una foto o un archivo a alguien', 'Hand someone a photo or a file', 'apps/compartir-archivos'],
    ['QR Reader', 'qrreader', 'El detective de códigos', 'The code detective', 'Lee un código QR y mira qué trae antes de abrirlo', 'Read a QR code and see what it holds before opening it', 'apps/qr'],
    ['QR Generator', 'qrgenerator', 'La imprenta de QR', 'The QR press', 'Crea un QR de un enlace, tu Wi-Fi o un contacto', 'Make a QR from a link, your Wi-Fi or a contact', 'apps/qr'],
    ['AR', 'ar', 'La galería', 'The gallery', 'Haz que un cuadro o una foto cobre vida', 'Bring a painting or a photo to life', 'apps/realidad-aumentada'],
    ['Base64', 'base64', 'El traductor', 'The translator', 'Pasa textos y archivos a Base64, y al revés', 'Turn text and files into Base64, and back', 'apps/utilidades'],
    ['iatosvg', 'iatosvg', 'El estudio de diseño', 'The design studio', 'Convierte tus archivos de Illustrator a SVG', 'Convert your Illustrator files to SVG', 'apps/iatosvg'],
    ['Favicon Generator', 'favicon', 'El taller de íconos', 'The icon shop', 'Crea el ícono de tu sitio desde una imagen', 'Make your site icon from an image', 'apps/utilidades'],
    ['Mi IP', 'myip', 'El observatorio', 'The observatory', 'Mira tu dirección de internet y tu conexión', 'See your internet address and your connection', 'apps/utilidades'],
  ] },
  { id: 'maquina', roof: ['#4a8088', '#3f6d7a'], es: 'Tu máquina', en: 'Your machine', tint: ['#6c8a8f', '#5d7a88', '#7f9a90', '#526f7c'], rows: [[-4, 2], [-4, 3], [-4, 4]], per: 3, apps: [
    ['Dotrino Terminal', 'terminal', 'La sala de control', 'The control room', 'Usa la terminal de tu computadora desde el teléfono', 'Use your computer’s terminal from your phone', 'herramientas/terminal'],
    ['Escritorio remoto', 'remote', 'El mirador', 'The lookout', 'Usa las ventanas de tu computadora desde otro aparato', 'Use your computer’s windows from another device', 'herramientas/escritorio-remoto'],
    ['Instalar', 'install', 'La ferretería', 'The hardware store', 'Instala cualquier herramienta con un solo comando', 'Install any tool with a single command', 'herramientas/instalar'],
    ['Inspector', 'inspector', 'El inspector', 'The inspector', 'Descubre qué contraseñas tienes a la vista', 'Find which passwords are in plain sight', 'herramientas/inspector'],
    ['Dotrino Tunnel', 'tunnel', 'El túnel', 'The tunnel', 'Muestra en internet algo que corre en tu computadora', 'Show the internet something running on your computer', 'herramientas/tunel'],
    ['Content', 'content', 'La bodega', 'The warehouse', 'Comparte archivos pesados desde tu computadora', 'Share large files from your own computer', 'herramientas/contenido'],
    ['Middlebot', 'middlebot', 'La aduana', 'Customs', 'Que nada sensible de tu empresa llegue a una IA', 'So nothing sensitive from your company reaches an AI', 'herramientas/ia'],
    ['Telegram Bot', 'telegram', 'El telégrafo', 'The telegraph', 'Habla con tu asistente de IA desde Telegram', 'Talk to your AI assistant from Telegram', 'herramientas/ia'],
    ['Android Launcher', 'launcher', 'La casa del teléfono', 'The phone house', 'Ordena el inicio de tu Android y esconde apps', 'Tidy your Android home screen and hide apps', 'apps/android'],
  ] },
  { id: 'tuyo', roof: ['#cf9f3c', '#b98a2e'], es: 'Lo tuyo', en: 'Yours', tint: ['#c9b48c', '#b8a98f', '#d2c0a0', '#a99f92'], rows: [[-1, 2], [-1, 3]], per: 3, apps: [
    ['Contraseñas', 'passwords', 'La cerrajería', 'The locksmith', 'Guarda tus contraseñas en tu propia bóveda', 'Keep your passwords in your own vault', 'herramientas/contrasenas'],
    ['Dotrino Vault', 'vault', 'El banco', 'The bank', 'Ten tu bóveda en tu propia computadora', 'Keep your vault on your own computer', 'vault/modelo'],
    ['Perfil', 'profile', 'El retratista', 'The portrait studio', 'Administra tus perfiles, tu nombre y tu foto', 'Manage your profiles, name and photo', 'apps/perfil'],
    ['Nombres', 'names', 'El registro civil', 'The name registry', 'Reserva un nombre fácil que lleve a tu cuenta', 'Get an easy name that leads to your account', 'empezar/identidad'],
    ['Wallet', 'wallet', 'La marroquinería', 'The leather shop', 'Guarda entradas, pases, eventos y contactos', 'Keep tickets, passes, events and contacts', 'apps/wallet'],
    ['Reputation', 'reputation', 'La plaza de la confianza', 'The trust hall', 'Mira qué opina la gente en la que confías', 'See what the people you trust think', 'apps/perfil'],
  ] },
  { id: 'dia', roof: ['#c4503a', '#a8432f'], es: 'El día a día', en: 'Day to day', tint: ['#cf7d5e', '#d99a6c', '#c46a58', '#e0b07e'], rows: [[-2, 4]], per: 5, apps: [
    ['Notes', 'notes', 'La papelería', 'The stationer', 'Toma notas y encuéntralas en todos tus aparatos', 'Take notes and find them on all your devices', 'apps/notas'],
    ['Expenses', 'expenses', 'La contadora', 'The accountant', 'Lleva tus ingresos y gastos del mes', 'Keep track of your monthly income and expenses', 'apps/gastos'],
    ['Cancionero', 'songbook', 'La peña', 'The music bar', 'Toca tus canciones con los acordes encima', 'Play your songs with the chords on top', 'apps/cancionero'],
    ['Grabadora', 'recorder', 'La radio', 'The radio station', 'Graba audio de buena calidad en tu aparato', 'Record good quality audio on your device', 'apps/grabadora'],
    ['Facturero', 'facturero', 'La oficina de facturas', 'The invoice office', 'Emite facturas electrónicas del SRI', 'Issue electronic invoices for Ecuador’s SRI', 'apps/facturacion'],
  ] },
  { id: 'juegos', roof: ['#7b4fc0', '#a04fb5'], es: 'Los juegos', en: 'The games', tint: ['#7d5bb8', '#a65a9c', '#5f5cb5', '#b8607f'], rows: [[2, 0], [2, 1], [2, 2]], per: 4, apps: [
    ['Dotrino Chess', 'chess', 'El club de ajedrez', 'The chess club', 'Juega ajedrez en línea con quien quieras', 'Play chess online with anyone', 'apps/juegos'],
    ['Offroad', 'offroad', 'El arcade', 'The arcade', 'Corre en camionetas, como en las máquinas de antes', 'Race trucks like on the old arcade machines', 'apps/juegos'],
    ['Critters', 'critters', 'La guarida', 'The den', 'Colecciona monstruos y arma tu equipo', 'Collect monsters and build your team', 'apps/juegos'],
    ['Diamonds', 'diamonds', 'La joyería', 'The jeweller', 'Combina diamantes y supera tu récord', 'Match diamonds and beat your record', 'apps/juegos'],
    ['Sudoku', 'sudoku', 'La casa de los números', 'The house of numbers', 'Resuelve sudokus en un mapa con niveles', 'Solve sudokus across a map of levels', 'apps/juegos'],
    ['Cuarenta (40)', 'cuarenta', 'La mesa de naipes', 'The card table', 'Juega cuarenta, el de los naipes del Ecuador', 'Play cuarenta, Ecuador’s card game', 'apps/juegos'],
    ['Cards', 'cards', 'La casa de cartas', 'The house of cards', 'Inventa tu juego de cartas y escribe sus reglas', 'Invent a card game and write its rules', 'apps/juegos'],
    ['Trivia', 'trivia', 'El concurso', 'The quiz show', 'Crea una trivia y compártela con un enlace', 'Create a trivia and share it with a link', 'apps/juegos'],
    ['GridGame', 'gridgame', 'La construcción', 'The building site', 'Construye y explora un mundo con otras personas', 'Build and explore a world with other people', 'apps/juegos'],
  ] },
  { id: 'deporte', roof: ['#3f9a5a', '#62a84a'], es: 'El deporte', en: 'Sports', tint: ['#5f9a63', '#7fae5c', '#4c8a72'], rows: [[3, 2]], per: 3, apps: [
    ['Contador Pádel', 'padel', 'El club de pádel', 'The padel club', 'Lleva el marcador y los torneos de pádel', 'Keep score and run padel tournaments', 'apps/deporte'],
    ['Contador Ecuavóley', 'ecuavoley', 'La cancha', 'The court', 'Lleva el marcador del ecuavóley', 'Keep score at ecuavóley', 'apps/deporte'],
    ['GymBro Timer', 'gymbro', 'El gimnasio', 'The gym', 'Mide tus rondas y descansos al entrenar', 'Time your rounds and rests while training', 'apps/deporte'],
  ] },
  { id: 'conversa', roof: ['#e08a2e', '#cf6c30'], es: 'La conversa', en: 'The talk', tint: ['#e0a24a', '#d98a55', '#e6b866', '#cf8f6b'], rows: [[3, 3], [3, 4]], per: 3, apps: [
    ['Dotrino Messenger', 'messenger', 'El correo', 'The post office', 'Escríbele a alguien y que solo esa persona lo lea', 'Write to someone so only they can read it', 'apps/mensajeria'],
    ['Dotrino Chat', 'chat', 'El café', 'The café', 'Conversa en salas públicas o por mensaje directo', 'Talk in public rooms or by direct message', 'apps/mensajeria'],
    ['Temp', 'temp', 'El relojero', 'The clockmaker', 'Pasa un mensaje que se borra a los 60 segundos', 'Pass a message that is deleted after 60 seconds', 'apps/temp'],
    ['Eco', 'eco', 'El pregonero', 'The town crier', 'Publica algo para la gente de tu zona', 'Post something for the people around you', 'apps/eco'],
    ['here', 'here', 'El faro', 'The lighthouse', 'Comparte tu ubicación en vivo con tu familia', 'Share your live location with your family', 'apps/here'],
    ['Trueque', 'trueque', 'El mercado', 'The market', 'Vende, regala o busca algo cerca de ti', 'Sell, give away or find something near you', 'apps/trueque'],
  ] },
]

export const COL = 6.2, ROW = 9.6
/** Columna → x. Entre el centro y los costados hay una avenida más ancha. */
export const colX = (c) => c * COL + Math.sign(c) * (Math.abs(c) > 1 ? 2.6 : 0)
export const rowZ = (r) => -12 + r * ROW
export const BOUNDS = { x0: -39.5, x1: 39.5, z0: -17.5, z1: 33 }
export const PLAZA = { x: 0, z: -4.4 }

/* Columnas: el oeste va de -5 a -2, el centro de -1 a 1, el este de 2 a 5. */
const START = { taller: [-5, -5], maquina: [-5, -5, -5], tuyo: [-1, -1], dia: [-2], juegos: [2, 2, 2], deporte: [3], conversa: [3, 3] }
export const slots = {}
for (const d of DISTRICTS) {
  let i = 0
  d.rows.forEach(([, r], k) => {
    for (let j = 0; j < d.per && i < d.apps.length; j++, i++) slots[d.apps[i][1]] = { x: colX(START[d.id][k] + j), z: rowZ(r), district: d, tint: d.tint[(i * 3 + r) % d.tint.length] }
  })
}
slots.library = { x: 0, z: rowZ(0) + 0.6 }

/* Rótulos pintados en la calle, delante de la primera fila de cada barrio. */
export const roadNames = [
  ['taller', -4 * COL - 2.6 + COL / 2, 0], ['maquina', -4 * COL - 2.6, 2], ['tuyo', 0, 2], ['dia', 0, 4],
  ['juegos', 3.5 * COL + 2.6, 0], ['deporte', 4 * COL + 2.6, 2], ['conversa', 4 * COL + 2.6, 3],
].map(([id, x, r]) => ({ d: DISTRICTS.find((q) => q.id === id), x, z: rowZ(r) + 2.35 }))

/* ── Caminos: una cuadrícula y A* ── */
const S = 0.45, NX = Math.ceil((BOUNDS.x1 - BOUNDS.x0) / S), NZ = Math.ceil((BOUNDS.z1 - BOUNDS.z0) / S)
const wall = new Uint8Array(NX * NZ)
const ix = (x) => Math.max(0, Math.min(NX - 1, Math.floor((x - BOUNDS.x0) / S))), iz = (z) => Math.max(0, Math.min(NZ - 1, Math.floor((z - BOUNDS.z0) / S)))
const cx = (i) => BOUNDS.x0 + (i + 0.5) * S, cz = (k) => BOUNDS.z0 + (k + 0.5) * S
export const blockRect = (x0, x1, z0, z1, pad = 0.34) => { for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) if (cx(i) > x0 - pad && cx(i) < x1 + pad && cz(k) > z0 - pad && cz(k) < z1 + pad) wall[k * NX + i] = 1 }
export const blockDisc = (x, z, r, pad = 0.34) => { for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) if (Math.hypot(cx(i) - x, cz(k) - z) < r + pad) wall[k * NX + i] = 1 }
export const isFree = (x, z) => x > BOUNDS.x0 + 0.5 && x < BOUNDS.x1 - 0.5 && z > BOUNDS.z0 + 0.5 && z < BOUNDS.z1 - 0.5 && !wall[iz(z) * NX + ix(x)]
const clear = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2); for (let i = 1; i < n; i++) if (!isFree(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true }
export function nearestFree (x, z) {
  if (isFree(x, z)) return [x, z]
  let best = null, bd = 1e9
  for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const px = cx(i), pz = cz(k); if (!isFree(px, pz)) continue; const d = Math.hypot(px - x, (pz - z) * (pz > z ? 0.8 : 1.3)); if (d < bd) { bd = d; best = [px, pz] } }
  return best
}
export function findPath (ax, az, bx, bz) {
  [ax, az] = nearestFree(ax, az); [bx, bz] = nearestFree(bx, bz)
  if (clear(ax, az, bx, bz)) return [[bx, bz]]
  const start = iz(az) * NX + ix(ax), goal = iz(bz) * NX + ix(bx), g = new Float32Array(NX * NZ).fill(1e9), from = new Int32Array(NX * NZ).fill(-1), done = new Uint8Array(NX * NZ)
  const gi = goal % NX, gk = (goal / NX) | 0, h = (n) => Math.hypot(n % NX - gi, ((n / NX) | 0) - gk)
  const heap = [[h(start), start]]; g[start] = 0
  const push = (e) => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p } }
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c } } return t }
  while (heap.length) {
    const n = pop()[1]
    if (n === goal) break
    if (done[n]) continue; done[n] = 1
    const i = n % NX, k = (n / NX) | 0
    for (let di = -1; di <= 1; di++) for (let dk = -1; dk <= 1; dk++) {
      if (!di && !dk) continue
      const a = i + di, c = k + dk
      if (a < 0 || c < 0 || a >= NX || c >= NZ) continue
      const m = c * NX + a
      if (wall[m] || (di && dk && (wall[k * NX + a] || wall[c * NX + i]))) continue
      const w = g[n] + (di && dk ? 1.414 : 1); if (w < g[m]) { g[m] = w; from[m] = n; push([w + h(m), m]) }
    }
  }
  if (from[goal] < 0) return [[bx, bz]]
  const cells = []; for (let n = goal; n >= 0 && n !== start; n = from[n]) cells.push([cx(n % NX), cz((n / NX) | 0)])
  cells.reverse(); cells[cells.length - 1] = [bx, bz]
  const out = []; let px = ax, pz = az, i = 0
  while (i < cells.length) { let j = cells.length - 1; while (j > i && !clear(px, pz, ...cells[j])) j--; out.push(cells[j]); [px, pz] = cells[j]; i = j + 1 }
  return out
}
