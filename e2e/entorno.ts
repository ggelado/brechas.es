// Bun ejecuta este archivo antes de la suite. Con bun test directo, el cierre debe
// esperar al último archivo aunque el primero que necesite el Worker ya haya terminado.
import { afterAll } from 'bun:test'
import { arrancar } from './previa'

let previa: ReturnType<typeof arrancar> | undefined
export const previaLocal = () => (previa ??= arrancar())
afterAll(() => previa?.then(({ parar }) => parar()))
