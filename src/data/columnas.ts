// Columnas de las listas, iguales en el Worker y en el navegador. Para que una ordene la lista basta con
// darle `orden`: la cabecera, las direcciones y la caché salen de aquí.
import type { Vista } from './filtros.ts'
import { esc } from './html.ts'
import { elegirIdioma } from './idioma.ts'
import { riesgos, type Riesgo } from './registro.ts'

type Textos = [es: string, ca: string, en: string]

/** Orden de una lista, como va en ?orden=. Sin valor, del aviso más reciente al más antiguo. */
export type Orden =
  'antiguas' | 'a-z' | 'z-a' | 'mayor-riesgo' | 'menor-riesgo' | 'mas-brechas' | 'menos-brechas'

interface Sentido {
  /** Vacío en el orden por defecto, que es en el que llega la lista. */
  valor?: Orden
  detalle: Textos
}

export interface Columna<T> {
  titulo: Textos
  clase?: string
  /** HTML que sigue al título. */
  extra?: (ca: boolean, en: boolean) => string
  orden?: {
    /** De menor a mayor. No hace falta en la columna del orden por defecto: basta con darle la vuelta. */
    comparar?: (a: T, b: T, ca: boolean, en: boolean) => number
    /** Sentido de la primera pulsación. */
    primero: 'asc' | 'desc'
    asc: Sentido
    desc: Sentido
  }
}

const alfabetico = /* @__PURE__ */ new Intl.Collator('es').compare
const alfabeticoCa = /* @__PURE__ */ new Intl.Collator('ca').compare
const alfabeticoEn = /* @__PURE__ */ new Intl.Collator('en').compare
const porNombre = {
  comparar: (a: { nombre: string }, b: { nombre: string }, ca: boolean, en: boolean) =>
    (ca ? alfabeticoCa : en ? alfabeticoEn : alfabetico)(a.nombre, b.nombre),
  primero: 'asc',
  asc: { valor: 'a-z', detalle: ['de la A a la Z', 'de la A a la Z', 'from A to Z'] },
  desc: { valor: 'z-a', detalle: ['de la Z a la A', 'de la Z a la A', 'from Z to A'] },
} satisfies Columna<{ nombre: string }>['orden']

export const columnasBrechas: Columna<{ nombre: string; riesgo: Riesgo }>[] = [
  {
    titulo: ['Fecha', 'Data', 'Date'],
    orden: {
      primero: 'desc',
      asc: { valor: 'antiguas', detalle: ['más antiguas primero', 'les més antigues primer', 'oldest first'] },
      desc: { detalle: ['más recientes primero', 'les més recents primer', 'newest first'] },
    },
  },
  { titulo: ['Empresa', 'Empresa', 'Company'], orden: porNombre },
  { titulo: ['Datos afectados', 'Dades afectades', 'Affected data'], clase: 'data' },
  {
    titulo: ['Riesgo', 'Risc', 'Risk'],
    clase: 'col-riesgo',
    // El botón abre AyudaRiesgo.astro, que queda fuera de la lista porque el buscador la reescribe.
    extra: (ca, en) =>
      `<button type="button" class="ayuda" popovertarget="ayuda-riesgo" aria-label="${elegirIdioma(ca, en)('Qué significa el riesgo', 'Què significa el risc', 'What does risk mean')}">?</button>`,
    orden: {
      // `riesgos` va del más alto al más bajo.
      comparar: (a, b) => riesgos.indexOf(b.riesgo) - riesgos.indexOf(a.riesgo),
      primero: 'desc',
      asc: { valor: 'menor-riesgo', detalle: ['de menor a mayor', 'de més baix a més alt', 'from lowest to highest'] },
      desc: { valor: 'mayor-riesgo', detalle: ['de mayor a menor', 'de més alt a més baix', 'from highest to lowest'] },
    },
  },
]

/** Las de las empresas y las instituciones. */
export const columnasEntidades: Columna<{ nombre: string; brechas: number }>[] = [
  { titulo: ['Nombre', 'Nom', 'Name'], orden: porNombre },
  {
    titulo: ['Brechas', 'Bretxes', 'Breaches'],
    orden: {
      comparar: (a, b) => a.brechas - b.brechas,
      primero: 'desc',
      asc: { valor: 'menos-brechas', detalle: ['de menos a más', 'de menys a més', 'from fewest to most'] },
      desc: { valor: 'mas-brechas', detalle: ['de más a menos', 'de més a menys', 'from most to fewest'] },
    },
  },
  {
    titulo: ['Último aviso', 'Darrer avís', 'Latest notice'],
    orden: {
      primero: 'desc',
      asc: { valor: 'antiguas', detalle: ['más antiguos primero', 'els més antics primer', 'oldest first'] },
      desc: { detalle: ['más recientes primero', 'els més recents primer', 'newest first'] },
    },
  },
]

const columnasDe = (vista: Vista): Columna<never>[] =>
  vista === 'brechas' ? columnasBrechas : columnasEntidades

const sentidos = ['asc', 'desc'] as const
function buscar<T>(columnas: Columna<T>[], valor: string) {
  for (const { orden } of columnas)
    for (const sentido of sentidos) if (orden?.[sentido].valor === valor) return { ...orden, sentido }
  return undefined
}

/** Devuelve el orden guardado en la consulta, si es válido para esta lista. */
export const ordenDe = (valor: string | null | undefined, vista: Vista) =>
  valor && buscar(columnasDe(vista), valor) ? (valor as Orden) : undefined

/** Recibe la lista del aviso más reciente al más antiguo, y en los empates conserva ese orden. No la modifica. */
export function ordenar<T>(columnas: Columna<T>[], filas: T[], valor?: Orden, ca = false, en = false): T[] {
  const elegido = valor && buscar(columnas, valor)
  if (!elegido) return filas
  const { comparar, sentido } = elegido
  if (!comparar) return filas.toReversed()
  const signo = sentido === 'asc' ? 1 : -1
  return filas.toSorted((a, b) => signo * comparar(a, b, ca, en))
}

/** Cabecera de una lista. Cada columna que ordena enlaza a la misma lista y, si ya lo hace, le da la vuelta. */
export function cabecera(
  vista: Vista,
  actual: Orden | undefined,
  direccion: (orden?: Orden) => string,
  ca = false,
  en = false,
) {
  const t = elegirIdioma(ca, en)
  const celdas = columnasDe(vista).map(({ titulo, clase, extra, orden }) => {
    const nombre = t(...titulo)
    let contenido = nombre
    if (orden) {
      const activo = sentidos.find((sentido) => orden[sentido].valor === actual)
      const siguiente = activo ? (activo === 'asc' ? 'desc' : 'asc') : orden.primero
      const detalle = t(...orden[activo ?? siguiente].detalle)
      const etiqueta = activo
        ? `${nombre}, ${detalle}. ${t('Cambiar orden', 'Canvia l’ordre', 'Change order')}`
        : `${t('Ordenar por', 'Ordena per', 'Sort by')} ${nombre.toLowerCase()}, ${detalle}`
      const clases = 'orden' + (activo ? ' activo' : '') + (activo === 'asc' ? ' asc' : '')
      contenido = `<a class="${clases}" href="${esc(direccion(orden[siguiente].valor))}" aria-label="${etiqueta}">${nombre} <span class="ic ic-down ic-14" aria-hidden="true"></span></a>`
      if (!clase) return contenido
    }
    return `<span${clase ? ` class="${clase}"` : ''}>${contenido}${extra?.(ca, en) ?? ''}</span>`
  })
  return `<div class="head grid">${celdas.join('')}</div>`
}
