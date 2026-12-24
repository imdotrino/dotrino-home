/* La lista y las ventanas del inicio (Vue). La carga main.ts. */
import { createApp } from 'vue'
import '@dotrino/theme/theme.css'
import './style.css'
import '@dotrino/support'
import '@dotrino/install'
import { nav } from './nav'
import App from './App.vue'

// Navegación "volver" unificada del ecosistema: cierra la ventana, el local o el menú abiertos; el
// hub es dotrino.com, así que sin nada abierto el volver va a la página previa.
nav()

const app = createApp(App).mount('#app') as unknown as { open: typeof open }
// La lista escrita en el HTML ya tiene quien la reemplace.
document.getElementById('static')?.remove()

export const open: NonNullable<Window['__boot']['open']> = (what, entry) => app.open(what, entry)
