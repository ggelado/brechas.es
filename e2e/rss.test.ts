import { expect, test } from 'bun:test'
import { altasCanal, ultimasAltas } from '../src/data/altas'
import { origenLocal } from './servidor'

const pedir = async (ruta: string) => fetch(new URL(ruta, origenLocal))

test('una ficha antigua recién revisada no desplaza a las nuevas ni cambia de día', () => {
  const brechas = [
    { id: 'antigua', alta: 1, anadidaMs: 1, revision: '2026-12-24' },
    { id: 'anterior', alta: 2, anadidaMs: 2, revision: '2026-12-20' },
    { id: 'revisada', alta: 3, anadidaMs: 3, revision: '2026-12-24' },
    { id: 'nueva', alta: 4, anadidaMs: 3, revision: '2026-12-22' },
  ]
  expect(ultimasAltas(brechas, 3).map((b) => b.id)).toEqual(['nueva', 'revisada', 'anterior'])
})

test('el canal da las fichas de la más nueva a la más antigua, sin repetir y con su página', async () => {
  const xml = await (await pedir('/rss.xml')).text()
  const enlaces = [...xml.matchAll(/<guid isPermaLink="true">(.*?)<\/guid>/g)].map(([, url]) => url)
  expect(enlaces.length).toBeGreaterThan(0)
  expect(enlaces.length).toBeLessThanOrEqual(altasCanal)
  expect(new Set(enlaces).size).toBe(enlaces.length)
  const dias = [...xml.matchAll(/<pubDate>(.*?)<\/pubDate>/g)].map(([, dia]) => Date.parse(dia))
  const novedades = (await (await pedir('/datos/novedades.json')).json()) as [number, string][]
  expect(dias).toEqual(novedades.map(([ms]) => ms))
  expect(dias).toEqual(dias.toSorted((a, b) => b - a))
  expect((await pedir(new URL(enlaces[0]).pathname)).status).toBe(200)
})

test('el menú enlaza el RSS y el canal de Telegram', async () => {
  const html = await (await pedir('/')).text()
  const menu = html.slice(html.indexOf('id="menu"'), html.indexOf('</header>'))
  expect(menu).toContain('href="/rss.xml"')
  expect(menu).toContain('href="https://t.me/brechas_es"')
})
