// Botones de las fichas, los historiales, las guías y «Conectar tu IA»: copiar un texto y marcar una empresa
// como propia.
import { guardarMias, leerMias } from './data/mias'

const ca = document.documentElement.lang === 'ca'
const en = document.documentElement.lang === 'en'
// Con aria-label, un lector de pantalla no se entera de que ha cambiado el texto del botón.
const estado = document.getElementById('estado')
let ultimaCopia = 0
for (const boton of document.querySelectorAll<HTMLButtonElement>('[data-copiar]')) {
  if (!navigator.clipboard) continue
  const inicial = boton.textContent
  let espera: ReturnType<typeof setTimeout>
  boton.hidden = false
  boton.addEventListener('click', async () => {
    const texto = document.getElementById(boton.dataset.copiar!)!
    const copia = ++ultimaCopia
    // Vacía la región para que se anuncie también un segundo mensaje idéntico.
    if (estado) estado.textContent = ''
    clearTimeout(espera)
    try {
      await navigator.clipboard.writeText(texto.textContent!)
      boton.textContent = en ? 'Text copied' : ca ? 'Text copiat' : 'Texto copiado'
    } catch {
      // El prompt y la dirección de «Conectar tu IA» siempre están a la vista.
      const detalles = texto.closest('details')
      if (detalles) detalles.open = true
      boton.textContent = en ? 'Copy it by hand' : ca ? 'Copia’l a mà' : 'Cópialo a mano'
    }
    if (estado && copia === ultimaCopia) estado.textContent = boton.textContent
    espera = setTimeout(() => {
      boton.textContent = inicial
      if (estado && copia === ultimaCopia) estado.textContent = ''
    }, 2500)
  })
}

const marcar = document.querySelector<HTMLButtonElement>('[data-mia]')
if (marcar) {
  const id = marcar.dataset.mia!
  const enlace = document.getElementById('ver-mias')!
  const pintar = () => {
    const mia = leerMias().includes(id)
    marcar.setAttribute('aria-pressed', String(mia))
    marcar.textContent = en
      ? mia
        ? 'My companies'
        : 'Add to my companies'
      : ca
      ? mia
        ? 'A les meves empreses'
        : 'Afegeix a les meves empreses'
      : mia
        ? 'En mis empresas'
        : 'Añadir a mis empresas'
    enlace.hidden = !mia
  }
  marcar.addEventListener('click', () => {
    const ids = leerMias()
    const guardado = guardarMias(ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id])
    document.getElementById('estado-mia')!.textContent = guardado
      ? ''
      : ca
        ? 'No s’ha pogut desar el canvi en aquest navegador.'
        : 'No se ha podido guardar el cambio en este navegador.'
    if (!guardado) return
    pintar()
  })
  pintar()
  marcar.hidden = false
  marcar.parentElement!.querySelector('small')!.hidden = false
  // Si se marca en otra pestaña o se vuelve atrás, el botón se pone al día.
  addEventListener('storage', pintar)
  addEventListener('pageshow', pintar)
}
