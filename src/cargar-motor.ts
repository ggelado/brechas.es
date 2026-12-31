import type { RegistroCliente } from 'virtual:registro-estatico'
import ultimaAlta from 'virtual:ultima-alta'
import type { IndiceBusqueda } from './data/indice-busqueda'
import { guardarVisitas, leerVisitas, visitar } from './data/novedades'

const url = () => location.pathname + location.search
const inicial = url()
let motor: typeof import('./registro-motor') | undefined

// La promesa se captura de inmediato por si falla la red antes de que llegue el JS.
const pedir = <T>(archivo: string): Promise<T | null> =>
  fetch(
    `${document.documentElement.lang === 'en' ? '/en' : document.documentElement.lang === 'ca' ? '/ca' : ''}/datos/${archivo}.json?v=${import.meta.env.BRECHAS_BUILD}`,
  )
    .then((res) => (res.ok ? (res.json() as Promise<T>) : null))
    .catch(() => null)

let busqueda: Promise<IndiceBusqueda | null> | undefined
/** Las palabras de las fichas solo hacen falta para buscar. Los filtros, el orden y las pestañas no las piden. */
export const pedirBusqueda = () => (busqueda ??= pedir<IndiceBusqueda>('busqueda'))

// Al interactuar con el buscador, el registro y el módulo se piden en paralelo.
export async function prepararMotor(modulo: Promise<typeof import('./registro-motor')>) {
  const registro = pedir<RegistroCliente>('registro')
  const cargado = await modulo
  cargado.iniciar(registro, pedirBusqueda)
  return (motor = cargado)
}

/** Tras recargar, el historial guarda listas que esta página no ha pintado: sin el motor, las da el servidor */
export function alVolver() {
  if (motor) motor.alVolver()
  // Con reload, Firefox conserva los filtros marcados
  else if (url() !== inicial) location.replace(url())
}

/**
 * Marca las brechas añadidas desde la última visita. Si no hay ninguna, no descarga nada más.
 * Solo cuentan las visitas a la portada: quien llega a una lista filtrada puede no ver las nuevas.
 */
export function marcarNuevas(portada = false) {
  const visitas = visitar(leerVisitas(), Date.now())
  if (portada) guardarVisitas(visitas)
  if (visitas.anterior < ultimaAlta)
    void import('./novedades').then((m) => m.mostrar(visitas.anterior, portada)).catch(() => {})
}
