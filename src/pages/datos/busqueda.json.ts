import type { APIRoute } from 'astro'
import { esCa, esEn } from '../../data/idioma'
import { registro } from 'virtual:registro-estatico'

export const prerender = true

export const GET: APIRoute = ({ url }) => {
  const ca = esCa(url.pathname)
  const en = esEn(url.pathname)
  return Response.json(registro(ca, en).busquedaCliente)
}
