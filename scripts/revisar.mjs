// Solo usa el registro y sus referencias públicas. No abre enlaces ni el buzón.
import { leerRegistro } from './registro.mjs'
import { slug } from '../src/data/registro.ts'
import { revisiones } from './revisiones.mjs'

const { brechas, fuentes } = leerRegistro()
const { pendientes, hoy, semana, resumen } = revisiones(brechas)
const todas = process.argv.includes('--todas')
const porCaso = Map.groupBy(fuentes, slug)
console.log('# Revisión de fichas · ' + hoy + '\n')
console.log(resumen + '\n')
console.log(
  todas
    ? 'Se incluyen todas las fechas previstas.'
    : 'Se incluyen los casos vencidos y los previstos hasta el ' + semana + '.',
)
for (const [fecha, casos] of Map.groupBy(
  pendientes.filter((b) => todas || b.revisar <= semana),
  (b) => b.revisar,
)) {
  console.log(
    '\n## ' +
      fecha +
      ' · ' +
      casos.length +
      (fecha < hoy ? ' · vencidos' : fecha === hoy ? ' · hoy' : ''),
  )
  for (const caso of casos) {
    const { riesgo } = caso
    const id = slug(caso)
    console.log('\n### [' + caso.nombre + '](https://brechas.es/brecha/' + id + '/) · ' + riesgo)
    console.log('\nAviso del ' + caso.fecha + ' · Última revisión del ' + caso.revision + '\n')
    console.log(caso.datos + '\n')
    for (const f of porCaso.get(id) ?? [])
      console.log('- ' + f.titulo + (f.url ? ' · <' + f.url + '>' : ''))
  }
}
