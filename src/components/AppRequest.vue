<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { messages, type Locale } from '../i18n'
import { sendSignedRequest, type MyId } from '../lib/signedRequest'
import { asError } from '../lib/errors'
import ReplyNotice from './ReplyNotice.vue'
import { useBackLayer } from '@dotrino/nav/vue'

const props = defineProps<{ locale: Locale }>()
const t = computed(() => messages[props.locale])

/* "Solicita/Recomienda una app" → relay compartido @dotrino/feedback (Cloudflare
   Worker) que reenvía a GitHub issue + Discord + email. URL configurable por env
   (VITE_FEEDBACK_URL); default al subdominio del worker. */
const reqText = ref('')
const reqState = ref<'idle' | 'sending' | 'sent' | 'error'>('idle')

/* Identidad OBLIGATORIA: la solicitud viaja firmada con tu identidad de Dotrino
   (`sendSignedRequest`). Sin firma no se envía, y se dice. No hace falta apodo. */
const getMyIdentity = inject<(() => Promise<MyId>) | null>('getMyIdentity', null)
const reqUnsigned = ref(false)
// Al enviar se confirma en un modal, y ahí mismo se ofrece el aviso de respuesta.
const sentOpen = ref(false)
useBackLayer(sentOpen, { onClose: () => { sentOpen.value = false } })

async function doSendRequest() {
  const text = reqText.value.trim()
  if (!text) return
  reqState.value = 'sending'
  reqUnsigned.value = false
  try {
    await sendSignedRequest(getMyIdentity, { text, app: 'home', locale: props.locale })
    reqState.value = 'sent'
    reqText.value = ''
    sentOpen.value = true
  } catch (e) {
    const { code, message } = asError(e)
    console.error('[app-request]', code, message)
    reqUnsigned.value = code === 'unsigned' || code === 'unsigned_request' || code === 'bad_signature'
    reqState.value = 'error'
  }
}

function submitRequest() {
  const text = reqText.value.trim()
  if (!text || reqState.value === 'sending' || reqState.value === 'sent') return
  doSendRequest()
}
</script>

<template>
  <div>
    <form class="app-request" @submit.prevent="submitRequest">
      <label class="app-request-label" for="app-request-input">{{ t.apps.requestTitle }}</label>
      <div class="app-request-row">
        <input
          id="app-request-input"
          v-model="reqText"
          type="text"
          class="app-request-input"
          :placeholder="t.apps.requestPlaceholder"
          maxlength="2000"
          :disabled="reqState === 'sending' || reqState === 'sent'"
        />
        <button
          type="submit"
          class="app-request-send"
          :disabled="!reqText.trim() || reqState === 'sending' || reqState === 'sent'"
          :aria-label="t.apps.requestSend"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4 20-7z" />
          </svg>
        </button>
      </div>
      <p v-if="reqState === 'sent'" class="app-request-msg ok">{{ t.apps.requestThanks }}</p>
      <p v-else-if="reqState === 'error'" class="app-request-msg err">{{ reqUnsigned ? t.apps.requestUnsigned : t.apps.requestError }}</p>
    </form>

    <div v-if="sentOpen" class="sent-overlay" @click.self="sentOpen = false">
      <div class="sent-modal" role="dialog" aria-modal="true" data-testid="request-sent">
        <button type="button" class="sent-x" :aria-label="t.reply.close" @click="sentOpen = false">×</button>
        <h3 class="sent-title">{{ t.reply.sentTitle }}</h3>
        <p class="sent-text">{{ t.apps.requestThanks }}</p>
        <ReplyNotice :locale="locale" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.sent-overlay { position: fixed; inset: 0; z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1.5rem; background: rgba(24, 28, 30, 0.42); }
.sent-modal { position: relative; width: 100%; max-width: 440px; max-height: 88vh; overflow-y: auto; background: var(--surface); border: 1px solid var(--line-2); border-radius: 18px; padding: 2rem 1.6rem 1.6rem; box-shadow: 0 30px 80px rgba(0, 101, 140, 0.18); text-align: left; }
.sent-x { position: absolute; top: 0.7rem; right: 0.7rem; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; background: transparent; color: var(--text-dim); border: none; border-radius: 50%; font-size: 1.5rem; line-height: 1; cursor: pointer; }
.sent-x:hover { background: var(--surface-2); color: var(--text); }
.sent-title { font-family: var(--font-display); font-weight: 700; font-size: 1.35rem; color: var(--text); margin: 0 0 0.4rem; }
.sent-text { color: var(--text-dim); margin: 0; }

/* ───────────────────────── Solicitar / recomendar app ───────────────────────── */
.app-request {
  max-width: 560px; margin: 0 auto 2.4rem; padding: 1.6rem 1.6rem 1.4rem;
  background: var(--surface); border: 1px solid var(--line); border-radius: 24px;
  box-shadow: 0 10px 30px rgba(74, 85, 96, 0.05); text-align: left;
}
.app-request-label { display: block; font-family: var(--font-display); font-weight: 700; font-size: 1.05rem; color: var(--text); margin-bottom: 0.9rem; }
.app-request-row { position: relative; display: flex; align-items: center; }
.app-request-input {
  flex: 1; width: 100%; padding: 0.85rem 3.4rem 0.85rem 1.3rem;
  font-family: var(--font-body); font-size: 0.95rem; color: var(--text);
  background: var(--ink); border: 1px solid var(--line-2); border-radius: var(--radius-pill);
  outline: none; transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.app-request-input::placeholder { color: var(--text-faint); }
.app-request-input:focus { border-color: var(--accent); box-shadow: 0 0 0 4px var(--accent-soft); }
.app-request-send {
  position: absolute; right: 5px; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;
  padding: 0; background: var(--accent); color: var(--accent-ink); border: none; border-radius: 50%; cursor: pointer;
  transition: transform 0.15s ease, background 0.2s ease, opacity 0.2s ease;
}
.app-request-send svg { width: 18px; height: 18px; }
.app-request-send:hover:not(:disabled) { background: var(--accent-press); transform: scale(0.94); }
.app-request-send:disabled { opacity: 0.5; cursor: default; }
.app-request-msg { margin: 0.8rem 0 0; font-size: 0.9rem; font-weight: 600; }
.app-request-msg.ok { color: var(--mint); }
.app-request-msg.err { color: #c0392b; }
</style>
