import { cuantas, ruta, sustantivo, type Filtros, type Recuento, type Vista } from './filtros.ts'
import { elegirIdioma, localizar } from './idioma.ts'
import { parecidos } from './parecidos.ts'
import { esc } from './html.ts'

/** Respuesta de la página, la petición parcial y el buscador del navegador. */
export function sinResultados(
  vista: Vista,
  { q, anio, riesgo, sector, dato, reiteradas }: Filtros,
  empresas: { id: string; nombre: string }[],
  sinFiltros: number,
  recuento: Recuento,
  ca = false,
  en = false,
) {
  const t = elegirIdioma(ca, en)
  const filtrada = !!(anio || riesgo || sector || dato || reiteradas)
  const detalle = q
    ? t('con', 'amb', 'with') + ` «${esc(q)}»` + (filtrada ? t(' y estos filtros', ' i aquests filtres', ' and these filters') : '')
    : t('con estos filtros', 'amb aquests filtres', 'with these filters')
  const inicio = en ? 'No' : t('No tenemos ninguna', 'No tenim cap', '')
  const todas = ruta(vista, {}, ca, en)
  // Una entidad puede estar en la otra lista.
  if (recuento.brechas) {
    const otra = vista === 'empresas' ? 'instituciones' : 'empresas'
    const destino = esc(ruta(otra, { q, anio, riesgo, sector, dato, reiteradas }, ca, en))
    return (
      `<div id="empty"><p class="titular">${en ? `${inicio} ${sustantivo(vista, ca, false, en)} found` : `${inicio} ${sustantivo(vista, ca, true, en)}`} ${detalle}</p>` +
      `<p class="sugerencia">${t('Sí hay', 'Sí que hi ha', 'There are')} <a href="${destino}">${cuantas(recuento[otra], otra, ca, en)}</a></p>` +
      `<p><a href="${todas}">${t('Ver todas las', 'Mostra totes les', 'See all the')} ${sustantivo(vista, ca, false, en)}</a></p></div>`
    )
  }
  const sugeridas = q && !sinFiltros ? parecidos(q, empresas) : []
  const enlaces = sugeridas.map(
    (e) => `<a href="${localizar('/empresa/', ca, en)}${esc(e.id)}/">${esc(e.nombre)}</a>`,
  )
  const lista =
    enlaces.length > 1
      ? `${enlaces.slice(0, -1).join(', ')} ${t('o', 'o', 'or')} ${enlaces.at(-1)}`
      : (enlaces[0] ?? '')
  return (
    `<div id="empty"><p class="titular">${en ? 'No documented breaches' : `${inicio} ${t('brecha documentada', 'bretxa documentada', '')}`} ${detalle}</p>` +
    (lista ? `<p class="sugerencia">${t('¿Buscabas', 'Buscaves', 'Looking for')} ${lista}?</p>` : '') +
    (q && filtrada && sinFiltros
      ? `<p class="sugerencia"><a href="${esc(ruta('brechas', { q }, ca, en))}">${t('Quitar los filtros', 'Treu els filtres', 'Remove filters')}</a> ${t('y ver', 'i consulta', 'and see')} ${cuantas(sinFiltros, 'brechas', ca, en)}</p>`
      : '') +
    t(
      '<p>Eso no significa que no la haya habido: solo recogemos los casos que hemos podido documentar. Si has recibido un aviso o conoces una fuente, <a href="/avisar/">cuéntanoslo</a>.</p>',
      '<p>Això no vol dir que no n’hi hagi hagut cap. Només recollim els casos que hem pogut documentar. Si has rebut un avís o coneixes una font, <a href="/ca/avisar/">explica’ns-ho</a>.</p>',
      '<p>That does not mean there have not been any: we only collect cases we have been able to document. If you have received a notice or know a source, <a href="/en/report/">tell us</a>.</p>',
    ) +
    `<p><a href="${todas}">${t('Ver todo el registro', 'Mostra tot el registre', 'See the full registry')}</a></p></div>`
  )
}
