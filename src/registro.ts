import { iniciarCajon } from './cajon'
import { alVolver, marcarNuevas, pedirBusqueda, prepararMotor } from './cargar-motor'

// Shell mínimo de /brechas/ y /empresas/ (~1 KB): el motor de búsqueda y el índice JSON
// solo se descargan si el visitante enfoca el buscador o interactúa con filtros, pestañas u orden.
const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtrosSelect = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const reiteradas = campo<HTMLInputElement>('repite')

type Motor = typeof import('./registro-motor')
let motor: Promise<Motor> | undefined
const cargar = () =>
  (motor ??= prepararMotor(import('./registro-motor')).catch((error: unknown) => {
    motor = undefined
    throw error
  }))
const precargar = () => {
  // Al filtrar u ordenar una búsqueda ya hecha también hacen falta las palabras.
  if (buscar.value) void pedirBusqueda()
  void cargar().catch(() => {})
}
const precargarBusqueda = () => {
  void pedirBusqueda()
  precargar()
}
marcarNuevas()

// Cada despliegue borra los archivos del anterior. Una página abierta antes pide un motor que ya no
// existe: entonces busca en el servidor, que redirige a la URL canónica y responde con la versión nueva.
const enServidor = () => buscador.submit()
const usar = (accion: (m: Motor) => unknown, sinMotor = enServidor) =>
  void cargar().then(accion, sinMotor)

let espera: ReturnType<typeof setTimeout>

const borrar = () => {
  buscar.value = ''
  usar((m) => m.actualizar(true))
  buscar.focus()
}

buscar.addEventListener('focus', precargarBusqueda, { once: true })
filtrar.addEventListener('pointerenter', precargar, { once: true })
document.getElementById('vistas')!.addEventListener('pointerenter', precargar, { once: true })

buscador.addEventListener('submit', (event) => {
  event.preventDefault()
  clearTimeout(espera)
  usar((m) => m.actualizar())
})
buscar.addEventListener('input', () => {
  clearTimeout(espera)
  precargar()
  espera = setTimeout(() => usar((m) => m.actualizar(true)), 80)
})
panel.addEventListener('change', () => usar((m) => m.actualizar()))
campo('borrar').addEventListener('click', borrar)
campo<HTMLButtonElement>('limpiar').addEventListener('click', () => {
  for (const f of filtrosSelect) f.value = ''
  reiteradas.checked = false
  usar((m) => m.actualizar())
})
const sincronizarFichas = iniciarCajon(buscador, { precargar })

// Cambiar de pestaña (Brechas ↔ Empresas) u orden en cliente sin tocar el Worker.
document.addEventListener('click', (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  if (!(event.target instanceof Element)) return
  const enlace = event.target.closest<HTMLAnchorElement>('#vistas a, .orden')
  if (!enlace) return
  event.preventDefault()
  const grupo = enlace.matches('.orden') ? '.orden' : '#vistas a'
  const posicion = [...document.querySelectorAll(grupo)].indexOf(enlace)
  const enfocado = document.activeElement === enlace
  usar(
    async (m) => {
      await m.navegarEnlace(enlace.href)
      // Las pestañas y la lista se reescriben enteras: el foco vuelve al mismo enlace, que ya dice el
      // orden nuevo, salvo que mientras tanto se haya ido a otro sitio.
      if (enfocado && !enlace.isConnected && document.activeElement === document.body)
        document.querySelectorAll<HTMLElement>(grupo)[posicion]?.focus({ preventScroll: true })
    },
    () => location.assign(enlace.href),
  )
})

// Con el cajón abierto, cada ficha pulsada deja una entrada en el historial: al volver, las fichas
// han de marcar lo que alVolver ha puesto en los desplegables.
window.addEventListener('popstate', () => {
  alVolver()
  if (panel.classList.contains('abierto')) sincronizarFichas()
})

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

// Botón «volver arriba» del listado, fusionado aquí para ahorrar una petición JS extra.
const boton = document.getElementById('arriba')
const ancla = document.getElementById('ancla-arriba')
if (boton && ancla) {
  new IntersectionObserver(
    ([entrada]) => {
      boton.classList.toggle('visible', !entrada.isIntersecting && entrada.boundingClientRect.top < 0)
    },
    { rootMargin: '200% 0px 0px 0px' },
  ).observe(ancla)
  boton.addEventListener('click', () => {
    const titulo = document.getElementById('titulo')!
    const suave = !matchMedia('(prefers-reduced-motion: reduce)').matches
    titulo.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' })
    titulo.tabIndex = -1
    titulo.focus({ preventScroll: true })
  })
}

export {}
