import { riesgos } from '../src/data/registro.ts'

export function revisiones(brechas, ahora = new Date()) {
  const hoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(ahora)
  const semana = new Date(Date.parse(hoy) + 7 * 86400000).toISOString().slice(0, 10)
  const pendientes = brechas
    .filter((b) => b.revisar)
    .sort(
      (a, b) =>
        a.revisar.localeCompare(b.revisar) ||
        riesgos.indexOf(a.riesgo) - riesgos.indexOf(b.riesgo) ||
        a.nombre.localeCompare(b.nombre, 'es'),
    )
  const vencidas = pendientes.filter((b) => b.revisar < hoy).length
  const proximas = pendientes.filter((b) => b.revisar >= hoy && b.revisar <= semana)
  const altas = proximas.filter((b) => ['Alto', 'Muy alto'].includes(b.riesgo)).length
  const resumen =
    pendientes.length +
    ' pendientes · ' +
    vencidas +
    ' vencidas · ' +
    proximas.length +
    ' entre hoy y el ' +
    semana +
    ' (' +
    altas +
    ' de riesgo alto o muy alto)'
  return { pendientes, hoy, semana, resumen }
}
