import { articleData, fecha } from './registro.ts'

export const modeloAepd = 'https://www.aepd.es/documento/formulario-derecho-de-acceso.pdf'
export const modeloSupresion = 'https://www.aepd.es/documento/formulario-derecho-de-supresion.pdf'
export const asunto = 'Solicitud de acceso a mis datos personales'
export const asuntoSupresion = 'Solicitud de supresión de mis datos personales'

export const asuntoCa = 'Sol·licitud d’accés a les meves dades personals'
export const asuntoSupresionCa = 'Sol·licitud de supressió de les meves dades personals'

export const asuntoEn = 'Access request to my personal data'
export const asuntoSupresionEn = 'Erasure request of my personal data'

const saludar = (entidad?: string, aviso?: string, ca = false, en = false) => {
  if (en)
    return `To the data protection officer${entidad ? ' of ' + entidad : ''}:\n\nMy name is [name and surname].${aviso ? ` I am writing about the security breach of which you were notified on ${fecha(aviso, false, false, en)}.` : ''}`
  if (ca)
    return `A l’atenció de la persona responsable de protecció de dades${entidad ? ' (' + entidad + ')' : ''}:\n\nEm dic [nom i cognoms].${aviso ? ` Us escric per la bretxa de seguretat de què es va avisar ${articleData(aviso)}${fecha(aviso, false, true)}.` : ''}`
  return `A la persona responsable de protección de datos${entidad ? ' de ' + entidad : ''}:\n\nMe llamo [nombre y apellidos].${aviso ? ` Les escribo por la brecha de seguridad de la que se avisó el ${fecha(aviso)}.` : ''}`
}

const firmar = (ca = false, en = false) =>
  en
    ? `You can identify me by this email. If you need anything else, let me know what data you need. I do not attach a copy of my ID because it is not necessary for this request.\n\nYours sincerely,\n[name and surname]`
    : ca
    ? `Em podeu identificar per aquest correu. Si us cal res més, digueu-me quina dada necessiteu. No adjunto el DNI perquè no és necessari per a aquesta sol·licitud.\n\nAtentament,\n[nom i cognoms]`
    : `Me pueden identificar por este correo. Si necesitan algo más, díganme qué dato. No adjunto mi DNI porque no es necesario para esta solicitud.\n\nUn saludo,\n[nombre y apellidos]`

/**
 * Solicitud del derecho de acceso, resumida del modelo de la AEPD, con la información que el artículo 34
 * del RGPD exige dar a los afectados por una brecha. Algunos programas de correo cortan los enlaces de más
 * de 2.000 caracteres: `bun run verificar` avisa si se pasa.
 */
export function solicitud(entidad?: string, aviso?: string, ca = false, en = false) {
  if (en)
    return `${saludar(entidad, aviso, false, en)}

According to article 15 of the GDPR, I request that you provide me free of charge and within one month:

1. Whether any breach has affected my data and which ones.
2. A copy of the data you hold about me.
3. What you use them for and with whom you share them, also outside the EU.
4. How long you will keep them.
5. Where they came from, if I did not give them to you.
6. Whether you make automated decisions with these data and how.

If a breach has affected my data, I also request the information under article 34 of the GDPR: what happened, what consequences it may have for me and what measures you have taken or will take to reduce them.

${firmar(false, en)}`
  if (ca)
    return `${saludar(entidad, aviso, ca)}

D’acord amb l’article 15 del RGPD, us demano que em faciliteu gratuïtament i en el termini d’un mes:

1. Si alguna bretxa ha afectat les meves dades i quines.
2. Una còpia de les dades que teniu sobre mi.
3. Per a què les feu servir i amb qui les compartiu, també fora de la UE.
4. Quant de temps les conservareu.
5. D’on les heu obtingudes, si no us les he donat jo.
6. Si preneu decisions automàtiques amb aquestes dades i com ho feu.

Si una bretxa ha afectat les meves dades, també us demano la informació de l’article 34 del RGPD: què ha passat, quines conseqüències pot tenir per a mi i quines mesures heu pres o prendreu per reduir-les.

${firmar(ca)}`
  return `${saludar(entidad, aviso)}

Según el artículo 15 del RGPD, pido que me faciliten gratis y en el plazo de un mes:

1. Si alguna brecha ha afectado a mis datos y a cuáles.
2. Una copia de los datos que tienen sobre mí.
3. Para qué los usan y con quién los comparten, también fuera de la UE.
4. Cuánto tiempo los van a guardar.
5. De dónde salieron, si no los di yo.
6. Si toman decisiones automáticas con ellos y cómo.

Si una brecha ha afectado a mis datos, pido también la información que recoge el artículo 34 del RGPD: qué ocurrió, qué consecuencias puede tener para mí y qué medidas han tomado o van a tomar para reducirlas.

${firmar()}`
}

/** Solicitud del derecho de supresión, resumida del modelo de la AEPD, para quien ya no es cliente. */
export function supresion(entidad?: string, aviso?: string, ca = false, en = false) {
  if (en)
    return `${saludar(entidad, aviso, false, en)} I am no longer a customer nor have any relationship with you.

According to article 17 of the GDPR, I request that you erase my personal data because they are no longer necessary for the purpose for which they were collected, and that you confirm the result within one month.

If the law obliges you to keep any, tell me which, why and until when. In the meantime you must block it, as required by article 32 of Organic Law 3/2018. If you have communicated my data to other entities, I ask you to notify them of the erasure and tell me which ones (article 19 of the GDPR).

${firmar(false, en)}`
  if (ca)
    return `${saludar(entidad, aviso, ca)} Ja no soc client ni tinc cap relació amb vosaltres.

D’acord amb l’article 17 del RGPD, us demano que suprimiu les meves dades personals, perquè ja no són necessàries per a la finalitat per a la qual les vau recollir, i que em confirmeu el resultat en el termini d’un mes.

Si la llei us obliga a conservar alguna dada, digueu-me quina, per què i fins quan. Mentrestant l’heu de bloquejar, com exigeix l’article 32 de la Llei orgànica 3/2018. Si heu comunicat les meves dades a altres entitats, us demano que els comuniqueu la supressió i em digueu quines són (article 19 del RGPD).

${firmar(ca)}`
  return `${saludar(entidad, aviso)} Ya no soy cliente ni tengo ninguna relación con ustedes.

Según el artículo 17 del RGPD, pido que borren mis datos personales, porque ya no son necesarios para el fin con el que los recogieron, y que me confirmen el resultado en el plazo de un mes.

Si la ley les obliga a guardar alguno, díganme cuál, por qué y hasta cuándo. Mientras tanto, deben bloquearlo, como exige el artículo 32 de la Ley Orgánica 3/2018. Si han comunicado mis datos a otras entidades, pido que les comuniquen la supresión y me digan cuáles son (artículo 19 del RGPD).

${firmar()}`
}

export const correo = (destino: string, texto: string, tema = asunto) =>
  `mailto:${destino}?subject=${encodeURIComponent(tema)}&body=${encodeURIComponent(texto.replaceAll('\n', '\r\n'))}`
