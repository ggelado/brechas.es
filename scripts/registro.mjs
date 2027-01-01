import { createHash, randomUUID } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { ejecutarCf } from './cf.mjs'
import { config, conCuenta } from './config.mjs'

// La compilación queda ligada a la misma versión que las páginas estáticas.
const sqlVersion =
  "SELECT id || ' ' || applied_at version, name FROM d1_migrations ORDER BY id DESC LIMIT 1"
const consultas = [
  'SELECT b.*, b.rowid AS alta, e.nombre FROM brechas b JOIN empresas e ON e.id = b.empresa ORDER BY b.fecha DESC, b.rowid DESC',
  'SELECT id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica, privacidad FROM empresas ORDER BY id',
  'SELECT empresa, fecha, titulo, url FROM fuentes ORDER BY empresa, fecha, orden',
  'SELECT id, nombre, descripcion FROM origenes ORDER BY id',
  'SELECT * FROM sanciones ORDER BY fecha DESC, empresa',
  'SELECT * FROM certificaciones ORDER BY empresa, fecha, norma',
  'SELECT empresa, fecha, dia, texto, url FROM cronologia ORDER BY empresa, fecha, dia, rowid',
  'SELECT original, ca, en FROM traducciones',
]

/** Aplica en memoria los archivos SQL de una carpeta, en orden. Quien la abre la cierra. */
export function aplicarMigraciones(carpeta, archivos = readdirSync(carpeta)) {
  const db = new DatabaseSync(':memory:')
  for (const archivo of archivos.filter((file) => file.endsWith('.sql')).sort())
    db.exec(readFileSync(carpeta + '/' + archivo, 'utf8'))
  return db
}

function leerMigraciones(carpeta) {
  const archivos = readdirSync(carpeta)
  const db = aplicarMigraciones(carpeta, archivos)
  try {
    const nombre = archivos
      .filter((f) => f.endsWith('.sql'))
      .sort()
      .at(-1)
    return { filas: consultas.map((sql) => db.prepare(sql).all()), version: nombre }
  } finally {
    db.close()
  }
}

function consultarD1(baseDatos, sql) {
  const salida = ejecutarCf(['d1', 'query', baseDatos, '--sql=' + sql], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  return JSON.parse(salida)
}

const sqlRegistro = [sqlVersion, ...consultas, sqlVersion].join(';')
const archivoRegistro = 'node_modules/.astro/registro-d1'

// La primera línea identifica la base, la migración, la consulta y el contenido exacto del JSON.
function firma(baseDatos, { version, name }, json) {
  return createHash('sha256')
    .update(JSON.stringify([baseDatos, version, name, sqlRegistro]))
    .update(json)
    .digest('hex')
}

function recuperar(archivo, baseDatos, actual) {
  try {
    const texto = readFileSync(archivo, 'utf8')
    const salto = texto.indexOf('\n')
    const json = texto.slice(salto + 1)
    if (texto.slice(0, salto) === firma(baseDatos, actual, json)) return JSON.parse(json)
  } catch {
    // Si la copia ha desaparecido o está dañada, se vuelve a leer de D1.
  }
}

function guardar(archivo, baseDatos, actual, filas) {
  const temporal = archivo + '.' + randomUUID()
  try {
    mkdirSync(dirname(archivo), { recursive: true })
    const json = JSON.stringify(filas)
    writeFileSync(temporal, firma(baseDatos, actual, json) + '\n' + json, { mode: 0o600 })
    renameSync(temporal, archivo)
  } catch {
    console.warn('No se pudo guardar la caché del registro de D1')
    try {
      rmSync(temporal, { force: true })
    } catch {
      // Un temporal sin borrar nunca se usa como copia del registro.
    }
  }
}

export function leerD1({
  archivo = archivoRegistro,
  baseDatos = config.baseDatos,
  consultar = consultarD1,
} = {}) {
  // En frío basta con la lectura completa, que ya comprueba la versión antes y después.
  if (archivo && existsSync(archivo)) {
    const [respuesta] = consultar(baseDatos, sqlVersion)
    const actual = respuesta?.results?.[0]
    if (!respuesta?.success || !actual?.version || !actual.name)
      throw new Error('D1 no ha devuelto la versión del registro')
    const filas = recuperar(archivo, baseDatos, actual)
    if (filas) return { filas, version: actual.version, migracion: actual.name }
  }

  const respuestas = consultar(baseDatos, sqlRegistro)
  if (
    respuestas.length !== consultas.length + 2 ||
    !respuestas.every((r) => r.success && r.results.length)
  )
    throw new Error('D1 no ha devuelto el registro completo')
  const inicial = respuestas[0].results[0]
  const final = respuestas.at(-1).results[0]
  if (
    !inicial.version ||
    !inicial.name ||
    inicial.version !== final.version ||
    inicial.name !== final.name
  )
    throw new Error('D1 cambió mientras se leía el registro. Repite la compilación.')
  const filas = respuestas.slice(1, -1).map((r) => r.results)
  if (archivo) guardar(archivo, baseDatos, inicial, filas)
  return { filas, version: inicial.version, migracion: inicial.name }
}

let avisado = false

// Las migraciones no están en el repositorio: sin ellas, como en Workers Builds, se lee la D1 de producción.
// Sin ninguna de las dos, o con REGISTRO=muestra, se usa la selección de fichas de `muestra/`.
export function leerRegistro({ remoto = false, cache = true } = {}) {
  const muestra = process.env.REGISTRO === 'muestra' || (!existsSync('migrations') && !conCuenta)
  const carpeta = muestra ? 'muestra' : existsSync('migrations') ? 'migrations' : null
  const { filas, version, migracion } =
    !remoto && carpeta ? leerMigraciones(carpeta) : leerD1({ archivo: cache ? archivoRegistro : null })
  const [brechas, empresas, fuentes, origenes, sanciones, certificaciones, cronologia, traducciones] =
    filas
  // Estas claves se usan también como rutas al escribir páginas, tarjetas y miniaturas en disco.
  for (const { id } of empresas)
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('Identificador de empresa no válido')
  for (const { empresa, fecha } of brechas)
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(empresa) || !/^\d{4}-\d{2}-\d{2}$/.test(fecha))
      throw new Error('Identificador de brecha no válido')

  if (!remoto && muestra && !avisado) {
    avisado = true
    console.warn(`Registro de muestra: ${brechas.length} fichas de ${empresas.length} entidades`)
  }
  for (const b of brechas) {
    b.anadidaMs = Date.parse(b.anadida)
    if (!Number.isFinite(b.anadidaMs))
      throw new Error('Falta la fecha de alta de ' + b.empresa + '-' + b.fecha)
  }
  return {
    version,
    migracion,
    brechas,
    empresas,
    fuentes,
    origenes,
    sanciones,
    certificaciones,
    cronologia,
    traducciones: new Map(traducciones.map(({ original, ca }) => [original, ca])),
    traduccionesEn: new Map(traducciones.map(({ original, en }) => [original, en])),
    historial: Map.groupBy(brechas, (b) => b.empresa),
  }
}
