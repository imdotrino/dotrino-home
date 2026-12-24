<script setup lang="ts">
import { ref, computed, watch, provide, nextTick } from 'vue'
import type { Locale } from './i18n'
import type { AppEntry } from './data/apps'
import type { Sheet } from './boot'
import SiteNav from './components/SiteNav.vue'
import AppsCatalog from './components/AppsCatalog.vue'
import IntroVideo from './components/IntroVideo.vue'
import SiteFooter from './components/SiteFooter.vue'
import InfoModal from './components/InfoModal.vue'
import ContactModal from './components/ContactModal.vue'
import TownMore from './components/TownMore.vue'
import WhatsappFab from './components/WhatsappFab.vue'
import { useBackLayer } from '@dotrino/nav/vue'
import { getMyIdentity } from './account'

/* App.vue es la lista del inicio y las ventanas (ficha de una app, contacto, «Más»), que sirven igual
   sobre la lista y sobre el pueblo en 3D (src/town). Qué se ve lo dice `window.__boot` (index.html). */
const boot = window.__boot

const view = ref(boot.view)
window.addEventListener('dotrino-home:view', () => { view.value = boot.view })

/* ---------------- Idioma (ES / EN) ----------------
   Lo gobierna el arranque, que también lo guarda y mueve la dirección (`/` y `/en/`). */
const lang = ref<Locale>(boot.lang)
window.addEventListener('dotrino-home:lang', () => { lang.value = boot.lang })
const locale = computed<Locale>({ get: () => lang.value, set: (l) => boot.setLang(l) })

const menuOpen = ref(false)

/* ---------------- Ventanas ----------------
   El formulario de contacto también se abre con #contacto (main.ts). */
const infoApp = ref<AppEntry | null>(null)
const contactOpen = ref(false)
const moreOpen = ref(false)
const openContact = () => { contactOpen.value = true }
defineExpose({
  open (what: Sheet, app?: AppEntry) {
    if (what === 'contact') contactOpen.value = true
    else if (what === 'more') moreOpen.value = true
    else infoApp.value = app ?? null
  },
})

provide('getMyIdentity', getMyIdentity)

/* ---------------- Volver unificado (@dotrino/nav) ----------------
   El botón físico / chevron cierra la ventana o el menú móvil, y solo después abandona el sitio. */
useBackLayer(moreOpen)
useBackLayer(infoApp, { onClose: () => { infoApp.value = null } })
useBackLayer(menuOpen)
useBackLayer(contactOpen, { onClose: () => { contactOpen.value = false } })

/* Con una ventana abierta, lo de atrás no se toca con el teclado; Escape cierra la de encima y el foco
   vuelve a donde estaba. */
const sheet = computed(() => (contactOpen.value ? 'contact' : infoApp.value ? 'info' : moreOpen.value ? 'more' : ''))
let before: HTMLElement | null = null
watch(sheet, async (now, was) => {
  const ui = document.getElementById('ui')
  if (now && !was) before = document.activeElement as HTMLElement | null
  boot.sheet = !!now
  if (ui) ui.inert = !!now
  await nextTick()
  if (now) document.querySelector<HTMLElement>(`[data-sheet=${now}] button`)?.focus({ preventScroll: true })
  else before?.focus?.({ preventScroll: true })
})
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !sheet.value) return
  e.stopImmediatePropagation()
  if (contactOpen.value) contactOpen.value = false
  else if (infoApp.value) infoApp.value = null
  else moreOpen.value = false
}, { capture: true })

// dotrino.com es el root del ecosistema: el chevron solo aparece cuando hay
// algo "atrás" (un modal o el menú abierto).
const hasBack = computed(() => !!(sheet.value || menuOpen.value))

/* ---------------- Navegación dentro del home ----------------
   Una sola vista: los enlaces del navbar solo hacen scroll a su sección. */
const scrollToSection = (sectionId: string) => {
  menuOpen.value = false
  requestAnimationFrame(() => {
    const element = document.getElementById(sectionId)
    if (element) element.scrollIntoView({ behavior: 'smooth' })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  })
}
// Con #aplicaciones en la dirección se llega directo al catálogo.
watch(view, (v) => { if (v === 'list' && window.location.hash === '#aplicaciones') nextTick(() => scrollToSection('aplicaciones')) }, { immediate: true })
</script>

<template>
  <div v-if="view === 'list'" class="app">
    <SiteNav
      v-model:locale="locale"
      v-model:open="menuOpen"
      :has-back="hasBack"
      @navigate="scrollToSection"
      @contact="openContact"
    />

    <IntroVideo :locale="locale" />
    <AppsCatalog :locale="locale" @info="infoApp = $event" />

    <SiteFooter :locale="locale" />

    <WhatsappFab :locale="locale" />
  </div>

  <!-- Las ventanas van fuera de la lista: también se abren sobre el pueblo. -->
  <Teleport to="body">
    <div class="sheets">
      <TownMore v-if="moreOpen" data-sheet="more" :locale="locale" @close="moreOpen = false" @info="infoApp = $event" @contact="openContact" />
      <InfoModal v-if="infoApp" data-sheet="info" :app="infoApp" :locale="locale" @close="infoApp = null" />
      <ContactModal v-if="contactOpen" data-sheet="contact" :locale="locale" @close="contactOpen = false" />
    </div>
  </Teleport>
</template>

<style scoped>
/* ─────────────────────────────────────────────────────────────────────────
   Dotrino — cáscara de la lista. Las primitivas compartidas (.section*, code)
   viven en style.css; cada sección trae su propio CSS scoped en su componente.
   ───────────────────────────────────────────────────────────────────────── */
.app {
  position: relative;
  z-index: 0;
  isolation: isolate;
  min-height: 100vh;
  font-family: var(--font-body);
  color: var(--text);
  overflow-x: hidden;
}
.sheets { font-family: var(--font-body); color: var(--text); color-scheme: light; }
/* Atmósfera de fondo: grilla blueprint + dos glows suaves (lima + frío).
   Va en `position: absolute` (no `fixed`): una capa fija a pantalla completa
   crea un layer de compositor anclado al viewport que algunas GPUs móviles
   (Adreno/Mali en Android/MIUI) recomponen mal al hacer scroll → artefactos.
   En `absolute` la capa cubre todo el alto de `.app` y hace scroll con el
   contenido = sin layer fijo, sin corrupción. Misma razón por la que ya se
   quitó el `mask-image` (ver nota abajo). */
.app::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -2;
  background:
    radial-gradient(60rem 40rem at 78% -8%, rgba(var(--accent-rgb), 0.08), transparent 60%),
    radial-gradient(50rem 38rem at 8% 12%, rgba(114, 193, 240, 0.14), transparent 62%),
    linear-gradient(180deg, var(--ink-2), var(--ink) 38%);
}
/* Grilla técnica tenue, con desvanecido radial hacia los bordes.
   El fundido se HORNEA como viñeta de tinta dentro del mismo background en vez
   de usar `mask-image`: enmascarar una capa `position: fixed` a pantalla
   completa corrompe el compositor en algunas GPUs móviles (bandas horizontales
   rotas en Android/MIUI). Sin máscara = sin tile corrupto; y en `absolute`
   (no `fixed`) tampoco hay layer fijo que recomponer. */
.app::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image:
    radial-gradient(120% 90% at 50% 0%, transparent 30%, var(--ink) 82%),
    linear-gradient(var(--line) 1px, transparent 1px),
    linear-gradient(90deg, var(--line) 1px, transparent 1px);
  background-size: 100% 100%, 64px 64px, 64px 64px;
  opacity: 0.5;
  pointer-events: none;
}
</style>
