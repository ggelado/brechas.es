// @vitest-environment happy-dom
import { beforeAll, expect, spyOn, test } from 'bun:test'
import { $, abrir, escribir, hasta } from './navegador'

beforeAll(() => abrir('/brechas/'))

test('los filtros no descargan el índice de búsqueda, que se pide una sola vez al buscar', async () => {
  const peticiones = spyOn(globalThis, 'fetch')
  const pedidos = () =>
    peticiones.mock.calls.map(([url]) => String(url).match(/\/datos\/(\w+)\.json/)?.[1]).filter(Boolean)
  $<HTMLSelectElement>('#dato').value = 'salud'
  $('#filtros').dispatchEvent(new Event('change', { bubbles: true }))
  await hasta(() => location.pathname === '/brechas/dato-salud/')
  expect(pedidos()).toEqual(['registro'])

  for (const q of ['iberdrola', 'dni']) {
    escribir($<HTMLInputElement>('#buscar'), q)
    await hasta(() => location.search === '?q=' + q)
  }
  expect(pedidos()).toEqual(['registro', 'busqueda'])
  peticiones.mockRestore()
})
