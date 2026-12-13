import { mkdir, readFile, writeFile } from "node:fs/promises";
import { calculatorSeo, fiscalAssistantEntry } from "../src/data/corePageSchemas.mjs";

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

await import("./prerender-static.mjs");

const calculatorUrl = new URL("calculadora-impuesto-matriculacion/index.html", dist);
const calculator = (await readFile(calculatorUrl, "utf8"))
  .replaceAll("Calculadora Impuesto Matriculación 2026 | Coche Importado Alemania", calculatorSeo.title)
  .replaceAll("Estima el impuesto de matriculacion de un coche usado importado con Valor BOE, primera matriculacion, CO2, territorio y base imponible fiscal.", calculatorSeo.description);
const calculatorSectionEnd = "</section>";
if (!calculator.includes(calculatorSectionEnd)) {
  throw new Error("Missing calculator section in prerendered HTML");
}
const calculatorWithAssistant = calculator.replace(calculatorSectionEnd, `
    <a href="${fiscalAssistantEntry.href}" class="mt-6 inline-flex min-h-12 items-center rounded-xl bg-gold-400 px-5 py-3 text-sm font-bold text-black hover:bg-white">${fiscalAssistantEntry.cta}</a>
    ${calculatorSectionEnd}`);

await mkdir(assistantDirectory, { recursive: true });
await Promise.all([
  writeFile(calculatorUrl, calculatorWithAssistant, "utf8"),
  writeFile(new URL("index.html", assistantDirectory), assistantHtml, "utf8"),
]);
