// @vitest-environment happy-dom
import { beforeAll, expect, test } from 'bun:test'
import { $, abrir, delServidor, escribir, hasta } from './navegador'

const filas = (raiz: ParentNode = document) =>
  [...raiz.querySelectorAll('#resultados a.row')].map((a) => a.getAttribute('href'))
const pestania = (vista: string) => $<HTMLAnchorElement>(`#vistas a[href^="/${vista}/"]`)

beforeAll(() => abrir('/empresas/'))

test('las empresas y las instituciones salen en listas distintas', async () => {
  const empresas = filas()
  const instituciones = filas(await delServidor('/instituciones/'))
  expect(empresas).toContain('/empresa/iberdrola/')
  expect(instituciones).toContain('/empresa/elejido/')
  expect(empresas.filter((href) => instituciones.includes(href))).toEqual([])
  expect($('span', pestania('empresas')).textContent).toBe(String(empresas.length))
  expect($('span', pestania('instituciones')).textContent).toBe(String(instituciones.length))
})

test('una institución buscada entre las empresas enlaza a su lista', async () => {
  escribir($<HTMLInputElement>('#buscar'), 'ejido')
  const enlace = await hasta(() => document.querySelector('#empty .sugerencia a'))
  expect(enlace.getAttribute('href')).toBe('/instituciones/?q=ejido')
  const servidor = await delServidor('/empresas/?q=ejido')
  expect($('#empty').textContent).toBe($('#empty', servidor).textContent)

  pestania('instituciones').click()
  await hasta(() => location.pathname === '/instituciones/')
  expect(filas()).toEqual(['/empresa/elejido/'])
  expect(pestania('instituciones').getAttribute('aria-current')).toBe('true')
})

test('al quitar los filtros salen las brechas que se anuncian, aunque sean de la otra lista', async () => {
  const enlace = $('#empty .sugerencia a', await delServidor('/empresas/2025/?q=ejido'))
  expect(enlace.parentElement!.textContent).toBe('Quitar los filtros y ver 1 brecha')
  expect(filas(await delServidor(enlace.getAttribute('href')!))).toHaveLength(1)
})

test('el orden se conserva al cambiar de lista solo si existe en ella', async () => {
  const columna = (n: number) => $<HTMLAnchorElement>(`#empresas .orden:nth-child(${n})`)
  const destino = (vista: string) => pestania(vista).getAttribute('href')
  $('#borrar').click()
  await hasta(() => !location.search && document.querySelector('#empresas'))
  columna(1).click()
  await hasta(() => location.search === '?orden=a-z')
  expect(destino('brechas')).toBe('/brechas/?orden=a-z')
  expect(destino('empresas')).toBe('/empresas/?orden=a-z')
  columna(2).click()
  await hasta(() => location.search === '?orden=mas-brechas')
  expect(destino('brechas')).toBe('/brechas/')
  expect(destino('empresas')).toBe('/empresas/?orden=mas-brechas')
  // Al buscar tampoco se pierde.
  escribir($<HTMLInputElement>('#buscar'), 'a')
  await hasta(() => location.search === '?q=a&orden=mas-brechas')

  const conOtro = await delServidor('/empresas/?orden=mayor-riesgo')
  expect(filas(conOtro)).toEqual(filas(await delServidor('/empresas/')))
  expect(conOtro.querySelector('input[name="orden"]')).toBeNull()
})
