export function iniciarCajon(
  buscador: HTMLFormElement,
  opciones: { aplicar?: () => void; precargar?: () => void },
) {
  const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
  const filtrar = campo('filtrar')
  const panel = campo('filtros')
  const velo = campo('velo-filtros')
  const controles = [...panel.querySelectorAll('select, input')] as (
    HTMLSelectElement | HTMLInputElement
  )[]
  let cancelar: (() => void) | undefined
  const fondo: Element[] = []
  function aislar() {
    for (
      let rama: Element = panel;
      rama.parentElement && rama !== document.body;
      rama = rama.parentElement
    ) {
      for (const otro of rama.parentElement.children) {
        if (otro === rama || otro === velo || otro.hasAttribute('inert')) continue
        otro.setAttribute('inert', '')
        fondo.push(otro)
      }
    }
  }
  function restaurarFondo() {
    for (const e of fondo.splice(0)) e.removeAttribute('inert')
  }
  // Fichas del móvil: reflejan el desplegable oculto de su fila y lo cambian al pulsarlas.
  const filasFichas = [...panel.querySelectorAll<HTMLElement>('.chips')]
  const sincronizarFichas = () => {
    for (const fila of filasFichas) {
      const valor = campo<HTMLSelectElement>(fila.dataset.campo!).value
      for (const ficha of fila.querySelectorAll<HTMLButtonElement>('.chip'))
        ficha.setAttribute('aria-pressed', String(ficha.dataset.valor === valor))
      // La marca blanca se desliza hasta la opción elegida y toma el color de su nivel de riesgo, si lo tiene.
      const activa = fila.querySelector<HTMLElement>('[aria-pressed="true"]')!
      fila.style.setProperty('--x', activa.offsetLeft + 'px')
      fila.style.setProperty('--w', activa.offsetWidth + 'px')
      const tinta = getComputedStyle(activa).getPropertyValue('--c').trim()
      if (tinta) fila.style.setProperty('--tinta', tinta)
      else fila.style.removeProperty('--tinta')
      if (!fila.classList.contains('marcada')) {
        fila.classList.add('marcada')
        // La primera colocación no se anima.
        requestAnimationFrame(() => fila.classList.add('animada'))
      }
      // La opción elegida se desliza hasta verse entera, sin mover la página.
      const caja = activa.getBoundingClientRect()
      const pista = fila.getBoundingClientRect()
      if (caja.right > pista.right) fila.scrollLeft += caja.right - pista.right + 3
      else if (caja.left < pista.left) fila.scrollLeft -= pista.left - caja.left + 3
    }
  }
  panel.addEventListener('click', (event) => {
    const ficha = (event.target as Element).closest<HTMLButtonElement>('.chip')
    if (!ficha) return
    const select = campo<HTMLSelectElement>(ficha.parentElement!.dataset.campo!)
    if (select.value === ficha.dataset.valor) return
    select.value = ficha.dataset.valor!
    sincronizarFichas()
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
  campo('limpiar').addEventListener('click', sincronizarFichas)
  // En el móvil el panel de filtros es una hoja modal que sube desde abajo; en escritorio se despliega bajo la barra.
  const movil = matchMedia('(max-width: 760px)')
  const abrirCajon = (abrir: boolean) => {
    if (abrir) {
      aislar()
      if (opciones.aplicar) {
        const valores = controles.map((el) => (el instanceof HTMLInputElement ? el.checked : el.value))
        cancelar = () =>
          controles.forEach((el, i) => {
            if (el instanceof HTMLInputElement) el.checked = Boolean(valores[i])
            else el.value = String(valores[i])
          })
      }
    } else {
      restaurarFondo()
      cancelar?.()
      cancelar = undefined
    }
    panel.classList.toggle('abierto', abrir)
    panel.toggleAttribute('inert', !abrir)
    if (abrir) {
      panel.setAttribute('role', 'dialog')
      panel.setAttribute('aria-modal', 'true')
      panel.setAttribute('aria-label', campo('filtros-titulo').textContent!.trim())
    } else for (const a of ['role', 'aria-modal', 'aria-label']) panel.removeAttribute(a)
    filtrar.setAttribute('aria-expanded', String(abrir))
    if (abrir) sincronizarFichas()
    if (abrir) campo('cerrar-filtros').focus()
    else filtrar.focus({ preventScroll: true })
  }
  // En el móvil el panel nunca lleva hidden (global.css lo oculta con !important): lo cierra la clase.
  const ajustarCajon = () => {
    const abierto = panel.classList.contains('abierto')
    if (!movil.matches && abierto) abrirCajon(false)
    panel.toggleAttribute('inert', movil.matches && !abierto)
    if (movil.matches) panel.hidden = false
    else {
      panel.hidden = !abierto && filtrar.getAttribute('aria-expanded') !== 'true'
      panel.classList.remove('abierto')
      for (const a of ['role', 'aria-modal', 'aria-label']) panel.removeAttribute(a)
    }
    filtrar.setAttribute(
      'aria-expanded',
      String(movil.matches ? panel.classList.contains('abierto') : !panel.hidden),
    )
  }
  ajustarCajon()
  movil.addEventListener('change', ajustarCajon)
  filtrar.addEventListener('click', () => {
    opciones.precargar?.()
    if (movil.matches) return abrirCajon(!panel.classList.contains('abierto'))
    panel.dataset.animar = ''
    panel.hidden = !panel.hidden
    filtrar.setAttribute('aria-expanded', String(!panel.hidden))
  })
  campo('listo-filtros').addEventListener('click', () => {
    cancelar = undefined
    abrirCajon(false)
    opciones.aplicar?.()
  })
  for (const id of ['cerrar-filtros', 'velo-filtros'])
    campo(id).addEventListener('click', () => abrirCajon(false))
  // Escape también cierra el cajón.
  panel.addEventListener('keydown', (event) => {
    if (!panel.classList.contains('abierto')) return
    const primero = campo('cerrar-filtros')
    const ultimo = campo('listo-filtros')
    if (event.key === 'Tab' && event.target === (event.shiftKey ? primero : ultimo)) {
      event.preventDefault()
      ;(event.shiftKey ? ultimo : primero).focus()
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      abrirCajon(false)
    }
  })
  // En el móvil la hoja se cierra también arrastrándola hacia abajo desde la cabecera.
  {
    const cabecera = panel.querySelector<HTMLElement>('.cajon-cabecera')!
    let inicio: number | undefined
    let desplazado = 0
    cabecera.addEventListener('pointerdown', (event) => {
      if (!panel.classList.contains('abierto') || (event.target as Element).closest('button')) return
      inicio = event.clientY
      desplazado = 0
      cabecera.setPointerCapture(event.pointerId)
      panel.classList.add('arrastrando')
    })
    cabecera.addEventListener('pointermove', (event) => {
      if (inicio === undefined) return
      desplazado = Math.max(0, event.clientY - inicio)
      panel.style.translate = `0 ${desplazado}px`
    })
    const soltar = () => {
      if (inicio === undefined) return
      inicio = undefined
      panel.classList.remove('arrastrando')
      panel.style.translate = ''
      if (desplazado > Math.min(120, panel.offsetHeight / 4)) abrirCajon(false)
    }
    cabecera.addEventListener('pointerup', soltar)
    cabecera.addEventListener('pointercancel', soltar)
  }

  return sincronizarFichas
}
