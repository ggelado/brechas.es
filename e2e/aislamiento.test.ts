import { afterAll, afterEach, expect, mock, spyOn, test } from 'bun:test'

// Una petición de Workers puede acabar con E/S pendiente. La siguiente debe poder
// terminar antes de que resolvamos esa E/S, incluso dentro del mismo isolate.
const leerKV = mock(async (_clave: string): Promise<unknown> => null)
const primeraFila = mock(async () => ({ version: 'v1' }))
const filas = () => [{ results: [{ version: 'v1' }] }, { results: [] }, { results: [] }, { results: [] }]
const lote = mock(async () => filas())
const permitir = mock(async () => true)
const tareas: Promise<unknown>[] = []
mock.module('cloudflare:workers', () => ({
  env: { AVISOS: { get: leerKV }, DB: { prepare: () => ({ first: primeraFila }), batch: lote } },
  waitUntil: (tarea: Promise<unknown>) => tareas.push(tarea),
  exports: { Limite: { getByName: () => ({ permitir }) } },
}))
const cachesOriginal = Object.getOwnPropertyDescriptor(globalThis, 'caches')
const buscar = mock(async (_clave: string): Promise<Response | undefined> => undefined)
Object.defineProperty(globalThis, 'caches', {
  configurable: true,
  value: { default: { match: buscar, put: async () => {} } },
})
async function completarTareas() {
  while (tareas.length) await Promise.all(tareas.splice(0))
}
afterEach(async () => {
  await completarTareas()
  for (const fn of [leerKV, buscar, primeraFila, lote, permitir]) fn.mockClear()
})
afterAll(() => {
  if (cachesOriginal) Object.defineProperty(globalThis, 'caches', cachesOriginal)
  else Reflect.deleteProperty(globalThis, 'caches')
  mock.restore()
})

// Bun test fija import.meta.env.DEV a true. Compila el camino de producción
// para probar también la caché de borde y KV sin contactar con Cloudflare.
const { outputs } = await Bun.build({
  entrypoints: ['./src/data/almacen.ts'],
  target: 'bun',
  external: ['cloudflare:workers'],
  define: { 'import.meta.env.DEV': 'false', 'import.meta.env.SITE': '"https://brechas.es"' },
})
const codigo = await outputs[0].text()
let instancia = 0
function nuevoAlmacen(): Promise<typeof import('../src/data/almacen')> {
  // Cada prueba arranca con la memoria del Worker vacía.
  const fuente = codigo + '\n//# sourceURL=almacen-' + ++instancia + '.js'
  return import('data:text/javascript;base64,' + Buffer.from(fuente).toString('base64'))
}

function lecturaPendiente<T>() {
  const inicio = Promise.withResolvers<void>()
  const resultado = Promise.withResolvers<T>()
  return {
    iniciada: inicio.promise,
    resolver: resultado.resolve,
    leer() {
      inicio.resolve()
      return resultado.promise
    },
  }
}

test('una consulta de versión bloqueada no retiene otra visita ni pisa una versión más reciente', async () => {
  const { version } = await nuevoAlmacen()
  const reloj = spyOn(Date, 'now')
  const ahora = Date.now()
  const pendiente = lecturaPendiente<string>()
  try {
    reloj.mockReturnValue(ahora)
    leerKV.mockImplementationOnce(pendiente.leer).mockResolvedValueOnce('nueva')
    const primera = version()
    await pendiente.iniciada
    reloj.mockReturnValue(ahora + 100)
    expect(await version()).toBe('nueva')
    pendiente.resolver('vieja')
    await primera
    expect(await version()).toBe('nueva')
    expect(leerKV).toHaveBeenCalledTimes(2)
  } finally {
    pendiente.resolver('vieja')
    reloj.mockRestore()
  }
})

