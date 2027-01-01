// @vitest-environment happy-dom
import { expect, test } from 'bun:test'
import { $, abrir, hasta, origenLocal } from './navegador'

test('en la lista completa marca las nuevas, pero no la cuenta como visita', async () => {
  const altas = (await (await fetch(new URL('/ca/datos/novedades.json', origenLocal))).json()) as [
    number,
    string,
  ][]
  const anterior = altas[Math.min(6, altas.length - 1)][0] - 1
  const guardada = JSON.stringify({ anterior, ultima: Date.now() })
  localStorage.setItem('novedades', guardada)
  await abrir('/ca/bretxes/')
  await hasta(() => $('.nueva'))
  expect(
    [...document.querySelectorAll('a.row:has(.nueva)')].map((a) => a.getAttribute('href')!).toSorted(),
  ).toEqual(
    altas
      .filter(([anadida]) => anadida > anterior)
      .map(([, fila]) => /href="(.*?)"/.exec(fila)![1])
      .toSorted(),
  )
  expect(localStorage.getItem('novedades')).toBe(guardada)
})
