// @vitest-environment happy-dom
import { beforeAll, expect, test } from 'bun:test'
import { $, abrir, hasta } from './navegador'
import { comoElServidor, fichas } from './listas'

beforeAll(() => abrir('/brechas/'))

test('cada orden de las tres listas da lo mismo que el servidor', async () => {
  const columnas = () => [...document.querySelectorAll<HTMLAnchorElement>('#resultados .orden')]
  for (const vista of ['brechas', 'empresas', 'instituciones']) {
    if (vista !== 'brechas') {
      $(`#vistas a[href^="/${vista}/"]`).click()
      await hasta(() => location.pathname === `/${vista}/`)
    }
    const porDefecto = fichas().toSorted()
    const vistos = new Set<string>()
    expect(columnas()).toHaveLength(3)
    // La segunda pulsación invierte el sentido. La última columna deja un orden válido en la siguiente lista.
    for (const i of [0, 0, 1, 1, 2, 2]) {
      const columna = columnas()[i]
      const destino = new URL(columna.href)
      columna.click()
      const servidor = await comoElServidor(destino)
      expect(columnas()[i].matches('.activo')).toBe(true)
      expect(fichas().toSorted()).toEqual(porDefecto)
      vistos.add(location.search)
      expect($('#resultados .head').innerHTML).toBe($('#resultados .head', servidor).innerHTML)
    }
    expect(vistos.size).toBe(6)
  }
  $('#vistas a[href^="/brechas/"]').click()
  await hasta(() => location.pathname === '/brechas/')
}, 90_000)
