import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../pages/CalculadoraImpuestos.tsx", import.meta.url), "utf8");

test("la calculadora mantiene su URL canónica y los metadatos de búsqueda", () => {
  assert.equal((source.match(/<h1\b/g) ?? []).length, 1);
  assert.match(source, /<SEO title="Calculadora Impuesto Matriculacion 2026/);
  assert.match(source, /canonical="https:\/\/www\.premiumgermancars\.com\/calculadora-impuesto-matriculacion"/);
  assert.match(source, /jsonLd=\{calculatorJsonLd\}/);
});

test("el formulario precede al asistente de ChatGPT", () => {
  const form = source.indexOf('aria-label="Calculadora de impuestos de importación"');
  const assistant = source.indexOf('data-assistant-pgc-block="primary"');
  assert.ok(form > 0 && form < assistant);
  assert.doesNotMatch(source.slice(form, assistant), /<details[^>]*>\s*<summary[^>]*>[^<]*calculadora manual/i);
});

test("el asistente conserva el destino y un único botón con seguimiento", () => {
  assert.equal((source.match(/onClick=\{abrirAsistenteIA\}/g) ?? []).length, 1);
  assert.match(source, /channel: "assistant".*cta: "calculator_ai_assistant"/);
  assert.match(source, /window\.open\("https:\/\/chatgpt\.com\/g\/g-6a1be090eecc8191861cf1da04ae2a44-pgc-asistente-de-valoracion-oficial", "_blank"\)/);
});

test("WhatsApp sigue disponible mientras faltan datos", () => {
  const button = source.match(/<button[^>]*onClick=\{handleWhatsAppVerification\}[^>]*>/);
  assert.ok(button);
  assert.doesNotMatch(button[0], /disabled/);
  assert.match(source, /Enviar el anuncio por WhatsApp/);
  assert.match(source, /const handleWhatsAppVerification = \(\) => \{\n\s*trackLeadEvent/);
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
