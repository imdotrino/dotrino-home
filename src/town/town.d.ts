import type { Boot } from '../boot'

/** Arma el pueblo. Se puede volver a llamar para reintentar: apaga el intento anterior. */
export function start (boot: Boot): Promise<void>
