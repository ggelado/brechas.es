// Aplica las migraciones pendientes a la base de datos local o, con --remoto, a la de producción.
// En producción prepara copias inmutables en KV. El despliegue es el que las activa.
// Sin la carpeta migrations, la base de datos local recibe la muestra del registro.
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ejecutarCf, lanzarCf } from './cf.mjs'
import { config } from './config.mjs'
import { comprobarTraducciones, comprobarTraduccionesEn } from './traducciones.mjs'
import { leerRegistro } from './registro.mjs'
import { detallar } from '../src/data/detalle.ts'
import { leerDatos } from '../src/data/guias.ts'

const remoto = process.argv.includes('--remoto')
const muestra = !existsSync('migrations')
if (!muestra && process.env.REGISTRO === 'muestra')
  throw new Error('Hay migraciones privadas. Quita REGISTRO=muestra para aplicar esas migraciones.')
if (remoto && muestra) throw new Error('Falta la carpeta migrations: la muestra no se publica')
// Un despliegue no debe descubrir las traducciones pendientes cuando ya cambió D1.
const registro = muestra ? null : leerRegistro()
if (registro) {
  comprobarTraducciones(registro)
  comprobarTraduccionesEn(registro)
}
const argumentos = ['d1', 'migrations', 'apply', config.baseDatos]
if (!remoto) argumentos.push('--local')
if (muestra) argumentos.push('--dir', 'muestra')
console.log('Base de datos ' + (remoto ? 'de producción' : muestra ? 'local con la muestra' : 'local'))
const { status, error } = lanzarCf(argumentos, { stdio: 'inherit' })
if (error) console.error(error.message)
const estado = status ?? 1
process.exitCode = estado

if (remoto && estado === 0 && config.namespace) {
  // El contenido y la versión se leen juntos de la base ya migrada.
  const aplicado = leerRegistro({ remoto: true, cache: false })
  const { version, brechas, empresas, fuentes, traducciones, traduccionesEn } = aplicado
  if (aplicado.migracion !== registro.version)
    throw new Error('La última migración de D1 no coincide con la local')
  comprobarTraducciones(aplicado)
  comprobarTraduccionesEn(aplicado)
  const slug = (b) => b.empresa + '-' + b.fecha
  const indice = {
    v: version,
    e: empresas.map((e) => [
      e.id,
      e.nombre,
      e.sector,
      e.ibex35,
      e.gran_empresa,
      e.publica,
      e.participacion_publica,
      traducciones.get(e.participacion_publica) ?? null,
      traduccionesEn.get(e.participacion_publica) ?? null,
    ]),
    b: brechas.map((b) => [
      b.empresa,
      b.fecha,
      b.riesgo,
      b.resumen,
      b.titulo,
      b.datos,
      b.revision,
      b.revisar,
      traducciones.get(b.resumen),
      traducciones.get(b.titulo),
      traducciones.get(b.datos),
      traduccionesEn.get(b.resumen),
      traduccionesEn.get(b.titulo),
      traduccionesEn.get(b.datos),
      detallar(b.datos, leerDatos(b.expuestos)),
    ]),
  }
  const detalle = {
    v: version,
    b: brechas.map((b) => [slug(b), b.hechos, b.respuesta, b.consejo]),
    f: fuentes.map((f) => [slug(f), f.titulo, f.url]),
  }
  const carpeta = mkdtempSync(join(tmpdir(), 'brechas-kv-'))
  try {
    const subir = (clave, contenido) => {
      const ruta = join(carpeta, clave.replace(/[^a-z0-9_-]/gi, '_') + '.json')
      writeFileSync(ruta, contenido)
      ejecutarCf(['kv', 'keys', 'put', clave, '--namespace-id', config.namespace, '--file', ruta], {
        stdio: 'inherit',
      })
    }
    subir('datos-i5:' + version, JSON.stringify(indice))
    subir('datos-d:' + version, JSON.stringify(detalle))
    console.log('Copia preparada en KV. Despliega las páginas para activar la versión ' + version)
  } finally {
    rmSync(carpeta, { recursive: true, force: true })
  }
}
