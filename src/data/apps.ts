/* Catálogo de aplicaciones del ecosistema mostrado en el home. Extraído de
   App.vue. Cada entrada se registra también en el tab "Recientes" cuando el
   usuario la abre (ver ../recents.ts). */

import ssoLogo from '../assets/apps/sso.svg'
import namesLogo from '../assets/apps/names.svg'
import chatLogo from '../assets/apps/chat.svg'
import tempLogo from '../assets/apps/temp.svg'
import messengerLogo from '../assets/apps/messenger.svg'
import qrshareLogo from '../assets/apps/qrshare.svg'
import qrreaderLogo from '../assets/apps/qrreader.svg'
import qrgeneratorLogo from '../assets/apps/qrgenerator.svg'
import base64Logo from '../assets/apps/base64.svg'
import iatosvgLogo from '../assets/apps/iatosvg.svg'
import myipLogo from '../assets/apps/myip.svg'
import chessLogo from '../assets/apps/chess.svg'
import cuarentaLogo from '../assets/apps/cuarenta.svg'
import ecuavoleyLogo from '../assets/apps/ecuavoley.svg'
import padelLogo from '../assets/apps/padel.svg'
import gridgameLogo from '../assets/apps/gridgame.svg'
import gymbroLogo from '../assets/apps/gymbro.svg'
import diamondsLogo from '../assets/apps/diamonds.svg'
import crittersLogo from '../assets/apps/critters.svg'
import hereLogo from '../assets/apps/here.svg'
import faviconLogo from '../assets/apps/favicon.svg'
import androidLauncherLogo from '../assets/apps/android-launcher.svg'
import triviaLogo from '../assets/apps/trivia.svg'
import truequeLogo from '../assets/apps/trueque.svg'
import ecoLogo from '../assets/apps/eco.svg'
import sudokuLogo from '../assets/apps/sudoku.svg'
import offroadLogo from '../assets/apps/offroad.svg'
import tunnelLogo from '../assets/apps/tunnel.svg'
import terminalLogo from '../assets/apps/terminal.svg'
import remoteDesktopLogo from '../assets/apps/remote-desktop.svg'
import iaLogo from '../assets/apps/ia.svg'
import telegramBotLogo from '../assets/apps/telegram-bot.svg'
import middlebotLogo from '../assets/apps/middlebot.svg'
import contentLogo from '../assets/apps/content.svg'
import walletLogo from '../assets/apps/wallet.svg'
import factureroLogo from '../assets/apps/facturero.svg'
import expensesLogo from '../assets/apps/expenses.svg'
import installLogo from '../assets/apps/install.svg'
import inspectorLogo from '../assets/apps/inspector.svg'
import vaultLogo from '../assets/apps/vault.svg'
import profileLogo from '../assets/apps/profile.svg'
import reputationLogo from '../assets/apps/reputation.svg'
import passmanagerLogo from '../assets/apps/passmanager.svg'
import arLogo from '../assets/apps/ar.svg'
import recorderLogo from '../assets/apps/recorder.svg'
import notesLogo from '../assets/apps/notes.svg'
import songbookLogo from '../assets/apps/songbook.svg'
import cardsLogo from '../assets/apps/cards.svg'

// Subcategorías del tab "Juegos": solo / multijugador / configurables.
export type SubKey = 'solo' | 'multi' | 'config'

/* Líneas del ecosistema (CLAUDE.md, "Dotrino Enterprise"): la MISMA arquitectura
   presentada para una persona o para una empresa. No son dos catálogos: la
   mayoría de las apps sirve a las dos líneas; la separación existe sobre todo
   para que la vista de empresa no muestre juegos ni contadores deportivos. */
export type Line = 'personal' | 'enterprise'

export type AppEntry = {
  name: string
  repo: string
  url: string
  logo: string
  cat: 'social' | 'apps' | 'deportes' | 'juegos' | 'android' | 'developers'
  sub?: SubKey
  /* Líneas en las que aparece. Si no se declara, se deduce de `cat`: juegos,
     deportes y Android son solo personales; el resto va en ambas. Declararlo a
     mano solo cuando la deducción no aplique. */
  lines?: Line[]
  desc: { es: string; en: string }
  /* En desarrollo. `true`: ya se puede probar. `'design'`: solo existe la idea y su página, así que no
     se ofrece usarla en ningún sitio (`canUse`). */
  wip?: boolean | 'design'
  /* Retirada: ya no se mantiene. Va al tab «Retiradas», fuera de las demás listas
     (recientes, selección inicial). El texto dice por qué y qué la reemplaza. */
  deprecated?: { es: string; en: string }
  /* Desactualizada: sigue funcionando, pero hay algo en lo que todavía no cumple las
     convenciones del ecosistema (dueño, 2026-10-08: no se declaran excepciones; se marca y
     se corrige). Sale de su categoría y va al tab «En revisión» hasta que se arregle. El
     texto dice qué le falta, en lenguaje llano. Lo que le falta lo lista `dotrino-index`. */
  outdated?: { es: string; en: string }
  apk?: string
  /* La BETA para Android en Google Play (prueba abierta a quien tenga el enlace). Con
     `identity`, la app necesita Identidad Dotrino y se enlaza también. */
  androidBeta?: { url: string; identity?: boolean }
  /* La versión nativa PUBLICADA en las tiendas. Con `identity`, la de Android necesita
     Identidad Dotrino y se enlaza también (en iOS no hace falta, CONVENCIONES §16.2). */
  stores?: { appStore?: string; play?: string; identity?: boolean }
}

/** Identidad Dotrino (Android): guarda las llaves y los perfiles del teléfono para las demás. */
export const IDENTITY_ANDROID_BETA = 'https://play.google.com/apps/internaltest/4699800053552003281'
export const IDENTITY_PLAY = 'https://play.google.com/store/apps/details?id=com.dotrino.identity'

/* Cats que NO tienen lectura de empresa: entretenimiento y el launcher del
   teléfono personal. */
