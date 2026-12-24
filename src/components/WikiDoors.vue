<script setup lang="ts">
import { computed } from 'vue'
import type { Locale } from '../i18n'
import { wikiUrl, wikiTitles } from '../wiki'

/* El home no documenta (§9.2): las cuatro puertas de entrada llevan a su página del wiki, con el
   título real como etiqueta. Instalar la app NO va aquí: ya está en el topbar (<dotrino-install>). */
const props = defineProps<{ locale: Locale }>()
const titles = computed(() => wikiTitles[props.locale])
const wiki = (slug: string) => wikiUrl(slug, props.locale)
</script>

<template>
  <div class="home-buttons">
    <a :href="wiki('empezar/que-es')" rel="noopener" class="full-home-button">{{ titles['empezar/que-es'] }} →</a>
    <a :href="wiki('empresa/que-es')" rel="noopener" class="full-home-button enterprise">{{ titles['empresa/que-es'] }} →</a>
    <a :href="wiki('empezar/crear-cuenta')" rel="noopener" class="full-home-button">{{ titles['empezar/crear-cuenta'] }} →</a>
    <a :href="wiki('empezar/otros-dispositivos')" rel="noopener" class="full-home-button">{{ titles['empezar/otros-dispositivos'] }} →</a>
  </div>
</template>

<style scoped>
/* Las cuatro puertas al wiki: DOS por fila (una sola columna en móvil). */
.home-buttons {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem;
  justify-content: center; width: fit-content; max-width: 100%; margin: 0 auto 1.6rem;
}
.full-home-button {
  display: flex; align-items: center; justify-content: center; text-align: center;
  text-decoration: none; background: var(--accent-soft); color: var(--accent);
  border: 1px solid transparent; padding: 0.7rem 1.8rem; font-family: var(--font-body);
  font-size: 0.95rem; font-weight: 700; border-radius: var(--radius-pill); cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease, transform 0.15s ease, box-shadow 0.2s ease;
}
.full-home-button:hover { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); transform: translateY(-2px); box-shadow: 0 12px 28px rgba(var(--accent-rgb), 0.22); }
/* Variante Enterprise: misma pastilla, hue menta, para que se lea como la otra
   línea del ecosistema (empresa) y no como el mismo destino. */
.full-home-button.enterprise { background: rgba(0, 137, 123, 0.10); color: var(--mint); }
.full-home-button.enterprise:hover { background: var(--mint); border-color: var(--mint); color: #ffffff; box-shadow: 0 12px 28px rgba(0, 137, 123, 0.22); }
@media (max-width: 640px) { .home-buttons { grid-template-columns: 1fr; } }
</style>
