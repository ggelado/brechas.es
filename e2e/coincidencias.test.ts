// @vitest-environment happy-dom
import { expect, test } from 'bun:test'
import { entidadesDe, ordenarBrechas } from '../src/data/orden-listas'
import { delServidor } from './navegador'

const caso = (empresa: string, nombre: string, fecha: string) => ({
  empresa,
  nombre,
  fecha,
  riesgo: 'Medio' as const,
  ibex35: null,
  gran_empresa: 0,
  publica: null,
  participacion_publica: null,
})
const lista = [
  caso('platanomelon', 'Platanomelón', '2021-12-01'),
  caso('ata', 'ATA', '2021-08-01'),
  caso('ata', 'ATA', '2021-03-01'),
]
test('la entidad exacta va primero por nombre o identificador salvo al pedir un orden', () => {
  expect(ordenarBrechas(lista, { q: ' Ata ' }, false)).toEqual([lista[1], lista[2], lista[0]])
  expect(ordenarBrechas(lista, { q: 'ATA', orden: 'z-a' }, false)).toEqual(lista)
  expect(entidadesDe(lista, 'empresas', { q: 'ata' }, true)[0]).toMatchObject({
    id: 'ata',
    brechas: 2,
    ultima: '2021-08-01',
  })
  expect(entidadesDe(lista.slice(1), 'empresas', { q: 'ATA' }, false)).toHaveLength(1)
  expect(entidadesDe(lista, 'instituciones', {}, true)).toHaveLength(0)
})

test('los recuentos y últimos avisos se limitan al año consultado', async () => {
  const pagina = await delServidor('/brechas/')
  const fechas = [...pagina.querySelectorAll('a.row time')].map((t) => t.getAttribute('datetime')!)
  const anio = fechas.at(-1)!.slice(0, 4)
  let n = 0
  for (const grupo of ['empresas', 'instituciones']) {
    const doc = await delServidor('/' + grupo + '/' + anio + '/')
    for (const fila of doc.querySelectorAll('a.row')) {
      expect(fila.querySelector('time')!.dateTime).toStartWith(anio)
      n += Number(fila.querySelector('strong + span')!.textContent)
    }
  }
  expect(n).toBe(fechas.filter((f) => f.startsWith(anio)).length)
})
