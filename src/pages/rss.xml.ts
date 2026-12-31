import type { APIRoute } from 'astro'
import { registro } from 'virtual:registro-estatico'
import { ultimasAltas } from '../data/altas'
import { idioma, nivel, sectorLocal } from '../data/idioma'
import { avisoDel, fecha } from '../data/registro'

export const prerender = true

const entidades: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escapar = (s: string) => s.replace(/[&<>"]/g, (c) => entidades[c])
const rfc822 = (iso: string) => new Date(iso + 'T00:00:00Z').toUTCString()

export const GET: APIRoute = ({ site, url }) => {
  const { ca, en, t, enlace } = idioma(url)
  const { brechas } = registro(ca, en)
  const items = ultimasAltas(brechas)
  const actualizado = items.reduce((ultima, b) => (b.revision > ultima ? b.revision : ultima), '')
  const origin = site!.origin
  const home = origin + enlace('/')
  const rssUrl = origin + enlace('/rss.xml')
  const xmlItems = items.map((b) => {
    // pubDate es el día en que se añadió: el texto aclara de cuándo es el aviso y si falta confirmar el alcance.
    const contexto = `${avisoDel(b.fecha, ca, en)}${fecha(b.fecha, false, ca, en)}.${b.revisar ? t(' Alcance por confirmar.', ' Abast pendent de confirmar.', ' Scope to be confirmed.') : ''}`
    const link = origin + enlace(`/brecha/${b.slug}/`)
    const riesgo = nivel(b.riesgo, ca, en).toLowerCase()
    const titulo = escapar(b.titulo)
    const descripcion = escapar(`${b.nombre} · ${t('riesgo', 'risc', 'risk')} ${riesgo}. ${b.resumen}`)
    return `    <item>
      <title>${titulo}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(b.publicada)}</pubDate>
      <category>${escapar(sectorLocal(b.sector, ca, en))}</category>
      <category>${t('Riesgo', 'Risc', 'Risk')} ${riesgo}</category>
      <description>${descripcion}. ${contexto}</description>
    </item>`
  })
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n` +
    `  <channel>\n` +
    `    <title>brechas.es · ${t('Registro de brechas de seguridad', 'Registre de bretxes de seguretat', 'Security breach registry')}</title>\n` +
    `    <link>${home}</link>\n` +
    `    <description>${t('Brechas de seguridad y exposición de datos personales en España, según se añaden al registro.', 'Bretxes de seguretat i exposició de dades personals a Espanya a mesura que s’afegeixen al registre.', 'Security breaches and personal data exposure in Spain, as they are added to the register.')}</description>\n` +
    `    <language>${t('es-ES', 'ca-ES', 'en-US')}</language>\n` +
    `    <atom:link href="${rssUrl}" rel="self" type="application/rss+xml" />\n` +
    (actualizado ? `    <lastBuildDate>${rfc822(actualizado)}</lastBuildDate>\n` : '') +
    xmlItems.join('\n') +
    `\n  </channel>\n</rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
