<script setup lang="ts">
/* «Más»: lo que el inicio tiene además de las apps, a un toque desde el pueblo. Son las mismas piezas
   que usa la lista. */
import { computed } from 'vue'
import { messages, type Locale } from '../i18n'
import { apps, type AppEntry } from '../data/apps'
import { wikiHome } from '../wiki'
import { whatsappUrl } from '../lib/whatsapp'
import IntroVideo from './IntroVideo.vue'
import WikiDoors from './WikiDoors.vue'
import AppRequest from './AppRequest.vue'
import SiteFooter from './SiteFooter.vue'
import WhatsappIcon from './WhatsappIcon.vue'

const props = defineProps<{ locale: Locale }>()
defineEmits<{ close: []; contact: []; info: [app: AppEntry] }>()
const t = computed(() => messages[props.locale])
const retired = apps.filter((a) => a.deprecated)
</script>

<template>
  <div class="more-overlay" @click.self="$emit('close')">
    <div class="more" role="dialog" aria-modal="true" :aria-label="t.more.title" data-testid="town-more-panel">
      <button type="button" class="more-x" :aria-label="t.apps.close" @click="$emit('close')">×</button>
      <h2 class="more-title">{{ t.more.title }}</h2>
      <IntroVideo :locale="locale" />
      <WikiDoors :locale="locale" class="more-gap" />
      <p class="more-links">
        <a :href="wikiHome(locale)" target="_blank" rel="noopener">{{ t.nav.wiki }}</a>
        <button type="button" data-testid="more-contact" @click="$emit('contact')">{{ t.contact.link }}</button>
        <a :href="whatsappUrl(locale)" target="_blank" rel="noopener" data-testid="more-whatsapp"><WhatsappIcon class="more-wa" />WhatsApp</a>
      </p>
      <AppRequest :locale="locale" />
      <section v-if="retired.length" class="more-retired">
        <h3>{{ t.more.retired }}</h3>
        <button v-for="a in retired" :key="a.url" type="button" @click="$emit('info', a)"><img :src="a.logo" alt="" width="34" height="34" />{{ a.name }}</button>
      </section>
      <SiteFooter :locale="locale" />
    </div>
  </div>
</template>

<style scoped>
.more-overlay { position: fixed; inset: 0; z-index: 1900; display: flex; justify-content: center; align-items: flex-start; padding: 4vh 1rem; background: rgba(6, 10, 34, 0.66); }
.more { position: relative; width: 100%; max-width: 860px; max-height: 92vh; overflow-y: auto; overscroll-behavior: contain; padding: 1.8rem 1.4rem 0; background: var(--ink); border-radius: 24px; box-shadow: 0 30px 80px rgba(3, 5, 22, 0.6); }
.more-title { font-family: var(--font-display); font-weight: 800; letter-spacing: -0.02em; font-size: 1.7rem; text-align: center; color: var(--text); }
.more-x { position: sticky; top: 0; float: right; z-index: 2; width: 44px; height: 44px; margin: -0.6rem -0.4rem 0 0; background: var(--ink); color: var(--text-dim); border: none; border-radius: 50%; font-size: 1.7rem; line-height: 1; cursor: pointer; }
.more-x:hover { background: var(--surface-2); color: var(--text); }
.more :deep(.intro-video) { margin-top: 1.2rem; }
.more-gap { margin-top: 1.6rem; }
.more-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.7rem; margin-bottom: 1.8rem; }
.more-links a, .more-links button { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 46px; padding: 0 1.4rem; background: var(--surface); color: var(--text); border: 1px solid var(--line-2); border-radius: var(--radius-pill); font-family: var(--font-body); font-size: 0.95rem; font-weight: 700; text-decoration: none; cursor: pointer; }
.more-links a:hover, .more-links button:hover { border-color: var(--accent); color: var(--accent); }
.more-wa { width: 1.2rem; height: 1.2rem; color: #1da851; }
.more-retired { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.7rem; margin-bottom: 1rem; }
.more-retired h3 { font-size: 1rem; color: var(--text-dim); }
.more-retired button { display: inline-flex; align-items: center; gap: 0.6rem; min-height: 46px; padding: 0 1rem 0 0.5rem; background: transparent; color: var(--text-dim); border: 1px dashed var(--line-2); border-radius: 14px; font-family: var(--font-body); font-weight: 600; font-size: 0.93rem; cursor: pointer; }
.more-retired button:hover { color: var(--text); }
.more-retired img { border-radius: 9px; filter: grayscale(1); }
.more :deep(.footer) { padding: 2.4rem 0.4rem 2rem; }
@media (max-width: 640px) { .more-overlay { padding: 0; } .more { max-height: 100%; height: 100%; border-radius: 0; } }
</style>
