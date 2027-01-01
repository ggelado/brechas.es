/** Fichas que llevan el RSS y las novedades de la portada. */
export const altasCanal = 50

/** D1 asigna la misma hora a las altas de una tanda. El rowid deshace el empate. */
export function ultimasAltas<T extends { alta: number; anadidaMs: number }>(
  brechas: readonly T[],
  cantidad = altasCanal,
) {
  return brechas.toSorted((a, b) => b.anadidaMs - a.anadidaMs || b.alta - a.alta).slice(0, cantidad)
}
