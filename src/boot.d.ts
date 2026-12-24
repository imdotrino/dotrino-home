import type { AppEntry } from './data/apps'

/** El arranque escrito en index.html. Avisa con los eventos `dotrino-home:view` y `dotrino-home:lang`. */
export type Boot = {
  state: 'idle' | 'loading' | 'ready' | 'failed'
  started: boolean
  start: null | (() => void | Promise<void>)
  /** Hay una ventana abierta encima: el pueblo no escucha el teclado. */
  sheet: boolean
  readonly lang: 'es' | 'en'
  readonly view: 'town' | 'list'
  readonly pref: string | null
  readonly why: string
  setLang (l: 'es' | 'en'): void
  address (): void
  choose (v: 'town' | 'list'): void
  toList (reason?: string): void
  ready (): void
  fail (reason: string): void
  lostFile (): void
  /** Abre una ventana sobre lo que se esté viendo. */
  open?: (what: Sheet, app?: AppEntry) => void
}
export type Sheet = 'contact' | 'info' | 'more'

declare global {
  interface Window { __boot: Boot }
}
