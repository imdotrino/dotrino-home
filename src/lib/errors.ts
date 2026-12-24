/** Lo que se atrapa en un catch puede ser cualquier cosa: aquí sale con mensaje y código, si los trae. */
export const asError = (e: unknown): { message: string; code: string } => {
  const x = (e ?? {}) as { message?: unknown; code?: unknown }
  return { message: String(x.message ?? e), code: String(x.code ?? '') }
}
