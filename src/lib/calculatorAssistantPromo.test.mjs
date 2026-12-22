import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculatorSeo, fiscalAssistantEntry } from "../data/corePageSchemas.mjs";
import { registrationExample, registrationExampleTotal } from "../data/registrationExample.mjs";

const source = readFileSync(new URL("../pages/CalculadoraImpuestos.tsx", import.meta.url), "utf8");

test("la calculadora mantiene su URL canónica y los metadatos de búsqueda", () => {
  assert.equal((source.match(/<h1\b/g) ?? []).length, 1);
  assert.match(source, /<SEO title=\{calculatorSeo\.title\} description=\{calculatorSeo\.description\}/);
  assert.equal(calculatorSeo.title, "Calculadora del impuesto de matriculación | Coche importado");
  assert.match(calculatorSeo.description, /tasa DGT.*impuesto de circulación/);
  assert.match(source, /canonical="https:\/\/www\.premiumgermancars\.com\/calculadora-impuesto-matriculacion"/);
  assert.match(source, /jsonLd=\{calculatorJsonLd\}/);
});

test("el asistente se muestra encima del formulario manual abierto", () => {
  const form = source.indexOf('aria-label="Calculadora de impuestos de importación"');
  const assistant = source.indexOf('data-assistant-pgc-block="primary"');
  assert.ok(assistant > 0 && assistant < form);
  assert.doesNotMatch(source, /<details id="calculadora-manual"/);
  const navbar = readFileSync(new URL("../components/Navbar.tsx", import.meta.url), "utf8");
  assert.equal((navbar.match(/Calcular impuestos/g) ?? []).length, 2);
  assert.match(navbar, /assistantPath = "\/asistente-fiscal"/);
});

test("el acceso fiscal lleva al asistente en la web y conserva el seguimiento", () => {
  assert.equal((source.match(/onClick=\{trackAssistantClick\}/g) ?? []).length, 1);
  assert.match(source, /channel: "assistant".*cta: "calculator_ai_assistant"/);
  assert.match(source, /<Link to=\{fiscalAssistantEntry\.href\} onClick=\{trackAssistantClick\}/);
  assert.equal(fiscalAssistantEntry.href, "/asistente-fiscal");
  assert.equal(fiscalAssistantEntry.cta, "Abrir el Asistente Fiscal PGC");
  const prerender = readFileSync(new URL("../../scripts/prerender-fiscal-assistant.mjs", import.meta.url), "utf8");
  assert.match(prerender, /await import\("\.\/prerender-static\.mjs"\)/);
  assert.match(prerender, /<a href="\$\{fiscalAssistantEntry\.href\}"/);
});

test("la portada conserva el asistente y recupera enlaces directos a la calculadora", () => {
  const hero = readFileSync(new URL("../components/Hero.tsx", import.meta.url), "utf8");
  const footer = readFileSync(new URL("../components/Footer.tsx", import.meta.url), "utf8");
  const coc = readFileSync(new URL("../pages/Blog/certificado-de-conformidad-coc.tsx", import.meta.url), "utf8");
  assert.ok(hero.includes('href="/asistente-fiscal"'));
  for (const component of [hero, footer, coc]) {
    assert.ok(component.includes('to="/calculadora-impuesto-matriculacion"'));
  }
});

