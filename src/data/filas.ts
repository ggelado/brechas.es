import { cabecera, ordenDe } from './columnas'
import { contar, ruta, sustantivo, vistas, type Filtros, type Recuento, type Vista } from './filtros'
import { categoriasDato, claveDeCategoria } from './categorias'
import { claveSector, elegirIdioma, nivel, localizar, sectorLocal } from './idioma'
import { esc } from './html'
import {
  fecha,
  miniatura,
  original,
  riesgos,
  slug,
  type Distintivos,
  type Empresa,
  type Resumen,
} from './registro'

type Caso = Omit<Resumen, 'titulo' | 'datos' | 'revisar'> & { revisar: string | null | boolean }

const iconoUse = (name: string, size: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}"><use href="#i-${name}"></use></svg>`

const logoHtml = (id: string, inmediata: boolean) => {
  const loading = inmediata ? 'eager' : 'lazy'
  const src = import.meta.env.PROD ? miniatura(id) : original(id)
  return `<img src="${esc(src)}" width="28" height="28" decoding="async" loading="${loading}" fetchpriority="low" alt="">`
}

export function pestanas(
  actual: Vista,
  filtros: Filtros,
  recuento: Recuento,
  ca: boolean,
  en: boolean,
) {
  return vistas
    .map((vista) => {
      const url = ruta(vista, { ...filtros, orden: ordenDe(filtros.orden, vista) }, ca, en)
      const nombre = sustantivo(vista, ca, false, en)
      const texto = nombre[0].toUpperCase() + nombre.slice(1)
      return `<a href="${esc(url)}"${vista === actual ? ' aria-current="true"' : ''}>${texto} <span>${recuento[vista]}</span></a>`
    })
    .join('')
}

/** Los enlaces a las listas de cada año, riesgo, sector y dato, con lo que hay en ellas. Sin las vacías. */
export function gruposExplorar(
  vista: Vista,
  sectores: string[],
  filtrar: (filtros: Filtros) => Caso[],
  ca: boolean,
  en: boolean,
) {
  const t = elegirIdioma(ca, en)
  const anios = [...new Set(filtrar({}).map((b) => b.fecha.slice(0, 4)))]
  const grupos: Record<string, [string, Filtros][]> = {
    [t('Año', 'Any', 'Year')]: anios.map((anio) => [anio, { anio }]),
    [t('Riesgo', 'Risc', 'Risk')]: riesgos.map((riesgo) => [nivel(riesgo, ca, en), { riesgo }]),
    Sector: sectores
      .map((s): [string, Filtros] => [sectorLocal(s, ca, en), { sector: claveSector(s) }])
      .sort(([a], [b]) => a.localeCompare(b, en ? 'en' : ca ? 'ca' : 'es')),
    [t('Datos', 'Dades', 'Data')]: categoriasDato.map((c) => [
      en ? c.en : ca ? c.ca : c.es,
      { dato: claveDeCategoria(c) },
    ]),
    [t('Historial', 'Historial', 'History')]: [
      [t('Con más de una brecha', 'Amb més d’una bretxa', 'More than one breach'), { reiteradas: true }],
    ],
  }
  const enlace = ([texto, filtros]: [string, Filtros]) => {
    const total = contar(filtrar(filtros))[vista]
    return total
      ? `<li><a href="${esc(ruta(vista, filtros, ca, en))}">${esc(texto)} <span>${total}</span></a></li>`
      : ''
  }
  return Object.entries(grupos)
    .map(
      ([titulo, enlaces]) =>
        `<div><dt>${titulo}</dt><dd><ul>${enlaces.map(enlace).join('')}</ul></dd></div>`,
    )
    .join('')
}

function leyendaHtml(
  empresas: (Distintivos & { revisar?: string | null | boolean })[],
  ca: boolean,
  en: boolean,
) {
  const t = elegirIdioma(ca, en)
  let pendiente = false
  let ibex = false
  let publica = false
  let factura = false
  let participada = false
  for (const e of empresas) {
    if (!pendiente && e.revisar) pendiente = true
    if (!ibex && e.ibex35) ibex = true
    if (!publica && e.publica) publica = true
    if (!factura && e.gran_empresa) factura = true
    if (!participada && e.participacion_publica) participada = true
    if (pendiente && ibex && publica && factura && participada) break
  }
  const items: [string, string][] = []
  if (pendiente) items.push(['pendiente', t('Alcance por confirmar', 'Abast per confirmar', 'Scope to be confirmed')])
  if (ibex) items.push(['ibex', 'IBEX 35'])
  if (publica) items.push(['publica', t('Sector público', 'Sector públic', 'Public sector')])
  if (factura) items.push(['factura', 'Factura +1.000 M€'])
  if (participada) items.push(['participada', t('Participación pública', 'Participació pública', 'Public participation')])
  if (!items.length) return ''
  return `<ul class="leyenda-lista" aria-hidden="true">${items
    .map(([clase, texto]) => `<li>${iconoUse(clase, 15)}${texto}</li>`)
    .join('')}</ul>`
}