test('el índice y los detalles solo se reutilizan una vez cargados', async () => {
  const { leerIndice, leerDetalles, version } = await nuevoAlmacen()
  leerKV.mockResolvedValueOnce('nueva')
  await version()
  for (const [leer, copia] of [
    [leerIndice, { e: [], b: [] }],
    [leerDetalles, { f: [], b: [] }],
  ] as const) {
    const respuesta = () => Response.json({ v: 'nueva', ...copia })
    const pendiente = lecturaPendiente<Response>()
    buscar.mockImplementationOnce(pendiente.leer).mockResolvedValueOnce(respuesta())
    const primera = leer()
    await pendiente.iniciada
    const segunda = await leer()
    pendiente.resolver(respuesta())
    await primera
    expect(await leer()).toBe(segunda)
  }
})

test('sin copia en el borde ni KV, una lectura de D1 pendiente no bloquea la siguiente', async () => {
  const { leerIndice } = await nuevoAlmacen()
  const pendiente = lecturaPendiente<ReturnType<typeof filas>>()
  lote.mockImplementationOnce(pendiente.leer)
  const primera = leerIndice()
  await pendiente.iniciada
  const segunda = await leerIndice()
  expect(segunda.version).toBe('v1')
  expect(lote).toHaveBeenCalledTimes(2)
  expect(primeraFila).not.toHaveBeenCalled()
  pendiente.resolver(filas())
  expect(await primera).toBe(segunda)
  expect(await leerIndice()).toBe(segunda)
})

test('la versión se renueva en segundo plano y conserva la última copia si D1 falla', async () => {
  const { version } = await nuevoAlmacen()
  const ahora = Date.now()
  const reloj = spyOn(Date, 'now').mockReturnValue(ahora)
  try {
    leerKV.mockResolvedValueOnce('v1').mockResolvedValueOnce('v2')
    expect(await version()).toBe('v1')
    reloj.mockReturnValue(ahora + 6 * 60_000)
    expect(await version()).toBe('v1')
    await completarTareas()
    expect(await version()).toBe('v2')
    reloj.mockReturnValue(ahora + 22 * 60_000)
    primeraFila.mockRejectedValueOnce(Error('D1 no disponible'))
    expect(await version()).toBe('v2')
    expect(await version()).toBe('v2')
    expect(primeraFila).toHaveBeenCalledTimes(1)
  } finally {
    reloj.mockRestore()
  }
})

test('el estado del correo y el límite son independientes por visita mientras se consulta KV', async () => {
  const { GET } = await import('../src/pages/api/correo')
  const url = new URL('https://brechas.es/api/correo')
  const consultar = async () => (await GET({ request: new Request(url), url })).json()
  const pendiente = lecturaPendiente<string>()
  leerKV.mockImplementationOnce(pendiente.leer).mockResolvedValueOnce('1')
  const primera = consultar()
  await pendiente.iniciada
  expect(await consultar()).toEqual({ activo: true })
  pendiente.resolver('0')
  expect(await primera).toEqual({ activo: true })
  expect(await consultar()).toEqual({ activo: true })
  expect(permitir).toHaveBeenCalledTimes(3)
})

test('el despliegue fija la versión, aunque KV y D1 se adelanten', async () => {
  const { outputs } = await Bun.build({
    entrypoints: ['./src/data/almacen.ts'],
    target: 'bun',
    external: ['cloudflare:workers'],
    define: {
      'import.meta.env.DEV': 'false',
      'import.meta.env.PROD': 'true',
      'import.meta.env.BRECHAS_MIGRACION': '"desplegada"',
      'import.meta.env.SITE': '"https://brechas.es"',
    },
  })
  const modulo = await import(
    'data:text/javascript;base64,' + Buffer.from(await outputs[0].text()).toString('base64')
  )
  expect(await modulo.version()).toBe('desplegada')
  expect(leerKV).not.toHaveBeenCalled()
  leerKV.mockResolvedValueOnce({ v: 'desplegada', b: [], e: [] })
  expect((await modulo.leerIndice()).version).toBe('desplegada')
  expect(leerKV.mock.calls[0][0]).toBe('datos-i4:desplegada')
  leerKV.mockResolvedValueOnce({ v: 'futura', b: [], f: [] })
  await expect(modulo.leerDetalles()).rejects.toThrow('D1 no corresponde')
})
