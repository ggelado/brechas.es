import { iniciarCajon } from './cajon'
import { alVolver, marcarNuevas, pedirBusqueda, prepararMotor } from './cargar-motor'

// Script ligero de la portada: atajos, panel de filtros, envío a la URL canónica y carga diferida de la gráfica.
// No importa filtros.ts para evitar un micro-chunk compartido (859 B) que forzaba 2 RTT en serie en / y /brechas/.
const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const panel = campo('filtros')
const filtros = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
const sector = campo<HTMLSelectElement>('sector')
const dato = campo<HTMLSelectElement>('dato')
const reiteradas = campo<HTMLInputElement>('repite')

const ir = () => {
  // La plantilla ya proporciona las claves locales, sin cargar el motor para enviar el formulario.
  const ca = document.documentElement.lang === 'ca'
  const en = document.documentElement.lang === 'en'
  const clave = (lista: HTMLSelectElement) => lista.selectedOptions[0]?.dataset.clave ?? lista.value
  const partes = [
    new URL(buscador.action).pathname.slice(0, -1),
    /^20\d\d$/.test(year.value) && year.value,
    risk.value && (en ? 'risk-' : ca ? 'risc-' : 'riesgo-') + clave(risk),
    sector.value && 'sector-' + clave(sector),
    dato.value && (en ? 'data-' : ca ? 'dada-' : 'dato-') + clave(dato),
    reiteradas.checked && (en ? 'repeated' : ca ? 'reiterades' : 'reiteradas'),
  ]
  const q = buscar.value.trim().slice(0, 100)
  const query = q ? '?q=' + encodeURIComponent(q) : ''
  location.assign(partes.filter(Boolean).join('/') + '/' + query)
}

// Al escribir, la lista se filtra aquí mismo con el motor de /brechas/, que se descarga al enfocar el campo.
type Motor = typeof import('./registro-motor')
let motor: Promise<Motor> | undefined
const cargar = () =>
  (motor ??= prepararMotor(import('./registro-motor')).catch((error: unknown) => {
    motor = undefined
    throw error
  }))
const precargar = () => {
  void pedirBusqueda()
  void cargar().catch(() => {})
}
// Si un despliegue ha borrado el motor, busca en el servidor.
const filtrarLista = () =>
  void cargar().then(
    (m) => m.actualizar(true),
    () => {
      if (buscar.value.trim()) ir()
    },
  )
let espera: ReturnType<typeof setTimeout>

const borrar = () => {
  clearTimeout(espera)
  buscar.value = ''
  filtrarLista()
  buscar.focus()
}

buscar.addEventListener('focus', precargar, { once: true })
buscar.addEventListener('input', () => {
  clearTimeout(espera)
  precargar()
  espera = setTimeout(filtrarLista, 80)
})
window.addEventListener('popstate', alVolver)

buscador.addEventListener('submit', (event) => {
  event.preventDefault()
  clearTimeout(espera)
  ir()
})
panel.addEventListener('change', () => {
  if (!panel.classList.contains('abierto')) ir()
})
campo('borrar').addEventListener('click', borrar)
campo<HTMLButtonElement>('limpiar').addEventListener('click', () => {
  for (const f of filtros) f.value = ''
  reiteradas.checked = false
})
iniciarCajon(buscador, { aplicar: ir })

document.addEventListener('keydown', (event) => {
  if (
    panel.classList.contains('abierto') ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.isComposing
  )
    return
  if (event.key === 'Escape' && event.target === buscar) {
    event.preventDefault()
    if (buscar.value) borrar()
    else buscar.blur()
  }
  if (event.key === '/' && !document.activeElement?.matches('input,textarea,select,[contenteditable]')) {
    event.preventDefault()
    buscar.focus()
  }
})

marcarNuevas(true)

// Carga la interactividad de la gráfica solo cuando el visitante se acerca a «El contexto, en cifras».
const grafica = document.querySelector('.columnas')
if (grafica) {
  const observador = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((e) => e.isIntersecting)) return
      observador.disconnect()
      void import('./graficas').then((m) => m.iniciarGraficas())
    },
    { rootMargin: '250px 0px' },
  )
  observador.observe(grafica)
}

export {}
