// @vitest-environment happy-dom
import { beforeAll, expect, test } from 'bun:test'
import { visitar } from '../src/data/novedades'
import { $, abrir, delServidor, escribir, hasta, origenLocal } from './navegador'

type Alta = [anadida: number, fila: string]
const pedir = async (ruta: string) => (await fetch(new URL(ruta, origenLocal))).text()
const altas: Alta[] = []
const guardada = () => JSON.parse(localStorage.getItem('novedades')!)
const enlaces = (selector: string, raiz: ParentNode = document) =>
  [...raiz.querySelectorAll(selector)].map((a) => a.getAttribute('href')!)
/** Las que se añadieron a la vez comparten hora: al menos siete son posteriores a la visita anterior. */
const anterior = () => altas[Math.min(6, altas.length - 1)][0] - 1
const nuevas = () =>
  altas.filter(([anadida]) => anadida > anterior()).map(([, fila]) => /href="(.*?)"/.exec(fila)![1])
let ultimas: string[]
let llegada: number

beforeAll(async () => {
  altas.push(...(JSON.parse(await pedir('/datos/novedades.json')) as Alta[]))
  // Quien recarga la portada en la misma visita.
  llegada = Date.now()
  localStorage.setItem('novedades', JSON.stringify({ anterior: anterior(), ultima: llegada }))
  ultimas = enlaces('#brechas a.row', await delServidor('/'))
  await abrir('/')
})

test('son nuevas las añadidas después de la visita anterior', () => {
  const hora = 60 * 60 * 1000
  const [ayer, hoy] = [100 * hora, 124 * hora]
  const primera = visitar(undefined, ayer)
  expect(primera).toEqual({ anterior: ayer, ultima: ayer })
  const segunda = visitar(primera, hoy)
  expect(segunda).toEqual({ anterior: ayer, ultima: hoy })
  // Al recargar, o al volver tras leer una ficha, las novedades siguen ahí.
  const recarga = visitar(segunda, hoy + hora / 2)
  expect(recarga).toEqual({ anterior: ayer, ultima: hoy + hora / 2 })
  expect(visitar(recarga, hoy + 2 * hora).anterior).toBe(hoy + hora / 2)
})

test('el archivo lleva las mismas fichas que el RSS y en el mismo orden, en los dos idiomas', async () => {
  for (const base of ['', '/ca']) {
    const rss = [...(await pedir(base + '/rss.xml')).matchAll(/<guid isPermaLink="true">(.*?)<\/guid>/g)]
    const filas = JSON.parse(await pedir(base + '/datos/novedades.json')) as Alta[]
    expect(filas.map(([, fila]) => /href="(.*?)"/.exec(fila)![1])).toEqual(
      rss.map(([, url]) => new URL(url).pathname),
    )
    const horas = filas.map(([anadida]) => anadida)
    expect(horas).toEqual(horas.toSorted((a, b) => b - a))
  }
})

test('al volver marca las añadidas y suma al final las que no están entre las últimas', async () => {
  await hasta(() => $('.nueva'))
  const lista = enlaces('#brechas a.row')
  // Suma como mucho diez.
  const ausentes = nuevas().filter((a) => !ultimas.includes(a))
  expect(enlaces('#brechas a.row:has(.nueva)').toSorted()).toEqual(
    [...nuevas().filter((a) => ultimas.includes(a)), ...ausentes.slice(0, 10)].toSorted(),
  )
  expect(lista.slice(0, ultimas.length)).toEqual(ultimas)
  expect(new Set(lista).size).toBe(lista.length)
  const dias = [...document.querySelectorAll('#brechas time')].map((time) =>
    time.getAttribute('datetime')!,
  )
  expect(dias).toEqual(dias.toSorted().toReversed())
  expect(guardada().anterior).toBe(anterior())
  expect(guardada().ultima).toBeGreaterThanOrEqual(llegada)
})

test('las marca también en los resultados de una búsqueda y al borrarla', async () => {
  const antes = enlaces('#brechas a.row:has(.nueva)')
  const nombre = document.querySelector('.nombre:has(.nueva)')!.firstChild!.textContent!.trim()
  escribir($<HTMLInputElement>('#buscar'), nombre)
  await hasta(() => location.search)
  expect(enlaces('#brechas a.row:has(.nueva)')).toEqual(
    enlaces('#brechas a.row').filter((a) => nuevas().includes(a)),
  )
  expect(enlaces('#brechas a.row:has(.nueva)').length).toBeGreaterThan(0)
  $('#borrar').click()
  await hasta(() => !location.search)
  expect(enlaces('#brechas a.row:has(.nueva)')).toEqual(antes)
})
