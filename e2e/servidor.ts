import { previaLocal } from './entorno'

// Con bun run e2e todos los procesos usan el mismo Worker. Con bun test se arranca al necesitarlo.
const puerto = process.env.BRECHAS_PUERTO_E2E || (await previaLocal()).puerto
if (!/^\d{1,5}$/.test(puerto) || Number(puerto) < 1 || Number(puerto) > 65535)
  throw new Error('El puerto de la vista previa no es válido')
export const origenLocal = 'http://localhost:' + puerto

// Cada prueba de límites usa su propia red de documentación para no heredar el cupo de otra.
export const ipDePrueba = () => '2001:db8:' + crypto.randomUUID().slice(9, 18).replace('-', ':') + '::1'
