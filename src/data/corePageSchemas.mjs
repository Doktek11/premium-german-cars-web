import {
  createBreadcrumbSchema,
  createFaqSchema,
  createGraph,
  createOrganizationSchema,
  createServiceSchema,
  createWebPageSchema,
  organizationReference,
  SITE_URL,
} from "../lib/structuredData.mjs";
import { IMPORT_SERVICE_SCHEMA_INPUT } from "./commercialServices.mjs";
import { IMPORT_PRICE_EUR, IMPORT_DEPOSIT_EUR, REVISION_PRICE_EUR, REVISION_PRICE_LABEL } from "./servicePricing.mjs";

export const homeFaqs = [
  ["¿Cuánto cuesta importar un coche de Alemania a España?", "Depende del precio del coche, transporte, ITV, impuesto de matriculación, tasas, documentación y servicio de gestión. Antes de comprar, conviene calcular el coste total y no fijarse solo en el precio anunciado."],
  ["¿Qué impuestos hay que pagar al importar un coche de Alemania?", "Puede intervenir el impuesto de matriculación, el impuesto de circulación y, según el tipo de operación, IVA, ITP u otros conceptos. La fiscalidad depende del coche, vendedor, factura y emisiones."],
  ["¿Puedo importar un coche de Alemania si ya he encontrado uno en Mobile.de?", "Sí. Puedes enviarnos el enlace y revisamos si la unidad es recomendable antes de avanzar."],
  ["¿Cuánto tarda el proceso de importación?", "El plazo depende de disponibilidad, documentación, transporte, ITV y matriculación. Es mejor valorar cada caso de forma individual."],
  ["¿Qué marcas merece más la pena importar desde Alemania?", "Suelen tener interés BMW, Audi, Mercedes-Benz, Porsche y Volkswagen, especialmente en versiones equipadas, reestreno o configuraciones difíciles de encontrar en España."],
  ["¿Qué documentación necesita un coche alemán para matricularse en España?", "Se revisan titularidad, factura o contrato, documentación alemana, certificado COC o ficha técnica equivalente, ITV y justificantes fiscales necesarios."],
  ["¿Siempre es más barato importar un coche de Alemania?", "No. Puede compensar por precio, equipamiento o disponibilidad, pero hay casos donde impuestos, transporte o documentación complicada no lo hacen recomendable."],
  ["¿Premium German Cars gestiona todo el proceso?", "Sí. El servicio cubre búsqueda, verificación, compra, transporte, ITV, matriculación y entrega final en España."],
];

export const importacionFaqs = [
  {
    question: "¿Cuánto cuesta importar un coche de Alemania a España?",
    answer:
      "Depende del precio del vehículo, transporte, ITV, tasas, gestoría, emisiones de CO₂, antigüedad y posible impuesto de matriculación. Por eso conviene calcular el coste total antes de reservar una unidad.",
  },
  {
    question: "¿Qué impuestos se pagan al matricular un coche alemán en España?",
    answer:
      "Puede aplicarse impuesto de matriculación según emisiones de CO₂, además de tasas y otros costes administrativos. Cada caso debe revisarse con datos actualizados del vehículo.",
  },
  {
    question: "¿Merece la pena importar un BMW, Audi o Mercedes desde Alemania?",
    answer:
      "Puede merecer la pena si la unidad tiene buen historial, equipamiento interesante, precio coherente y costes de importación controlados. No todos los coches alemanes son una buena compra.",
  },
  {
    question: "¿Podéis revisar un coche que he encontrado en Mobile.de?",
    answer:
      "Sí. Podemos ayudarte a valorar una unidad concreta antes de pagar una señal, revisando anuncio, vendedor, documentación disponible, precio, kilometraje y viabilidad de importación.",
  },
  {
    question: "¿Cuánto tarda importar y matricular un coche de Alemania?",
    answer:
      "El plazo depende de la unidad, la documentación, el transporte, la ITV y la matriculación. Es mejor valorar cada operación individualmente para evitar expectativas poco realistas.",
  },
  {
    question: "¿Qué documentación necesita un coche alemán para matricularse en España?",
    answer:
      "Se necesita documentación alemana correcta, factura o contrato, datos técnicos y documentación necesaria para ITV y matriculación. Antes de comprar, conviene verificar que todo esté disponible.",
  },
];

