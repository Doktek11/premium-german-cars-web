import { mkdir, readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { parseHaciendaRates } from "./import-ivtm-data.mjs";

const [yearArg, sourcePath] = process.argv.slice(2);
const year = Number(yearArg);
if (!Number.isInteger(year) || !sourcePath) {
  throw new Error("Usage: node scripts/build-import-ivtm-assets.mjs 2026 ruta-a-la-exportación.html");
}

const base = new URL("../src/data/ivtm/", import.meta.url);
const output = new URL("../public/ivtm/", import.meta.url);
const [catalog, previousRates, official] = await Promise.all([
  readFile(new URL("municipalities-2026.json", base), "utf8").then(JSON.parse),
  readFile(new URL("municipal-rates-2025.json", base), "utf8").then(JSON.parse),
  readFile(sourcePath).then((content) => {
    if (!/<\/html\s*>\s*$/i.test(content.toString("latin1"))) {
      throw new Error("La exportación de Hacienda está incompleta");
    }
    return parseHaciendaRates(content, { ratesYear: year });
  }),
]);

const catalogCodes = new Set(catalog.map(({ ineCode }) => ineCode));
const provinces = {};
const names = {};
const display = {
  "Araba/Álava": "Araba / Álava",
  "Balears, Illes": "Illes Balears",
  "Madrid, Comunidad de": "Madrid",
  "Asturias, Principado de": "Asturias",
  "Murcia, Región de": "Murcia",
  "Navarra, Comunidad Foral de": "Navarra",
  "Rioja, La": "La Rioja",
  "Coruña, A": "A Coruña",
  "Palmas, Las": "Las Palmas",
};
for (const municipality of catalog) {
  const { ineCode, name, provinceCode, provinceName, autonomousCommunityCode, autonomousCommunityName } = municipality;
  provinces[provinceCode] = [
    display[provinceName] ?? provinceName,
    display[autonomousCommunityName] ?? autonomousCommunityName,
    autonomousCommunityCode,
  ];
  names[ineCode] = name;
}

const rates = {};
for (const rate of [...previousRates, ...official]) {
  if (!catalogCodes.has(rate.ineCode)) continue;
  const { lt8, from8To11_99, from12To15_99, from16To19_99, gte20 } = rate.annualQuotaCents;
  rates[rate.ineCode] = [
    rate.ratesYear,
    rate.dataStatus === "requires_review" ? 1 : 0,
    lt8, from8To11_99, from12To15_99, from16To19_99, gte20,
  ];
}

const current = official.filter((rate) => catalogCodes.has(rate.ineCode));
const reviewed = current.filter((rate) => rate.dataStatus === "requires_review").length;
await mkdir(output, { recursive: true });
await Promise.all([
  writeFile(new URL("municipalities.json.gz", output), gzipSync(JSON.stringify({ catalogYear: 2026, provinces, names }))),
  writeFile(new URL("rates.json.gz", output), gzipSync(JSON.stringify({ sourceYear: year, rates }))),
]);
console.log(`${catalog.length} municipios INE; ${current.length} con tarifa de Hacienda ${year} (${reviewed} por revisar)`);
