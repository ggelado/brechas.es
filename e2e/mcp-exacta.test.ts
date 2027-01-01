import { expect, mock, test } from 'bun:test'

test('el MCP incluye la entidad exacta aunque haya más de diez coincidencias recientes', async () => {
  const brechas = Array.from({ length: 12 }, (_, i) => ({
    empresa: 'plata' + i,
    nombre: 'Plata ' + i,
    fecha: '2026-01-01',
    slug: 'plata' + i,
  }))
  brechas.push({ empresa: 'ata', nombre: 'ATA', fecha: '2021-01-01', slug: 'ata' })
  mock.module('../src/data/almacen', () => ({
    leerIndice: async () => ({ brechas }),
    leerDetalles: async () => ({ porSlug: new Map([['ata', { hechos: 'Detalle ATA', fuentes: [] }]]) }),
  }))
  const { buscar } = await import('../src/data/mcp')
  const resultado = await buscar({ company: ' Ata ', limit: 1 }, new URL('https://brechas.es'))
  expect(resultado.total).toBe(13)
  expect(resultado.notices).toHaveLength(1)
  expect(resultado.notices[0]).toMatchObject({ company: 'ATA', whatHappened: 'Detalle ATA' })
})
