import type { Dato } from './guias'
import type { Guia } from './guias-textos'

const ley = 'https://www.boe.es/buscar/act.php?id=BOE-A-2018-16036'
const reclamarBanco =
  'https://clientebancario.bde.es/pcb/es/menu-horizontal/podemosayudarte/consultasreclama/comorealizarrecl/'
const denunciar = 'https://denuncias.policia.es/OVD/'
const denunciarGuardiaCivil = 'https://guardiacivil.sede.gob.es/procedimiento/portada?idProc=132687'

export const guiasEn: Record<Dato, Guia> = {
  dni: {
    titulo: 'What to do if my DNI, NIE or passport has been leaked',
    descripcion:
      'How to know if someone has applied for a loan or opened an account with your ID: CIRBE report, default files, Phishing Alert and steps to claim.',
    entrada: [
      'With your name and your ID number, someone may try to apply for a loan, sign up for a line or register for a service in your place. If the document photo has also been leaked, they have it easier.',
      'The number does not change when renewing the ID. That is why the most useful thing is to watch if someone uses it.',
    ],
    ahora: [
      [
        'Keep the company’s notice',
        'Check whether it mentions only the number or also a copy of the document. Keep the email or letter: it will serve to prove where your data came from.',
      ],
      [
        'Request your CIRBE report',
        'It shows the loans and guarantees that banks and financial institutions have in your name. It is free and provided by the Bank of Spain [online](https://sedeelectronica.bde.es/sede/es/tramites/solicitud-informes-riesgos-cirbe-p58.html), with electronic certificate or advanced Cl@ve. You can also request it in person or by mail. It is updated once a month, so repeat the query after a few months.',
      ],
      [
        'Check the default files',
        'A quick loan may not appear in CIRBE, because not all lenders report there. If someone requested it in your name and did not pay, you may have been listed as a defaulter. Checking it is free at [ASNEF](https://www2.equifax.es/consumidores/eDerechos) and at [Badexcug](https://portaldelconsumidor.experian.es/portal-web-arco).',
      ],
      [
        'Activate Phishing Alert',
        'It warns you if someone opens an online gaming account with your data. It is a [State service](https://www.ordenacionjuego.es/participantes-juego/juego-autorizado/alerta-suplantacion-identidad) for people of age with DNI or NIE living in Spain, even if they do not play. Enrollment is done online with electronic certificate or with a paper form you can deliver at Correos. It only warns: it does not block the account.',
      ],
      [
        'Do not send another copy of your ID',
        'Distrust anyone who asks you for it to “check if you are affected”. If you ever have to send one, cover what is not necessary and write on top what it is for and the date.',
      ],
    ],
    usado: {
      titulo: 'If my identity has already been used',
      pasos: [
        [
          'Report it',
          'Go to a police station or a Civil Guard post: identity theft cannot be reported online. Bring the breach notice and everything that proves it was not you.',
        ],
        [
          'Write to the company claiming from you',
          'Send them the report and ask them to cancel the contract and delete your data. If you have been listed in a default file, also ask them to remove you. The AEPD [explains the steps](https://www.aepd.es/preguntas-frecuentes/7-solvencia-patrimonial/FAQ-0708-una-empresa-de-recobros-me-esta-reclamando-una-deuda-que-no-es-mia).',
        ],
        [
          'Claim before the AEPD',
          'You can do so if the company or the file does not respond to you. First you must have written to them.',
        ],
      ],
    },
    innecesario: [
      'Renewing the ID does not change the number. It is only necessary if you have lost the document, it was stolen or it is about to expire.',
      'Do not pay a company to consult the default files for you: it is free.',
    ],
    fuentes: [
      [
        'Bank of Spain · CIRBE risk report',
        'https://sedeelectronica.bde.es/sede/es/tramites/solicitud-informes-riesgos-cirbe-p58.html',
      ],
      [
        'Bank of Spain · Frequently asked questions about CIRBE (PDF)',
        'https://clientebancario.bde.es/f/webcb/RCL/ProductosServiciosBancarios/CIRBE/Preguntas_frecuentes_CIR.pdf',
      ],
      [
        'Gaming Regulation · Phishing Alert',
        'https://www.ordenacionjuego.es/participantes-juego/juego-autorizado/alerta-suplantacion-identidad',
      ],
      [
        'AEPD · They claim a debt that is not mine',
        'https://www.aepd.es/preguntas-frecuentes/7-solvencia-patrimonial/FAQ-0708-una-empresa-de-recobros-me-esta-reclamando-una-deuda-que-no-es-mia',
      ],
      ['Equifax · ASNEF file query', 'https://www2.equifax.es/consumidores/eDerechos'],
    ],
  },
  iban: {
    titulo: 'What to do if my IBAN has been leaked',
    descripcion:
      'What can be done with your account number, how to return a direct debit you do not recognize and how to ask your bank to only accept those from the companies you choose.',
    entrada: [
      'With the IBAN no one can enter your account or make a transfer. It is used daily to receive a salary or pay a direct debit.',
      'There are two risks: that someone charges direct debits that are not yours and that they call you posing as your bank.',
    ],
    ahora: [
      [
        'Activate charge alerts',
        'Your bank can send you a notification with each direct debit. It is the fastest way to find out.',
      ],
      [
        'Review the direct debits of the coming months',
        'Also check the small ones. A charge of a few euros with a name that does not sound familiar can be a clue.',
      ],
      [
        'Return the ones you do not recognize',
        `It is usually done from the bank’s app. If you did not authorize the direct debit, you have [up to 13 months](${ley}), but request it as soon as you see it. If you authorized it, you can return it within 8 weeks without giving explanations.`,
      ],
      [
        'Ask your bank to filter direct debits',
        'It is a little-known right. You can order it to block those of a company, to only accept those from the ones you say or to set an amount limit. It is in [article 5 of the European regulation](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32012R0260) on transfers and direct debits.',
      ],
      [
        'Hang up if “your bank” calls you',
        'Knowing your name and account proves nothing. Call the number that appears on your card or in the app. Your bank will never ask you for a key, a code or to move money to a “safe account”.',
      ],
    ],
    usado: {
      titulo: 'If they have already charged me something',
      pasos: [
        [
          'Request a refund from the bank',
          `It must refund you the money of a charge you did not authorize [at the latest the next business day](${ley}), unless it suspects fraud and reports it to the Bank of Spain.`,
        ],
        [
          'Claim if it refuses',
          `Write first to its customer service. If it does not resolve it, [claim before the Bank of Spain](${reclamarBanco}).`,
        ],
        [
          'Report it',
          `If you do not know how the charges were made, you can do it online with the [Civil Guard](${denunciarGuardiaCivil}) with the bank statement, entering with digital certificate, electronic ID or Cl@ve. Otherwise, go to a police station or a Civil Guard post. Keep a copy.`,
        ],
      ],
    },
    innecesario: [
      'It is not necessary to change your account. Consider it only if direct debits that are not yours keep arriving and the bank does not stop them.',
    ],
    fuentes: [
      ['BOE · Payment Services Law (articles 43 to 49)', ley],
      [
        'EUR-Lex · Regulation (EU) 260/2012, article 5',
        'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32012R0260',
      ],
      [
        'Bank of Spain · Domiciled direct debits',
        'https://clientebancario.bde.es/pcb/es/menu-horizontal/productosservici/serviciospago/Adeudos_domiciliados.html',
      ],
    ],
  },
  tarjeta: {
    titulo: 'What to do if my bank card has been leaked',
    descripcion:
      'When the card must be cancelled, how to monitor charges and what period the bank has to refund you for a purchase you did not make.',
    entrada: [
      'It depends on what has leaked. With the full number, expiry date and security code, someone may try to buy online.',
      'With the last four digits you cannot pay, but you can make a fake call from your bank more credible.',
    ],
    ahora: [
      [
        'Cancel the card if the full number has leaked',
        'Request another one from the bank’s app or by phone. If you cannot do it now, block it: almost all apps allow turning it off and on.',
      ],
      ['Activate purchase alerts', 'So you will see at the moment a payment you did not make.'],
      [
        'Review the movements',
        'Also check the small amounts: sometimes they are used to check if the card works before making a large purchase.',
      ],
      [
        'Do not approve purchases you do not recognize',
        'If the bank’s app asks you to confirm a payment you did not make, reject it and call the bank yourself. No one at the bank will ask you to approve an operation to cancel it.',
      ],
      [
        'Change the card in your subscriptions',
        'With the new one, update the services you pay every month so they are not cut off. Do it by entering each website yourself.',
      ],
    ],
    usado: {
      titulo: 'If they have already charged me',
      pasos: [
        [
          'Notify the bank as soon as possible',
          `It must refund you the money of a purchase you did not authorize [at the latest the next business day](${ley}), unless it suspects fraud and reports it to the Bank of Spain. The maximum period to notify is 13 months.`,
        ],
        [
          'Know what you have to pay',
          'If they only used the card data online and you notify immediately, you do not have to assume anything, unless there has been gross negligence on your part.',
        ],
        [
          'Report it',
          `If you do not know how the charges were made, you can do it online with the bank statement. At the [National Police](${denunciar}), if you do not sign it with certificate or Cl@ve, you have 72 hours to sign it at the police station. At the [Civil Guard](${denunciarGuardiaCivil}) you must enter with digital certificate, electronic ID or Cl@ve. The bank may ask you for a copy.`,
        ],
        [
          'Claim if the bank refuses',
          `Write to its customer service and, if it does not resolve it, [to the Bank of Spain](${reclamarBanco}).`,
        ],
      ],
    },
    innecesario: [
      'If what has leaked is a points or customer card, nothing has to be cancelled at the bank.',
      'It is not necessary to change your account: the new card will have another number.',
    ],
    fuentes: [
      ['BOE · Payment Services Law (articles 43 to 46)', ley],
      ['Bank of Spain · How to claim', reclamarBanco],
    ],
  },
  contrasena: {
    titulo: 'What to do if my password has been leaked',
    descripcion:
      'Where to change it first, why adding a number is not enough and how to protect your other accounts with a manager, two-factor authentication and passkeys.',
    entrada: [
      'The risk is not only on that website. Whoever gets your email and your password tries them on many others: email, social networks, stores.',
      'That the company says it was encrypted helps, but does not solve it. If it was short or common, it can be discovered.',
    ],
    ahora: [
      [
        'Change it on the affected website',
        'Type the address yourself. Do not use the link from a message, even if it seems to be the company’s notice.',
      ],
      [
        'Change it where you repeated it',
        'Start with your email. Whoever enters it can request a new password in almost all other accounts.',
      ],
      [
        'Make the new one truly different',
        'Adding a 0 at the end, changing a letter or putting the year is not enough: whoever has the previous one also tries those variations. Use at least 12 characters, or several separate words.',
      ],
      [
        'Use a password manager',
        'It creates and remembers a different one for each website, and you only memorize one. Your mobile or your browser already includes one: Apple, Google, Microsoft and Firefox include theirs. There are also separate applications, such as Bitwarden, KeePassXC, 1Password or Proton Pass. Any of them is better than repeating a password.',
      ],
      [
        'Activate two-step verification',
        'Even if someone has your password, they will lack the second step. Better with an app or a physical key than with SMS, but with SMS it is already much better than nothing.',
      ],
      [
        'Try passkeys',
        'In English they are called “passkeys”. You enter with your fingerprint, your face or your mobile’s PIN and [there is no password to steal](https://www.incibe.es/ciudadania/blog/passkeys-inicia-sesion-sin-contrasenas-de-forma-segura). More and more websites offer them in the security settings.',
      ],
    ],
    usado: {
      titulo: 'If they have already entered an account',
      pasos: [
        [
          'Kick them out',
          'Change the password and close all open sessions. It is usually in the security settings.',
        ],
        [
          'Check what they may have left',
          'Check the recovery phone and email. In the email, also check if there are forwards or filters you did not create.',
        ],
        ['Warn your contacts', 'It is common for them to write in your name asking for money or codes.'],
        [
          'If you cannot enter',
          'Use the service recovery form and call [017](tel:017), the free INCIBE line.',
        ],
      ],
    },
    innecesario: [
      'Do not write your password on a website that promises to tell you if it has been leaked. To find out in which known leaks your email appears, use [Have I Been Pwned](https://haveibeenpwned.com/), which is free and in English.',
    ],
    fuentes: [
      [
        'INCIBE · Passkeys',
        'https://www.incibe.es/ciudadania/blog/passkeys-inicia-sesion-sin-contrasenas-de-forma-segura',
      ],
      [
        'INCIBE · Password policy (PDF)',
        'https://www.incibe.es/sites/default/files/contenidos/politicas/documentos/2024/Contrase%C3%B1as_Pol%C3%ADtica%20de%20seguridad_2024.pdf',
      ],
    ],
  },
  contacto: {
    titulo: 'What to do if my phone, email or address has been leaked',
    descripcion:
      'How to recognize the fake calls, SMS and emails that arrive after a leak, and what to do if you lose coverage or have already given your data.',
    entrada: [
      'It is what leaks the most and what is used most to deceive. The false message may carry your name, your address or your last order and look authentic.',
    ],
    ahora: [
      [
        'Distrust even if they get it right',
        'Knowing your name, your address or what you bought proves nothing: they may have taken it from the leak.',
      ],
      [
        'Do not click the link',
        'Open the app yourself or type the website address yourself. If the notice is true, you will see it there.',
      ],
      [
        'Hang up and call yourself',
        'The number that appears on the screen can be forged. Look for the phone on the official website, in a contract or on your card. Never give a code that arrives by SMS.',
      ],
      [
        'If you lose coverage without reason, act quickly',
        'Someone may have obtained a duplicate of your SIM to receive your SMS. Call your operator from another phone and then your bank.',
      ],
      [
        'Remove SMS from your important accounts',
        'If email or bank allow you to verify access with an app or a passkey, use it instead of SMS.',
      ],
      [
        'Do not accept packages you do not expect',
        'Especially if you have to pay when receiving them. Also distrust letters with a QR code asking for a payment or your keys.',
      ],
    ],
    usado: {
      titulo: 'If I have already clicked or given data',
      pasos: [
        [
          'Bank data',
          'Call your bank, block the card and review the movements.',
        ],
        [
          'A password',
          'Change it now on that website and on those where you repeated it. You have the steps in [the password guide](/guias/contrasena/).',
        ],
        [
          'Keep the evidence',
          `Take screenshots of the message, the number and the website. If you have lost money, report it at a police station or a Civil Guard post. If you were charged without you paying, you can also do it online at the [Civil Guard](${denunciarGuardiaCivil}).`,
        ],
        [
          'Ask for help',
          '[017](tel:017) from INCIBE is free. It also assists by WhatsApp, at 900 116 117.',
        ],
      ],
    },
    innecesario: [
      'It is not necessary to change your number or email, unless you receive so many messages that you can no longer use them.',
      'The Robinson List reduces advertising, but does not stop someone who wants to scam you.',
    ],
    fuentes: [
      ['INCIBE · Help line 017', 'https://www.incibe.es/linea-de-ayuda-en-ciberseguridad'],
      [
        'INCIBE · SIM card duplicate',
        'https://www.incibe.es/ciudadania/blog/por-que-un-ciberdelincuente-le-interesa-duplicar-tu-tarjeta-sim',
      ],
    ],
  },
  salud: {
    titulo: 'What to do if my health data has been leaked',
    descripcion:
      'What to ask the center or the insurer, what to do if they threaten to publish your medical history and how to claim if the leak has caused you harm.',
    entrada: [
      'A diagnosis cannot be changed like a password. Someone can use it to blackmail you, to offer you a fake treatment or to pose as your medical center.',
      'The law protects this data more than others. If the breach poses a high risk to you, the entity has to notify you.',
    ],
    ahora: [
      [
        'Ask exactly what has leaked',
        'It is not the same an appointment as a report or an image. You can use the text of [Ask the company](/guias/#preguntar) and ask them to tell you which of your documents are affected.',
      ],
      [
        'Do not pay if they threaten you',
        'Paying does not guarantee that they will delete anything. Keep the message, do not answer and report it at a police station or a Civil Guard post: threats cannot be reported online.',
      ],
      [
        'Check appointments, charges and results',
        'If you receive a call or message you were not expecting, hang up and call the center yourself at its usual phone number.',
      ],
      [
        'Do not look for the leaked files',
        'They can carry viruses and contain other people’s data. If you need to know if you are there, ask the entity.',
      ],
    ],
    usado: {
      titulo: 'If my data is published or it has harmed me',
      pasos: [
        [
          'Ask them to remove it',
          'Keep the address and a screenshot. Write to the website and to the search engine so they delete them. If they do not respond, [claim before the AEPD](https://sedeaepd.gob.es/).',
        ],
        [
          'You can ask for compensation',
          '[Article 82 of the GDPR](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679) gives you the right to it if the leak has caused you harm. The AEPD can fine, but does not compensate you: you have to request it from the entity or in court.',
        ],
      ],
    },
    innecesario: [
      'You do not have to change your doctor or insurer because of the leak. Your rights are the same whether you stay or leave.',
    ],
    fuentes: [
      [
        'EUR-Lex · General Data Protection Regulation (articles 9, 34 and 82)',
        'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679',
      ],
      ['AEPD · Electronic office', 'https://sedeaepd.gob.es/'],
    ],
  },
}