export const calculatorMethod = {
  heading: "Cómo calcular el impuesto de matriculación de un coche importado",
  steps: [
    "Busca la marca, el modelo y la versión en las tablas del BOE. Dos coches del mismo año pueden tener valores distintos según el motor y el acabado.",
    "Indica cuándo se matriculó por primera vez y cuándo vas a matricularlo en España. La calculadora ajusta el valor por antigüedad. Si falta la fecha exacta, puedes ver un intervalo cuando cambie el tramo.",
    "Comprueba el CO₂ en el certificado de conformidad (COC) o en la ficha técnica. Para un usado ya matriculado en el extranjero, la herramienta descuenta del valor de mercado los impuestos indirectos residuales que correspondan y aplica a la base resultante el tipo según las emisiones y el territorio.",
  ],
  sources: [
    { text: "Tablas del BOE para 2026 (Orden HAC/1501/2025)", href: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-26357" },
    { text: "Base imponible según la Agencia Tributaria", href: "https://sede.agenciatributaria.gob.es/Sede/vehiculos-embarcaciones/primera-matriculacion-medios-transporte/sobre-que-valores-tengo-que-impuesto.html" },
  ],
};

export const calculatorFaqs = [
  {
    question: "¿Se calcula el impuesto sobre el precio del anuncio?",
    answer:
      "Para un coche usado que ya se matriculó en Alemania, esta calculadora estima el valor de mercado con las tablas del BOE y la antigüedad. El precio que negocies con el vendedor puede ser distinto.",
  },
  {
    question: "¿Qué datos necesito para usar la calculadora?",
    answer:
      "Indica el territorio de matriculación, el CO₂ oficial, la fecha de primera matriculación y el valor BOE. Puedes buscar el valor por marca y modelo en la calculadora. Si el tipo aplicable es del 0 %, puedes estimar la cuota con el territorio y el CO₂.",
  },
  {
    question: "¿Cuándo se paga ITP al comprar un coche en Alemania?",
    answer:
      "Si compras un coche usado a un profesional que figura como vendedor en la factura, el ITP de la compra es 0 €. Si compras a un particular, se aplica la regla de tu comunidad autónoma. La calculadora solicita el precio acordado cuando afecta al importe.",
  },
  {
    question: "¿Cuánto pagaré de impuesto de circulación el primer año?",
    answer:
      "Elige el municipio y la fecha de matriculación en España. La calculadora utiliza la potencia fiscal del coche y la tarifa del ejercicio disponible. En el régimen común se cobra por trimestres naturales, incluido el de matriculación. El prorrateo se adapta a la norma foral donde corresponda.",
  },
  {
    question: "¿La cuota es definitiva?",
    answer:
      "La cuota es orientativa. Antes de comprar, contrasta la versión, las fechas y las emisiones con la documentación del coche. Comprueba el importe y la normativa aplicable antes de presentar el modelo 576.",
  },
  {
    question: "¿Qué casos no calcula automáticamente?",
    answer:
      "Derivamos a revisión los vehículos nuevos, los casos sin CO₂ acreditado y los trámites en Canarias, Ceuta y Melilla. Para calcular la base imponible detallada, la matriz histórica comienza el 1 de enero de 2008.",
  },
  {
    question: "¿Qué CO₂ debo introducir?",
    answer:
      "Debes introducir las emisiones oficiales acreditadas para la unidad concreta. Conviene comprobarlas en el COC, la ficha técnica o la documentación oficial y no depender solo del anuncio.",
  },
  {
    question: "¿Por qué la base imponible no coincide con el valor BOE depreciado?",
    answer:
      "En usados previamente matriculados en el extranjero, la base imponible puede obtenerse retirando del valor de mercado el importe residual de impuestos indirectos incluidos en ese valor, según el esquema fiscal aplicable.",
  },
];

export const revisionUnidadFaqs = [
  {
    question: "¿El coste final que recibiré será exacto?",
    answer:
      "Recibirás una estimación prudente basada en la información disponible. Cuando un gasto no pueda confirmarse, mostraremos una horquilla e indicaremos por qué puede variar. El presupuesto definitivo solo puede cerrarse después de verificar la documentación, las condiciones del vendedor y el transporte.",
  },
  {
    question: "¿Contactáis con el concesionario?",
    answer:
      `La revisión de ${REVISION_PRICE_LABEL} se basa en el anuncio y en la documentación disponible. Si hay que contactar con el vendedor o pedir documentación, te indicaremos qué solicitar antes de reservar.`,
  },
  {
    question: "¿Incluye un informe CARFAX?",
    answer:
      "Si ya tienes un informe de historial, podemos revisar lo que consta en él. Si conviene comprar uno para esa unidad, te indicaremos el precio por separado antes de solicitarlo.",
  },
  {
    question: "¿Comprobáis si el coche ha tenido accidentes?",
    answer:
      "Revisamos lo que el vendedor declara y detectamos posibles señales o contradicciones en el anuncio. La confirmación técnica del estado del vehículo requiere documentación adicional o una inspección física independiente en Alemania.",
  },
  {
    question: "¿Incluye una inspección física?",
    answer:
      "No. La inspección física en origen es un servicio independiente. Si la unidad resulta interesante, podemos ayudarte a coordinar una revisión realizada por un perito externo antes de la compra.",
  },
  {
    question: "¿Qué ocurre si recomendáis descartar el coche?",
    answer:
      "El servicio se considera realizado porque el objetivo del análisis es ayudarte a evitar una mala compra. Descubrir a tiempo que una unidad no compensa puede evitarte una pérdida muy superior al precio de la revisión.",
  },
  {
    question: "¿Qué ocurre si el anuncio no contiene información suficiente?",
    answer:
      "Comprobaremos el enlace antes de confirmar el encargo y solicitar el pago. Si necesitamos algún dato adicional, nos pondremos en contacto contigo. Si no fuera posible realizar razonablemente el análisis, no tendrás que contratar el servicio.",
  },
  {
    question: "¿Qué ocurre si el coche se vende durante la revisión?",
    answer:
      "Si el anuncio deja de estar disponible antes de que iniciemos el análisis, podrás enviarnos otra unidad. Si la revisión ya se ha iniciado, te entregaremos la información que haya podido analizarse y te indicaremos las alternativas disponibles.",
  },
  {
    question: "¿Puedo enviar más de un coche?",
    answer:
      `La tarifa de ${REVISION_PRICE_LABEL} corresponde al análisis de una unidad. Si estás comparando varios vehículos, podemos prepararte una propuesta específica de búsqueda o preselección.`,
  },
  {
    question: `¿Se descuentan los ${REVISION_PRICE_LABEL} si contrato la importación?`,
    answer:
      `Sí. Si posteriormente encargas a Premium German Cars la gestión integral de la unidad analizada, descontaremos íntegramente los ${REVISION_PRICE_LABEL} de nuestros honorarios.`,
  },
  {
    question: "¿Cómo se realiza el pago?",
    answer:
      "Después de recibir la solicitud comprobaremos que el anuncio permite realizar el análisis. Si podemos efectuarlo, te enviaremos la confirmación del encargo y las instrucciones para pagar mediante Bizum o transferencia bancaria. El análisis comenzará después de confirmar el pago.",
  },
  {
    question: "¿Cuánto tardaré en recibir el análisis?",
    answer:
      "El plazo habitual es de 24–48 horas laborables desde la recepción del pago y de todos los datos necesarios para realizar la revisión.",
  },
];
const homeUrl = `${SITE_URL}/`;
const importacionUrl = `${SITE_URL}/importacion-coches-alemania`;
const calculatorUrl = `${SITE_URL}/calculadora-impuesto-matriculacion`;
const revisionUnidadUrl = `${SITE_URL}/revision-unidad-alemania`;

export const calculatorSeo = {
  title: "Calculadora del impuesto de matriculación | Coche importado",
  heading: "Calculadora del impuesto de matriculación para coches importados",
  description: "Calcula el impuesto de matriculación de un coche importado. Consulta la tasa DGT y estima el impuesto de circulación del primer año en tu municipio.",
  dateModified: "2026-12-22",
};

export const fiscalAssistantEntry = {
  heading: "¿Cuánto cuesta matricular en España tu coche de Alemania?",
  inputs: "Elige la versión del coche e indica el mes y año de su primera matriculación, el municipio y la fecha prevista de alta.",
  description: "El asistente muestra la matriculación, la circulación del primer año y la tasa DGT con los motores fiscales de PGC.",
  href: "/asistente-fiscal",
  cta: "Abrir el Asistente Fiscal PGC",
  note: "Puedes calcularlo directamente en esta web.",
};

export const homeJsonLd = createGraph([
  createOrganizationSchema(),
  createServiceSchema(IMPORT_SERVICE_SCHEMA_INPUT),
  createFaqSchema({
    url: homeUrl,
    faqs: homeFaqs.map(([question, answer]) => ({ question, answer })),
  }),
  createBreadcrumbSchema({
    url: homeUrl,
    items: [{ name: "Inicio", url: homeUrl }],
  }),
]);

export const importacionJsonLd = createGraph([
  createBreadcrumbSchema({
    url: importacionUrl,
    items: [
      { name: "Inicio", url: homeUrl },
      { name: "Importar coche de Alemania a España", url: importacionUrl },
    ],
  }),
  {
    ...createServiceSchema(IMPORT_SERVICE_SCHEMA_INPUT),
    offers: {
      "@type": "Offer",
      name: "Búsqueda e importación a la carta",
      url: importacionUrl + "#precios",
      price: String(IMPORT_PRICE_EUR),
      priceCurrency: "EUR",
      description: `Honorarios con IVA incluido. Los ${IMPORT_DEPOSIT_EUR} € a cuenta se descuentan del total. Vehículo, transporte, ITV, impuestos, tasas y otros gastos de matriculación aparte.`,
    },
  },
  createFaqSchema({ url: importacionUrl, faqs: importacionFaqs }),
]);

export const calculatorJsonLd = createGraph([
  createOrganizationSchema(),
  createWebPageSchema({
    url: calculatorUrl,
    name: calculatorSeo.title,
    description: calculatorSeo.description,
    dateModified: calculatorSeo.dateModified,
    breadcrumbId: `${calculatorUrl}#breadcrumb`,
    mainEntityId: `${calculatorUrl}#calculator`,
    hasPartIds: [`${calculatorUrl}#faq`],
  }),
  createBreadcrumbSchema({
    url: calculatorUrl,
    items: [
      { name: "Inicio", url: homeUrl },
      { name: "Calculadora de impuesto de matriculación", url: calculatorUrl },
    ],
  }),
  {
    "@type": "SoftwareApplication",
    "@id": `${calculatorUrl}#calculator`,
    name: "Calculadora de impuesto de matriculación para coches importados",
    url: calculatorUrl,
    description:
      "Herramienta para estimar el impuesto de matriculación de un coche usado importado según el valor BOE, la primera matriculación, el CO₂, territorio y base imponible fiscal.",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    inLanguage: "es-ES",
    isAccessibleForFree: true,
    dateModified: calculatorSeo.dateModified,
    featureList: [
      "Calculo por tramos de emisiones CO2",
      "Estimacion desde Valor BOE y coeficiente oficial de antiguedad",
      "Estimacion de base imponible descontando impuestos indirectos residuales",
      "Tipos autonomicos para territorios soportados",
      "Revision individual visible para casos no soportados",
      "Prefill de valores mediante parámetros de URL",
    ],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
    },
    author: organizationReference(),
    provider: organizationReference(),
    mainEntityOfPage: { "@id": `${calculatorUrl}#webpage` },
  },
  createFaqSchema({ url: calculatorUrl, faqs: calculatorFaqs }),
]);

