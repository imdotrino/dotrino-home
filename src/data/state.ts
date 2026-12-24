import { messages, type Locale } from '../i18n'
import { canUse, type AppEntry } from './apps'

/** Cómo está una app, corto (`tag`) y completo (`note`): las mismas palabras en el pueblo, la lista, la
    ficha y el HTML escrito. Nada si está terminada; las retiradas cuentan lo suyo en la ficha. */
export const stateText = (a: AppEntry, locale: Locale): { tag: string; note: string } | null => {
  const t = messages[locale].apps
  if (a.outdated) return { tag: t.outdatedTag, note: t.outdatedNote }
  if (a.wip) return { tag: t.wipTag, note: canUse(a) ? t.wipNote : t.designNote }
  return null
}
