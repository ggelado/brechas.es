import { categoriasDato, claveDeCategoria, enClave } from './categorias.ts'
import type { Riesgo } from './registro.ts'

// Las claves y los identificadores del registro son estables. Solo se traducen los
// segmentos de navegación, nunca los nombres de las entidades ni la consulta.
export const seccionesCa = {
  '2026': '2026',
  brechas: 'bretxes',
  brecha: 'bretxa',
  empresas: 'empreses',
  empresa: 'empresa',
  instituciones: 'institucions',
  guias: 'guies',
  proveedores: 'proveidors',
  sanciones: 'sancions',
  plazos: 'terminis',
  estadisticas: 'estadistiques',
  cve: 'cve',
  'mis-empresas': 'les-meves-empreses',
  conectar: 'connectar',
  manifiesto: 'manifest',
  criterios: 'criteris',
  'aviso-legal': 'avis-legal',
  avisar: 'avisar',
  'sin-conexion': 'sense-connexio',
}

export const seccionesEn = {
  '2026': '2026',
  brechas: 'breaches',
  brecha: 'breach',
  empresas: 'companies',
  empresa: 'company',
  instituciones: 'institutions',
  guias: 'guides',
  proveedores: 'providers',
  sanciones: 'sanctions',
  plazos: 'deadlines',
  estadisticas: 'statistics',
  cve: 'cve',
  'mis-empresas': 'my-companies',
  conectar: 'connect',
  manifiesto: 'manifesto',
  criterios: 'criteria',
  'aviso-legal': 'legal-notice',
  avisar: 'report',
  'sin-conexion': 'offline',
}

const guiasCa = {
  salud: 'salut',
  tarjeta: 'targeta',
  contrasena: 'contrasenya',
  telefono: 'telefon',
}

const guiasEn = {
  salud: 'health',
  tarjeta: 'card',
  contrasena: 'password',
  telefono: 'phone',
}

const riesgosCa: Record<Riesgo, string> = {
  'Muy alto': 'Molt alt',
  Alto: 'Alt',
  Medio: 'Mitjà',
  Bajo: 'Baix',
}

const riesgosEn: Record<Riesgo, string> = {
  'Muy alto': 'Very high',
  Alto: 'High',
  Medio: 'Medium',
  Bajo: 'Low',
}

export const nivel = (riesgo: Riesgo, ca: boolean, en: boolean) =>
  en ? riesgosEn[riesgo] : ca ? riesgosCa[riesgo] : riesgo

export const sectoresCa = new Map(
  Object.entries({
    Tecnología: 'Tecnologia',
    Salud: 'Salut',
    Administración: 'Administració',
    Energía: 'Energia',
    Seguros: 'Assegurances',
    Comercio: 'Comerç',
    Transporte: 'Transport',
    Servicios: 'Serveis',
    Alimentación: 'Alimentació',
    Telecomunicaciones: 'Telecomunicacions',
    Turismo: 'Turisme',
    Banca: 'Banca',
    Deporte: 'Esport',
    Pagos: 'Pagaments',
    Educación: 'Educació',
    Juego: 'Joc',
    Política: 'Política',
    Ocio: 'Lleure',
  }),
)

export const sectoresEn = new Map(
  Object.entries({
    Tecnología: 'Technology',
    Salud: 'Health',
    Administración: 'Administration',
    Energía: 'Energy',
    Seguros: 'Insurance',
    Comercio: 'Commerce',
    Transporte: 'Transport',
    Servicios: 'Services',
    Alimentación: 'Food',
    Telecomunicaciones: 'Telecommunications',
    Turismo: 'Tourism',
    Banca: 'Banking',
    Deporte: 'Sport',
    Pagos: 'Payments',
    Educación: 'Education',
    Juego: 'Gambling',
    Política: 'Politics',
    Ocio: 'Leisure',
  }),
)

export const sectorLocal = (nombre: string, ca: boolean, en: boolean) =>
  en ? (sectoresEn.get(nombre) ?? nombre) : ca ? (sectoresCa.get(nombre) ?? nombre) : nombre

