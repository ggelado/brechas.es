/// <reference lib="dom" />
// Abre las páginas como lo haría el navegador: el HTML lo da el servidor y los scripts son los compilados.
import { join } from 'node:path'
import type { Window } from 'happy-dom'
import { assets } from './previa'
import { origenLocal } from './servidor'

export { assets, origenLocal }
export { ipDePrueba } from './servidor'

// Los scripts se importan de la compilación y happy-dom no descarga CSS.
const { happyDOM } = window as unknown as Window
happyDOM.settings.handleDisabledFileLoadingAsSuccess = true

/**
 * Las pruebas de un archivo comparten la ventana. Abre una página por archivo.
 * `retocar` cambia el código de los scripts, por ejemplo para pedir un archivo que ya no existe.
 */
export async function abrir(ruta: string, retocar?: (codigo: string) => string) {
  const url = new URL(ruta, origenLocal)
  const html = await (await fetch(url)).text()
  happyDOM.setURL(url.href)
  document.open()
  document.write(html)
  document.close()
  for (const script of document.querySelectorAll('script[type="module"][src]')) {
    const archivo = join(assets, script.getAttribute('src')!)
    if (!retocar) {
      await import(archivo)
      continue
    }
    // Junto al original, para que sus import relativos lleguen a los mismos archivos.
    const copia = archivo.replace(/\.js$/, `.retocado-${crypto.randomUUID()}.js`)
    await Bun.write(copia, retocar(await Bun.file(archivo).text()))
    try {
      await import(copia)
    } finally {
      await Bun.file(copia).delete()
    }
  }
}

/** La misma página servida por el Worker, sin ejecutar sus scripts. */
export async function delServidor(ruta: string, procesar?: HTMLRewriter) {
  const html = await (await Bun.fetch(new URL(ruta, origenLocal))).text()
  return new DOMParser().parseFromString(procesar ? procesar.transform(html) : html, 'text/html')
}

/** Espera a que la condición se cumpla y devuelve su valor. */
export async function hasta<T>(condicion: () => T, ms = 2000): Promise<NonNullable<T>> {
  const limite = Date.now() + ms
  for (let pausa = 1; ; pausa = Math.min(10, pausa * 2)) {
    const valor = condicion()
    if (valor) return valor
    if (Date.now() > limite) throw new Error('No se ha cumplido a tiempo: ' + condicion)
    await Bun.sleep(pausa)
  }
}

export function escribir(campo: HTMLInputElement | HTMLTextAreaElement, texto: string) {
  campo.value = texto
  campo.dispatchEvent(new Event('input', { bubbles: true }))
}

export const $ = <T extends HTMLElement = HTMLElement>(selector: string, raiz: ParentNode = document) =>
  raiz.querySelector<T>(selector)!
