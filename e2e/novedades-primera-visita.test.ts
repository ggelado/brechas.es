// @vitest-environment happy-dom
import { expect, spyOn, test } from 'bun:test'
import { abrir } from './navegador'

test('la primera visita se guarda sin marcar nada ni descargar las novedades', async () => {
  // Lo que guardaba la versión anterior no cuenta como visita.
  localStorage.setItem('novedades', JSON.stringify({ desde: 1, hasta: 2, dia: 'Sun Dec 27 2026' }))
  const llegada = Date.now()
  const peticiones = spyOn(globalThis, 'fetch')
  await abrir('/')
  await Bun.sleep(100)
  expect(
    peticiones.mock.calls.map(([url]) => String(url)).filter((url) => url.includes('novedades')),
  ).toEqual([])
  peticiones.mockRestore()
  expect(document.querySelector('.nueva')).toBeNull()
  const { anterior, ultima } = JSON.parse(localStorage.getItem('novedades')!)
  expect(anterior).toBe(ultima)
  expect(ultima).toBeGreaterThanOrEqual(llegada)
})
