// @vitest-environment happy-dom
import { beforeAll, expect, spyOn, test } from 'bun:test'
import { $, abrir, escribir, hasta } from './navegador'

beforeAll(() => abrir('/brechas/'))

// El índice cita las fichas por su posición: con el registro de otro despliegue señalaría las que no son.
test('si el índice no es del mismo despliegue que el registro, la búsqueda va al servidor', async () => {
  const pedir = globalThis.fetch
  const peticiones = spyOn(globalThis, 'fetch').mockImplementation((async (url: string) => {
    const res = await pedir(url)
    return url.includes('/datos/busqueda.json')
      ? Response.json({ ...((await res.json()) as object), v: 'otra' })
      : res
  }) as typeof fetch)
  const ir = spyOn(location, 'assign').mockImplementation(() => {})
  escribir($<HTMLInputElement>('#buscar'), 'iberdrola')
  await hasta(() => ir.mock.calls.length)
  expect(ir.mock.calls).toEqual([['/brechas/?q=iberdrola']])
  ir.mockRestore()
  peticiones.mockRestore()
})
