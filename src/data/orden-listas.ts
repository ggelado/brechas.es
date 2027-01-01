import { esInstitucion, type Vista, type Filtros } from './filtros'
import { palabras, priorizarExactas } from './busqueda'
import { columnasBrechas, columnasEntidades, ordenar } from './columnas'
import type { Distintivos, Empresa, Riesgo } from './registro'

type Fila = Distintivos & { empresa: string; nombre: string; fecha: string; riesgo: Riesgo }

export function ordenarBrechas<T extends Fila>(
  filas: T[],
  { q, orden }: Filtros,
  ca: boolean,
  en = false,
) {
  return orden
    ? ordenar(columnasBrechas, filas, orden, ca, en)
    : priorizarExactas(filas, palabras(q).join(' '))
}

/** Tanto el recuento como el último aviso se refieren a los casos que pasan los filtros. */
export function entidadesDe(
  filas: Fila[],
  vista: Exclude<Vista, 'brechas'>,
  { q, orden }: Filtros,
  ca: boolean,
  en = false,
) {
  const porId = new Map<string, Empresa>()
  for (const b of filas) {
    if (esInstitucion(b) !== (vista === 'instituciones')) continue
    const previa = porId.get(b.empresa)
    if (previa) previa.brechas++
    else {
      const {
        empresa: id,
        nombre,
        ibex35,
        gran_empresa,
        publica,
        participacion_publica,
        fecha: ultima,
      } = b
      porId.set(id, {
        id,
        nombre,
        ibex35,
        gran_empresa,
        publica,
        participacion_publica,
        ultima,
        brechas: 1,
      })
    }
  }
  const entidades = [...porId.values()]
  return orden
    ? ordenar(columnasEntidades, entidades, orden, ca, en)
    : priorizarExactas(entidades, palabras(q).join(' '))
}