const PERSONAL_ONLY_CATS = ['juegos', 'deportes', 'android']

export const linesOf = (a: AppEntry): Line[] =>
  a.lines ?? (PERSONAL_ONLY_CATS.includes(a.cat) ? ['personal'] : ['personal', 'enterprise'])

/** ¿Hay algo que usar? Las que están en diseño solo tienen una página que cuenta la idea. */
export const canUse = (a: AppEntry): boolean => a.wip !== 'design'

export const inLine =(a: AppEntry, line: Line): boolean => linesOf(a).includes(line)

export const apps: AppEntry[] = [
  {
    name: 'Instalar',
    url: 'https://install.dotrino.com/',
    logo: installLogo,
    repo: 'imdotrino/dotrino-install',
    cat: 'developers',
    desc: {
      es: 'Un comando que deja funcionando en tu computadora cualquier herramienta de Dotrino —la bóveda, la terminal, el túnel—. Si te falta algo, lo baja él, sin pedirte permisos de administrador y sin tocar tu sistema. Linux, macOS y Windows.',
      en: 'One command that gets any Dotrino tool running on your computer —the vault, the terminal, the tunnel—. If something is missing it downloads it, without asking for admin rights and without touching your system. Linux, macOS and Windows.',
    },
  },
  {
    name: 'Nombres',
    url: 'https://names.dotrino.com/',
    logo: namesLogo,
    repo: 'imdotrino/dotrino-names',
    cat: 'apps',
    wip: true,
    desc: {
      es: 'Un nombre que lleva a tu cuenta, en vez del código de letras y números: pide uno gratis (dos palabras, como <code>blue-cat</code>) o reserva el que quieras por año, también un dominio que ya sea tuyo. Y ponle nombre a cada uno de tus aparatos, como <code>laptop.blue-cat.dotrino.com</code>.',
      en: 'A name that leads to your account instead of the letters-and-numbers code: get a free one (two words, like <code>blue-cat</code>) or reserve the one you want per year, including a domain you already own. And name each of your devices, like <code>laptop.blue-cat.dotrino.com</code>.',
    },
  },
  {
    name: 'Entrar con Dotrino',
    url: 'https://sso.dotrino.com/',
    logo: ssoLogo,
    repo: 'imdotrino/dotrino-sso',
    cat: 'developers',
    deprecated: {
      es: 'Retirado el 2026-12-23: ninguna aplicación lo usaba. El servicio está apagado y no se mantiene.',
      en: 'Retired on 2026-12-23: no app was using it. The service is switched off and no longer maintained.',
    },
    desc: {
      es: 'Deja que la gente entre en tu aplicación con la identidad que ya tiene, <strong>sin contraseñas</strong>: pulsa un botón, aprueba en su bóveda y listo. Su llave nunca sale de su dispositivo, y tú no guardas ninguna contraseña que te puedan robar. Se conecta con la librería que ya uses; y si prefieres que no haya nadie en medio, puedes comprobarlo en tu propio servidor o levantar este servicio en tu casa.',
      en: 'Let people into your app with the identity they already have, <strong>with no passwords</strong>: one button, they approve it in their vault, done. Their key never leaves their device, and you keep no password anyone can steal from you. It plugs into whatever library you already use; and if you would rather have nobody in the middle, you can check it on your own server or run this service at home.',
    },
  },
  {
    name: 'Inspector',
    url: 'https://inspector.dotrino.com/',
    logo: inspectorLogo,
    repo: 'imdotrino/dotrino-inspector',
    cat: 'developers',
    desc: {
      es: 'Te enseña qué contraseñas y llaves tienes guardadas <strong>a la vista</strong> en tu computadora —en la configuración de tus proyectos, en el historial de la terminal, en archivos que puede leer cualquiera— ordenadas por lo grave que es tenerlas así, y con los pasos para protegerlas. Solo mira: no edita, no borra y nada de lo que encuentra sale de tu máquina.',
      en: 'It shows you which passwords and keys are sitting <strong>in plain sight</strong> on your computer —in your projects’ settings, in your terminal history, in files anyone can read— sorted by how bad it is to keep them that way, with the steps to protect them. It only looks: no edits, no deletions, and nothing it finds leaves your machine.',
    },
  },
  {
    name: 'Dotrino Vault',
    url: 'https://vault.dotrino.com/',
    logo: vaultLogo,
    repo: 'imdotrino/dotrino-vault',
    cat: 'apps',
    // La app de Dotrino (iOS y Android): aprobar desde el teléfono (Pedidos) y tus perfiles.
    stores: {
      appStore: 'https://apps.apple.com/app/id6817137047',
      play: 'https://play.google.com/store/apps/details?id=com.dotrino.app',
      identity: true,
    },
    desc: {
      es: 'Tu bóveda personal: guarda toda tu información —archivos, contactos, contraseñas y lo que usan tus apps— en un solo lugar seguro, dentro de tu propia computadora. No en la nube de una empresa: en tu máquina, bajo tu control. Tus dispositivos acceden de forma segura y tú decides quién entra. Es un programa que instalas en tu computadora: hay instalador para Linux y, en Windows y macOS, se pone a andar con un comando o con Docker. Con la app Dotrino para iPhone y Android, apruebas desde tu teléfono quién entra. Sin anuncios, sin rastreo.',
      en: 'Your personal vault: keep all your information —files, contacts, passwords and whatever your apps use— in one safe place, on your own computer. Not on a company’s cloud: on your machine, under your control. Your devices connect securely and you decide who gets in. It is a program you install on your computer: there is an installer for Linux and, on Windows and macOS, one command or Docker gets it running. With the Dotrino app for iPhone and Android, you approve from your phone who gets in. No ads, no tracking.',
    },
  },
  {
    name: 'Perfil',
    url: 'https://profile.dotrino.com/',
    logo: profileLogo,
    repo: 'imdotrino/dotrino-profile-app',
    cat: 'apps',
    desc: {
      es: 'Tu identidad en Dotrino: administra tus perfiles, tu nombre, foto y datos, y protégelos con un PIN en este dispositivo. Conecta tu bóveda, revisa tus dispositivos y califica a las personas con las que interactúas (confianza entre usuarios). Sin anuncios, sin rastreo.',
      en: 'Your Dotrino identity: manage your profiles, name, photo and details, and protect them with a PIN on this device. Connect your vault, review your devices and rate the people you interact with (trust between users). No ads, no tracking.',
    },
  },
  {
    name: 'Wallet',
    url: 'https://wallet.dotrino.com/',
    logo: walletLogo,
    repo: 'imdotrino/dotrino-wallet',
    cat: 'apps',
    desc: {
      es: 'Tu billetera digital: guarda eventos (<code>.ics</code>), contactos (<code>.vcf</code>) y pases (<code>.pkpass</code> — tarjetas de embarque, entradas, cupones) como tarjetas, organizadas en pestañas. Impórtalos o créalos, edítalos y compártelos por QR o enlace; exporta a su formato original o ábrelos en la app nativa. Todo en tu propio almacén, sin anuncios ni rastreo.',
      en: 'Your digital wallet: keep events (<code>.ics</code>), contacts (<code>.vcf</code>) and passes (<code>.pkpass</code> — boarding passes, tickets, coupons) as cards, organized in tabs. Import or create them, edit and share via QR or link; export to their original format or open them in the native app. All in your own vault, no ads, no tracking.',
    },
  },
  {
    name: 'AR',
    url: 'https://ar.dotrino.com/',
    logo: arLogo,
    repo: 'imdotrino/dotrino-ar',
    cat: 'apps',
    // Prototipo (2026-10-12): las obras viven en el aparato que las da de alta y todavía
    // no se comparten. Va al tab «En Desarrollo» hasta que se pueda ver la galería de otro.
    wip: true,
    desc: {
      es: 'Apunta la cámara a un cuadro, un cartel o una foto y verás una imagen o un video cobrar vida encima. Tú preparas tus propias obras en tu teléfono: la foto no sale de él. Sin anuncios ni rastreo.',
      en: 'Point the camera at a painting, a poster or a photo and watch an image or a video come alive on top of it. You prepare your own works on your phone: the photo never leaves it. No ads, no tracking.',
    },
  },
  {
    name: 'Expenses',
    url: 'https://expenses.dotrino.com/',
    logo: expensesLogo,
    repo: 'imdotrino/dotrino-expenses',
    cat: 'apps',
    desc: {
      es: 'Lleva tus ingresos y gastos del mes en un calendario. Anota a mano, con una frase como «almuerzo 4.50», dictando o con los avisos del banco de tu correo; programa lo que se repite cada mes y te avisa el día del pago. Si quieres, usa tu propia IA. Todo queda en tu almacén.',
      en: 'Keep your monthly income and expenses in a calendar. Record by hand, with a sentence like “lunch 4.50”, by voice or from your bank’s emails; schedule what repeats every month and get a reminder on the due day. Use your own AI if you want. Everything stays in your storage.',
    },
  },
  {
    name: 'Notes',
    url: 'https://notes.dotrino.com/',
    logo: notesLogo,
    repo: 'imdotrino/dotrino-notes',
    cat: 'apps',
    desc: {
      es: 'Un bloc de notas que te sigue: escribe en el teléfono y sigue en la computadora. Fija las importantes arriba y busca en todas. Tus notas se guardan en tu almacén y viajan cifradas por tu bóveda a tus otros aparatos; un punto verde te dice cuándo están en todos.',
      en: 'A notepad that follows you: write on your phone and continue on your computer. Pin the important ones to the top and search them all. Your notes are kept in your storage and travel encrypted through your vault to your other devices; a green dot tells you when they are on all of them.',
    },
  },
  {
    name: 'Cancionero',
    url: 'https://songbook.dotrino.com/',
    logo: songbookLogo,
    repo: 'imdotrino/dotrino-songbook',
    cat: 'apps',
    desc: {
      es: 'Tu cancionero: los acordes sobre la letra, cambia el tono con un toque y mira cómo se tocan en guitarra, ukelele o cuatro venezolano. La canción avanza sola mientras tocas. Trae tus canciones de smartChord o búscalas en Cifra Club, Ultimate Guitar y LaCuerda. Todo queda en tu almacén.',
      en: 'Your songbook: chords above the lyrics, change the key with one tap and see how to play them on guitar, ukulele or Venezuelan cuatro. The song scrolls by itself while you play. Bring your songs from smartChord or find them on Cifra Club, Ultimate Guitar and LaCuerda. Everything stays in your storage.',
    },
  },
  {
    name: 'Grabadora',
    url: 'https://recorder.dotrino.com/',
    logo: recorderLogo,
    repo: 'imdotrino/dotrino-recorder',
    cat: 'apps',
    desc: {
      es: 'Graba audio con calidad: sin pérdida (WAV de 24 o 16 bit) o comprimido para que ocupe poco. Mira el nivel de cada canal, te avisa si satura, ajusta la ganancia y elige el micrófono. Tus grabaciones se quedan en tu aparato: escúchalas, cámbiales el nombre o descárgalas.',
      en: 'Record good-quality audio: lossless (24 or 16 bit WAV) or compressed so it takes little space. See the level of each channel, get a warning if it clips, adjust the gain and pick the microphone. Your recordings stay on your device: play them, rename them or download them.',
    },
  },
  {
    name: 'Facturero',
    url: 'https://facturero.dotrino.com/',
    logo: factureroLogo,
    repo: 'imdotrino/dotrino-facturero',
    cat: 'apps',
    wip: true,
    desc: {
      es: 'Facturación electrónica del SRI de Ecuador: carga tu firma electrónica, emite la factura y recibe la autorización del SRI. La factura se firma en tu aparato, va directo al SRI y queda guardada en tu almacén; la contraseña de tu firma no se guarda. Imprime el RIDE o descarga los XML del mes. Sin anuncios, sin rastreo.',
      en: 'Electronic invoicing for Ecuador’s SRI: load your electronic signature, issue the invoice and get the SRI’s authorization. The invoice is signed on your device, goes straight to the SRI and is kept in your storage; your signature’s password is never stored. Print the RIDE or download the month’s XML files. No ads, no tracking.',
    },
  },
  {
    name: 'Reputation',
    url: 'https://reputation.dotrino.com/',
    logo: reputationLogo,
    repo: 'imdotrino/dotrino-reputation-app',
    cat: 'social',
    desc: {
      es: 'Calificador de perfiles y redes: deja tu calificación de una persona, un sitio web o una cuenta, y mira lo que opina tu red de confianza. Lo que dicen las personas en las que confías pesa; el ruido de desconocidos, no (así nadie infla su fama con cuentas falsas). También hay preguntas y respuestas; las más útiles según tu red suben. Sin anuncios, sin cookies, sin rastreo.',
      en: 'Ratings for profiles and social accounts: leave your rating of a person, a website or an account, and see what your trusted network thinks. What people you trust say counts; noise from strangers doesn’t (so no one fakes their way to a good name). There are questions and answers too; the ones your network finds useful rise to the top. No ads, no cookies, no tracking.',
    },
  },
  {
    name: 'here',
    url: 'https://here.dotrino.com/',
    logo: hereLogo,
    repo: 'imdotrino/dotrino-here',
    cat: 'social',
    desc: {
      es: 'Comparte tu ubicación en vivo con tus círculos de familia y amigos, privada y efímera. Configura OwnTracks (que hace el seguimiento en segundo plano) contra el pilar geo: cada círculo va cifrado de punta a punta, autorizado por capacidades firmadas desde tu identidad (revocables, con vencimiento) y sin historial. El servidor solo ve datos cifrados; nada de broadcast ni descubrimiento por cercanía.',
      en: 'Share your live location with your family and friends circles, private and ephemeral. Configure OwnTracks (which does the background tracking) against the geo pillar: each circle is end-to-end encrypted, authorized by signed capabilities from your identity (revocable, expiring) and with no history. The server only sees encrypted data; no broadcast, no proximity discovery.',
    },
  },
  {
    name: 'Dotrino Chat',
    url: 'https://chat.dotrino.com/',
    logo: chatLogo,
    repo: 'imdotrino/dotrino-chat',
    cat: 'social',
    desc: {
      es: 'Chat en tiempo real con salas públicas y mensajes directos.',
      en: 'Real-time chat with public rooms and direct messages.',
    },
  },
  {
    name: 'Temp',
    url: 'https://temp.dotrino.com/',
    logo: tempLogo,
    repo: 'imdotrino/dotrino-temp',
    cat: 'social',
    desc: {
      es: 'Un chat sin registro y sin historial para pasarte algo que hay que copiar. Entras a un canal de hasta 3 letras, como <code>temp.dotrino.com/abc</code>, y cada mensaje se borra a los 60 segundos. Ves quién está, con su apodo y el código de su cuenta, y si entra alguien te avisa antes de que envíes nada.',
      en: 'A chat with no sign-up and no history, for passing along something you need to copy. Join a channel of up to 3 letters, like <code>temp.dotrino.com/abc</code>, and every message is deleted after 60 seconds. You see who is there, with their nickname and account code, and if someone joins you are told before you send anything.',
    },
  },
  {
    name: 'Dotrino Messenger',
    url: 'https://messenger.dotrino.com/',
    logo: messengerLogo,
    repo: 'imdotrino/dotrino-messenger',
    cat: 'social',
    androidBeta: { url: 'https://play.google.com/apps/internaltest/4701700199204289743', identity: true },
    desc: {
      es: 'Mensajería privada 1-a-1 con cifrado de extremo a extremo; recibe mensajes aunque estés desconectado. Agrega a alguien con un código o un QR, y te avisa con un trino. En la web y, en beta, como app para Android.',
      en: 'Private one-to-one messaging with end-to-end encryption; receive messages even while you are offline. Add someone with a code or a QR, and it alerts you with a bird trill. On the web and, in beta, as an Android app.',
    },
  },
  {
    name: 'Trueque',
    url: 'https://trueque.dotrino.com/',
    logo: truequeLogo,
    repo: 'imdotrino/dotrino-trueque',
    cat: 'social',
    desc: {
      es: 'Anuncios georreferenciados <strong>efímeros</strong> (vendo / regalo / busco) cerca de ti: descubre por radio con un <strong>radar de proximidad</strong> y cierra el trato por mensaje. Caducan en 24 h y tu ubicación no se guarda.',
      en: 'Georeferenced <strong>ephemeral</strong> listings (sell / give away / looking for) near you: discover by radius with a <strong>proximity radar</strong> and close the deal by message. They expire in 24 h and your location is never stored.',
    },
  },
  {
    name: 'Eco',
    url: 'https://eco.dotrino.com/',
    logo: ecoLogo,
    repo: 'imdotrino/dotrino-eco',
    cat: 'social',
    desc: {
      es: 'Microblogging <strong>efímero y georreferenciado</strong>: publicas un eco (texto, enlaces y tags) y quien lo tenga en su <strong>radio de escucha</strong> lo descubre. A las <strong>24 h muere en la red</strong>. Tu voz, en tu zona, bajo tus reglas.',
      en: 'Ephemeral, <strong>georeferenced microblogging</strong>: post an eco (text, links and tags) and whoever has it in their <strong>listening radius</strong> discovers it. After <strong>24 h it dies on the network</strong>. Your voice, in your radius, under your rules.',
    },
  },
  {
    name: 'QRShare',
    url: 'https://qrshare.dotrino.com/',
    logo: qrshareLogo,
    repo: 'imdotrino/dotrino-qrshare',
    cat: 'apps',
    desc: {
      es: 'Transferencia de archivos directa entre dispositivos, sin pasar por un servidor. Comparte por QR.',
      en: 'Direct device-to-device file transfer, without going through a server. Share by QR.',
    },
  },
  {
    name: 'QR Reader',
    url: 'https://qrreader.dotrino.com/',
    logo: qrreaderLogo,
    repo: 'imdotrino/dotrino-qrreader',
    cat: 'apps',
    desc: {
      es: 'Lector de códigos QR: escanea con la cámara o sube una imagen, mira la información y abre el enlace con un botón. Todo en el navegador, sin subir nada a un servidor.',
      en: 'QR code reader: scan with the camera or upload an image, see the information and open the link with one button. All in the browser, nothing uploaded to a server.',
    },
  },
  {
    name: 'QR Generator',
    url: 'https://qrgenerator.dotrino.com/',
    logo: qrgeneratorLogo,
    repo: 'imdotrino/dotrino-qrgenerator',
    cat: 'apps',
    desc: {
      es: 'Generador de códigos QR: crea un QR de un enlace, texto, red Wi-Fi, contacto o ubicación y descárgalo en PNG o SVG. Todo en el navegador, sin subir nada a un servidor.',
      en: 'QR code generator: create a QR from a link, text, Wi-Fi network, contact or location and download it as PNG or SVG. All in the browser, nothing uploaded to a server.',
    },
  },
  {
    name: 'Base64',
    url: 'https://base64.dotrino.com/',
    logo: base64Logo,
    repo: 'imdotrino/dotrino-base64',
    cat: 'apps',
    desc: {
      es: 'Codifica y decodifica <strong>texto y archivos</strong> en Base64, con soporte para Unicode y una variante <strong>URL-safe</strong>. Codifica un archivo para incrustarlo o decodifica Base64 y descárgalo como archivo. Todo en el navegador, sin subir nada a un servidor.',
      en: 'Encode and decode <strong>text and files</strong> to Base64, with Unicode support and a <strong>URL-safe</strong> variant. Encode a file to embed it, or decode Base64 and download it as a file. All in the browser, nothing uploaded to a server.',
    },
  },
  {
    name: 'iatosvg',
    url: 'https://iatosvg.dotrino.com/',
    logo: iatosvgLogo,
    repo: 'imdotrino/dotrino-iatosvg',
    cat: 'apps',
    desc: {
      es: 'Convierte tus archivos de <strong>Illustrator (.ai)</strong> a <strong>SVG</strong>: capas, degradados, fotos y mesas de trabajo, leídos del archivo original. Añade la carpeta de fotos enlazadas para tenerlas en alta. Todo pasa en tu equipo: tus diseños no se suben a ningún lado.',
      en: 'Convert your <strong>Illustrator (.ai)</strong> files to <strong>SVG</strong>: layers, gradients, photos and artboards, read from the original file. Add the folder of linked photos to get them in full size. Everything happens on your device: your designs are not uploaded anywhere.',
    },
  },
  {
    name: 'Mi IP',
    url: 'https://myip.dotrino.com/',
    logo: myipLogo,
    repo: 'imdotrino/dotrino-myip',
    cat: 'apps',
    desc: {
      es: 'Descubre tu <strong>IP pública</strong> al instante, junto con los datos de tu conexión: país, punto de entrada a la red, cifrado, si usas VPN, tipo de conexión y latencia. También detecta la IP de tu equipo en la red local. Todo se calcula contra la propia infraestructura de Dotrino, sin anuncios ni rastreo.',
      en: 'Find your <strong>public IP</strong> instantly, along with your connection details: country, network entry point, encryption, whether you use a VPN, connection type and latency. It also detects your device’s address on the local network. Everything is computed against Dotrino’s own infrastructure, no ads, no tracking.',
    },
  },
  {
    name: 'Dotrino Chess',
    url: 'https://chess.dotrino.com/',
    logo: chessLogo,
    repo: 'imdotrino/dotrino-chess',
    cat: 'juegos',
    sub: 'multi',
    desc: {
      es: 'Ajedrez online multijugador. Crea partidas públicas o privadas y juega con un lobby en tiempo real.',
      en: 'Online multiplayer chess. Create public or private games and play with a real-time lobby.',
    },
  },
  {
    name: 'Cuarenta (40)',
    url: 'https://cuarenta.dotrino.com/',
    logo: cuarentaLogo,
    repo: 'imdotrino/dotrino-cuarenta',
    cat: 'juegos',
    sub: 'multi',
    desc: {
      es: 'El <strong>Cuarenta</strong>, el juego de naipes tradicional del Ecuador, en línea para <strong>2 ó 4 jugadores</strong>.',
      en: 'The <strong>Cuarenta</strong> (40), Ecuador\'s traditional card game, online for <strong>2 or 4 players</strong>.',
    },
  },
  {
    name: 'Cards',
    url: 'https://cards.dotrino.com/',
    logo: cardsLogo,
    repo: 'imdotrino/dotrino-cards',
    cat: 'juegos',
    wip: true,
    sub: 'config',
    desc: {
      es: 'Juegos de cartas cuyas <strong>reglas escribes tú</strong>: las cartas, los turnos y lo que hace cada carta. Trae <strong>Monstruos</strong>, <strong>Ocho locos</strong> y <strong>Cuarenta</strong> para jugar en un aparato o copiar y cambiar. Tus juegos se guardan en tu almacén.',
      en: 'Card games whose <strong>rules you write</strong>: the cards, the turns and what each card does. Comes with <strong>Monsters</strong>, <strong>Crazy Eights</strong> and <strong>Cuarenta</strong> to play on one device or to copy and change. Your games are kept in your storage.',
    },
  },
  /* "Pronóstico Mundialista" (pronostico.dotrino.com) y "Mundial 2026"
     (mundial.dotrino.com) SE QUITARON DEL CATÁLOGO el 2026-07-29: eran apps
     atadas a un evento puntual (el Mundial 2026) y ya no tiene sentido
     mostrarlas. Los repos, subdominios y logos
     (assets/apps/mundial.svg, mundial-resultados.svg) SE CONSERVAN para
     reutilizarlas en otro campeonato internacional; para volver a listarlas,
     reponé sus imports y sus entradas aquí con `cat: 'deportes'`. */
  {
    name: 'Contador Ecuavóley',
    url: 'https://ecuavoley.dotrino.com/',
    logo: ecuavoleyLogo,
    repo: 'imdotrino/dotrino-ecuavoley-contador',
    cat: 'deportes',
    desc: {
      es: 'Marcador para partidos de ecuavóley: dos paneles táctiles, indicador de saque, deshacer, cambio y reinicio. Gana el primero en llegar a 15.',
      en: 'Scoreboard for ecuavóley matches: two touch panels, serve indicator, undo, switch and reset. First to reach 15 wins.',
    },
  },
  {
    name: 'Contador Pádel',
    url: 'https://padel.dotrino.com/',
    logo: padelLogo,
    repo: 'imdotrino/dotrino-padel-contador',
    cat: 'deportes',
    desc: {
      es: 'Marcador para partidos de pádel con puntuación de tenis (0/15/30/40, juegos y sets), saque, tie-break y punto de oro. Y torneos todos contra todos: parejas que rotan o fijas, al azar o por puntaje, descansos por turnos cuando no hay cancha para todos y tabla en vivo.',
      en: 'Scoreboard for padel matches with tennis scoring (0/15/30/40, games and sets), serve, tie-break and golden point. Plus round-robin tournaments: rotating or fixed partners, random or by score, rests in turns when there are not enough courts, and a live table.',
    },
  },
  {
    name: 'GymBro Timer',
    url: 'https://gymbro.dotrino.com/',
    logo: gymbroLogo,
    repo: 'imdotrino/dotrino-gymbro',
    cat: 'deportes',
    desc: {
      es: 'Timer por intervalos para el gimnasio: define tu tiempo de entrenamiento y de descanso, una cuenta atrás de preparación y el número de rondas. Avisos sonoros, vibración, notificaciones en segundo plano y pantalla siempre encendida. Funciona sin conexión.',
      en: 'Interval timer for the gym: set your work and rest times, a prep countdown and the number of rounds. Sound cues, vibration, background notifications and always-on screen. Works offline.',
    },
  },
  {
    name: 'Diamonds',
    url: 'https://diamonds.dotrino.com/',
    logo: diamondsLogo,
    repo: 'imdotrino/dotrino-diamonds',
    cat: 'juegos',
    sub: 'solo',
    desc: {
      es: 'Juego casual de combinar diamantes (match-3): intercambia gemas adyacentes para alinear 3 o más del mismo color, encadena combos en cascada con multiplicador y supera tu récord. Avisos sonoros, vibración y funcionamiento sin conexión. PWA instalable; la partida y el récord viven solo en tu navegador.',
      en: 'Casual match-3 game: swap adjacent gems to line up 3 or more of the same color, chain cascading combos with a multiplier and beat your high score. Sound cues, vibration and offline support. Installable PWA; your game and high score live only in your browser.',
    },
  },
  {
    name: 'Sudoku',
    url: 'https://sudoku.dotrino.com/',
    logo: sudokuLogo,
    repo: 'imdotrino/dotrino-sudoku',
    cat: 'juegos',
    sub: 'solo',
    desc: {
      es: 'Sudoku con <strong>aventura de niveles</strong>: un mapa con <strong>caminos que se bifurcan</strong> y <strong>jefes</strong> que desbloqueas con <strong>estrellas</strong> (1–3 por nivel según tu rendimiento). Generador propio determinista con <strong>solución única</strong>, cuatro dificultades y <strong>reto diario</strong>. <strong>Comparte un nivel y ganas pistas</strong> consumibles para resolver. Notas a lápiz, detección de errores, deshacer y cronómetro. PWA instalable; tus partidas, tiempos y estrellas viven en tu navegador.',
      en: 'Sudoku with a <strong>level adventure</strong>: a map with <strong>branching paths</strong> and <strong>bosses</strong> you unlock with <strong>stars</strong> (1–3 per level based on your performance). Deterministic generator with a guaranteed <strong>unique solution</strong>, four difficulties and a <strong>daily challenge</strong>. <strong>Share a level to earn</strong> consumable hints to solve. Pencil notes, error detection, undo and a timer. Installable PWA; your games, times and stars live in your browser.',
    },
  },
  {
    name: 'Offroad',
    url: 'https://offroad.dotrino.com/',
    logo: offroadLogo,
    repo: 'imdotrino/dotrino-offroad',
    cat: 'juegos',
    sub: 'solo',
    desc: {
      es: 'Carreras de <strong>camionetas todoterreno</strong> en pixel art, con la <strong>pista entera en pantalla</strong> como en las máquinas de antes: lomas, charcos, nitro y tres rivales. Con los premios mejoras tu camioneta en el <strong>taller</strong> y avanzas por un <strong>mapa de 24 carreras</strong> con caminos que se bifurcan y <strong>jefes</strong> que abres con estrellas. <strong>Reta a un amigo</strong> con un enlace y ganas nitros. Teclado o táctil; PWA instalable que funciona sin conexión.',
      en: '<strong>Off-road truck</strong> racing in pixel art, with the <strong>whole track on screen</strong> like the old arcade machines: jumps, mud, nitro and three rivals. Prize money upgrades your truck in the <strong>garage</strong> as you move through a <strong>24-race map</strong> with branching paths and <strong>bosses</strong> you open with stars. <strong>Challenge a friend</strong> with a link and earn nitros. Keyboard or touch; installable PWA that works offline.',
    },
  },
  {
    name: 'Critters',
    url: 'https://critters.dotrino.com/',
    logo: crittersLogo,
    repo: 'imdotrino/dotrino-critters',
    cat: 'juegos',
    sub: 'solo',
    desc: {
      es: 'Monstruos coleccionables con arena de batalla automática y determinista: arma tus alineaciones, define el rol (atacante/defensa/soporte) y la prioridad de objetivo de cada criatura y deja que peleen solas. Gana la estrategia, no los reflejos: 9 rarezas según el número de partes, elementos que se combinan y acumulan, y fusión para EVOLUCIONAR, REFORZAR o DEVOLUCIONAR (posición, empujes y tipos importan). Campaña infinita por estrellas, invocación y captura. PWA instalable; tu colección vive en tu navegador.',
      en: 'Collectible monsters with a deterministic automatic battle arena: build your lineups, set each critter\'s role (attacker/defense/support) and target priority, and let them fight on their own. Strategy wins, not reflexes: 9 rarities by part count, elements that combine and stack, and fusion to EVOLVE, REINFORCE or DEVOLVE (positioning, knockbacks and types matter). Endless star-based campaign, summoning and capture. Installable PWA; your collection lives in your browser.',
    },
  },
  {
    name: 'Trivia',
    url: 'https://trivia.dotrino.com/',
    logo: triviaLogo,
    repo: 'imdotrino/dotrino-trivia',
    cat: 'juegos',
    sub: 'config',
    desc: {
      es: 'Trivia configurable: pega tu <code>JSON</code> de preguntas (o genéralo con IA desde un prompt listo para copiar), elige un color del que se deriva toda la paleta, modo claro/oscuro, tu logo y fondos para móvil y web. Modos quiz con puntaje, verdadero/falso y flashcards; eliges cuántas preguntas mostrar y publicas un enlace limpio para jugar. PWA instalable; tus trivias viven en tu navegador.',
      en: 'Configurable trivia: paste your <code>JSON</code> of questions (or generate it with AI from a ready-to-copy prompt), pick one color that derives the whole palette, light/dark mode, your logo and backgrounds for mobile and web. Quiz (scored), true/false and flashcard modes; choose how many questions to show and publish a clean link to play. Installable PWA; your trivias live in your browser.',
    },
  },
  {
    name: 'GridGame',
    url: 'https://gridgame.dotrino.com/',
    logo: gridgameLogo,
    repo: 'imdotrino/dotrino-gridgame',
    cat: 'juegos',
    sub: 'multi',
    wip: true,
    desc: {
      es: 'Sandbox multijugador cooperativo en un grid. Mundo subjetivo: cada jugador crea su entorno y se explora un mundo procedural infinito con props, ítems, personajes y enemigos programables.',
      en: 'Cooperative multiplayer sandbox on a grid. Subjective world: each player creates their environment and explores an endless procedural world with programmable props, items, characters and enemies.',
    },
  },
  {
    name: 'Favicon Generator',
    url: 'https://favicon.dotrino.com/',
    logo: faviconLogo,
    repo: 'imdotrino/dotrino-favicon-generator',
    cat: 'apps',
    desc: {
      es: 'Genera favicons e íconos <code>.ico</code> compatibles con Windows a partir de una imagen PNG/JPG, listos para tu sitio o PWA. Todo en el navegador, sin subir nada a un servidor.',
      en: 'Generate favicons and Windows-compatible <code>.ico</code> icons from a PNG/JPG image, ready for your site or PWA. All in the browser, without uploading anything to a server.',
    },
  },
  {
    name: 'Android Launcher',
    url: 'https://android-launcher.dotrino.com/',
    logo: androidLauncherLogo,
    repo: 'imdotrino/dotrino-android-launcher',
    cat: 'android',
    desc: {
      es: 'Reemplaza la pantalla de inicio de tu Android: ordena tus apps de la A a la Z con un índice al costado y te deja <strong>esconder apps</strong> detrás de tu huella o patrón. Sin anuncios, sin rastreo.',
      en: 'Replaces your Android home screen: sorts your apps A to Z with a side index and lets you <strong>hide apps</strong> behind your fingerprint or pattern. No ads, no tracking.',
    },
  },
  {
    name: 'Dotrino Tunnel',
    url: 'https://r.dotrino.com/',
    logo: tunnelLogo,
    repo: 'imdotrino/dotrino-tunnel',
    cat: 'developers',
    desc: {
      es: 'Túnel reverso que corre en tu propia máquina: expón un puerto o servicio local en una URL pública e inspecciona las requests en vivo. Incluye librería + CLI <code>@dotrino/tunnel</code>. Sin cuentas, sin rastreo.',
      en: 'Reverse tunnel that runs on your own machine: expose a local port or service at a public URL and inspect requests live. Includes the <code>@dotrino/tunnel</code> library + CLI. No accounts, no tracking.',
    },
  },
  {
    name: 'Dotrino Terminal',
    url: 'https://terminal.dotrino.com/',
    logo: terminalLogo,
    repo: 'imdotrino/dotrino-terminal',
    cat: 'developers',
    stores: {
      appStore: 'https://apps.apple.com/app/id6819536211',
      play: 'https://play.google.com/store/apps/details?id=com.dotrino.terminal',
      identity: true,
    },
    desc: {
      es: 'Una terminal para tu computadora (Linux y macOS) cuyas ventanas también puedes abrir desde el navegador de tu teléfono o de otro aparato, y retomarlas tal como las dejaste. Solo entran los aparatos que enlaces con tu bóveda, y todo viaja cifrado de punta a punta. Sin cuentas, sin rastreo.',
      en: 'A terminal for your computer (Linux and macOS) whose windows you can also open from the browser on your phone or another device, and pick up right where you left them. Only devices you link to your vault get in, and everything is end-to-end encrypted. No accounts, no tracking.',
    },
  },
  {
    name: 'Escritorio remoto',
    url: 'https://remote-desktop.dotrino.com/',
    logo: remoteDesktopLogo,
    repo: 'imdotrino/dotrino-remote-desktop',
    cat: 'apps',
    wip: true,
    desc: {
      es: 'Usa las ventanas de tu computadora desde el navegador de tu teléfono o de otro aparato tuyo. No envía una foto de la pantalla sino lo que hay en ella —botones, menús y textos—, así que se ve nítido y funciona con una conexión lenta. Solo entran los aparatos que enlaces con tu bóveda, y todo viaja cifrado de punta a punta. Por ahora, computadoras con Linux.',
      en: 'Use your computer’s windows from the browser on your phone or another device of yours. It doesn’t send a picture of the screen but what is on it —buttons, menus and text—, so it looks sharp and works on a slow connection. Only devices you link to your vault get in, and everything is end-to-end encrypted. For now, Linux computers.',
    },
  },
  {
    name: 'Dotrino IA',
    url: 'https://ia.dotrino.com/',
    logo: iaLogo,
    repo: 'imdotrino/dotrino-ia',
    cat: 'developers',
    deprecated: {
      es: 'Retirada el 2026-10-07: <a href="https://terminal.dotrino.com/">Terminal</a> ya hace lo mismo y más (consolas, agentes de IA y la versión nativa). Esta app no se mantiene.',
      en: 'Retired on 2026-10-07: <a href="https://terminal.dotrino.com/">Terminal</a> already does the same and more (consoles, AI agents and the native version). This app is no longer maintained.',
    },
    desc: {
      es: 'Habla desde tu teléfono con los asistentes de IA (como Claude) que corren en <strong>tu</strong> propia computadora: con memoria de la conversación y cifrado de punta a punta. Solo tú entras, con un dispositivo que enlaces a tu vault. Sin cuentas, sin rastreo.',
      en: 'Talk from your phone to the AI assistants (like Claude) running on <strong>your</strong> own computer: with conversation memory and end-to-end encryption. Only you get in, with a device you link to your vault. No accounts, no tracking.',
    },
  },
  {
    name: 'Telegram Bot',
    url: 'https://telegram-bot.dotrino.com/',
    logo: telegramBotLogo,
    repo: 'imdotrino/dotrino-telegram-claude-bot',
    cat: 'developers',
    desc: {
      es: 'Chatea con un asistente de IA (Claude, DeepSeek u otro) desde Telegram, corriendo en <strong>tu</strong> máquina y con memoria de la conversación. Se expone sin abrir puertos ni tocar el router, gracias al túnel <code>@dotrino/tunnel</code>. Solo te responde a ti. Sin cuentas, sin rastreo.',
      en: 'Chat with an AI assistant (Claude, DeepSeek or another) from Telegram, running on <strong>your</strong> machine and remembering the conversation. Exposed with no open ports and no router setup, thanks to the <code>@dotrino/tunnel</code>. It only answers you. No accounts, no tracking.',
    },
  },
  {
    name: 'Middlebot',
    url: 'https://middlebot.dotrino.com/',
    logo: middlebotLogo,
    repo: 'imdotrino/dotrino-middlebot',
    cat: 'developers',
    wip: 'design',
    desc: {
      es: 'La idea: que <strong>no salga información sensible de tu empresa</strong> dentro de una pregunta a una inteligencia artificial. El asistente trabajaría en tu computadora y no le hablaría directo a ninguna IA: lo que preguntes pasaría antes por una máquina que tú designes, que tacharía lo sensible, preguntaría cuando haya dudas y dejaría constancia.',
      en: 'The idea: to keep <strong>your company\'s sensitive information from leaving</strong> inside a question to an artificial intelligence. The assistant would work on your computer and never talk straight to an AI: what you ask would first go through a machine you designate, which would blank out the sensitive parts, ask when in doubt and keep a record.',
    },
  },
  {
    name: 'Content',
    url: 'https://content.dotrino.com/',
    logo: contentLogo,
    repo: 'imdotrino/dotrino-content',
    cat: 'developers',
    wip: true,
    desc: {
      es: 'Guarda y comparte fotos, videos y archivos pesados desde <strong>tu propia computadora</strong>, sin subirlos a la nube de nadie. Entregas solo un enlace y el contenido viaja cifrado, directo de ti a quien lo abre. Sin anuncios, sin rastreo.',
      en: 'Store and share photos, videos and large files from <strong>your own computer</strong>, without uploading them to anyone\'s cloud. You hand out only a link and the content travels encrypted, straight from you to whoever opens it. No ads, no tracking.',
    },
  },
  {
    name: 'Contraseñas',
    url: 'https://pass.dotrino.com/',
    logo: passmanagerLogo,
    repo: 'imdotrino/dotrino-passmanager',
    cat: 'apps',
    desc: {
      es: 'Guarda tus contraseñas y tus códigos de dos pasos <strong>en tu propia bóveda</strong>, no en un servidor ajeno. Cuando entras a un sitio, el navegador recibe la contraseña de ese sitio y nada más — no una copia de todas. Es una extensión para Chrome y Firefox, también en Android, y te llevas tus contraseñas cuando quieras.',
      en: 'Keeps your passwords and two-step codes <strong>in your own vault</strong>, not on someone else\'s server. When you open a site, the browser gets that site\'s password and nothing else — not a copy of them all. It is an extension for Chrome and Firefox, Android included, and you can take your passwords with you whenever you want.',
    },
  },
]

/* Selección inicial del tab "Recientes" cuando aún no hay historial local
   (ver ../recents.ts). Destaca, en orden: los contadores deportivos
   (Ecuavóley / Pádel) y el resto de los juegos. */
export const defaultRecentApps = (): AppEntry[] => {
  const counters = apps.filter((a) => a.cat === 'deportes' && !a.deprecated && !a.outdated && /contador/i.test(a.name))
  const games = apps.filter((a) => a.cat === 'juegos' && !a.wip && !a.deprecated && !a.outdated)
  const seen = new Set<string>()
  return [...counters, ...games].filter(
    (a) => !seen.has(a.url) && seen.add(a.url),
  )
}
