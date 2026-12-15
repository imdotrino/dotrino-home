<script setup lang="ts">
import { computed } from 'vue'
import { messages, type Locale } from '../i18n'
import { whatsappUrl } from '../lib/whatsapp'
import WhatsappIcon from './WhatsappIcon.vue'

/* Botón flotante de WhatsApp, fijo en la esquina inferior derecha. Queda debajo
   de los modales (z-index 2000) y respeta el safe-area del iPhone. */
const props = defineProps<{ locale: Locale }>()
const label = computed(() => messages[props.locale].contact.whatsapp)
</script>

<template>
  <a
    :href="whatsappUrl(locale)" target="_blank" rel="noopener" class="wa-fab"
    :aria-label="label" :title="label" data-testid="whatsapp-fab"
  >
    <WhatsappIcon class="wa-fab-icon" />
  </a>
</template>

<style scoped>
.wa-fab {
  position: fixed; z-index: 1500;
  right: calc(1.2rem + env(safe-area-inset-right));
  bottom: calc(1.2rem + env(safe-area-inset-bottom));
  width: 58px; height: 58px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background: #25d366; color: #fff;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
  transition: transform 0.15s ease, filter 0.2s ease;
}
.wa-fab:hover { transform: translateY(-2px) scale(1.04); filter: brightness(0.95); }
.wa-fab:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.wa-fab-icon { width: 32px; height: 32px; }
@media (max-width: 768px) {
  .wa-fab { width: 52px; height: 52px; right: calc(0.9rem + env(safe-area-inset-right)); bottom: calc(0.9rem + env(safe-area-inset-bottom)); }
  .wa-fab-icon { width: 28px; height: 28px; }
}
</style>