export const revisionUnidadJsonLd = createGraph([
  {
    ...createWebPageSchema({
      url: revisionUnidadUrl,
      name: "Revisión de una unidad antes de comprarla en Alemania",
      description:
        "Revisión personalizada del anuncio, vendedor, fiscalidad, documentación, costes probables y viabilidad de compra antes de reservar un coche en Alemania.",
      datePublished: "2026-07-19",
      dateModified: "2026-07-19",
      breadcrumbId: `${revisionUnidadUrl}#breadcrumb`,
      mainEntityId: `${revisionUnidadUrl}#service`,
      hasPartIds: [`${revisionUnidadUrl}#faq`],
    }),
    about: organizationReference(),
    provider: organizationReference(),
  },
  createBreadcrumbSchema({
    url: revisionUnidadUrl,
    items: [
      { name: "Inicio", url: homeUrl },
      { name: "Revisión de una unidad", url: revisionUnidadUrl },
    ],
  }),
  {
    ...createServiceSchema({
      id: `${revisionUnidadUrl}#service`,
      url: revisionUnidadUrl,
      name: "Revisión de una unidad antes de comprarla en Alemania",
      description:
        "Revisión personalizada del anuncio, vendedor, fiscalidad, documentación, costes probables y viabilidad de compra.",
      serviceType: "Análisis previo de vehículos localizados en Alemania",
      areaServed: ["España"],
    }),
    mainEntityOfPage: { "@id": `${revisionUnidadUrl}#webpage` },
    offers: {
      "@type": "Offer",
      "@id": `${revisionUnidadUrl}#offer`,
      url: revisionUnidadUrl,
      price: String(REVISION_PRICE_EUR),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      description: "Precio final con IVA incluido para la revisión de una unidad.",
      seller: organizationReference(),
    },
  },
  createFaqSchema({ url: revisionUnidadUrl, faqs: revisionUnidadFaqs }),
]);
