import type { APIRoute } from 'astro'
import { registro } from 'virtual:registro-estatico'
import { ultimasAltas } from '../../data/altas'
import { filaBrecha } from '../../data/filas'
import { esCa, esEn } from '../../data/idioma'

export const prerender = true

export const GET: APIRoute = ({ url }) => {
  const ca = esCa(url.pathname)
  const en = esEn(url.pathname)
  return Response.json(ultimasAltas(registro(ca, en).brechas).map((b) => [b.anadidaMs, filaBrecha(b, ca, en)]))
}
