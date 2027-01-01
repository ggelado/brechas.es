import { autor } from './autor'
import { elegirIdioma, localizar } from './idioma'
import { ruta, type Filtros, type Vista } from './filtros'

export function imagenLista(vista: Vista, filtros: Filtros, vacia = false) {
  return ruta(
    vista,
    vacia
      ? {}
      : filtros.anio
        ? { anio: filtros.anio }
        : filtros.riesgo
          ? { riesgo: filtros.riesgo }
          : filtros.sector
            ? { sector: filtros.sector }
            : filtros.dato
              ? { dato: filtros.dato }
              : { reiteradas: filtros.reiteradas },
  )
}

export function identidad(origin: string, ca: boolean, en = false) {
  const t = elegirIdioma(ca, en)
  const lang = ca ? 'ca' : en ? 'en' : 'es'
  const absolute = (path: string) => origin + localizar(path, ca, en)
  const lema = t(
    'Registro público de brechas de seguridad y exposición de datos personales en España',
    'Registre públic de bretxes de seguretat i exposició de dades personals a Espanya',
    'Public registry of security breaches and personal data exposure in Spain',
  )
  const telegram = 'https://t.me/brechas_es'
  const publisher = {
    '@type': 'Organization',
    '@id': origin + '/#organizacion',
    name: 'brechas.es',
    url: absolute('/'),
    logo: { '@type': 'ImageObject', url: origin + '/icon-512.png', width: 512, height: 512 },
    description: lema,
    publishingPrinciples: absolute('/criterios/'),
    sameAs: [autor.github + '/brechas.es', telegram],
    founder: {
      '@type': 'Person',
      name: autor.nombre,
      alternateName: 'midudev',
      sameAs: [autor.linkedin, autor.github],
    },
  }
  const site = {
    '@type': 'WebSite',
    '@id': absolute('/#website'),
    name: 'brechas.es',
    alternateName: t(
      'Registro de brechas de seguridad en España',
      'Registre de bretxes de seguretat a Espanya',
      'Security breach register in Spain',
    ),
    url: absolute('/'),
    inLanguage: lang + (en ? '-GB' : '-ES'),
    publisher: { '@id': publisher['@id'] },
  }

  return { publisher, site, lema, telegram }
}

export function itemsDeLista(urls: string[]) {
  return {
    '@type': 'ItemList',
    numberOfItems: urls.length,
    itemListElement: urls.map((url, i) => ({ '@type': 'ListItem', position: i + 1, url })),
  }
}

export function migas(canonical: string, trail: { name: string; item: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    '@id': canonical + '#breadcrumb',
    itemListElement: trail.map((entry, i) => ({ '@type': 'ListItem', position: i + 1, ...entry })),
  }
}
