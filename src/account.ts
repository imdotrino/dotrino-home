/* La cuenta de quien visita, una sola conexión para la barra del pueblo, la lista y los formularios. */
import { Identity } from '@dotrino/identity'
import { createVaultReputation } from '@dotrino/reputation'
import { asError } from './lib/errors'
import type { MyId } from './lib/signedRequest'

/** Lo que el inicio usa de la identidad (el paquete no publica tipos). */
type Account = { me?: { publickey?: string; nickname?: string }; signData?: (d: unknown) => Promise<unknown>; profileCard?: () => Promise<unknown> }

let pending: Promise<Account | null> | null = null
/** La identidad del vault, o null si no contesta (se vuelve a intentar la próxima vez). */
export function connect (): Promise<Account | null> {
  pending ??= (Identity.connect() as Promise<Account>).catch((e: unknown) => { pending = null; console.warn('[home] account_unavailable', asError(e).message); return null })
  return pending
}

/** Identidad y reputación para `<dotrino-topbar>`: con ellas enseña tu perfil y su menú. */
export async function dressBar (bar: HTMLElement & { identity?: unknown; reputation?: unknown }): Promise<void> {
  const id = await connect()
  if (!id) return
  bar.identity = id
  try { bar.reputation = createVaultReputation(id) } catch (e) { console.warn('[home] reputation_unavailable', asError(e).message) }
}

export async function getMyIdentity (): Promise<MyId> {
  const id = await connect()
  return {
    pubkey: id?.me?.publickey || '',
    nickname: id?.me?.nickname || '',
    signData: async (data) => id?.signData?.(data),
    profileCard: async () => id?.profileCard?.(),
  }
}
