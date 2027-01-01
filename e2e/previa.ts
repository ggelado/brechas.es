import { existsSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'

export const raiz = join(import.meta.dir, '..')
export const assets = join(raiz, '.cloudflare/output/v1/workers/default/assets')

/** Arranca el Worker en un puerto libre y devuelve cómo cerrarlo. */
export async function arrancar() {
  if (!existsSync(assets)) throw new Error('No hay compilación: ejecuta antes bun run build')
  const libre = Bun.serve({ hostname: 'localhost', port: 0, fetch: () => new Response() })
  const puerto = String(libre.port)
  await libre.stop(true)
  const servidor = Bun.spawn(
    ['node', 'node_modules/astro/bin/astro.mjs', 'preview', '--ignore-lock', '--port', puerto],
    { cwd: raiz, stdout: 'ignore', env: { ...process.env, TURNSTILE: 'local' } },
  )
  const parar = async () => {
    if (servidor.exitCode === null) servidor.kill()
    await servidor.exited
  }
  // Bun.fetch no admite el AbortSignal de happy-dom. El plazo cubre todo el arranque.
  const limite = setTimeout(() => servidor.kill(), 20_000)
  try {
    while (servidor.exitCode === null) {
      const res = await Bun.fetch('http://localhost:' + puerto + '/robots.txt', {
        redirect: 'error',
      }).catch(() => null)
      await res?.body?.cancel()
      if (res?.ok) return { puerto, parar }
      await Bun.sleep(25)
    }
    throw new Error('La vista previa no ha arrancado en el puerto ' + puerto)
  } catch (error) {
    await parar()
    throw error
  } finally {
    clearTimeout(limite)
  }
}

if (import.meta.main) {
  const { puerto, parar } = await arrancar()
  try {
    // Los archivos son independientes. Dentro de cada uno, las pruebas comparten la ventana y el orden.
    const args = Bun.argv.slice(2)
    const opciones = ['--isolate', '--parallel-delay=0']
    if (!args.some((arg) => arg === '--parallel' || arg.startsWith('--parallel=')))
      opciones.push('--parallel=' + Math.min(availableParallelism(), 6))
    // Bun lanza primero los archivos más lentos de la última ejecución completa.
    if (!args.length) opciones.push('--timings=.astro/tiempos-e2e.json', '--update-timings')
    const pruebas = Bun.spawn([process.execPath, 'test', ...opciones, ...args], {
      cwd: raiz,
      stdio: ['inherit', 'inherit', 'inherit'],
      env: { ...process.env, BRECHAS_PUERTO_E2E: puerto },
    })
    process.exitCode = await pruebas.exited
  } finally {
    await parar()
  }
}