export const claveSector = enClave

const filtrosCa: string[][] = [
  ['reiteradas', 'reiterades'],
  ...Object.entries(riesgosCa).map(([es, ca]) => [
    'riesgo-' + claveSector(es),
    'risc-' + claveSector(ca),
  ]),
  ...Array.from(sectoresCa, ([es, ca]) => ['sector-' + claveSector(es), 'sector-' + claveSector(ca)]),
  ...categoriasDato.map((categoria) => [
    'dato-' + claveDeCategoria(categoria),
    'dada-' + claveDeCategoria(categoria, true),
  ]),
]

const filtrosEn: string[][] = [
  ['reiteradas', 'repeated'],
  ...Object.entries(riesgosEn).map(([es, en]) => [
    'riesgo-' + claveSector(es),
    'risk-' + claveSector(en),
  ]),
  ...Array.from(sectoresEn, ([es, en]) => ['sector-' + claveSector(es), 'sector-' + claveSector(en)]),
  ...categoriasDato.map((categoria) => [
    'dato-' + claveDeCategoria(categoria),
    'data-' + claveDeCategoria(categoria),
  ]),
]

const diccionario = (idioma: 'ca' | 'en', invertir: boolean) => {
  const tabla = (pares: string[][]) =>
    new Map(pares.map(([es, otra]) => (invertir ? [otra, es] : [es, otra])))
  const secciones = idioma === 'ca' ? tabla(Object.entries(seccionesCa)) : tabla(Object.entries(seccionesEn))
  const guias = idioma === 'ca' ? tabla(Object.entries(guiasCa)) : tabla(Object.entries(guiasEn))
  const filtros = idioma === 'ca' ? tabla(filtrosCa) : tabla(filtrosEn)
  return (ruta: string) => {
    const corte = ruta.search(/[?#]/)
    const partes = (corte < 0 ? ruta : ruta.slice(0, corte)).split('/')
    const seccion = partes[1]
    partes[1] = secciones.get(seccion) ?? seccion
    const base = invertir ? partes[1] : seccion
    if (base === 'guias' && partes[2]) partes[2] = guias.get(partes[2]) ?? partes[2]
    if (base === 'brechas' || base === 'empresas' || base === 'instituciones')
      for (let i = 2; i < partes.length; i++) partes[i] = filtros.get(partes[i]) ?? partes[i]
    return partes.join('/') + (corte < 0 ? '' : ruta.slice(corte))
  }
}

const alCatalan = diccionario('ca', false)
const alCastellano = diccionario('ca', true)
const alIngles = diccionario('en', false)
const alCastellanoEn = diccionario('en', true)
export const esCa = (ruta: string) => ruta === '/ca' || ruta.startsWith('/ca/')
export const esEn = (ruta: string) => ruta === '/en' || ruta.startsWith('/en/')
export const sinIdioma = (ruta: string) => {
  if (esCa(ruta)) return alCastellano(ruta.slice(3) || '/')
  if (esEn(ruta)) return alCastellanoEn(ruta.slice(3) || '/')
  return ruta
}

/** Solo para destinos internos de la web. Los recursos y las API conservan su URL. */
export const enCa = (ruta: string) => '/ca' + alCatalan(ruta)
export const enEn = (ruta: string) => '/en' + alIngles(ruta)
export const localizar = (ruta: string, ca: boolean, en: boolean) =>
  en ? enEn(ruta) : ca ? enCa(ruta) : ruta
export const elegirIdioma = (ca: boolean, en: boolean) => (es: string, cat: string, eng: string) =>
  en ? eng : ca ? cat : es
export function idioma({ pathname }: { pathname: string }) {
  const ca = esCa(pathname)
  const en = esEn(pathname)
  return {
    ca,
    en,
    lang: ca ? 'ca' : en ? 'en' : 'es',
    enlace: (ruta: string) => localizar(ruta, ca, en),
    t: elegirIdioma(ca, en),
  }
}
