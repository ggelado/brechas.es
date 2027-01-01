import { expect } from 'bun:test'
import { $, delServidor, hasta } from './navegador'

const filas = '#resultados a.row'
export const fichas = () => [...document.querySelectorAll(filas)].map((a) => a.getAttribute('href'))

export async function listaDelServidor(ruta: string, selector = filas) {
  // De cada fila del servidor solo comparamos el enlace. Evita crear miles de nodos por orden.
  const enlaces: (string | null)[] = []
  const extraer = new HTMLRewriter().on(selector, {
    element(fila) {
      enlaces.push(fila.getAttribute('href'))
      fila.remove()
    },
  })
  return { servidor: await delServidor(ruta, extraer), enlaces }
}

// El listado se filtra en el navegador y ha de dar lo mismo que la página del Worker.
export async function comoElServidor(destino?: URL) {
  // Al pulsar un enlace se conoce el destino antes de que el motor termine de pintar la lista.
  const { pathname, search } = destino ?? location
  const [{ servidor, enlaces }] = await Promise.all([
    listaDelServidor(pathname + search),
    hasta(() => location.pathname === pathname && location.search === search),
  ])
  expect($('#titulo').textContent).toBe($('#titulo', servidor).textContent)
  expect($('#resumen-lista').textContent).toBe($('#resumen-lista', servidor).textContent)
  expect(document.title).toBe(servidor.title)
  expect($('#facetas').innerHTML).toBe($('#facetas', servidor).innerHTML)
  expect(fichas()).toEqual(enlaces)
  const esquema = (doc: Document) =>
    JSON.parse(doc.querySelector('script[type="application/ld+json"]')?.textContent ?? 'null')
  expect(esquema(document)).toEqual(esquema(servidor))
  for (const selector of [
    'meta[property="og:url"]',
    'meta[property="og:image"]',
    'meta[name="twitter:title"]',
    'link[rel="canonical"]',
    'link[hreflang="es"]',
    'link[hreflang="ca"]',
  ])
    expect(
      document.querySelector(selector)?.getAttribute(selector.startsWith('link') ? 'href' : 'content'),
    ).toBe(
      servidor.querySelector(selector)?.getAttribute(selector.startsWith('link') ? 'href' : 'content'),
    )
  return servidor
}
