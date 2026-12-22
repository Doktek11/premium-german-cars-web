import { mkdir, readFile, writeFile } from "node:fs/promises";
import { calculatorFaqs, calculatorMethod, fiscalAssistantEntry } from "../src/data/corePageSchemas.mjs";
import { calculatorRevisionReportPath, registrationExample, registrationExampleTotal } from "../src/data/registrationExample.mjs";

const dist = new URL("../dist/", import.meta.url);
const shell = await readFile(new URL("index.html", dist), "utf8");
const assistantDirectory = new URL(`.${fiscalAssistantEntry.href}/`, dist);
const assistantTitle = "Asistente Fiscal PGC | Matricular un coche importado";
const assistantDescription = "Estima el coste de matricular un turismo usado de Alemania en España.";

const assistantHtml = shell
  .replace(/<title>[^<]*<\/title>/u, `<title data-rh="true">${assistantTitle}</title>`)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/u, "")
  .replace("</head>", `
    <meta data-rh="true" name="description" content="${assistantDescription}" />
    <meta data-rh="true" name="robots" content="noindex, nofollow" />
    <meta data-rh="true" name="googlebot" content="noindex, nofollow" />
  </head>`)
  .replace('<div id="root"></div>', `<div id="root">
    <main class="min-h-screen bg-black px-4 pb-16 pt-28 text-white sm:pt-36">
      <div class="mx-auto max-w-2xl space-y-3">
        <h1 class="font-serif text-3xl font-bold sm:text-5xl">Asistente Fiscal PGC</h1>
        <p class="text-gray-300">${assistantDescription}</p>
      </div>
    </main>
  </div>`);

const { renderPrerenderSections } = await import("./prerender-static.mjs");

const calculatorUrl = new URL("calculadora-impuesto-matriculacion/index.html", dist);
const calculator = await readFile(calculatorUrl, "utf8");
const calculatorSectionEnd = "</section>";
if (!calculator.includes(calculatorSectionEnd)) {
  throw new Error("Missing calculator section in prerendered HTML");
}
const exampleEuro = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const exampleCharges = registrationExample.charges.map(({ label, amount }) =>
  `<div><dt>${label}</dt><dd>${exampleEuro.format(amount)}</dd></div>`,
).join("");
const calculatorDetails = renderPrerenderSections({
  prerenderSections: [
    { heading: calculatorMethod.heading, paragraphs: [...calculatorMethod.steps, ...calculatorMethod.sources] },
    ...calculatorFaqs.map(({ question, answer }) => ({ heading: question, paragraphs: [answer] })),
  ],
});
const calculatorWithAssistant = calculator.replace(calculatorSectionEnd, () => `
    <a href="${fiscalAssistantEntry.href}" class="mt-6 inline-flex min-h-12 items-center rounded-xl bg-gold-400 px-5 py-3 text-sm font-bold text-black hover:bg-white">${fiscalAssistantEntry.cta}</a>
    <div id="${registrationExample.id}" class="mt-8 space-y-3">
      <h2 class="font-serif text-xl font-bold">${registrationExample.heading}</h2>
      <p class="text-sm text-gray-300">${registrationExample.description}</p>
      <dl class="space-y-2 text-sm text-gray-300">
        ${exampleCharges}
        <div><dt>Total de impuestos y tasa DGT</dt><dd>${exampleEuro.format(registrationExampleTotal)}</dd></div>
      </dl>
      <p class="text-sm text-gray-400">La circulación cubre el último trimestre. La ITV, las placas y la gestoría se presupuestan aparte.</p>
      <a href="${calculatorRevisionReportPath}" class="text-sm font-semibold text-gold-300 underline underline-offset-4">Ver informe de muestra</a>
    </div>
    ${calculatorDetails}
    ${calculatorSectionEnd}`);

await mkdir(assistantDirectory, { recursive: true });
await Promise.all([
  writeFile(calculatorUrl, calculatorWithAssistant, "utf8"),
  writeFile(new URL("index.html", assistantDirectory), assistantHtml, "utf8"),
]);
