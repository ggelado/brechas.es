import { afterEach, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { leerD1 } from '../scripts/registro.mjs'

let carpeta: string
afterEach(() => rmSync(carpeta, { recursive: true, force: true }))

function simularD1() {
  carpeta = mkdtempSync(join(tmpdir(), 'brechas-registro-'))
  const archivo = join(carpeta, 'cache', 'registro-d1')
  const consultas: string[] = []
  const estado = { version: '1', name: '0001.sql', cambioDuranteLectura: false, disponible: true }
  function consultar(base: string, sql: string) {
    const { version, name } = estado
    const sentencias = sql.split(';')
    consultas.push(sentencias.length === 1 ? 'versión' : 'registro')
    if (!estado.disponible) return [{ success: false, results: [] }]
    return sentencias.map((sentencia, i) => {
      if (sentencia.includes('FROM d1_migrations')) {
        const cambio = i > 0 && estado.cambioDuranteLectura
        return { success: true, results: [{ version: cambio ? 'otra' : version, name }] }
      }
      return { success: true, results: [{ base, version, texto: 'original' }] }
    })
  }
  const leer = (baseDatos = 'a') => leerD1({ archivo, baseDatos, consultar })
  return { archivo, estado, consultas, leer }
}

test('la segunda compilación solo pide la versión y una migración renueva la copia', () => {
  const { leer, consultas, estado } = simularD1()
  const inicial = leer()
  expect(leer()).toEqual(inicial)
  expect(consultas).toEqual(['registro', 'versión'])
  estado.version = '2'
  estado.name = '0002.sql'
  const nuevo = leer()
  expect(nuevo.filas[0][0].version).toBe('2')
  expect(leer()).toEqual(nuevo)
  expect(consultas.slice(2)).toEqual(['versión', 'registro', 'versión'])
})

test('descarta una copia dañada aunque siga siendo JSON válido y distingue bases de datos', () => {
  const { leer, archivo, consultas } = simularD1()
  const inicial = leer()
  writeFileSync(archivo, readFileSync(archivo, 'utf8').replace('original', 'alterado'))
  expect(leer()).toEqual(inicial)
  expect(leer()).toEqual(inicial)
  expect(leer('b').filas[0][0].base).toBe('b')
  expect(consultas).toEqual(['registro', 'versión', 'registro', 'versión', 'versión', 'registro'])
})

test('no usa datos antiguos si D1 falla ni guarda una lectura que mezcla migraciones', () => {
  const { leer, archivo, estado } = simularD1()
  leer()
  const copia = readFileSync(archivo, 'utf8')
  estado.disponible = false
  expect(() => leer()).toThrow('versión')
  estado.disponible = true
  estado.version = '2'
  estado.cambioDuranteLectura = true
  expect(() => leer()).toThrow('D1 cambió')
  expect(readFileSync(archivo, 'utf8')).toBe(copia)
})