test("WhatsApp sigue disponible mientras faltan datos", () => {
  const button = source.match(/<button[^>]*onClick=\{handleWhatsAppVerification\}[^>]*>/);
  assert.ok(button);
  assert.doesNotMatch(button[0], /disabled/);
  assert.match(source, /Enviar el anuncio por WhatsApp/);
  assert.match(source, /const handleWhatsAppVerification = \(\) => \{\n\s*trackLeadEvent/);
});

test("el lector local sugiere campos de los catálogos y conserva los datos ambiguos sin completar", async () => {
  const { readFiscalDescription } = await import("./fiscalAssistantDescription.ts");
  const brands = ["BMW", "AUDI", "VOLKSWAGEN", "MERCEDES"];
  const towns = ["Teruel", "Cambrils", "Coruña, A"];
  const read = (description) => readFiscalDescription(description, brands, towns);
  assert.deepEqual(read("BMW 320d de junio de 2016, en Teruel"), {
    brand: "BMW", model: "320d", firstRegistration: "2016-06", municipality: "Teruel",
  });
  assert.deepEqual(read("VW Golf 03/2018 para matricular en Cambrils el 22 de enero de 2027"), {
    brand: "VOLKSWAGEN", model: "golf", firstRegistration: "2018-03", municipality: "Cambrils",
  });
  assert.deepEqual(read("Mercedes-Benz Clase A 2018-05, en A Coruña"), {
    brand: "MERCEDES", model: "clase a", firstRegistration: "2018-05", municipality: "A Coruña",
  });
  assert.deepEqual(read("BMW 320d de 2016 para matricular en Teruel el 20/04/2027"), {
    brand: "BMW", model: "320d", firstRegistration: "", municipality: "Teruel",
  });
  assert.deepEqual(read("BMW o Audi, de junio de 2016 o mayo de 2017, en Teruel o Cambrils"), {
    brand: "", model: "", firstRegistration: "", municipality: "",
  });
  assert.deepEqual(read("https://anuncio.example/bmw-320d-2016-06"), {
    brand: "", model: "", firstRegistration: "", municipality: "",
  });
  assert.doesNotMatch(readFileSync(new URL("../pages/AsistenteFiscal.tsx", import.meta.url), "utf8"), /\/api\/asistente-fiscal-interpretar/);
});

test("el asistente web separa la gestoría y muestra solo las partidas disponibles", async () => {
  const { gunzipSync } = await import("node:zlib");
  const { calculateFiscalAssistantQuote } = await import("./fiscalAssistantQuote.ts");
  const rates = JSON.parse(gunzipSync(readFileSync(new URL("../../public/ivtm/rates.json.gz", import.meta.url))));
  const input = {
    today: "2026-12-12", firstRegistration: "2016-06", plannedRegistration: "2026-06-15",
    municipality: {
      ineCode: "44216", name: "Teruel", provinceCode: "44", provinceName: "Teruel",
      autonomousCommunityCode: "02", autonomousCommunityName: "Aragón", catalogYear: 2026,
    },
    vehicle: { value: 32900, fuel: "D", fiscalHorsepower: 13.3 },
    catalogYear: 2026, emissions: 138, standard: "nedc", rates, managementFee: 150,
  };
  const complete = calculateFiscalAssistantQuote(input);
  assert.deepEqual(complete.registration, { minimum: 211.27, maximum: 236.12 });
  assert.equal(complete.circulation, 95.44);
  assert.equal(complete.circulationQuarters, 3);
  assert.equal(complete.dgt, 99.77);
  assert.equal(complete.status, "total");
  assert.deepEqual(complete.summary, { minimum: 406.48, maximum: 431.33 });
  assert.deepEqual(complete.budget, { minimum: 556.48, maximum: 581.33 });
  assert.equal(calculateFiscalAssistantQuote({ ...input, managementFee: null }).budget, null);

  const example = calculateFiscalAssistantQuote({
    ...input, firstRegistration: "2016-06-15", today: "2026-12-13", plannedRegistration: "2026-12-13", managementFee: null,
  });
  assert.deepEqual(example.registration, { minimum: 211.27, maximum: 211.27 });
  assert.deepEqual(registrationExample.charges.map(({ amount }) => amount), [example.registration.minimum, example.circulation, example.dgt]);
  assert.deepEqual(example.summary, { minimum: registrationExampleTotal, maximum: registrationExampleTotal });

  const partial = calculateFiscalAssistantQuote({ ...input, emissions: null });
  assert.equal(partial.status, "subtotal");
  assert.equal(partial.registration, null);
  assert.deepEqual(partial.summary, { minimum: 195.21, maximum: 195.21 });
  assert.equal(partial.managementFee, 150);
  assert.equal(partial.budget, null);

  const nextYear = calculateFiscalAssistantQuote({ ...input, plannedRegistration: "2027-04-15" });
  assert.equal(nextYear.status, "subtotal");
  assert.equal(nextYear.dgt, null);
  assert.equal(nextYear.circulationReferenceYear, 2026);
  assert.equal(nextYear.circulation, 95.44);
});

test("Teruel conserva el ITP profesional en cero sin pedir valoración ni precio", async () => {
  const { estimateImportTaxes } = await import("./importTaxEstimate.ts");
  const result = estimateImportTaxes({
    registrationInput: { territoryId: "peninsula_general", emissions: Number.NaN },
    today: "2026-12-10",
    date: "",
    purchase: { sellerType: "professional", documentType: "invoice", buyerRegion: "Aragón" },
  });

  assert.deepEqual(result.transferRange, { minimum: 0, maximum: 0 });
  assert.equal(result.registrationRange, null);
});

test("Aragón cambia a la cuota de 30 euros tras el aniversario exacto, sin pedir el precio", async () => {
  const { estimateImportTaxes } = await import("./importTaxEstimate.ts");
  const options = {
    registrationInput: { territoryId: "peninsula_general", emissions: 138, boeValue: 27300 },
    today: "2026-12-10",
    purchase: {
      buyerRegion: "Aragón", buyerProvince: "Teruel", sellerType: "private",
      documentType: "private_sale_contract", transactionDate: "2026-12-10",
      originalBoeValue: 27300, engineDisplacement: 1995, vehicleCategory: "passenger_car",
    },
  };
  const aboveTenYears = estimateImportTaxes({ ...options, date: "2016-12-09" });
  assert.deepEqual(aboveTenYears.transferRange, { minimum: 30, maximum: 30 });
  assert.equal(aboveTenYears.transferFixed, true);
  assert.equal(aboveTenYears.transferMissing.has("purchasePrice"), false);

  const withPrice = { ...options, purchase: { ...options.purchase, purchasePrice: 12000 } };
  const onAnniversary = estimateImportTaxes({ ...withPrice, date: "2016-12-10" });
  assert.deepEqual(onAnniversary.transferRange, { minimum: 480, maximum: 480 });

  const withYear = estimateImportTaxes({ ...withPrice, date: "2016" });
  assert.deepEqual(withYear.transferRange, { minimum: 30, maximum: 480 });
  assert.deepEqual(withYear.jointRange, {
    minimum: aboveTenYears.jointRange.minimum,
    maximum: onAnniversary.jointRange.maximum,
  });
});

test("una compraventa particular en Aragón pide cilindrada cuando puede cambiar la cuota", async () => {
  const { estimateImportTaxes } = await import("./importTaxEstimate.ts");
  const result = estimateImportTaxes({
    registrationInput: { territoryId: "peninsula_general", emissions: 138, boeValue: 27300 },
    today: "2026-12-10",
    date: "2016-12-09",
    purchase: {
      buyerRegion: "Aragón", buyerProvince: "Teruel", sellerType: "private",
      transactionDate: "2026-12-10", purchasePrice: 12000, vehicleCategory: "passenger_car",
    },
  });

  assert.equal(result.transferRange, null);
  assert.equal(result.transferMissing.has("engineDisplacement"), true);
  assert.ok(result.registrationRange);
});

test("el catálogo completo identifica Teruel y aplica el IVTM por trimestres naturales", async () => {
  const { gunzipSync } = await import("node:zlib");
  const { estimateImportIvtm } = await import("./importIvtm.ts");
  const readDataset = (name) => JSON.parse(gunzipSync(readFileSync(new URL(`../../public/ivtm/${name}.json.gz`, import.meta.url))));
  const { names, provinces, catalogYear } = readDataset("municipalities");
  const rates = readDataset("rates");
  assert.equal(Object.keys(names).length, 8132);
  assert.equal(names["44216"], "Teruel");
  assert.equal(provinces["44"][1], "Aragón");
  assert.equal(Object.keys(rates.rates).every((code) => code in names), true);
  const municipality = {
    ineCode: "44216", name: "Teruel", provinceCode: "44", provinceName: "Teruel",
    autonomousCommunityCode: "02", autonomousCommunityName: "Aragón", catalogYear,
  };
  const expected = [
    ["2026-01-24", 4, 127.25], ["2026-03-31", 4, 127.25], ["2026-04-01", 3, 95.44],
    ["2026-07-26", 2, 63.63], ["2026-10-01", 1, 31.81], ["2026-12-31", 1, 31.81],
  ];
  for (const [registrationDate, remaining, firstYear] of expected) {
    const quote = estimateImportIvtm({ municipality, rates, registrationDate, fiscalHorsepower: 13.3, today: "2026-12-10", annualAmount: null });
    assert.equal(quote.annual, 127.25);
    assert.equal(quote.firstYear, firstYear);
    assert.equal(quote.proration.remaining, remaining);
    assert.equal(quote.confirmedForYear, true);
  }
  const future = estimateImportIvtm({ municipality, rates, registrationDate: "2027-10-01", fiscalHorsepower: 13.3, today: "2026-12-10", annualAmount: null });
  assert.equal(future.referenceYear, 2026);
  assert.equal(future.confirmedForYear, false);
  assert.equal(future.firstYear, 31.81);
});

test("el IVTM distingue la cuota sin verificar y el prorrateo foral", async () => {
  const { estimateImportIvtm } = await import("./importIvtm.ts");
  const base = { rates: null, fiscalHorsepower: 12, today: "2026-12-10", registrationDate: "2026-05-01", annualAmount: null };
  const municipality = (ineCode) => ({ ineCode, provinceCode: ineCode.slice(0, 2), catalogYear: 2026 });
  const missing = estimateImportIvtm({ ...base, municipality: municipality("44019") });
  assert.equal(missing.annual, null);
  assert.equal(missing.confirmedForYear, false);
  const manual = estimateImportIvtm({ ...base, municipality: municipality("44019"), annualAmount: 100 });
  assert.equal(manual.firstYear, 75);
  assert.equal(manual.manual, true);
  const navarra = estimateImportIvtm({ ...base, municipality: municipality("31201") });
  assert.equal(navarra.annual, 66.28);
  assert.equal(navarra.firstYear, 49.71);
  const bilbao = estimateImportIvtm({ ...base, municipality: municipality("48020") });
  assert.equal(bilbao.annual, 153.25);
  assert.equal(bilbao.proration.unit, "month");
  assert.equal(bilbao.proration.remaining, 8);
  assert.equal(bilbao.firstYear, 102.17);
  const donostia = estimateImportIvtm({
    ...base, municipality: municipality("20069"), fiscalHorsepower: 16, registrationDate: "2026-03-01",
  });
  assert.equal(donostia.firstYear, 252.87);
  const vitoria = estimateImportIvtm({ ...base, municipality: municipality("01059"), registrationDate: "2026-12-31" });
  assert.equal(vitoria.proration.unit, "day");
  assert.equal(vitoria.proration.remaining, 1);
  assert.equal(vitoria.firstYear, 0.46);
});

test("la fecha española cambia la depreciación de matriculación y conserva la fecha de compra del ITP", async () => {
  const { estimateImportTaxes } = await import("./importTaxEstimate.ts");
  const result = estimateImportTaxes({
    registrationInput: { boeValue: 35100, emissions: 138, territoryId: "peninsula_general", calculationDate: "2026-12-10" },
    date: "2016-12-09",
    today: "2026-06-01",
    purchase: {
      buyerRegion: "Aragón", buyerProvince: "Teruel", sellerType: "private",
      transactionDate: "2026-06-01", purchasePrice: 12000, vehicleCategory: "passenger_car",
      engineDisplacement: 1995, originalBoeValue: 35100,
    },
  });
  assert.deepEqual(result.registrationRange, { minimum: 225.39, maximum: 225.39 });
  assert.deepEqual(result.transferRange, { minimum: 480, maximum: 480 });
});
