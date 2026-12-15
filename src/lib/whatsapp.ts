import type { Locale } from '../i18n'

/* El WhatsApp de Dotrino. Lo que llega ahí lo recibe el agente dotrino-whatsapp y
   lo pasa al messenger de la cuenta Dotrino. Es un enlace normal (wa.me): no carga
   JS de WhatsApp en la página; al tocarlo se abre la app (o WhatsApp Web). */
export const WHATSAPP_NUMBER = '593962527581'

const greeting: Record<Locale, string> = {
  es: 'Hola, Dotrino.',
  en: 'Hi, Dotrino.',
}

export function whatsappUrl(locale: Locale): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(greeting[locale])}`
}