function etiquetasIconosHtml(
  empresa: Distintivos & { nombre: string },
  porConfirmar: boolean,
  ca: boolean,
  en: boolean,
) {
  const t = elegirIdioma(ca, en)
  const { nombre, ibex35, gran_empresa, publica, participacion_publica } = empresa
  const partes: string[] = []
  if (porConfirmar)
    partes.push(
      `<span class="icono pendiente" role="img" aria-label="${t('Alcance por confirmar', 'Abast per confirmar', 'Scope to be confirmed')}">${iconoUse('pendiente', 17)}</span>`,
    )
  if (ibex35) {
    if (ibex35 === nombre)
      partes.push(
        `<span class="icono ibex-propia" role="img" aria-label="IBEX 35">${iconoUse('ibex', 17)}</span>`,
      )
    else {
      const d = esc(
        t(
          `Pertenece al grupo ${ibex35}, que forma parte del IBEX 35`,
          `Pertany al grup ${ibex35}, que forma part de l’IBEX 35`,
          `Belongs to the ${ibex35} group, which is part of the IBEX 35`,
        ),
      )
      partes.push(
        `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('ibex', 17)}</span>`,
      )
    }
  }
  if (publica) {
    const fija = publica === 'empresa' ? 'publica-empresa' : 'publica-organismo'
    const label = publica === 'empresa' ? 'Empresa pública' : t('Organismo público', 'Organisme públic', 'Public body')
    partes.push(
      `<span class="icono ${fija}" role="img" aria-label="${label}">${iconoUse('publica', 17)}</span>`,
    )
  }
  if (gran_empresa)
    partes.push(
      `<span class="icono factura" role="img" aria-label="Factura +1.000 M€">${iconoUse('factura', 17)}</span>`,
    )
  if (participacion_publica) {
    const d = esc(t('Participación pública: ', 'Participació pública: ', 'Public participation: ') + participacion_publica)
    partes.push(
      `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('participada', 17)}</span>`,
    )
  }
  return partes.length ? `<span class="etiquetas">${partes.join('')}</span>` : ''
}

// Solo se reutilizan las filas de datos inmutables, nunca la consulta ni los filtros.
// Al cambiar el índice (en el Worker o el navegador) se liberan sus entradas.
const diferidas = {
  es: new WeakMap<Caso | Empresa, string>(),
  ca: new WeakMap<Caso | Empresa, string>(),
  en: new WeakMap<Caso | Empresa, string>(),
}

function fila(dato: Caso | Empresa, inmediata: boolean, ca: boolean, en: boolean) {
  const cache = en ? diferidas.en : ca ? diferidas.ca : diferidas.es
  if (!inmediata) {
    const guardada = cache.get(dato)
    if (guardada) return guardada
  }
  const caso = 'empresa' in dato
  const logo = logoHtml(caso ? dato.empresa : dato.id, inmediata)
  const etiquetas = etiquetasIconosHtml(dato, caso && !!dato.revisar, ca, en)
  const nombre = `<strong>${logo}<span class="nombre">${esc(dato.nombre)}${etiquetas ? ' ' + etiquetas : ''}</span></strong>`
  const dia = caso ? dato.fecha : dato.ultima
  const tiempo = `<time datetime="${esc(dia)}">${fecha(dia, true, ca, en)}</time>`
  const html = caso
    ? `<a class="row grid" href="${localizar('/brecha/', ca, en)}${esc(slug(dato))}/">${tiempo}${nombre}<span class="data">${esc(dato.resumen)}</span><span class="risk level${riesgos.indexOf(dato.riesgo)}">${esc(nivel(dato.riesgo, ca, en))}</span></a>`
    : `<a class="row grid" href="${localizar('/empresa/', ca, en)}${esc(dato.id)}/">${nombre}<span>${Number(dato.brechas)}</span>${tiempo}</a>`
  if (!inmediata) cache.set(dato, html)
  return html
}

/** Una fila suelta, para las que se suman a la portada (`src/novedades.ts`). */
export const filaBrecha = (brecha: Caso, ca: boolean, en: boolean) => fila(brecha, false, ca, en)

const cabeceraDe = (vista: Vista, filtros: Filtros, ca: boolean, en: boolean) =>
  cabecera(vista, filtros.orden, (orden) => ruta(vista, { ...filtros, orden }, ca, en), ca, en)

export function filasBrechas(brechas: Caso[], filtros: Filtros = {}, inmediatas = 6, ca = false, en = false) {
  const filas = brechas.map((b, i) => fila(b, i < inmediatas, ca, en)).join('')
  return `<div id="brechas">${leyendaHtml(brechas, ca, en)}${cabeceraDe('brechas', filtros, ca, en)}${filas}</div>`
}

export function filasEmpresas(empresas: Empresa[], vista: Vista, filtros: Filtros = {}, ca = false, en = false) {
  const filas = empresas.map((e, i) => fila(e, i < 6, ca, en)).join('')
  return `<div id="empresas">${leyendaHtml(empresas, ca, en)}${cabeceraDe(vista, filtros, ca, en)}${filas}</div>`
}
